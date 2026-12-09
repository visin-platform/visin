import { askWhich, declined } from './screenCapture';
import { logger } from '../utils/logger';
import type { CallSignalData } from '../types/call';
import type { CallEngineOptions, CallState, CameraFacing } from './callState';
import { errorMessage } from '@visin/frontend-core';

// A screen is read, not watched: fewer frames of sharp text beat many of soft.
const defaultScreen = () => askWhich({ frameRate: { ideal: 15, max: 30 } });

/**
 * The most a shared screen may send. The relay is metered by the byte and a screen is
 * mostly still, so this is generous for text and keeps a scrolling page from running away.
 */
export const SCREEN_MAX_BITRATE = 2_500_000;

export const SCREEN_NOT_SUPPORTED = 'Sharing your screen is not available in this browser.';
export const SCREEN_NOT_RECEIVED = 'Their app is out of date and cannot show your screen yet. Ask them to reload it.';

/** The camera is a face, not a page: 720p at a modest rate looks right, and costs a fraction of what a screen can. */
export const CAMERA_MAX_BITRATE = 1_200_000;
export const CAMERA_BLOCKED = 'Camera is blocked. Allow it for Visin in your settings, then try again.';
export const CAMERA_NOT_FOUND = 'No camera was found.';
export const CAMERA_NOT_SUPPORTED = 'Video is not available in this browser.';
export const CAMERA_NOT_RECEIVED = 'Their app is out of date and cannot show your camera yet. Ask them to reload it.';

const defaultCamera = (facing: CameraFacing) =>
  navigator.mediaDevices.getUserMedia({
    // `ideal`, so a device without that camera still opens the one it has.
    video: {
      facingMode: { ideal: facing },
      width: { ideal: 1280 },
      height: { ideal: 720 },
      frameRate: { ideal: 24, max: 30 }
    },
    audio: false
  });

const defaultCountCameras = async (): Promise<number> =>
  (await navigator.mediaDevices.enumerateDevices()).filter((device) => device.kind === 'videoinput').length;

export const CAMERA_NO_OTHER = 'This device has no other camera.';
export const CAMERA_BUSY = 'Your camera is being used by another app.';

/** On the other person's minimized bar the camera is a 36 pixel circle: a quarter of the size, at a sliver of the rate, is plenty. */
export const CAMERA_SMALL_BITRATE = 150_000;

/** How much of the other side's pictures a device is showing: the call screen, the minimized bar, or nothing. */
export type Showing = 'full' | 'small' | 'none';

/** What to send of a source, for how much of it the other side shows. A screen is not drawn on the bar at all. */
export function encodingFor(source: Source, showing: Showing): RTCRtpEncodingParameters {
  if (showing === 'full') {
    return {
      active: true,
      maxBitrate: source === 'camera' ? CAMERA_MAX_BITRATE : SCREEN_MAX_BITRATE,
      scaleResolutionDownBy: 1
    };
  }
  if (showing === 'small' && source === 'camera')
    return { active: true, maxBitrate: CAMERA_SMALL_BITRATE, scaleResolutionDownBy: 4 };
  return { active: false };
}

/** Which way a camera faces, where it says. A laptop's does not. */
const facingOf = (track: MediaStreamTrack): CameraFacing | null => {
  const facing = track.getSettings?.().facingMode;
  return facing === 'user' || facing === 'environment' ? facing : null;
};

/** The two things that can be shown on a video line: what each says, how it is encoded and what it is called. */
type Source = 'camera' | 'screen';
const SOURCES = {
  screen: {
    bitrate: SCREEN_MAX_BITRATE,
    // Text has to stay readable: sharp, at the cost of smoothness.
    hint: 'detail',
    on: 'sharingScreen',
    message: 'screenMessage',
    couldNot: 'Could not share your screen.',
    notReceived: SCREEN_NOT_RECEIVED,
    notSupported: SCREEN_NOT_SUPPORTED
  },
  camera: {
    bitrate: CAMERA_MAX_BITRATE,
    hint: 'motion',
    on: 'cameraOn',
    message: 'cameraMessage',
    couldNot: 'Could not turn your camera on.',
    notReceived: CAMERA_NOT_RECEIVED,
    notSupported: CAMERA_NOT_SUPPORTED
  }
} as const;

/**
 * What to tell the person when a camera would not open. The screen's picker being closed says nothing; a
 * blocked camera does. `missing` is what a camera that is not there means: none at all when turning it on,
 * no other one when turning it round.
 */
