import React from 'react';
import { motion } from 'framer-motion';
import { FilterStatus } from '../types/Order';

interface FilterTabsProps {
  activeFilter: FilterStatus;
  onFilterChange: (filter: FilterStatus) => void;
  orderCounts: Record<FilterStatus, number>;
}

export const FilterTabs: React.FC<FilterTabsProps> = ({ activeFilter, onFilterChange, orderCounts }) => {
  const filters: { value: FilterStatus; label: string; color: string; badgeColor: string }[] = [
    { value: 'all', label: 'All', color: 'text-gray-500', badgeColor: 'bg-gray-200' },
    { value: 'pending', label: 'Pending', color: 'text-amber-600', badgeColor: 'bg-amber-200' },
    { value: 'preparing', label: 'Preparing', color: 'text-indigo-600', badgeColor: 'bg-indigo-200' },
    { value: 'ready', label: 'Ready', color: 'text-cyan-600', badgeColor: 'bg-cyan-200' },
  ];

  return (
    <div className="flex flex-wrap gap-2 p-1 mb-6 bg-gray-200/80 rounded-lg">
      {filters.map((filter) => (
        <motion.button
          key={filter.value}
          onClick={() => onFilterChange(filter.value)}
          className={`
            relative px-4 py-2 rounded-md font-semibold text-sm transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-blue-500
            ${activeFilter === filter.value
              ? 'text-gray-900' // Active tab text is always dark
              : `${filter.color} hover:text-gray-900` // Inactive tabs use their specific color
            }
          `}
        >
          {activeFilter === filter.value && (
            <motion.div
              layoutId="active-filter-pill"
              className="absolute inset-0 bg-white shadow-md"
              initial={false}
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              style={{ borderRadius: 6 }}
            />
          )}
          <span className="relative z-10">{filter.label}</span>
          {orderCounts[filter.value] > 0 && (
            <span className={`relative z-10 ml-2 inline-block px-2 py-0.5 rounded-full text-xs font-bold ${activeFilter === filter.value ? 'bg-black/10' : filter.badgeColor}`}>
              {orderCounts[filter.value]}
            </span>
          )}
        </motion.button>
      ))}
    </div>
  );
};