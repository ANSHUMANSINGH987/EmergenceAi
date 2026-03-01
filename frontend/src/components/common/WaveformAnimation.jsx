/**
 * Waveform Animation Component
 * Displays animated bars that pulse while listening
 */
import { motion } from 'framer-motion';

export const WaveformAnimation = ({ isActive = true, barCount = 5, color = 'white' }) => {
  const bars = Array.from({ length: barCount }, (_, i) => i);
  
  const getColorClasses = () => {
    switch (color) {
      case 'primary':
        return 'bg-primary-500';
      case 'emergency':
        return 'bg-emergency-500';
      case 'white':
      default:
        return 'bg-white';
    }
  };

  return (
    <div className="flex items-center justify-center gap-1 h-6">
      {bars.map((i) => (
        <motion.div
          key={i}
          className={`w-1 rounded-full ${getColorClasses()}`}
          animate={
            isActive
              ? {
                  height: ['8px', '24px', '8px'],
                  opacity: [0.5, 1, 0.5],
                }
              : {
                  height: '8px',
                  opacity: 0.3,
                }
          }
          transition={
            isActive
              ? {
                  duration: 0.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.1,
                }
              : {
                  duration: 0.2,
                }
          }
        />
      ))}
    </div>
  );
};

export default WaveformAnimation;
