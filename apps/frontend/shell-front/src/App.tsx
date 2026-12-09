import { BrowserRouter as Router } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { ToastHost } from '@visin/frontend-core';
import { createAppQueryClient } from '@visin/frontend-core/query';
import { AuthProvider } from './contexts/AuthContext';
import ShellLayout from './components/ShellLayout';
import ShellRoutes from './routes';
import { ChatProvider } from './components/chat/ChatDock';
import { ChatBackground } from './components/chat/ChatBackground';
import { ScreenCue } from './components/chat/ScreenCue';
import VisionUploads from './components/VisionUploads';
import { UpdatePrompt } from './components/UpdatePrompt';
import { ObservabilityNavigation } from './components/ObservabilityNavigation';

// The shell's own queries: the home page's. Each remote brings its own client,
// nearer its hooks than this one.
const queryClient = createAppQueryClient();

/**
 * The one page every app renders into. The menu is mounted once, here, and
 * stays mounted: moving between Vision, Labeling and Account swaps only the
 * content under it, where a separate front used to mean a full page load.
 */
function App() {
  return (
    <Router>
      <ObservabilityNavigation />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ChatProvider>
            <ShellLayout>
              <ShellRoutes />
            </ShellLayout>
            <ChatBackground />
            <ScreenCue />
            <UpdatePrompt />
            <ToastHost />
          </ChatProvider>
          <VisionUploads />
        </AuthProvider>
      </QueryClientProvider>
    </Router>
  );
}

export default App;
