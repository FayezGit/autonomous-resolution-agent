import React from 'react';
import { GlassContainer } from '../Layout/GlassContainer';
import { Package } from 'lucide-react';

interface CategoryCardProps {
  category: string;
  icon?: React.ReactNode;
  onClick: () => void;
}

const categoryIcons: Record<string, React.ReactNode> = {
  Crockery: <Package className="w-8 h-8" />,
  Clothing: <Package className="w-8 h-8" />,
  Electronics: <Package className="w-8 h-8" />,
  Fashion: <Package className="w-8 h-8" />,
  Footwear: <Package className="w-8 h-8" />,
};

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  icon,
  onClick,
}) => {
  return (
    <GlassContainer
      hover
      className="p-6 cursor-pointer"
      onClick={onClick}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="p-4 bg-gradient-to-br from-red-600/20 to-red-700/20 rounded-xl border border-red-500/30">
          {icon || categoryIcons[category] || <Package className="w-8 h-8" />}
        </div>
        <h3 className="text-xl font-semibold">{category}</h3>
      </div>
    </GlassContainer>
  );
};

