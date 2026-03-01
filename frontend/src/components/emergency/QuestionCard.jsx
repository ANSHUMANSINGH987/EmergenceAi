/**
 * Question Card Component - Yes/No Emergency Questions
 */
import { motion } from 'framer-motion';

export const QuestionCard = ({ question, onAnswer, isProcessing, critical }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`w-full max-w-2xl mx-auto bg-white/10 backdrop-blur-md rounded-3xl p-8 border-2 ${
        critical ? 'border-emergency-500' : 'border-white/30'
      }`}
    >
      {/* Critical Alert Badge */}
      {critical && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 bg-emergency-500 text-white px-4 py-2 rounded-full text-sm font-bold mb-6"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          CRITICAL
        </motion.div>
      )}

      {/* Question Text */}
      <h3 className="text-3xl font-bold text-white mb-8 leading-tight">
        {question}
      </h3>

      {/* Yes/No Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onAnswer(true)}
          disabled={isProcessing}
          className={`
            px-8 py-6 rounded-2xl font-bold text-xl transition-all
            ${critical
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-emerald-500 hover:bg-emerald-600'
            }
            text-white shadow-xl disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          <div className="flex flex-col items-center gap-2">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>YES</span>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onAnswer(false)}
          disabled={isProcessing}
          className={`
            px-8 py-6 rounded-2xl font-bold text-xl transition-all
            ${critical
              ? 'bg-emergency-600 hover:bg-emergency-700'
              : 'bg-orange-500 hover:bg-orange-600'
            }
            text-white shadow-xl disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          <div className="flex flex-col items-center gap-2">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>NO</span>
          </div>
        </motion.button>
      </div>

      {isProcessing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 text-center text-white/70 text-sm"
        >
          Processing...
        </motion.div>
      )}
    </motion.div>
  );
};

export default QuestionCard;
