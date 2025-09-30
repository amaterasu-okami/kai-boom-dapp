import React from 'react';
import classNames from 'classnames';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'white' | 'purple' | 'gray';
  text?: string;
  className?: string;
}

const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  color = 'white',
  text,
  className
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  const colorClasses = {
    white: 'border-white border-t-transparent',
    purple: 'border-purple-500 border-t-transparent',
    gray: 'border-gray-400 border-t-transparent'
  };

  return (
    <div className={classNames('flex flex-col items-center justify-center', className)}>
      <div
        className={classNames(
          'border-2 rounded-full animate-spin',
          sizeClasses[size],
          colorClasses[color]
        )}
      />
      {text && (
        <p className={classNames(
          'mt-4 text-center',
          color === 'white' ? 'text-white' : color === 'purple' ? 'text-purple-500' : 'text-gray-400'
        )}>
          {text}
        </p>
      )}
    </div>
  );
};

export default React.memo(Spinner);
