import React from 'react';
import { Package } from 'lucide-react';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  return (
    <header className="glass-strong p-6 mb-6">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-gradient-to-br from-red-600 to-red-700 rounded-xl">
          <Package className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold gradient-text text-glow">
            {title || 'Autonomous Returns & Exchange'}
          </h1>
          {subtitle && <p className="text-white/70 mt-1">{subtitle}</p>}
        </div>
      </div>
    </header>
  );
};

