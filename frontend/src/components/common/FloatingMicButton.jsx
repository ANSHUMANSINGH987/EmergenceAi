/**
 * Floating Microphone Button - Premium Design with Waveform
 */
import { motion, AnimatePresence } from 'framer-motion';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import useStore from '../../store/useStore';
import WaveformAnimation from './WaveformAnimation';

export const FloatingMicButton = ({ onTranscript, disabled = false, continuousMode = false }) => {
  const { isListening, transcript } = useStore();
  const { startListening, stopListening, isSupported } = useSpeechRecognition();

  const handleClick = () => {
    if (isListening) {
      stopListening();
      if (onTranscript && transcript) {
        onTranscript(transcript);
      }
    } else {
      startListening(continuousMode);
    }
  };

  if (!isSupported()) {
    return null; // Don't show if not supported
  }

  return (
    <>
      {/* Main Floating Button */}
      <motion.button
        onClick={handleClick}
        disabled={disabled}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className={`
          fixed bottom-8 right-8 z-50
          w-16 h-16 rounded-full shadow-2xl
          flex items-center justify-center
          transition-all duration-300
          ${isListening 
            ? 'bg-gradient-to-br from-emergency-500 to-emergency-600' 
            : 'bg-gradient-to-br from-primary-500 to-primary-600'
          }
          ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
          focus:outline-none focus:ring-4 focus:ring-primary-300
          hover:shadow-xl
          group
        `}
      >
        {/* Pulse animation when listening */}
        <AnimatePresence>
          {isListening && (
            <>
              <motion.div
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 2, opacity: 0 }}
                exit={{ scale: 1, opacity: 0 }}
                transition={{ 
                  repeat: Infinity,
                  duration: 1.5,
                  ease: 'easeOut'
                }}
                className="absolute inset-0 rounded-full bg-emergency-400"
              />
              <motion.div
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 2.5, opacity: 0 }}
                exit={{ scale: 1, opacity: 0 }}
                transition={{ 
                  repeat: Infinity,
                  duration: 1.5,
                  delay: 0.3,
                  ease: 'easeOut'
                }}
                className="absolute inset-0 rounded-full bg-emergency-400"
              />
            </>
          )}
        </AnimatePresence>

        {/* Icon or Waveform */}
        <div className="relative z-10">
          <AnimatePresence mode="wait">
            {isListening ? (
              <motion.div
                key="waveform"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <WaveformAnimation isActive={true} barCount={4} color="white" />
              </motion.div>
            ) : (
              <motion.svg
                key="mic-icon"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="w-7 h-7 text-white"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </motion.svg>
            )}
          </AnimatePresence>
        </div>

        {/* Tooltip */}
        {!disabled && (
          <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="bg-gray-900 text-white text-sm px-4 py-2 rounded-lg whitespace-nowrap shadow-lg">
              {isListening ? 'Stop recording' : 'Start recording'}
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900" />
            </div>
          </div>
        )}
      </motion.button>

      {/* Transcript Popup (shows above button when listening) */}
      <AnimatePresence>
        {isListening && transcript && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-28 right-8 z-40 max-w-xs"
          >
            <div className="bg-white rounded-2xl shadow-2xl p-4 border border-gray-200">
              <div className="flex items-start gap-3">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="flex-shrink-0 w-3 h-3 rounded-full bg-emergency-500 mt-1"
                />
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1">Listening...</p>
                  <p className="text-sm text-gray-800 leading-relaxed">
                    {transcript}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingMicButton;
