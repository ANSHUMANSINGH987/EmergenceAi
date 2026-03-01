/**
 * Chat Message Component
 */
import { motion } from 'framer-motion';

export const Message = ({ message, type }) => {
  const isUser = type === 'user';
  const isWarning = type === 'warning';
  const isSteps = type === 'steps';

  if (isSteps) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-start mb-4"
      >
        <div className="max-w-2xl bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <span>📋</span>
            Here's what you can do:
          </h4>
          <ol className="space-y-3">
            {message.steps.map((step, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">
                  {index + 1}
                </span>
                <span className="text-gray-700 leading-relaxed pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </motion.div>
    );
  }

  if (isWarning) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-start mb-4"
      >
        <div className="max-w-2xl bg-amber-50 rounded-2xl p-4 border-2 border-amber-300">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-amber-900 mb-1 text-sm">Important:</p>
              <p className="text-amber-800 text-sm leading-relaxed">{message.text}</p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`
          max-w-md px-5 py-3 rounded-2xl shadow-sm
          ${isUser
            ? 'bg-blue-600 text-white rounded-br-sm'
            : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm'
          }
        `}
      >
        <p className="leading-relaxed">{message.text}</p>
      </div>
    </motion.div>
  );
};

export default Message;
