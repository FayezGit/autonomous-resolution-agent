import React from 'react';

interface GlassContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const GlassContainer: React.FC<GlassContainerProps> = ({
  children,
  className = '',
  hover = false,
  ...props
}) => {
  return (
    <div 
      className={`glass ${hover ? 'glass-hover' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

