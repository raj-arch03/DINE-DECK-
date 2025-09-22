import React from 'react';
import { X, Plus, Minus, Trash2, UtensilsCrossed, Carrot, Drumstick, ShoppingBag, MessageSquare } from 'lucide-react';
import { CartItem } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../hooks/useCart';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  totalPrice: number;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  totalPrice,
  onProceedToCheckout
}) => {
  const { notes, setNotes } = useCart();
  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const drawerVariants = {
    hidden: { x: '100%', rotateY: -20, skewY: -2, opacity: 0.5 },
    visible: { 
      x: '0%', 
      rotateY: 0, 
      skewY: 0, 
      opacity: 1,
      transition: { type: 'spring', stiffness: 260, damping: 30, mass: 0.9 }
    },
    exit: { 
      x: '100%', 
      rotateY: 20, 
      skewY: 2, 
      opacity: 0,
      transition: { type: 'tween', ease: 'easeInOut', duration: 0.4 }
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        delay: i * 0.05,
        type: 'spring',
        stiffness: 300,
        damping: 25
      }
    })
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50"
          style={{
            background: 'radial-gradient(circle at center, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.8) 100%)'
          }}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          onClick={onClose}
        >
          <motion.div
            className="fixed right-0 top-0 h-full w-full max-w-md bg-slate-900/80 shadow-2xl flex flex-col backdrop-blur-xl border-l border-amber-500/20"
            style={{ perspective: 1200, transformStyle: 'preserve-3d' }}
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-amber-500/20">
              <motion.h2 
                className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500 flex items-center cursor-pointer"
                whileHover="hover"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <motion.div 
                  className="mr-3"
                  variants={{ hover: { rotateY: 180, transition: { duration: 0.4 } } }}
                >
                  <UtensilsCrossed className="w-7 h-7 text-amber-400" />
                </motion.div>
                Your Thali
              </motion.h2>
              <motion.button
                onClick={onClose}
                className="text-amber-100/70 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-6 h-6" />
              </motion.button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-0">
              {cartItems.length === 0 ? (
                <motion.div 
                  className="text-center py-12 flex flex-col items-center justify-center h-full"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <ShoppingBag className="w-20 h-20 text-amber-200/20 mx-auto mb-6" />
                  <h3 className="text-amber-50 text-xl font-semibold">Your Thali is Empty</h3>
                  <p className="text-amber-100/60 text-md mt-2">Explore the menu and add some deliciousness!</p>
                </motion.div>
              ) : (
                <AnimatePresence>
                  {cartItems.map((item, i) => (
                    <motion.div 
                      key={item.id} 
                      layout
                      variants={itemVariants}
                      custom={i}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="bg-slate-800/50 rounded-xl p-4 border border-amber-500/20 flex items-center space-x-4 transition-all hover:bg-slate-800/80 hover:border-amber-500/40"
                    >
                      <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="text-amber-50 font-medium truncate pr-2">{item.name}</h3>
                          <div className="flex items-center space-x-2 flex-shrink-0">
                            {item.isVeg ? <div title="Vegetarian"><Carrot className="w-4 h-4 text-green-500" /></div> : <div title="Non-Vegetarian"><Drumstick className="w-4 h-4 text-red-500" /></div>}
                            {item.isSpicy && <div title="Spicy" className="text-lg">🌶️</div>}
                          </div>
                        </div>
                        <p className="text-amber-400 font-bold">₹{item.price}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <motion.button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} className="w-8 h-8 bg-rose-600/80 text-white rounded-full flex items-center justify-center hover:bg-rose-500 transition-colors" whileTap={{ scale: 0.9 }}><Minus className="w-4 h-4" /></motion.button>
                        <span className="text-amber-50 font-bold w-8 text-center select-none">{item.quantity}</span>
                        <motion.button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} className="w-8 h-8 bg-emerald-600/80 text-white rounded-full flex items-center justify-center hover:bg-emerald-500 transition-colors" whileTap={{ scale: 0.9 }}><Plus className="w-4 h-4" /></motion.button>
                        <motion.button onClick={() => onRemoveItem(item.id)} className="w-8 h-8 bg-slate-600/80 text-white rounded-full flex items-center justify-center hover:bg-slate-500 transition-colors ml-2" whileTap={{ scale: 0.9 }}><Trash2 className="w-4 h-4" /></motion.button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {cartItems.length > 0 && (
              <motion.div 
                className="border-t border-amber-500/20 p-6 space-y-4 flex-shrink-0 bg-slate-900/50"
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 30 }}
              >
                <div className="mb-4">
                  <label htmlFor="notes" className="block text-amber-100/70 font-medium mb-2 flex items-center">
                    <MessageSquare className="w-5 h-5 mr-2" />
                    Cooking Instructions (Optional)
                  </label>
                  <textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., make it extra spicy, no onions..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-amber-500/30 text-white placeholder-amber-100/40 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all duration-300 text-sm"
                  />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-amber-50">Subtotal:</span>
                  <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-500">₹{totalPrice}</span>
                </div>
                <motion.button
                  onClick={onProceedToCheckout}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-amber-500/20"
                  whileHover={{ scale: 1.03, y: -2, boxShadow: '0 10px 20px rgba(245, 158, 11, 0.4)' }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  Review Order
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};