import type { CallPerson, CallSignalData, CallView, IceConfig } from '../types/call';

export type CallPhase = 'idle' | 'outgoing' | 'incoming' | 'connecting' | 'active' | 'ended';

export interface CallState {
  phase: CallPhase;
  call: CallView | null;
  /** The other person, for the screen. Known before the server answers, from the thread. */
  peer: CallPerson | null;
  muted: boolean;
  /** The microphone the call is using, as the browser names it. Null before one is open. */
  micDeviceId: string | null;
  /** Connected before, lost it, trying again. */
  reconnecting: boolean;
  /** When the audio first connected; the timer counts from here. */
  connectedAt: number | null;
  /** What the "ended" screen says. */
  message: string | null;
  remoteStream: MediaStream | null;
  /** This device is showing its screen to the other person. */
  sharingScreen: boolean;
  /** The other person is showing theirs; `remoteScreen` is what to draw. */
  remoteSharing: boolean;
  /** The other person's screen, as video only: the sound is `remoteStream`'s. */
  remoteScreen: MediaStream | null;
  /** Why a share did not start or could not go on, for the screen to say. */
  screenMessage: string | null;
  /** This device's camera is on and being shown to the other person. */
  cameraOn: boolean;
  /** The other person's camera is on; `remoteCameraStream` is what to draw. */
  remoteCamera: boolean;
  /** Their camera, as video only: the sound is `remoteStream`'s. */
  remoteCameraStream: MediaStream | null;
  /** This device's own camera, for the person to see themselves. */
  localCamera: MediaStream | null;
  /** Why the camera did not come on, for the screen to say. */
  cameraMessage: string | null;
  /** Which way the open camera faces: a phone's front one (`user`) or its back one. Mirrored only when it faces the person. */
  cameraFacing: CameraFacing;
  /** This device has another camera to turn to: a phone with two, not a laptop whose cameras do not say which way they face. */
  canFlipCamera: boolean;
}

export type CameraFacing = 'user' | 'environment';

export const IDLE: CallState = {
  phase: 'idle',
  call: null,
  peer: null,
  muted: false,
  micDeviceId: null,
  reconnecting: false,
  connectedAt: null,
  message: null,
  remoteStream: null,
  sharingScreen: false,
  remoteSharing: false,
  remoteScreen: null,
  screenMessage: null,
  cameraOn: false,
  remoteCamera: false,
  remoteCameraStream: null,
  localCamera: null,
  cameraMessage: null,
  cameraFacing: 'user',
  canFlipCamera: false
};

export interface CallApi {
  iceServers(): Promise<IceConfig>;
  currentCall(): Promise<CallView | null>;
  startCall(conversationId: string, deviceId: string): Promise<CallView>;
  acceptCall(callId: string, deviceId: string): Promise<CallView>;
  declineCall(callId: string): Promise<void>;
  endCall(callId: string): Promise<void>;
  sendSignal(callId: string, deviceId: string, data: CallSignalData): Promise<void>;
}

export interface CallEngineOptions {
  api: CallApi;
  /** This tab. Made up per page load. */
  deviceId: string;
  userId: string;
  onChange: (state: CallState) => void;
  createPeer?: (config: RTCConfiguration) => RTCPeerConnection;
  getMicrophone?: (deviceId: string | null) => Promise<MediaStream>;
  /** Asks the person which screen to show. Called straight from their tap, as the browser requires. */
  getScreen?: () => Promise<MediaStream>;
  /** Opens the camera. No tap is needed for it once the browser has been allowed, but the person's choice starts it. */
  getCamera?: (facing: CameraFacing) => Promise<MediaStream>;
  /** How many cameras this device has, to know whether there is another to turn to. */
  countCameras?: () => Promise<number>;
  /** How long the "Call ended" screen stays. */
  lingerMs?: number;
  /** How long a call may take to connect before it is given up on. */
  connectTimeoutMs?: number;
  /** How long a dropped connection may try to recover. */
  recoverTimeoutMs?: number;
  /** The microphone this device was told to use, asked for each time one is opened. */
  preferredMicrophone?: () => string | null;
}