function cameraProblem(error: unknown, missing = CAMERA_NOT_FOUND): string {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return CAMERA_BLOCKED;
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return missing;
  if (name === 'NotReadableError') return CAMERA_BUSY;
  return SOURCES.camera.couldNot;
}

/** What the video side needs of the call it belongs to. */
export interface VideoHost {
  snapshot: () => CallState;
  set: (patch: Partial<CallState>) => void;
  send: (data: CallSignalData) => void;
  stillOn: (callId: string) => boolean;
  busy: () => boolean;
}

/** This device's camera and screen: opening them, putting them on the call's two video lines, and how much to send. */
export class OutgoingVideo {
  /** Whether this browser can make video lines at all, to tell "not here" from "not on their side". */
  canMakeLines = true;
  /**
   * What is being shown on each video line. The line is null until it is negotiated, and where the other
   * app has none; `request` is bumped per start and per stop, so a slow picker or camera answer cannot
   * start what the person already gave up on.
   */
  private out: Record<Source, { line: RTCRtpTransceiver | null; stream: MediaStream | null; request: number }> = {
    camera: { line: null, stream: null, request: 0 },
    screen: { line: null, stream: null, request: 0 }
  };
  /** A camera or a screen picker still opening, which a second tap gives up on. */
  private opening: Record<Source, boolean> = { camera: false, screen: false };
  /** How much of this side's pictures the other side shows; until it says, all of it. */
  private theyShow: Showing = 'full';
  /** What this side last told the other it shows. */
  private weShow: Showing | null = null;

  private readonly host: VideoHost;
  private readonly getScreen: () => Promise<MediaStream>;
  private readonly getCamera: (facing: CameraFacing) => Promise<MediaStream>;
  private readonly countCameras: () => Promise<number>;

  constructor(host: VideoHost, options: Pick<CallEngineOptions, 'getScreen' | 'getCamera' | 'countCameras'>) {
    this.host = host;
    this.getScreen = options.getScreen ?? defaultScreen;
    this.getCamera = options.getCamera ?? defaultCamera;
    this.countCameras = options.countCameras ?? defaultCountCameras;
  }

  /**
   * The two lines a camera and a shared screen go on, for the caller to put in the first offer. They carry the
   * microphone's stream id, so an app that does not know about them files their tracks with the audio's stream and
   * goes on playing the call, instead of replacing the stream it plays with a silent video one.
   */
  addLines(peer: RTCPeerConnection, mic: MediaStream | null): void {
    if (!this.canMakeLines) return;
    const line = () => peer.addTransceiver('video', { direction: 'sendrecv', streams: mic ? [mic] : [] });
    this.out.camera.line = line();
    this.out.screen.line = line();
  }

  /**
   * The caller's video lines, as the offer made them here, in its order: camera, then screen. Turned two-way, so this
   * side can show its own too. An offer without both is from an app that cannot show them.
   */
  takeOfferedLines(peer: RTCPeerConnection): void {
    if (this.out.camera.line) return;
    const lines = (peer.getTransceivers?.() ?? []).filter((candidate) => candidate.receiver.track?.kind === 'video');
    if (lines.length !== 2) return;
    for (const line of lines) line.direction = 'sendrecv';
    [this.out.camera.line, this.out.screen.line] = lines as [RTCRtpTransceiver, RTCRtpTransceiver];
  }

  toggle(source: Source): Promise<void> {
    if (this.host.snapshot()[SOURCES[source].on]) return this.stop(source);
    // Still opening: the tap means "not now", and whatever opens is let go of.
    if (this.opening[source]) {
      this.out[source].request += 1;
      this.opening[source] = false;
      return Promise.resolve();
    }
    return this.start(source);
  }

  /** One message at a time: the newest says what just happened, and an older one about the other source would hide it. */
  private say(source: Source, message: string | null): void {
    const other: Source = source === 'camera' ? 'screen' : 'camera';
    this.host.set({ [SOURCES[source].message]: message, ...(message ? { [SOURCES[other].message]: null } : {}) });
  }

  /** Stops showing a source when its track ends (the browser's "Stop sharing", a camera pulled out), unless it has been replaced since. */
  private endWith(source: Source, track: MediaStreamTrack): void {
    track.addEventListener('ended', () => {
      // A flip lets go of the old camera, and some phones end it only then: that is not the camera going away.
      if (this.out[source].stream?.getVideoTracks().includes(track)) void this.stop(source);
    });
  }

