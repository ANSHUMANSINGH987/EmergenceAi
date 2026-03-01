/**
 * Progress Bar for Emergency Mode
 */
import { motion } from 'framer-motion';

export const ProgressBar = ({ current, total }) => {
  const percentage = ((current + 1) / total) * 100;

  return (
    <div className="w-full space-y-2">
      {/* Progress Bar */}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Step Counter */}
      <div className="flex justify-between items-center text-sm">
        <span className="text-gray-600">
          Step <strong className="text-gray-900">{current + 1}</strong> of {total}
        </span>
        <span className="text-gray-600">
          {Math.round(percentage)}% complete
        </span>
      </div>
    </div>
  );
};

export default ProgressBar;
