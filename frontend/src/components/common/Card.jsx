/**
 * Premium Card component - Notion/Apple Health inspired
 */
import { motion } from 'framer-motion';

export const Card = ({ 
  children, 
  className = '', 
  hover = false,
  onClick = null,
  ...props 
}) => {
  const baseClasses = `
    bg-white rounded-2xl p-6 
    shadow-sm border border-gray-100
    transition-all duration-200
  `;
  
  const hoverClasses = hover ? `
    hover:shadow-md hover:border-gray-200 
    cursor-pointer hover:-translate-y-0.5
  ` : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className={`${baseClasses} ${hoverClasses} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
