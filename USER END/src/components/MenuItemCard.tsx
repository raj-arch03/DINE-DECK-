import React from 'react';
import { MenuItem } from '../types';
import { Plus, Minus, Carrot, Drumstick } from 'lucide-react';
import { motion, useMotionValue, useTransform, useMotionTemplate, AnimatePresence } from 'framer-motion';

interface MenuItemCardProps {
  item: MenuItem;
  onIncrement: (item: MenuItem) => void;
  onDecrement: (item: MenuItem) => void;
  quantityInCart?: number;
}

// Helper function to get a category icon
const getCategoryIcon = (category: string) => {
  const iconStyle = "text-xl";
  switch (category) {
    case 'appetizers':
      return <div title="Appetizer" className={iconStyle}>🍢</div>;
    case 'main-course':
      return <div title="Main Course" className={iconStyle}>🍛</div>;
    case 'breads':
      return <div title="Bread" className={iconStyle}>🫓</div>;
    case 'rice':
      return <div title="Rice" className={iconStyle}>🍚</div>;
    case 'sweets':
      return <div title="Sweet" className={iconStyle}>🍮</div>;
    case 'drinks':
      return <div title="Drink" className={iconStyle}>🍹</div>;
    default:
      return null;
  }
};

export const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onIncrement, onDecrement, quantityInCart = 0 }) => {
  const isInCart = quantityInCart > 0;

  // Framer Motion hooks for 3D hover effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const cardX = useMotionValue(0);
  const cardY = useMotionValue(0);

  const rotateX = useTransform(cardY, [-300, 300], [10, -10]);
  const rotateY = useTransform(cardX, [-300, 300], [-10, 10]);
  const glareX = useTransform(mouseX, [0, 600], [100, -100]);
  const glareY = useTransform(mouseY, [0, 600], [100, -100]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const { clientX, clientY } = e;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);
    cardX.set(x - rect.width / 2);
    cardY.set(y - rect.height / 2);
  };

  const handleMouseLeave = () => {
    cardX.set(0);
    cardY.set(0);
  };

  const glareOpacity = useTransform([cardX, cardY], ([latestX, latestY]) => {
  return Math.abs(latestX) > 10 || Math.abs(latestY) > 10 ? 1 : 0;
});
  const glareBackground = useMotionTemplate`
    radial-gradient(
      circle at ${glareX}% ${glareY}%,
      rgba(255, 255, 255, 0.2),
      transparent
    )
  `;

  return (
    <motion.div
      className="relative"
      style={{ perspective: 800 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ zIndex: 1 }}
    >
      <motion.div
        className={`bg-slate-900/50 rounded-3xl p-1 border ${isInCart ? 'border-amber-500/50' : 'border-amber-500/20'} flex flex-col relative shadow-2xl shadow-black/50`}
        style={{
          transformStyle: 'preserve-3d',
          rotateX,
          rotateY,
        }}
        whileHover={{ scale: 1.05, z: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        {/* Glare Effect */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: glareBackground,
            opacity: glareOpacity,
            transition: 'opacity 0.2s',
          }}
        />
        <div className="relative mb-4" style={{ transform: 'translateZ(20px)' }}>
          <motion.img 
            src={item.image} 
            alt={item.name} 
            className="w-full h-48 object-cover rounded-2xl shadow-lg shadow-black/40"
            whileHover={{ scale: 1.1 }}
            style={{ transform: 'translateZ(20px)' }}
          />
        </div>

        <div className="flex-grow flex flex-col px-4 pb-4 space-y-2" style={{ transform: 'translateZ(10px)' }}>
          <div className="flex items-start justify-between">
            <h3 className="text-amber-50 font-bold text-xl tracking-wide pr-2">{item.name}</h3>
            <div className="flex items-center space-x-2 flex-shrink-0 pt-1.5">
              {getCategoryIcon(item.category)}
              {item.isVeg ? (
                <div title="Vegetarian">
                  <Carrot className="w-5 h-5 text-green-500" />
                </div>
              ) : (
                <div title="Non-Vegetarian">
                  <Drumstick className="w-5 h-5 text-red-500" />
                </div>
              )}
              {item.isSpicy && (
                <div title="Spicy" className="text-xl">
                  🌶️
                </div>
              )}
            </div>
          </div>
          <p className="text-amber-100/70 text-sm h-10 line-clamp-2 flex-grow">{item.description}</p>
        </div>

        <div className="flex items-center justify-between mt-4 px-4 pb-4" style={{ transform: 'translateZ(30px)' }}>
          <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-500">
            ₹{item.price}
          </span>
          {isInCart ? (
            <div className="flex items-center justify-center bg-slate-900/50 rounded-full shadow-lg backdrop-blur-sm">
              <motion.button
                onClick={() => onDecrement(item)}
                className="p-3 rounded-l-full bg-gradient-to-br from-rose-500 to-red-600 text-white hover:from-rose-600 hover:to-red-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-rose-400"
                aria-label={`Remove one ${item.name} from thali`}
                whileTap={{ scale: 0.9 }}
              >
                <Minus className="w-5 h-5" />
              </motion.button>
              <span className="px-4 font-bold text-xl text-white select-none">{quantityInCart}</span>
              <motion.button
                onClick={() => onIncrement(item)}
                className="p-3 rounded-r-full bg-gradient-to-br from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                aria-label={`Add another ${item.name} to thali`}
                whileTap={{ scale: 0.9 }}
              >
                <Plus className="w-5 h-5" />
              </motion.button>
            </div>
          ) : (
            <motion.button
              onClick={() => onIncrement(item)}
              className="bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-full p-3 hover:from-amber-600 hover:to-orange-700 transform focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-lg shadow-amber-500/30"
              aria-label={`Add ${item.name} to thali`}
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              <Plus className="w-6 h-6" />
            </motion.button>
          )}
        </div>
      </motion.div>
      {isInCart && (
        <motion.div
          className="absolute -top-2 -right-2 bg-gradient-to-br from-amber-500 to-orange-600 text-white text-sm font-bold rounded-full w-9 h-9 flex items-center justify-center border-2 border-slate-900 z-20 shadow-lg shadow-amber-500/50"
          title={`${quantityInCart} in thali`}
          initial={{ scale: 0, y: -10 }}
          animate={{ scale: 1, y: 0 }}
          style={{ transform: "translateZ(50px)" }}
          whileHover={{ scale: 1.1, y: -2 }}
        >
          <AnimatePresence>
            <motion.span
              key={quantityInCart}
              initial={{ rotateY: -180, opacity: 0 }}
              animate={{
                rotateY: 0,
                opacity: 1,
                transition: { type: "spring", stiffness: 300, damping: 20 },
              }}
              exit={{ rotateY: 180, opacity: 0, transition: { duration: 0.15 } }}
              style={{ position: "absolute" }}
            >
              {quantityInCart}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
};