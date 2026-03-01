/**
 * Dashboard - Modern AI Assistant Design
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';
import { NearbyServices } from '../components/emergency/NearbyServices';
import { getProfile } from '../services/profileService';
import { FloatingMicButton } from '../components/common/FloatingMicButton';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

export const Dashboard = () => {
  const { setCurrentPage, transcript, setTranscript, isListening } = useStore();
  const [showNearbyServices, setShowNearbyServices] = useState(false);
  const [userName, setUserName] = useState(null);
  const { startListening, isSupported } = useSpeechRecognition();

  useEffect(() => {
    loadUserName();
  }, []);

  // Handle voice input for quick actions
  useEffect(() => {
    if (transcript && !isListening) {
      const lower = transcript.toLowerCase();
      if (lower.includes('emergency') || lower.includes('help') || lower.includes('chat') || lower.includes('ask') || lower.includes('talk')) {
        setCurrentPage('conversation');
      } else if (lower.includes('nearby') || lower.includes('hospital')) {
        setShowNearbyServices(true);
      }
      setTranscript('');
    }
  }, [transcript, isListening, setCurrentPage, setTranscript]);

  const loadUserName = async () => {
    try {
      const response = await getProfile();
      if (response.exists && response.profile?.name) {
        setUserName(response.profile.name);
      }
    } catch (error) {
      console.error('Error loading user name:', error);
    }
  };

  const cards = [
    {
      id: 'conversation',
      title: 'AI Companion',
      description: 'Voice-first assistant that listens, guides, and responds in real-time',
      icon: '🎙️',
      gradient: 'from-blue-500 to-purple-500',
      bgColor: 'bg-blue-50',
    },
    {
      id: 'services',
      title: 'Find Nearby Help',
      description: 'Hospitals, pharmacies, and emergency services near you',
      icon: '📍',
      gradient: 'from-green-500 to-teal-500',
      bgColor: 'bg-green-50',
    },
    {
      id: 'chat-log',
      title: 'Chat History',
      description: 'View all your previous conversations and emergency interactions',
      icon: '💬',
      gradient: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-50',
    },
  ];

  const handleCardClick = (cardId) => {
    if (cardId === 'services') {
      setShowNearbyServices(true);
    } else if (cardId === 'conversation') {
      setCurrentPage('conversation');
    } else if (cardId === 'chat-log') {
      setCurrentPage('chat-log');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-64 h-64 bg-purple-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-80 h-80 bg-blue-200/30 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full h-full">
        {/* Header Bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between px-8 py-6 bg-white/70 backdrop-blur-md border-b border-gray-200/50"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
              <span className="text-white text-xl">🤖</span>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Emergence AI</h2>
              <p className="text-xs text-gray-500">Your Safety Companion</p>
            </div>
          </div>

          <button
            onClick={() => setCurrentPage('profile')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-white/80 rounded-lg transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Profile
          </button>
        </motion.div>

        {/* Main Content */}
        <div className="max-w-5xl mx-auto px-8 py-12">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center justify-center mb-6">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="text-6xl"
              >
                👋
              </motion.div>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4 leading-tight">
              Hi{userName ? ` ${userName.split(' ')[0]}` : ''}, Ready to<br />
              Stay Safe & Healthy?
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choose how I can help you today. Voice assistance available!
            </p>
          </motion.div>

          {/* Feature Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
          >
            {cards.map((card, index) => (
              <motion.button
                key={card.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ scale: 1.03, y: -5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCardClick(card.id)}
                className={`${card.bgColor} rounded-3xl p-8 text-left shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-gray-900`}
              >
                {/* Icon */}
                <div className={`w-16 h-16 bg-gradient-to-br ${card.gradient} rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-lg`}>
                  {card.icon}
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  {card.title}
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  {card.description}
                </p>

                {/* Arrow */}
                <div className="flex items-center text-gray-900 font-semibold text-sm">
                  <span>Get Started</span>
                  <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </motion.button>
            ))}
          </motion.div>

          {/* Voice Input Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/80 backdrop-blur-md rounded-3xl p-8 shadow-xl border border-gray-200/50"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  🎤 Try Voice Commands
                </h3>
                <p className="text-gray-600 text-sm">
                  Say "Talk", "Help", "Emergency", or "Find nearby hospital"
                </p>
                {transcript && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-3 px-4 py-2 bg-blue-50 rounded-lg border border-blue-200"
                  >
                    <p className="text-sm text-blue-900">
                      <span className="font-semibold">You said:</span> "{transcript}"
                    </p>
                  </motion.div>
                )}
              </div>

              {isSupported() && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => startListening(false)}
                  disabled={isListening}
                  className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all ${
                    isListening
                      ? 'bg-red-500 animate-pulse'
                      : 'bg-gradient-to-br from-purple-500 to-blue-500 hover:shadow-xl'
                  }`}
                >
                  <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </motion.button>
              )}
            </div>
          </motion.div>

          {/* Footer Note */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 text-center"
          >
            <p className="text-sm text-gray-500 leading-relaxed">
              ⚠️ This app provides guidance and support.<br />
              For life-threatening emergencies, call your local emergency services immediately.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Nearby Services Modal */}
      <AnimatePresence>
        {showNearbyServices && (
          <NearbyServices onClose={() => setShowNearbyServices(false)} />
        )}
      </AnimatePresence>

      {/* Floating Mic Button */}
      {isSupported() && !isListening && (
        <FloatingMicButton continuousMode={false} />
      )}
    </div>
  );
};

export default Dashboard;
