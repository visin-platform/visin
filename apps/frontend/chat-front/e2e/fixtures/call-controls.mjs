import { createElement, useState } from 'react';
import { VisinThemeProvider } from '@visin/frontend-core';
import { CallScreen } from '../../src/components/call/CallScreen';
import { IDLE } from '../../src/calls/callEngine';

const canvas = document.createElement('canvas');
canvas.width = 160;
canvas.height = 90;
canvas.getContext('2d')?.fillRect(0, 0, canvas.width, canvas.height);
const remoteCameraStream = canvas.captureStream(1);

export function Fixture() {
  const [call, setCall] = useState(IDLE);
  return createElement(
    VisinThemeProvider,
    null,
    createElement(
      'button',
      {
        type: 'button',
        onClick: () =>
          setCall({
            ...IDLE,
            phase: 'active',
            connectedAt: Date.now(),
            remoteCamera: true,
            remoteCameraStream,
            peer: { userId: 'peer', name: 'Researcher', picture: null }
          })
      },
      'Open test call'
    ),
    createElement(CallScreen, {
      state: call,
      onAccept: () => {},
      onDecline: () => {},
      onHangUp: () => setCall(IDLE),
      onToggleMute: () => setCall((previous) => ({ ...previous, muted: !previous.muted })),
      onToggleCamera: () => setCall((previous) => ({ ...previous, cameraOn: !previous.cameraOn })),
      onDismiss: () => setCall(IDLE)
    })
  );
}
