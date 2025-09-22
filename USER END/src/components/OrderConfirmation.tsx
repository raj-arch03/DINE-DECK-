// src/components/OrderConfirmation.tsx

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, ArrowLeft, ShoppingBag, MessageSquare, Loader2, Carrot, Drumstick } from 'lucide-react';
import { useFirebase } from '../hooks/useFirebase';
import { useCart } from '../hooks/useCart';
// IMPORTANT: We now import the corrected Order and NEW OrderItem types
import { Order, OrderItem, MenuItem, CartItem } from '../types/index';
import { toast } from 'react-hot-toast';
import menuData from '../data/menu.json';

interface OrderConfirmationProps {
  tableNumber: number;
  orderId?: string | null;
  onBackToMenu: () => void;
  onOrderPlaced: (orderId: string) => void;
}

export const OrderConfirmation: React.FC<OrderConfirmationProps> = ({
  tableNumber,
  onBackToMenu,
  onOrderPlaced,
  orderId
}) => {
  const { cartItems, getTotalPrice, clearCart, notes, setNotes } = useCart();
  const { createOrder, getOrder, updateOrder } = useFirebase();

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [previousOrder, setPreviousOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const allMenuItems: MenuItem[] = menuData.menuItems as MenuItem[];
  const menuItemsById = useMemo(() =>
    new Map(allMenuItems.map(item => [item.id, item]))
  , [allMenuItems]);

  useEffect(() => {
    const fetchExistingOrder = async () => {
      if (orderId) {
        setIsLoading(true);
        try {
          const fetchedOrder = await getOrder(orderId);
          setPreviousOrder(fetchedOrder);
          if (fetchedOrder?.notes) {
            setNotes(fetchedOrder.notes || '');
          }
        } catch (error) {
          console.error("Failed to fetch existing order:", error);
          toast.error("Could not load previous order details.");
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    fetchExistingOrder();
  }, [orderId, getOrder, setNotes]);

  const { combinedItems, subtotal } = useMemo(() => {
    const allItems = new Map<string, CartItem>();

    if (previousOrder) {
      previousOrder.items.forEach(orderItem => {
        const fullMenuItem = menuItemsById.get(orderItem.id);
        if (fullMenuItem) {
            allItems.set(orderItem.id, {
                ...fullMenuItem,
                quantity: orderItem.quantity,
            });
        }
      });
    }

    cartItems.forEach(cartItem => {
      const existingItem = allItems.get(cartItem.id);
      if (existingItem) {
        existingItem.quantity += cartItem.quantity;
      } else {
        allItems.set(cartItem.id, { ...cartItem });
      }
    });

    const finalItems = Array.from(allItems.values());
    const newSubtotal = finalItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { combinedItems: finalItems, subtotal: newSubtotal };
  }, [previousOrder, cartItems, menuItemsById]);

  const GST_RATE = 0.05;
  const SERVICE_CHARGE_RATE = 0.10;

  const serviceCharge = subtotal * SERVICE_CHARGE_RATE;
  // As per standard restaurant billing, GST is often calculated on the subtotal plus service charge.
  const gst = (subtotal + serviceCharge) * GST_RATE;
  const grandTotal = subtotal + serviceCharge + gst;
  const roundedGrandTotal = Math.floor(grandTotal);
  const roundOff = roundedGrandTotal - grandTotal;
  const cardVariants = {
    hidden: {
      opacity: 0,
      y: 60,
      scale: 0.9,
      rotateX: -10,
      boxShadow: '0px 0px 0px rgba(245, 158, 11, 0)',
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      rotateX: 0,
      boxShadow: '0px 25px 50px -12px rgba(245, 158, 11, 0.25)',
      transition: {
        type: 'spring',
        stiffness: 200,
        damping: 25,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: 50, scale: 0.9 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      scale: 1,
      transition: { delay: i * 0.1, type: 'spring', stiffness: 200, damping: 20 }
    })
  };

  const handleConfirmOrder = async () => {
    if (cartItems.length === 0 && !previousOrder) {
      toast.error("Your Thali is empty.");
      return;
    }
    if (cartItems.length === 0 && previousOrder) {
      toast.error("You haven't added any new items to your order.");
      return;
    }

    setIsPlacingOrder(true);

    // Add a timestamp to newly added items from the cart
    const now = Date.now();
    const newItemsWithTimestamp: OrderItem[] = cartItems.map(cartItem => ({
      ...cartItem,
      addedAt: now,
    }));

    // Combine with previous items, preserving their original (or lack of) timestamp
    const previousItems = previousOrder?.items || [];
    const combinedItemsForSaving = [...previousItems];

    newItemsWithTimestamp.forEach(newItem => {
      const existingItemIndex = combinedItemsForSaving.findIndex(item => item.id === newItem.id);
      if (existingItemIndex > -1) {
        const existingItem = combinedItemsForSaving[existingItemIndex];
        // Create a new object to avoid direct mutation and help with change detection
        combinedItemsForSaving[existingItemIndex] = {
          ...existingItem,
          quantity: existingItem.quantity + newItem.quantity,
          addedAt: now, // Mark as recently updated
        };
      } else {
        combinedItemsForSaving.push(newItem);
      }
    });

    try {
      if (orderId && previousOrder) {
        // Update existing order
        const updatedOrderData: Partial<Order> = {
          items: combinedItemsForSaving,
          totalAmount: roundedGrandTotal,
          notes: notes,
          status: 'pending', // Reset status to pending for kitchen
        };

        console.log('Updating order in Firebase:', orderId, updatedOrderData);
        await updateOrder(orderId, updatedOrderData);
        clearCart();
        onOrderPlaced(orderId);
      } else {
        // Create new order
        const orderData: Omit<Order, 'id'> = {
          tableNumber: tableNumber,
          items: combinedItemsForSaving,
          status: 'pending',
          orderTime: Date.now(),
          totalAmount: roundedGrandTotal,
          notes: notes,
        };

        console.log('Sending new order to Firebase:', orderData);
        const newOrderId = await createOrder(orderData);
        clearCart();
        onOrderPlaced(newOrderId);
      }

    } catch (error) {
      console.error('Failed to place order:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0d1f] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-amber-400 animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      className="min-h-screen bg-[#0a0d1f] p-4 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }} style={{ backgroundImage: `
        radial-gradient(circle at top left, rgba(255, 193, 7, 0.05), transparent 40%),
        radial-gradient(circle at bottom right, rgba(255, 193, 7, 0.05), transparent 40%),
        url("data:image/svg+xml,%3csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3e%3cg fill='%23FFC107' fill-opacity='0.06'%3e%3cpath d='M50 25 C 25 25 25 65 50 65 C 75 65 75 45 50 25 Z M50 30 C 69 30 69 60 50 60 C 31 60 31 30 50 30' /%3e%3cpath d='M5 5 C -20 5 -20 45 5 45 C 30 45 30 25 5 5 Z M5 10 C 24 10 24 40 5 40 C -14 40 -14 10 5 10' /%3e%3cpath d='M95 55 C 70 55 70 95 95 95 C 120 95 120 75 95 55 Z M95 60 C 114 60 114 90 95 90 C 76 90 76 60 95 60' /%3e%3ccircle cx='20' cy='80' r='3'/%3e%3ccircle cx='80' cy='20' r='3'/%3e%3ccircle cx='80' cy='80' r='2'/%3e%3ccircle cx='20' cy='20' r='2'/%3e%3cg fill-opacity='0.07'%3e%3cpath d='M50 10 C 65 5 75 15 70 25 C 65 35 55 30 50 20 C 45 10 40 5 50 10 Z' /%3e%3cpath d='M15 75 L25 60 L35 75 Z' transform='rotate(10 25 67.5)' /%3e%3cpath d='M80 60 C 90 60 95 50 90 45 C 85 40 80 45 80 50 Z' transform='rotate(-15 85 50)' /%3e%3cpath d='M90 45 C 92 42 95 40 93 38 Z' transform='rotate(-15 85 50)' /%3e%3c/g%3e%3c/g%3e%3c/svg%3e")
      `}}
    >
      <div className="max-w-2xl mx-auto w-full" style={{ perspective: 1200 }}>
        <motion.div
          className="bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-amber-500/20 shadow-2xl shadow-black/50 overflow-hidden"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6">
            <div className="flex items-center justify-between">
              <motion.button
                onClick={onBackToMenu}
                className="text-white hover:text-amber-100 transition-colors p-2 rounded-full hover:bg-white/10"
                whileHover={{ scale: 1.1, x: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <ArrowLeft className="w-6 h-6" />
              </motion.button>
              <div className="text-center">
                <h1 className="text-2xl font-bold text-amber-50">{orderId ? 'Update Order' : 'Order Summary'}</h1>
                <p className="text-amber-100/80 mt-1">Table {tableNumber}</p>
              </div>
              <div className="w-10" /> {/* Spacer */}
            </div>
          </div>

          {/* Order Items */}
          <div className="max-h-96 overflow-y-auto">
            {combinedItems.length === 0 ? (
              <motion.div
                className="text-center py-12 flex flex-col items-center justify-center h-full text-amber-100/70"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <ShoppingBag className="w-20 h-20 mx-auto mb-6 opacity-20" />
                <h3 className="text-amber-50 text-xl font-semibold">Your Thali is Empty</h3>
                <p className="text-md mt-2">Go back to the menu to add items.</p>
              </motion.div>
            ) : (
              <div className="p-6 space-y-4">
                <motion.h2
                  className="text-lg font-semibold text-amber-50 mb-4 flex items-center"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <span className="mr-2">🍽️</span>
                  Your Thali ({combinedItems.reduce((sum, item) => sum + item.quantity, 0)} {combinedItems.reduce((sum, item) => sum + item.quantity, 0) === 1 ? 'item' : 'items'})
                </motion.h2>
                
                <AnimatePresence>
                  {combinedItems.map((item, index) => (
                    <motion.div
                      key={item.id}
                      layout
                      variants={itemVariants}
                      custom={index}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="bg-slate-800/50 rounded-xl p-4 border border-amber-500/20 hover:bg-slate-800/80 hover:border-amber-500/40 transition-colors"
                    >
                      <div className="flex items-start space-x-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="text-amber-50 font-semibold text-lg leading-tight">{item.name}</h3>
                            <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                              {item.isVeg ? (
                                <div title="Vegetarian"><Carrot className="w-4 h-4 text-green-500" /></div>
                              ) : (
                                <div title="Non-Vegetarian"><Drumstick className="w-4 h-4 text-red-500" /></div>
                              )}
                              {item.isSpicy && <div title="Spicy" className="text-lg">🌶️</div>}
                            </div>
                          </div>
                          <p className="text-amber-100/70 text-sm mb-3 line-clamp-2">{item.description}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="bg-amber-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">
                                {index + 1}
                              </div>
                              <span className="text-amber-300 font-medium">₹{item.price}</span>
                              <span className="text-amber-200/50">×</span>
                              <span className="bg-slate-700/50 text-white font-bold px-3 py-1 rounded-lg min-w-[32px] text-center">
                                {item.quantity}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-amber-400 font-bold text-lg">₹{item.price * item.quantity}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <motion.div
            className="bg-slate-800/40 border-t border-amber-500/20 p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: combinedItems.length * 0.05 + 0.2 }}
          >
            {combinedItems.length > 0 && (
              <>
                <div className="mb-6">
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

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center text-amber-100/70">
                    <span>Subtotal ({combinedItems.reduce((sum, item) => sum + item.quantity, 0)} items):</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-amber-100/70">
                    <span>Service Charge ({(SERVICE_CHARGE_RATE * 100).toFixed(0)}%):</span>
                    <span>₹{serviceCharge.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-amber-100/70">
                    <span>GST ({(GST_RATE * 100).toFixed(0)}%):</span>
                    <span>₹{gst.toFixed(2)}</span>
                  </div>
                  {Math.abs(roundOff) > 0.009 && (
                    <div className="flex justify-between items-center text-amber-100/70 text-xs">
                      <span>Round Off:</span>                      
                      <span>{roundOff < 0 ? `- ₹${Math.abs(roundOff).toFixed(2)}` : `+ ₹${roundOff.toFixed(2)}`}</span>
                    </div>
                  )}
                  <div className="border-t border-amber-500/20 pt-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-bold text-amber-50">Grand Total:</span>
                      <span className="text-3xl font-bold text-amber-400">
                        ₹{roundedGrandTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <motion.button
                  onClick={handleConfirmOrder}
                  disabled={isPlacingOrder || (cartItems.length === 0 && !previousOrder)}
                  className={`w-full font-bold py-4 rounded-xl transition-all duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed ${
                    isPlacingOrder
                      ? 'bg-amber-500 text-white'
                      : 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/20'
                  }`}
                  whileHover={isPlacingOrder ? {} : { scale: 1.03, y: -2, boxShadow: '0 10px 20px rgba(245, 158, 11, 0.4)' }}
                  whileTap={isPlacingOrder ? {} : { scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  {isPlacingOrder ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin mr-3" />
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5 mr-3" />
                      {orderId ? 'Update Order' : 'Confirm Order'}
                    </>
                  )}
                </motion.button>

                <p className="text-amber-100/60 text-center text-sm mt-4 flex items-center justify-center">
                  <Clock className="w-4 h-4 mr-1" />
                  Estimated preparation time will be shown after confirmation
                </p>
              </>
            )}
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};