/**
 * Emergency Mode Page - Adaptive Decision Tree System
 */
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useGeolocation } from '../hooks/useGeolocation';
import emergencyService from '../services/emergencyService';
import alertService from '../services/alert';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { FloatingMicButton } from '../components/common/FloatingMicButton';
import WaveformAnimation from '../components/common/WaveformAnimation';
import { QuestionCard } from '../components/emergency/QuestionCard';
import { ActionCard } from '../components/emergency/ActionCard';

export const EmergencyMode = () => {
  const {
    transcript,
    isListening,
    isSpeaking,
    isLoading,
    error,
    setCurrentPage,
    setLoading,
    setTranscript,
    clearError,
    alertSent,
    setAlertSent,
    emergencyType,
    emergencySteps,
    currentStepIndex,
    calmingMessage,
    setEmergencyData,
    nextStep,
    previousStep,
    resetEmergency,
  } = useStore();

  // Local state
  const [alertDetails, setAlertDetails] = useState(null);
  const [inputMode, setInputMode] = useState('voice');
  const [textInput, setTextInput] = useState('');
  const [continuousListening, setContinuousListening] = useState(false);
  const hasClassifiedRef = useRef(false);
  
  const { startListening, stopListening, isSupported: isSpeechSupported } = useSpeechRecognition();
  const { speak, cancel: cancelSpeech } = useSpeechSynthesis();
  const { getUserLocation } = useGeolocation();

  // Auto-start continuous listening in emergency if voice is preferred
  useEffect(() => {
    if (emergencySteps.length > 0 && inputMode === 'voice' && !continuousListening && isSpeechSupported()) {
      setContinuousListening(true);
      startListening(true); // continuous mode
    }
  }, [emergencySteps, inputMode, isSpeechSupported]);

  // Handle transcript for initial classification
  useEffect(() => {
    if (transcript && !isListening && !isLoading && emergencySteps.length === 0 && !hasClassifiedRef.current) {
      hasClassifiedRef.current = true;
      handleSubmitInput(transcript);
      setTranscript('');
    }
  }, [transcript, isListening, isLoading, emergencySteps]);

  // Clear errors after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        clearError();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
      cancelSpeech();
    };
  }, [stopListening, cancelSpeech]);

  const handleSubmitInput = async (input) => {
    if (!input.trim()) return;

    setLoading(true);
    try {
      const response = await emergencyService.classifyEmergency(input);
      setEmergencyData(response);

      if (response.calming_message) {
        speak(response.calming_message, { 
          rate: 0.85,
          clearQueue: true,
          onEnd: () => {
            // Speak first step after calming message
            if (response.steps && response.steps.length > 0) {
              setTimeout(() => {
                speak(`Step 1: ${response.steps[0]}`, { rate: 0.85 });
              }, 500);
            }
          }
        });
      }
    } catch (error) {
      console.error('Failed to classify emergency:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (textInput.trim()) {
      handleSubmitInput(textInput);
      setTextInput('');
    }
  };

  const handleNext = () => {
    cancelSpeech();
    nextStep();
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < emergencySteps.length) {
      speak(`Step ${nextIndex + 1}: ${emergencySteps[nextIndex]}`, { 
        rate: 0.85,
        clearQueue: true 
      });
    }
  };

  const handlePrevious = () => {
    cancelSpeech();
    previousStep();
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      speak(`Step ${prevIndex + 1}: ${emergencySteps[prevIndex]}`, { 
        rate: 0.85,
        clearQueue: true 
      });
    }
  };

  const handleRepeatStep = () => {
    const currentStep = emergencySteps[currentStepIndex];
    if (currentStep) {
      speak(`Step ${currentStepIndex + 1}: ${currentStep}`, { 
        rate: 0.85,
        clearQueue: true 
      });
    }
  };

  const handleSendAlert = async () => {
    setLoading(true);
    try {
      // Try to get location, but continue without it if permission denied
      let location = null;
      try {
        location = await getUserLocation();
        console.log('📍 Location obtained:', location);
      } catch (locError) {
        console.warn('⚠️ Location not available, sending alert without location:', locError.message);
        // Continue without location - alert will still be sent
      }

      console.log('📤 Sending alert to backend...', { emergencyType, location });
      const response = await alertService.sendAlert(emergencyType, location);
      console.log('✅ Alert response received:', response);
      
      if (response.success) {
        setAlertSent(true);
        setAlertDetails(response.alert_details);
        
        const locationMsg = location 
          ? 'Alert sent successfully. Help is on the way. Your location has been shared.' 
          : 'Alert sent successfully. Help is on the way.';
        
        speak(locationMsg, { 
          rate: 0.9,
          clearQueue: true 
        });
      } else {
        throw new Error(response.message || 'Failed to send alert');
      }
    } catch (error) {
      console.error('❌ Failed to send alert:', error);
      setError(error.message || 'Unable to send alert. Please call 911 directly.');
      speak('Unable to send alert. Please call emergency services directly.', {
        rate: 0.9,
        clearQueue: true
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    stopListening();
    cancelSpeech();
    resetEmergency();
    hasClassifiedRef.current = false;
    setContinuousListening(false);
    setCurrentPage('dashboard');
  };

  const toggleInputMode = (mode) => {
    setInputMode(mode);
    if (mode === 'voice' && emergencySteps.length === 0) {
      // Reset classification flag when switching to voice
      hasClassifiedRef.current = false;
    }
    if (mode === 'text') {
      stopListening();
      setContinuousListening(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-emergency-900 overflow-y-auto">
      <div className="min-h-screen flex flex-col">
        {/* Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-md"
            >
              <div className="bg-orange-500 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-sm font-medium flex-1">{error}</p>
                <button
                  onClick={clearError}
                  className="text-white hover:text-orange-100"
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
        <div className="absolute top-0 left-0 right-0 p-6 z-10">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ x: -5 }}
            onClick={handleBack}
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Back to Safety</span>
          </motion.button>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex items-center justify-center px-6 py-20">
          <div className="w-full max-w-4xl">
            {emergencySteps.length === 0 ? (
              /* Initial Input Screen */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center"
              >
                {/* Calming Message */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mb-12"
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.05, 1],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="inline-block mb-8"
                  >
                    <div className="w-24 h-24 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                      <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </div>
                  </motion.div>

                  <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                    Stay calm.<br />I'm with you.
                  </h1>
                  <p className="text-xl lg:text-2xl text-white/80 max-w-2xl mx-auto leading-relaxed font-light">
                    Take a deep breath. Tell me what's happening, and I'll guide you through this.
                  </p>
                </motion.div>

                {/* Input Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl"
                >
                  <div className="flex gap-2 mb-6">
                    <button
                      onClick={() => toggleInputMode('voice')}
                      disabled={!isSpeechSupported()}
                      className={`
                        flex-1 px-4 py-3 rounded-xl font-medium transition-all
                        ${inputMode === 'voice'
                          ? 'bg-white text-slate-900 shadow-lg'
                          : 'bg-white/10 text-white hover:bg-white/20'
                        }
                        ${!isSpeechSupported() ? 'opacity-40 cursor-not-allowed' : ''}
                      `}
                    >
                      🎤 Voice
                    </button>
                    <button
                      onClick={() => toggleInputMode('text')}
                      className={`
                        flex-1 px-4 py-3 rounded-xl font-medium transition-all
                        ${inputMode === 'text'
                          ? 'bg-white text-slate-900 shadow-lg'
                          : 'bg-white/10 text-white hover:bg-white/20'
                        }
                      `}
                    >
                      ⌨️ Text
                    </button>
                  </div>

                  {inputMode === 'text' ? (
                    <form onSubmit={handleTextSubmit}>
                      <input
                        type="text"
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder="Describe what's happening..."
                        className="w-full px-6 py-4 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 mb-4"
                        autoFocus
                      />
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full px-6 py-4 bg-emergency-500 hover:bg-emergency-600 text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
                      >
                        Get Help Now
                      </button>
                    </form>
                  ) : (
                    <div className="py-8">
                      {isListening ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="space-y-6"
                        >
                          <div className="flex flex-col items-center gap-4">
                            <motion.div
                              animate={{ scale: [1, 1.05, 1] }}
                              transition={{ repeat: Infinity, duration: 1.5 }}
                              className="w-20 h-20 rounded-full bg-emergency-500/20 border-2 border-emergency-500 flex items-center justify-center"
                            >
                              <WaveformAnimation isActive={true} barCount={5} color="emergency" />
                            </motion.div>
                            <p className="text-2xl font-semibold text-white">Listening...</p>
                          </div>
                          {transcript && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="bg-white/10 rounded-2xl p-4 border border-white/20"
                            >
                              <p className="text-lg text-white italic">"{transcript}"</p>
                            </motion.div>
                          )}
                          <p className="text-sm text-white/60">
                            Speak naturally. I'm here to help.
                          </p>
                        </motion.div>
                      ) : (
                        <div className="space-y-4">
                          <svg className="w-16 h-16 mx-auto text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                          </svg>
                          <p className="text-white/70">
                            Click the microphone button below to start
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {isLoading && (
                    <div className="flex items-center justify-center py-6 gap-3">
                      <LoadingSpinner size="md" />
                      <span className="text-white">Analyzing...</span>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            ) : (
              /* Steps Display */
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                {/* Emergency Badge */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center"
                >
                  <div className="inline-flex items-center gap-3 px-6 py-3 bg-emergency-500/20 backdrop-blur-sm rounded-full border border-emergency-500/30">
                    <div className="w-2 h-2 rounded-full bg-emergency-500 animate-pulse" />
                    <span className="font-bold text-white uppercase tracking-wider">
                      {emergencyType.replace('_', ' ')}
                    </span>
                  </div>
                </motion.div>

                {/* Calming Message */}
                {calmingMessage && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-r from-primary-500/20 to-blue-500/20 backdrop-blur-sm rounded-2xl p-8 border border-white/20"
                  >
                    <p className="text-2xl lg:text-3xl text-white leading-relaxed text-center font-light">
                      💙 {calmingMessage}
                    </p>
                  </motion.div>
                )}

                {/* Progress */}
                <div className="flex items-center justify-center gap-2">
                  {emergencySteps.map((_, index) => (
                    <motion.div
                      key={index}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={`
                        h-1.5 rounded-full transition-all duration-300
                        ${index === currentStepIndex
                          ? 'w-12 bg-primary-500'
                          : index < currentStepIndex
                          ? 'w-8 bg-white/50'
                          : 'w-6 bg-white/20'
                        }
                      `}
                    />
                  ))}
                </div>

                {/* Current Step */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStepIndex}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.4 }}
                    className="bg-white/10 backdrop-blur-xl rounded-3xl p-10 border border-white/20 shadow-2xl"
                  >
                    <div className="flex items-start gap-6">
                      <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                        {currentStepIndex + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-2xl lg:text-3xl text-white leading-relaxed font-light">
                          {emergencySteps[currentStepIndex]}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="space-y-4">
                  {/* Speaking Indicator */}
                  {isSpeaking && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-purple-500/20 backdrop-blur-sm rounded-2xl px-5 py-3 border border-purple-500/30 flex items-center justify-center gap-3"
                    >
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                      >
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                        </svg>
                      </motion.div>
                      <p className="text-white font-medium">Speaking step instructions...</p>
                    </motion.div>
                  )}
                  
                  <div className="flex gap-4">
                    <button
                      onClick={handlePrevious}
                      disabled={currentStepIndex === 0}
                      className="flex-1 px-6 py-4 rounded-xl font-semibold transition-all bg-white/10 hover:bg-white/20 text-white border border-white/20 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      ← Previous
                    </button>
                    
                    <button
                      onClick={handleRepeatStep}
                      disabled={isSpeaking}
                      className="px-6 py-4 rounded-xl font-semibold transition-all bg-purple-500/20 hover:bg-purple-500/30 text-white border border-purple-500/30 disabled:opacity-50"
                      title="Repeat current step"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                      </svg>
                    </button>

                    {currentStepIndex < emergencySteps.length - 1 ? (
                      <button
                        onClick={handleNext}
                        className="flex-1 px-6 py-4 rounded-xl font-semibold transition-all bg-primary-500 hover:bg-primary-600 text-white shadow-lg"
                      >
                        Next Step →
                      </button>
                    ) : (
                      <button
                        onClick={handleBack}
                        className="flex-1 px-6 py-4 rounded-xl font-semibold transition-all bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg"
                      >
                        ✓ I'm Safe
                      </button>
                    )}
                  </div>
                </div>

                {/* Alert Button */}
                {!alertSent && (
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    whileHover={{ scale: isLoading ? 1 : 1.02 }}
                    whileTap={{ scale: isLoading ? 1 : 0.98 }}
                    onClick={handleSendAlert}
                    disabled={isLoading}
                    className={`w-full px-6 py-5 rounded-xl font-semibold transition-all border-2 ${
                      isLoading 
                        ? 'bg-emergency-500/10 border-emergency-500/30 cursor-not-allowed opacity-70' 
                        : 'bg-emergency-500/20 hover:bg-emergency-500/30 border-emergency-500/50 cursor-pointer'
                    } text-white flex items-center justify-center gap-3`}
                  >
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Sending Alert...</span>
                      </>
                    ) : (
                      <>
                        <span>🚨</span>
                        <span>Send Emergency Alert</span>
                      </>
                    )}
                  </motion.button>
                )}

                {alertSent && alertDetails && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-emerald-500/20 backdrop-blur-sm rounded-2xl p-6 border border-emerald-500/30 space-y-4"
                  >
                    {/* Success Header */}
                    <div className="flex items-center gap-4">
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', delay: 0.2 }}
                        className="flex-shrink-0 w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center"
                      >
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </motion.div>
                      <div className="flex-1">
                        <p className="font-bold text-white text-lg">Help is on the way!</p>
                        <p className="text-sm text-emerald-300">Location shared successfully</p>
                      </div>
                    </div>

                    {/* Alert Details */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="bg-white/10 rounded-xl p-4 space-y-3"
                    >
                      {/* Contacts Alerted */}
                      {alertDetails.contacts_alerted && alertDetails.contacts_alerted.length > 0 && (
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">👤</span>
                          <div className="flex-1">
                            <p className="text-xs text-white/50 uppercase tracking-wide">
                              Alert Sent To ({alertDetails.contacts_alerted.length} Contact{alertDetails.contacts_alerted.length > 1 ? 's' : ''})
                            </p>
                            {alertDetails.contacts_alerted.map((contact, idx) => (
                              <div key={idx} className="mt-2">
                                <p className="text-white font-semibold">{contact.name}</p>
                                <p className="text-xs text-white/70">{contact.phone}</p>
                                {contact.relationship && (
                                  <p className="text-xs text-emerald-300">{contact.relationship}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {alertDetails.location?.latitude && alertDetails.location?.longitude && (
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">📍</span>
                          <div className="flex-1">
                            <p className="text-xs text-white/50 uppercase tracking-wide">Your Location</p>
                            <p className="text-white font-mono text-sm">
                              {alertDetails.location.latitude.toFixed(6)}, {alertDetails.location.longitude.toFixed(6)}
                            </p>
                            {alertDetails.location.accuracy_meters && (
                              <p className="text-xs text-white/70">Accuracy: ±{Math.round(alertDetails.location.accuracy_meters)}m</p>
                            )}
                            {alertDetails.location.maps_link && (
                              <a
                                href={alertDetails.location.maps_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-emerald-300 hover:text-emerald-200 mt-1"
                              >
                                <span>View on Google Maps</span>
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                              </a>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex items-start gap-3">
                        <span className="text-2xl">⏰</span>
                        <div className="flex-1">
                          <p className="text-xs text-white/50 uppercase tracking-wide">Time Sent</p>
                          <p className="text-white text-sm">{alertDetails.timestamp_formatted}</p>
                        </div>
                      </div>
                    </motion.div>

                    {/* Reassurance Message */}
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 }}
                      className="text-center text-white/80 text-sm pt-2"
                    >
                      Stay calm. Follow the steps above. Help has been notified.
                    </motion.p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Mic Button - Hidden when showing steps (continuous listening active) */}
      {emergencySteps.length === 0 && (
        <FloatingMicButton 
          disabled={isLoading} 
          continuousMode={false}
        />
      )}
    </div>
  );
};

export default EmergencyMode;
