/**
 * Unified Conversation Page - Real-time Voice Companion
 * 
 * Premium, minimal interface that feels like a live call with an assistant.
 * No separate modes - everything is conversational and context-aware.
 */
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useGeolocation } from '../hooks/useGeolocation';
import conversationService from '../services/conversationService';
import alertService from '../services/alert';
import WaveformAnimation from '../components/common/WaveformAnimation';

export const Conversation = () => {
  const { setCurrentPage } = useStore();
  
  // State
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [alertSent, setAlertSent] = useState(false);
  const [voiceMode, setVoiceMode] = useState(true);
  const [autoListen, setAutoListen] = useState(false);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  
  // Helper: Save session to localStorage
  const saveSessionToHistory = (sessionData) => {
    try {
      const existingSessions = localStorage.getItem('conversation_sessions');
      const sessions = existingSessions ? JSON.parse(existingSessions) : [];
      
      // Check if session already exists
      const existingIndex = sessions.findIndex(s => s.session_id === sessionData.session_id);
      
      if (existingIndex >= 0) {
        // Update existing session
        sessions[existingIndex] = { ...sessions[existingIndex], ...sessionData };
      } else {
        // Add new session
        sessions.push(sessionData);
      }
      
      localStorage.setItem('conversation_sessions', JSON.stringify(sessions));
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  };
  
  // Hooks
  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();
  const { speak, cancel: cancelSpeech, isSpeaking } = useSpeechSynthesis();
  const { getUserLocation } = useGeolocation();
  
  // Initialize session
  useEffect(() => {
    createNewSession();
  }, []);
  
  // Handle voice transcript
  useEffect(() => {
    if (transcript && voiceMode && !isLoading) {
      setInputText(transcript);
    }
  }, [transcript, voiceMode, isLoading]);
  
  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // Auto-listen after AI speaks
  useEffect(() => {
    if (autoListen && !isSpeaking && !isListening && emergencyActive) {
      setTimeout(() => {
        startListening();
      }, 500);
    }
  }, [isSpeaking, autoListen, emergencyActive]);
  
  const createNewSession = async () => {
    try {
      const result = await conversationService.createSession();
      setSessionId(result.session_id);
      
      // Initial greeting
      const greeting = "Hi, I'm your AI safety companion. How can I help you today?";
      setMessages([{
        role: 'assistant',
        content: greeting,
        timestamp: new Date(),
      }]);
      
      // Save session to history
      saveSessionToHistory({
        session_id: result.session_id,
        created_at: new Date().toISOString(),
        first_message: greeting,
        message_count: 1,
        has_emergency: false,
      });
      
      if (voiceMode) {
        speak(greeting);
      }
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };
  
  const sendMessage = async (messageText) => {
    if (!messageText.trim() || isLoading) return;
    
    setIsLoading(true);
    cancelSpeech();
    
    // Add user message
    const userMessage = {
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    
    try {
      // Get location (try, but don't fail if unavailable)
      let location = null;
      try {
        location = await getUserLocation();
      } catch (locError) {
        console.warn('Location unavailable:', locError);
      }
      
      // Send to backend
      const response = await conversationService.sendMessage(
        messageText,
        sessionId,
        location
      );
      
      // Handle emergency detection
      if (response.emergency_detected && !emergencyActive) {
        setEmergencyActive(true);
        setAutoListen(true);
      }
      
      // Handle auto-alert
      if (response.alert_triggered && !alertSent) {
        setAlertSent(true);
      }
      
      // Add assistant message
      const assistantMessage = {
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        emergency: response.emergency_detected,
        severity: response.severity,
        instructions: response.instructions,
        requires_action: response.requires_action,
      };
      setMessages(prev => [...prev, assistantMessage]);
      
      // Update session history
      saveSessionToHistory({
        session_id: sessionId,
        message_count: messages.length + 2, // +2 for user + assistant message
        has_emergency: response.emergency_detected || emergencyActive,
        last_updated: new Date().toISOString(),
        first_message: messages.length === 0 ? messageText : undefined,
      });
      
      // Speak response
      if (voiceMode) {
        speak(response.message, {
          rate: 0.9,
          clearQueue: true,
        });
      }
      
    } catch (error) {
      console.error('Send message error:', error);
      
      // Fallback message
      const fallbackMessage = {
        role: 'assistant',
        content: "I'm having trouble connecting. Please try again or call emergency services if this is urgent.",
        timestamp: new Date(),
        error: true,
      };
      setMessages(prev => [...prev, fallbackMessage]);
      
      if (voiceMode) {
        speak(fallbackMessage.content);
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      sendMessage(inputText);
    }
  };
  
  const handleVoiceSubmit = () => {
    if (isListening) {
      stopListening();
      if (inputText.trim()) {
        sendMessage(inputText);
      }
    } else {
      startListening();
    }
  };
  
  const handleSendAlert = async () => {
    try {
      let location = null;
      try {
        location = await getUserLocation();
      } catch (e) {
        console.warn('Location unavailable');
      }
      
      const response = await alertService.sendAlert('emergency', location);
      
      if (response.success) {
        setAlertSent(true);
        
        const alertMessage = {
          role: 'assistant',
          content: `Emergency alert sent to ${response.alert_details.contacts_alerted.length} contact(s). Help is on the way.`,
          timestamp: new Date(),
          alert: true,
        };
        setMessages(prev => [...prev, alertMessage]);
        
        if (voiceMode) {
          speak(alertMessage.content);
        }
      }
    } catch (error) {
      console.error('Alert failed:', error);
    }
  };
  
  const toggleVoiceMode = () => {
    const newMode = !voiceMode;
    setVoiceMode(newMode);
    
    if (!newMode) {
      stopListening();
      cancelSpeech();
      setAutoListen(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className="p-2 rounded-xl hover:bg-white/10 transition-colors"
            >
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 className="text-xl font-bold text-white">AI Companion</h1>
              <p className="text-xs text-white/50">
                {emergencyActive ? '🚨 Emergency Mode Active' : 'Ready to help'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Voice Mode Toggle */}
            <button
              onClick={toggleVoiceMode}
              className={`p-2 rounded-xl transition-all ${
                voiceMode 
                  ? 'bg-emerald-500/20 text-emerald-300' 
                  : 'bg-white/10 text-white/50'
              }`}
            >
              {voiceMode ? '🎤' : '⌨️'}
            </button>
            
            {/* Emergency Alert Button */}
            <button
              onClick={handleSendAlert}
              disabled={alertSent}
              className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                alertSent
                  ? 'bg-emerald-500/20 text-emerald-300 cursor-not-allowed'
                  : 'bg-red-500/20 text-red-300 hover:bg-red-500/30'
              }`}
            >
              {alertSent ? '✓ Alert Sent' : '🚨 Alert'}
            </button>
          </div>
        </div>
      </div>
      
      {/* Messages Container */}
      <div className="max-w-4xl mx-auto px-4 py-6 pb-32">
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`mb-4 flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-5 py-4 ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                    : message.emergency
                    ? 'bg-gradient-to-r from-red-500/20 to-orange-500/20 border-2 border-red-500/50 text-white'
                    : message.alert
                    ? 'bg-gradient-to-r from-emerald-500/20 to-green-500/20 border-2 border-emerald-500/50 text-white'
                    : 'bg-white/10 backdrop-blur-md text-white'
                }`}
              >
                {/* Emergency badge */}
                {message.emergency && (
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-red-300">
                      🚨 Emergency Detected
                    </span>
                    {message.severity && (
                      <span className="text-xs px-2 py-1 rounded-full bg-red-500/30">
                        {message.severity}
                      </span>
                    )}
                  </div>
                )}
                
                {/* Message content */}
                <p className="whitespace-pre-wrap">{message.content}</p>
                
                {/* Instructions */}
                {message.instructions && message.instructions.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {message.instructions.map((instruction, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-300 font-bold">{idx + 1}.</span>
                        <span className="text-sm">{instruction}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Timestamp */}
                <p className="text-xs mt-2 opacity-50">
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {/* Loading indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start mb-4"
          >
            <div className="bg-white/10 backdrop-blur-md rounded-2xl px-5 py-4">
              <WaveformAnimation />
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-black/40 backdrop-blur-xl border-t border-white/10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <form onSubmit={handleTextSubmit} className="flex items-center gap-3">
            {/* Voice Button */}
            {voiceMode && (
              <button
                type="button"
                onClick={handleVoiceSubmit}
                className={`flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                  isListening
                    ? 'bg-gradient-to-r from-red-500 to-pink-500 animate-pulse'
                    : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:scale-105'
                } shadow-lg`}
              >
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" />
                </svg>
              </button>
            )}
            
            {/* Text Input */}
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                voiceMode 
                  ? (isListening ? "Listening..." : "Tap mic or type here...")
                  : "Type your message..."
              }
              disabled={isLoading}
              className="flex-1 bg-white/10 backdrop-blur-md text-white placeholder-white/40 px-5 py-4 rounded-2xl border border-white/20 focus:border-white/40 focus:outline-none transition-all"
            />
            
            {/* Send Button */}
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="flex-shrink-0 w-14 h-14 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center shadow-lg transition-all"
            >
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
          
          {/* Status indicators */}
          <div className="flex items-center gap-4 mt-3 text-xs text-white/40">
            {isSpeaking && (
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Speaking...
              </span>
            )}
            {isListening && (
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
                Listening...
              </span>
            )}
            {emergencyActive && autoListen && (
              <span className="text-red-300">🚨 Auto-listening enabled</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Conversation;
