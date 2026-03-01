/**
 * Main App Component with Page Routing
 */
import { AnimatePresence } from 'framer-motion';
import useStore from './store/useStore';
import { Dashboard } from './pages/Dashboard';
import { Conversation } from './pages/Conversation';
import { ChatLog } from './pages/ChatLog';
import { EmergencyModeAdaptive } from './pages/EmergencyModeAdaptive';
import { AIChat } from './pages/AIChat';
import { UserProfile } from './pages/UserProfile';
import { OfflineIndicator } from './components/common/OfflineIndicator';

function App() {
  const { currentPage } = useStore();

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard key="dashboard" />;
      case 'conversation':
        return <Conversation key="conversation" />;
      case 'chat-log':
        return <ChatLog key="chat-log" />;
      case 'emergency':
        return <EmergencyModeAdaptive key="emergency" />;
      case 'chat':
        return <AIChat key="chat" />;
      case 'profile':
        return <UserProfile key="profile" />;
      default:
        return <Dashboard key="dashboard" />;
    }
  };

  return (
    <div className="app">
      {/* Global Offline Indicator */}
      <OfflineIndicator />
      
      <AnimatePresence mode="wait">
        {renderPage()}
      </AnimatePresence>
    </div>
  );
}

export default App;
