/**
 * Step Card component for Emergency Mode
 */
import { motion } from 'framer-motion';
import { Card } from '../common/Card';

export const StepCard = ({ step, stepNumber, isActive, totalSteps }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`
        transition-all duration-300
        ${ isActive ? 'border-blue-500 border-2 shadow-lg' : 'border-gray-200 opacity-60'}
      `}>
        <div className="flex items-start gap-4">
          {/* Step Number Badge */}
          <div className={`
            flex-shrink-0 w-12 h-12 rounded-full
            flex items-center justify-center
            text-lg font-bold
            ${isActive 
              ? 'bg-blue-600 text-white shadow-md' 
              : 'bg-gray-200 text-gray-500'
            }
          `}>
            {stepNumber}
          </div>

          {/* Step Content */}
          <div className="flex-1 pt-1">
            <p className={`
              text-lg leading-relaxed
              ${isActive ? 'text-gray-900 font-medium' : 'text-gray-600'}
            `}>
              {step}
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default StepCard;
