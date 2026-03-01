/**
 * Typing Indicator Component
 * Shows animated dots to indicate AI is "thinking"
 */
import { motion } from 'framer-motion';

export const TypingIndicator = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-white border border-gray-200 rounded-3xl rounded-bl-lg px-6 py-4 shadow-sm"
    >
      <div className="flex items-center gap-2">
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.2, delay: 0 }}
          className="w-2.5 h-2.5 bg-primary-500 rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }}
          className="w-2.5 h-2.5 bg-primary-500 rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }}
          className="w-2.5 h-2.5 bg-primary-500 rounded-full"
        />
        <span className="ml-2 text-sm text-gray-500 italic">Thinking...</span>
      </div>
    </motion.div>
  );
};

export default TypingIndicator;
