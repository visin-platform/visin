import { ConfigProvider } from '../config/ConfigProvider';
import { usePageTitle } from '@visin/frontend-core';
import { AuthProvider } from '../contexts/AuthContext';
import Chat from '../pages/ChatPage';
export default function RemoteApp({ standalone = false }: { standalone?: boolean }) {
  usePageTitle('Chat · Visin');
  const chat = <Chat />;
  return (
    <ConfigProvider>
      <AuthProvider>{standalone ? <main aria-label="Chat">{chat}</main> : chat}</AuthProvider>
    </ConfigProvider>
  );
}
