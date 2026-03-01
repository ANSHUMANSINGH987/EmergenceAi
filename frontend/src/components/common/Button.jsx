/**
 * Premium Button component
 */
import { motion } from 'framer-motion';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  icon = null,
  ...props
}) => {
  const baseClasses = `
    inline-flex items-center justify-center gap-2
    font-medium rounded-xl transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const variantClasses = {
    primary: `
      bg-blue-600 text-white hover:bg-blue-700
      focus:ring-blue-500 shadow-sm
    `,
    secondary: `
      bg-gray-100 text-gray-700 hover:bg-gray-200
      focus:ring-gray-500
    `,
    danger: `
      bg-red-500 text-white hover:bg-red-600
      focus:ring-red-500 shadow-sm
    `,
    success: `
      bg-green-500 text-white hover:bg-green-600
      focus:ring-green-500 shadow-sm
    `,
    ghost: `
      bg-transparent text-gray-600 hover:bg-gray-100
      focus:ring-gray-400
    `,
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {icon && <span>{icon}</span>}
      {children}
    </motion.button>
  );
};

export default Button;
