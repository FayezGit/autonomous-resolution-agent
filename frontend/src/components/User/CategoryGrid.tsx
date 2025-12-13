import React from 'react';
import { CategoryCard } from './CategoryCard';

const CATEGORIES = ['Crockery', 'Clothing', 'Electronics', 'Fashion', 'Footwear'];

interface CategoryGridProps {
  onCategorySelect: (category: string) => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ onCategorySelect }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
      {CATEGORIES.map((category) => (
        <CategoryCard
          key={category}
          category={category}
          onClick={() => onCategorySelect(category)}
        />
      ))}
    </div>
  );
};

