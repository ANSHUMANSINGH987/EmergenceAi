/**
 * Chat Log Page - Display conversation history
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';
import conversationService from '../services/conversationService';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const ChatLog = () => {
  const { setCurrentPage } = useStore();
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionDetails, setSessionDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load session list from localStorage
  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = () => {
    try {
      const storedSessions = localStorage.getItem('conversation_sessions');
      if (storedSessions) {
        const parsed = JSON.parse(storedSessions);
        // Sort by date, newest first
        const sorted = parsed.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setSessions(sorted);
      }
    } catch (err) {
      console.error('Error loading sessions:', err);
      setError('Failed to load conversation history');
    }
  };

  const loadSessionDetails = async (sessionId) => {
    setIsLoading(true);
    setError(null);
    try {
      const details = await conversationService.getSession(sessionId);
      setSessionDetails(details);
      setSelectedSession(sessionId);
    } catch (err) {
      console.error('Error loading session details:', err);
      setError('Failed to load conversation details');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear all chat history? This cannot be undone.')) {
      localStorage.removeItem('conversation_sessions');
      setSessions([]);
      setSelectedSession(null);
      setSessionDetails(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">💬 Chat History</h1>
              <p className="text-sm text-gray-600">View your previous conversations</p>
            </div>
          </div>
          {sessions.length > 0 && (
            <button
              onClick={clearHistory}
              className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
            >
              Clear All History
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {sessions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="text-6xl mb-4">💭</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">No conversations yet</h2>
            <p className="text-gray-600 mb-6">
              Start chatting with the AI Companion to see your conversation history here
            </p>
            <button
              onClick={() => setCurrentPage('conversation')}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
            >
              Start Conversation
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Session List */}
            <div className="lg:col-span-1 space-y-3">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Sessions ({sessions.length})</h2>
              <div className="space-y-2 max-h-[70vh] overflow-y-auto">
                {sessions.map((session) => (
                  <motion.button
                    key={session.session_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => loadSessionDetails(session.session_id)}
                    className={`w-full text-left p-4 rounded-xl transition-all ${
                      selectedSession === session.session_id
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                        : 'bg-white hover:bg-gray-50 text-gray-800'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-sm font-semibold">
                        {session.has_emergency ? '🚨 Emergency' : '💬 Chat'}
                      </span>
                      <span className="text-xs opacity-75">
                        {session.message_count || 0} messages
                      </span>
                    </div>
                    <p className="text-xs opacity-90 mb-1 line-clamp-2">
                      {session.first_message || 'No messages'}
                    </p>
                    <p className="text-xs opacity-75">
                      {formatDate(session.created_at)}
                    </p>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Session Details */}
            <div className="lg:col-span-2">
              {isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <LoadingSpinner />
                </div>
              ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                  <p className="text-red-600">{error}</p>
                </div>
              ) : sessionDetails ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl shadow-lg p-6 max-h-[70vh] overflow-y-auto"
                >
                  <div className="mb-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                      Session Details
                    </h2>
                    <p className="text-sm text-gray-600">
                      Started: {formatDate(sessionDetails.created_at)}
                    </p>
                    {sessionDetails.context?.emergency_active && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm font-semibold text-red-800">
                          🚨 Emergency Detected: {sessionDetails.context.emergency_type || 'Unknown'}
                        </p>
                        <p className="text-xs text-red-600 mt-1">
                          Severity: {sessionDetails.context.severity || 'Unknown'}
                        </p>
                        {sessionDetails.context.alert_sent && (
                          <p className="text-xs text-green-600 mt-1">
                            ✓ Alert sent to emergency contacts
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Messages */}
                  <div className="space-y-4">
                    {sessionDetails.messages && sessionDetails.messages.length > 0 ? (
                      sessionDetails.messages.map((msg, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] p-4 rounded-2xl ${
                              msg.role === 'user'
                                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                                : msg.is_emergency
                                ? 'bg-red-50 border-2 border-red-300 text-gray-900'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                            {msg.timestamp && (
                              <p className="text-xs opacity-75 mt-2">
                                {new Date(msg.timestamp).toLocaleTimeString()}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <p className="text-center text-gray-500">No messages in this session</p>
                    )}
                  </div>
                </motion.div>
              ) : (
                <div className="bg-gray-50 rounded-xl p-12 text-center">
                  <p className="text-gray-600">Select a session to view details</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatLog;
