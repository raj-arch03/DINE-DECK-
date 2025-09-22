import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChefHat, BarChart3, ListOrdered } from 'lucide-react';
import { motion } from 'framer-motion';

export const Navigation: React.FC = () => {
  const navItems = [
    { to: '/', icon: ChefHat, label: 'Kitchen Dashboard' },
    { to: '/reports', icon: BarChart3, label: 'Daily Reports' },
    { to: '/todays-orders', icon: ListOrdered, label: "Today's Orders" },
  ];

  return (
    <nav className="bg-white/80 backdrop-blur-sm sticky top-0 z-20 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center space-x-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-200 outline-none ${
                  isActive
                    ? 'text-blue-600'
                    : 'text-gray-500 hover:text-gray-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} />
                  <span>{label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};