  async start(source: Source): Promise<void> {
    const config = SOURCES[source];
    const mine = this.out[source];
    const callId = this.host.snapshot().call?.id;
    if (this.host.snapshot().phase !== 'active' || !callId || this.host.snapshot()[config.on]) return;
    const line = mine.line;
    // Their answer is what says whether they can show it: only a current app turns the line two-way.
    // An older one answers receive-only, or has no line at all when it is the one who called.
    if (!line || line.currentDirection !== 'sendrecv') {
      this.say(source, this.canMakeLines ? config.notReceived : config.notSupported);
      return;
    }
    const request = ++mine.request;
    this.opening[source] = true;
    this.say(source, null);
    try {
      let stream: MediaStream;
      try {
        stream = await (source === 'screen' ? this.getScreen() : this.getCamera('user'));
      } catch (error) {
        // Closing the screen picker is an answer, not a failure; a camera that will not open always is one.
        const problem = source === 'camera' ? cameraProblem(error) : declined(error) ? null : config.couldNot;
        if (problem && source === 'screen') logger.warn('Could not share the screen', { error: errorMessage(error) });
        if (problem && request === mine.request && this.host.stillOn(callId)) this.say(source, problem);
        return;
      }

      const track = stream.getVideoTracks()[0];
      const stale =
        !this.host.stillOn(callId) ||
        this.host.snapshot().phase !== 'active' ||
        mine.line !== line ||
        request !== mine.request;
      if (stale || !track) {
        for (const t of stream.getTracks()) t.stop();
        return;
      }

      try {
        track.contentHint = config.hint;
        await line.sender.replaceTrack(track);
      } catch (error) {
        logger.warn(`Could not put the ${source} on the call`, { error: errorMessage(error) });
        for (const t of stream.getTracks()) t.stop();
        if (this.host.stillOn(callId)) this.say(source, config.couldNot);
        return;
      }

      // The call may have ended, or this given up, while the track was being put on.
      if (!this.host.stillOn(callId) || mine.line !== line || request !== mine.request) {
        for (const t of stream.getTracks()) t.stop();
        void line.sender.replaceTrack(null).catch(() => undefined);
        return;
      }
      mine.stream = stream;
      this.endWith(source, track);
      void this.applyEncoding(source);
      this.host.set({
        [config.on]: true,
        ...(source === 'camera'
          ? { localCamera: stream, cameraFacing: facingOf(track) ?? 'user', canFlipCamera: false }
          : {})
      });
      this.host.send(source === 'camera' ? { camera: true } : { screen: true });
      if (source === 'camera') void this.findOtherCamera(stream, track);
    } finally {
      if (request === mine.request) this.opening[source] = false;
    }
  }

  /**
   * Whether there is another camera to turn to. Known only once the camera is open (a browser names
   * cameras only after it has been allowed one), and only offered where the camera says which way it
   * faces: a laptop's two webcams do not, and "flipping" them would appear to do nothing.
   */
  private async findOtherCamera(stream: MediaStream, track: MediaStreamTrack): Promise<void> {
    if (facingOf(track) === null) return;
    let cameras = 0;
    try {
      cameras = await this.countCameras();
    } catch (error) {
      logger.warn('Could not count the cameras', { error: errorMessage(error) });
    }
    if (this.out.camera.stream === stream) this.host.set({ canFlipCamera: cameras > 1 });
  }

