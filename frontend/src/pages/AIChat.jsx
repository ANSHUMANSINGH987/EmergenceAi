/**
 * AI Chat Page - Modern Chat Interface with Voice
 */
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';
import { chatService } from '../services/chatService';
import { TypingIndicator } from '../components/chat/TypingIndicator';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';

export const AIChat = () => {
  const {
    messages,
    isLoading,
    error,
    transcript,
    isListening,
    setCurrentPage,
    addMessage,
    clearMessages,
    setLoading,
    clearError,
    setTranscript,
  } = useStore();

  const [inputText, setInputText] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const messagesEndRef = useRef(null);
  const { startListening, stopListening, isSupported } = useSpeechRecognition();
  const { speak, cancel: cancelSpeech } = useSpeechSynthesis();

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle voice transcript
  useEffect(() => {
    if (transcript && !isListening) {
      handleSendMessage(transcript);
      setTranscript('');
    }
  }, [transcript, isListening]);

  // Speak AI responses if voice enabled
  useEffect(() => {
    if (voiceEnabled && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.type === 'assistant') {
        speak(lastMessage.text, { rate: 0.9 });
      }
    }
  }, [messages, voiceEnabled]);

  // Cleanup
  useEffect(() => {
    return () => {
      stopListening();
      cancelSpeech();
    };
  }, []);

  const handleSendMessage = async (message) => {
    if (!message.trim()) return;

    // Stop listening if active
    if (isListening) stopListening();

    // Add user message
    addMessage({ type: 'user', text: message });
    setInputText('');

    setLoading(true);
    try {
      // Get response
      const response = await chatService.sendMessage(message);

      // Add AI response
      addMessage({ type: 'assistant', text: response.response });

      // Add steps if available
      if (response.steps && response.steps.length > 0) {
        addMessage({ type: 'steps', steps: response.steps });
      }

      // Add warning if available
      if (response.warning) {
        addMessage({ type: 'warning', text: response.warning });
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage = "I'm having trouble connecting right now. Could you try again?";
      addMessage({ 
        type: 'assistant', 
        text: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      handleSendMessage(inputText);
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled(!voiceEnabled);
    if (!voiceEnabled) {
      cancelSpeech();
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening(false);
    }
  };

  const handleBack = () => {
    stopListening();
    cancelSpeech();
    clearMessages();
    setCurrentPage('dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex flex-col relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-20 w-72 h-72 bg-blue-300/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md"
          >
            <div className="bg-orange-500 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-sm font-medium">{error}</p>
              <button
                onClick={clearError}
                className="ml-2 text-white hover:text-orange-100"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/70 backdrop-blur-md border-b border-gray-200/50 shadow-sm sticky top-0 z-10"
      >
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.button
            whileHover={{ x: -5 }}
            onClick={handleBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Back</span>
          </motion.button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
              <span className="text-white text-xl">💬</span>
            </div>
            <div className="text-left">
              <h2 className="text-lg font-semibold text-gray-900">AI Assistant</h2>
              <p className="text-xs text-gray-500">Ask me anything</p>
            </div>
          </div>

          {/* Voice Toggle */}
          <button
            onClick={toggleVoice}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              voiceEnabled
                ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
            title={voiceEnabled ? 'Voice responses ON' : 'Voice responses OFF'}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          </button>
        </div>
      </motion.header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-8 relative z-10">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 ? (
            /* Empty State */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="text-7xl mb-6"
              >
                🤖
              </motion.div>
              <h3 className="text-4xl font-bold text-gray-900 mb-4">
                How can I help you today?
              </h3>
              <p className="text-gray-600 max-w-md mx-auto text-lg mb-8">
                Ask me anything about health, safety, or wellbeing. You can type or use voice!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-lg mx-auto">
                {[
                  { icon: '🏥', text: 'Find nearby hospitals' },
                  { icon: '💊', text: 'Medication questions' },
                  { icon: '🧘', text: 'Wellness tips' },
                  { icon: '🚨', text: 'Emergency guidance' },
                ].map((suggestion, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    onClick={() => handleSendMessage(suggestion.text)}
                    className="px-4 py-3 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-300 hover:border-gray-400 hover:shadow-md transition-all text-left"
                  >
                    <span className="text-2xl mr-2">{suggestion.icon}</span>
                    <span className="text-gray-700 font-medium">{suggestion.text}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            /* Messages */
            <AnimatePresence mode="popLayout">
              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.type === 'user' ? (
                    /* User Message */
                    <div className="flex items-end gap-3 max-w-lg">
                      <div className="bg-gradient-to-br from-purple-500 to-blue-500 text-white rounded-3xl rounded-br-md px-6 py-4 shadow-lg">
                        <p className="text-base leading-relaxed">{message.text}</p>
                      </div>
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center shadow-md">
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                    </div>
                  ) : message.type === 'assistant' ? (
                    /* AI Message */
                    <div className="flex items-end gap-3 max-w-lg">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-teal-400 flex items-center justify-center shadow-md">
                        <span className="text-xl">🤖</span>
                      </div>
                      <div className="bg-white/90 backdrop-blur-sm rounded-3xl rounded-bl-md px-6 py-4 shadow-lg border border-gray-200">
                        <p className="text-base leading-relaxed text-gray-800">{message.text}</p>
                      </div>
                    </div>
                  ) : message.type === 'steps' ? (
                    /* Steps Card */
                    <div className="w-full max-w-lg ml-13">
                      <div className="bg-white/90 backdrop-blur-sm border border-blue-200 rounded-3xl p-6 shadow-lg">
                        <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <span className="text-xl">📋</span> Suggested Steps
                        </h4>
                        <ol className="space-y-3">
                          {message.steps.map((step, i) => (
                            <li key={i} className="flex gap-3">
                              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-500 text-white text-sm flex items-center justify-center font-bold shadow">
                                {i + 1}
                              </span>
                              <span className="text-gray-700 pt-1">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  ) : message.type === 'warning' ? (
                    /* Warning Card */
                    <div className="w-full max-w-lg ml-13">
                      <div className="bg-orange-50 border border-orange-300 rounded-3xl p-6 shadow-lg">
                        <h4 className="font-bold text-orange-900 mb-2 flex items-center gap-2">
                          <span className="text-xl">⚠️</span> Important Notice
                        </h4>
                        <p className="text-orange-800">{message.text}</p>
                      </div>
                    </div>
                  ) : null}
                </motion.div>
              ))}
            </AnimatePresence>
          )}

          {/* Typing Indicator */}
          {isLoading && (
            <div className="flex items-end gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-teal-400 flex items-center justify-center shadow-md">
                <span className="text-xl">🤖</span>
              </div>
              <TypingIndicator />
            </div>
          )}

          {/* Voice transcript display */}
          {isListening && transcript && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-end"
            >
              <div className="max-w-lg px-6 py-4 bg-purple-100 border border-purple-300 rounded-3xl rounded-br-md shadow-lg">
                <p className="text-sm text-purple-700 mb-1 font-semibold">🎤 Listening...</p>
                <p className="text-gray-700 italic">"{transcript}"</p>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white/70 backdrop-blur-md border-t border-gray-200/50 sticky bottom-0 relative z-10">
        <div className="max-w-3xl mx-auto px-6 py-5">
          {/* Input Form */}
          <form onSubmit={handleSubmit} className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isListening ? "🎤 Listening..." : "Type your message or use voice..."}
                className="w-full px-6 py-4 bg-white border-2 border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-base shadow-sm"
                disabled={isLoading || isListening}
              />
            </div>

            {/* Mic Button */}
            {isSupported() && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleMicClick}
                disabled={isLoading}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all ${
                  isListening
                    ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                    : 'bg-gradient-to-br from-purple-500 to-blue-500 hover:shadow-xl'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  {isListening ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  )}
                </svg>
              </motion.button>
            )}

            {/* Send Button */}
            <motion.button
              type="submit"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={!inputText.trim() || isLoading || isListening}
              className="w-14 h-14 bg-gradient-to-br from-green-500 to-teal-500 text-white rounded-2xl transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-xl shadow-lg"
            >
              <svg className="w-6 h-6 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </motion.button>
          </form>

          {/* Helper Text */}
          {isListening && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-sm text-purple-600 mt-3 font-medium"
            >
              🎤 Listening... Click mic again to stop
            </motion.p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIChat;
