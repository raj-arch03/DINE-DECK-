import React from 'react';
import { motion } from 'framer-motion';
import { MenuCategory, MENU_CATEGORIES } from '../types';
import { Carrot, Drumstick } from 'lucide-react';

interface CategoryFilterProps {
  activeCategory: MenuCategory | 'all';
  onCategoryChange: (category: MenuCategory | 'all') => void;
  categoryCounts: Record<string, number>;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  activeCategory,
  onCategoryChange,
  categoryCounts,
}) => {
  const allCategories = [
    { id: 'all' as const, label: 'All Items', icon: '🍽️' },
    ...MENU_CATEGORIES
  ];

  return (
    <div className="sticky top-[85px] bg-slate-900/70 backdrop-blur-lg z-20 border-b border-amber-500/20">
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="relative flex-1 flex overflow-x-auto space-x-2 scrollbar-hide min-w-0">
          {allCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={`relative flex items-center flex-shrink-0 px-4 py-2.5 rounded-full font-semibold transition-colors duration-300 whitespace-nowrap text-sm group ${
                activeCategory === category.id
                  ? 'text-white'
                  : 'text-blue-200 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="relative z-10 mr-2">{category.icon}</span>
              <span className="relative z-10">{category.label}</span>
              <span
                className={`relative z-10 ml-2 text-xs font-bold rounded-full px-2 py-0.5 transition-colors group-hover:bg-white/20 ${
                  activeCategory === category.id
                    ? 'bg-white/20'
                    : 'bg-white/10 text-amber-100/70'
                }`}
              >
                {categoryCounts[category.id] || 0}
              </span>
              {activeCategory === category.id && (
                <motion.div
                  layoutId="active-category-indicator"
                  className="absolute inset-0 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full shadow-md shadow-amber-500/30"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>
        <div className="hidden md:flex items-center space-x-4 pl-6 flex-shrink-0">
          <div className="flex items-center space-x-1 text-sm" title="Vegetarian">
            <Carrot className="w-5 h-5 text-green-500" />
            <span className="text-amber-100/80">Veg</span>
          </div>
          <div className="flex items-center space-x-1 text-sm" title="Non-Vegetarian">
            <Drumstick className="w-5 h-5 text-red-500" />
            <span className="text-amber-100/80">Non-Veg</span>
          </div>
          <div className="flex items-center space-x-1 text-sm" title="Spicy">
            <span className="text-lg">🌶️</span>
            <span className="text-amber-100/80 pl-1">Spicy</span>
          </div>
        </div>
      </div>
    </div>
  );
};