  /**
   * Turns the open camera to the other one, a phone's back camera for its front one and back, without
   * a new offer: the line swaps its track, which the far end sees as a moment's pause and a new picture.
   *
   * The camera in use is let go of first: many phones cannot have two open at once, and opening the
   * second would fail every time. When the other one will not open, the one it had is opened again,
   * so the person keeps their picture and is told why it did not turn; only when neither will open
   * is the camera off.
   */
  async flip(): Promise<void> {
    const mine = this.out.camera;
    const callId = this.host.snapshot().call?.id;
    const line = mine.line;
    const old = mine.stream;
    if (!this.host.snapshot().cameraOn || !old || !line || !callId) return;
    const was = this.host.snapshot().cameraFacing;
    const wanted: CameraFacing = was === 'user' ? 'environment' : 'user';
    const request = ++mine.request;
    // Turned off, the call ended, or another flip came after: then this one keeps nothing.
    const current = () => this.host.stillOn(callId) && mine.line === line && request === mine.request;
    const letGo = (stream: MediaStream | null) => stream?.getTracks().forEach((t) => t.stop());
    this.host.set({ cameraMessage: null });
    letGo(old);

    let stream: MediaStream | null = null;
    let problem: string | null = null;
    try {
      stream = await this.getCamera(wanted);
    } catch (error) {
      problem = cameraProblem(error, CAMERA_NO_OTHER);
    }
    if (!current()) return letGo(stream);
    let track = stream?.getVideoTracks()[0];
    // A phone with one camera hands back the same one: it is used, but nothing has turned and it must not say so.
    if (track && facingOf(track) === was) problem = CAMERA_NO_OTHER;
    if (!stream || !track) {
      try {
        stream = await this.getCamera(was);
        track = stream.getVideoTracks()[0];
      } catch (error) {
        stream = null;
        // Not even the camera it had: that, not the other one, is what the person needs to hear.
        problem = cameraProblem(error, SOURCES.camera.couldNot);
      }
      if (!current()) return letGo(stream);
    }
    if (!stream || !track) {
      await this.stop('camera');
      return this.say('camera', problem ?? SOURCES.camera.couldNot);
    }

    try {
      track.contentHint = SOURCES.camera.hint;
      await line.sender.replaceTrack(track);
    } catch (error) {
      logger.warn('Could not turn the camera', { error: errorMessage(error) });
      letGo(stream);
      if (!current()) return;
      await this.stop('camera');
      return this.say('camera', SOURCES.camera.couldNot);
    }
    if (!current()) return letGo(stream);
    mine.stream = stream;
    this.endWith('camera', track);
    void this.applyEncoding('camera');
    this.host.set({
      localCamera: stream,
      cameraFacing: facingOf(track) ?? (problem ? was : wanted),
      ...(problem === CAMERA_NO_OTHER ? { canFlipCamera: false } : {})
    });
    if (problem) this.say('camera', problem);
  }

  async stop(source: Source): Promise<void> {
    const mine = this.out[source];
    const stream = mine.stream;
    mine.request += 1;
    this.opening[source] = false;
    if (!stream) return;
    mine.stream = null;
    for (const track of stream.getTracks()) track.stop();
    await mine.line?.sender.replaceTrack(null).catch(() => undefined);
    if (!this.host.busy()) return;
    this.host.set({
      [SOURCES[source].on]: false,
      ...(source === 'camera' ? { localCamera: null, cameraFacing: 'user', canFlipCamera: false } : {})
    });
    this.host.send(source === 'camera' ? { camera: false } : { screen: false });
  }

  /**
   * How much of the camera or screen to send, by what the other person is showing of it. Video through
   * the relay is paid for by the byte, and a picture nobody sees is the most expensive kind: their call
   * minimized to the bar shows the camera as a small circle and no screen, and a locked phone shows nothing.
   */
  private async applyEncoding(source: Source): Promise<void> {
    const line = this.out[source].line;
    if (!line || !this.out[source].stream) return;
    const plan = encodingFor(source, this.theyShow);
    try {
      const parameters = line.sender.getParameters();
      parameters.encodings = parameters.encodings?.length ? parameters.encodings : [{}];
      Object.assign(parameters.encodings[0]!, plan);
      await line.sender.setParameters(parameters);
    } catch (error) {
      // Some browsers refuse before a first frame has gone: the picture is then sent as it is, not missing.
      logger.warn('Could not set how much video to send', { error: errorMessage(error) });
    }
  }

  /**
   * Tells the other device how much of its pictures this one is showing, so it sends no more than that:
   * `full` on the call screen, `small` on the minimized bar, `none` with the page hidden or the phone locked.
   * Said only when it changes.
   */
  setShowing(showing: Showing): void {
    if (this.host.snapshot().phase !== 'active' || showing === this.weShow) return;
    this.weShow = showing;
    this.host.send({ showing });
  }

  /** The other device said how much of this one's pictures it shows. */
  theirShowing(showing: Showing): void {
    this.theyShow = showing;
    void this.applyEncoding('camera');
    void this.applyEncoding('screen');
  }

  /** What this side has said it shows, as part of a signal saying everything again. */
  showingSignal(): { showing?: Showing } {
    return this.weShow ? { showing: this.weShow } : {};
  }

  /** Lets go of the camera and screen, and forgets the call they were on. */
  reset(): void {
    for (const source of ['camera', 'screen'] as const) {
      const mine = this.out[source];
      for (const track of mine.stream?.getTracks() ?? []) track.stop();
      mine.stream = null;
      mine.line = null;
      mine.request += 1;
    }
    this.opening = { camera: false, screen: false };
    this.theyShow = 'full';
    this.weShow = null;
  }
}
