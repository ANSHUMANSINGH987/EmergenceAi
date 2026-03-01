/**
 * Action Card Component - Displays critical instructions
 */
import { motion } from 'framer-motion';

export const ActionCard = ({ instruction, critical }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`w-full max-w-2xl mx-auto rounded-3xl p-8 border-2 ${
        critical 
          ? 'bg-emergency-500/20 border-emergency-500' 
          : 'bg-white/10 border-white/30'
      } backdrop-blur-md`}
    >
      <div className="flex items-start gap-4">
        {critical ? (
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="flex-shrink-0 w-14 h-14 rounded-full bg-emergency-500 flex items-center justify-center"
          >
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </motion.div>
        ) : (
          <div className="flex-shrink-0 w-14 h-14 rounded-full bg-primary-500 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        )}
        
        <div className="flex-1">
          {critical && (
            <div className="inline-block bg-emergency-500 text-white px-3 py-1 rounded-full text-xs font-bold mb-3">
              URGENT ACTION REQUIRED
            </div>
          )}
          <p className="text-white text-xl font-semibold leading-relaxed">
            {instruction}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default ActionCard;
