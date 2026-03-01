/**
 * Mode Selector Cards for Dashboard
 */
import { motion } from 'framer-motion';
import { Card } from '../common/Card';

export const ModeSelector = ({ onSelectMode }) => {
  const modes = [
    {
      id: 'emergency',
      title: 'Emergency Mode',
      description: 'Immediate step-by-step guidance for urgent situations',
      icon: '🚨',
      color: 'from-red-50 to-red-100',
      textColor: 'text-red-600',
      borderColor: 'border-red-200',
    },
    {
      id: 'chat',
      title: 'AI Chat',
      description: 'Daily health support and general wellness guidance',
      icon: '💚',
      color: 'from-green-50 to-green-100',
      textColor: 'text-green-600',
      borderColor: 'border-green-200',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {modes.map((mode, index) => (
        <motion.div
          key={mode.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card
            hover
            onClick={() => onSelectMode(mode.id)}
            className={`
              border-2 ${mode.borderColor}
              bg-gradient-to-br ${mode.color}
              hover:shadow-xl
            `}
          >
            <div className="flex flex-col items-center text-center space-y-4 py-4">
              <motion.div
                className="text-6xl"
                whileHover={{ scale: 1.2, rotate: 5 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                {mode.icon}
              </motion.div>
              
              <div>
                <h3 className={`text-2xl font-bold ${mode.textColor} mb-2`}>
                  {mode.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {mode.description}
                </p>
              </div>
              
              <motion.div
                className={`${mode.textColor} font-medium text-sm flex items-center gap-1`}
                whileHover={{ x: 5 }}
              >
                Get started →
              </motion.div>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

export default ModeSelector;
