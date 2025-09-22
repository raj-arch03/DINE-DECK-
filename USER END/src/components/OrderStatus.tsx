// src/components/OrderStatus.tsx

import React, { useState, useEffect } from 'react';
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { db } from '../config/firebase'; // Your Firestore config
import { doc, onSnapshot } from 'firebase/firestore';
// CORRECT: We now import the newly synchronized Order type
import { Order } from '../types/index';
import { CheckCircle, ChefHat, Clock, Loader, MessageSquare } from 'lucide-react';
import { AnimatedClock } from './AnimatedClock';

interface OrderStatusProps {
  orderId: string;
  onBackToMenu: (orderId: string) => void;
}

export const OrderStatus: React.FC<OrderStatusProps> = ({ orderId, onBackToMenu }) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  
  // State for the animated clock's progress (0 to 1)
  const [progress, setProgress] = useState(0);
  // Refs to manage the animation logic without causing re-renders
  const animationState = useRef({ lastUpdateTime: 0, rate: 0 });
  const animationFrameId = useRef<number | null>(null);
  const prevOrderRef = useRef<Order | null>(null);

  // This useEffect now correctly sets up a LIVE listener that will
  // automatically update the UI when the kitchen changes the order status.
  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    const orderRef = doc(db, 'orders', orderId);

    // onSnapshot creates a real-time subscription.
    // The code inside this block will re-run automatically every time
    // the document in Firestore is modified.
    const unsubscribe = onSnapshot(orderRef, (docSnap) => {
      if (docSnap.exists()) {
        // We get the data and cast it to our now-correct local Order type.
        setOrder({ id: docSnap.id, ...docSnap.data() } as Order);
      } else {
        console.error("Order not found!");
        setOrder(null);
      }
      setLoading(false);
    }, (error) => {
        console.error("Error subscribing to order status:", error);
        setLoading(false);
    });

    // When the component unmounts, we unsubscribe from the listener.
    return () => unsubscribe();
  }, [orderId]);

  // This useEffect handles the "fuzzy" ETA clock animation.
  // It adjusts the speed of the clock to match the kitchen's ETA without ever going backward.
  useEffect(() => {
    const stopAnimation = () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
    };

    if (order?.status === 'preparing' && order.etaSetAt && order.estimatedTime) {
      const now = Date.now();
      const totalDuration = order.estimatedTime * 60 * 1000;

      // Calculate the progress we should be at based on the *previous* animation rate.
      // This prevents the clock from jumping backward if the previous rate was faster.
      const timeSinceLastUpdate = now - animationState.current.lastUpdateTime;
      let currentProgress = progress + timeSinceLastUpdate * animationState.current.rate;

      // If the status just changed to 'preparing', we start from 0.
      if (prevOrderRef.current?.status !== 'preparing') {
        currentProgress = 0;
      }
      
      currentProgress = Math.max(0, Math.min(currentProgress, 1)); // Clamp progress between 0 and 1.

      // Calculate the new rate required to finish the remaining progress in the new remaining time.
      const realTimeElapsed = now - order.etaSetAt;
      const realTimeRemaining = totalDuration - realTimeElapsed;
      const progressRemaining = 1 - currentProgress;
      
      // New rate is (progress to go) / (time to go).
      // This will be slower if realTimeRemaining increases, and faster if it decreases.
      const newRate = realTimeRemaining > 0 ? progressRemaining / realTimeRemaining : 0.001;

      // Update the animation state ref with the new rate and timestamp.
      animationState.current = {
        lastUpdateTime: now,
        rate: newRate
      };

      const animate = () => {
        const animState = animationState.current;
        const timeDelta = Date.now() - animState.lastUpdateTime;
        
        setProgress(p => {
          const newProgress = p + timeDelta * animState.rate;
          return Math.min(newProgress, 1); // Don't exceed 100%
        });

        animationState.current.lastUpdateTime = Date.now();
        animationFrameId.current = requestAnimationFrame(animate);
      };
      
      // Set the progress to our calculated starting point and begin the animation loop.
      setProgress(currentProgress);
      animate();
    } else {
      // If order is not 'preparing', stop any running animation and reset progress.
      stopAnimation();
      setProgress(0);
      animationState.current = { lastUpdateTime: 0, rate: 0 };
    }

    prevOrderRef.current = order;

    // Cleanup function to stop animation when component unmounts or `order` changes.
    return () => stopAnimation();
  }, [order, progress]); // This effect re-runs every time the live order data from Firestore changes.

  // Helper function to get correct UI based on the LIVE order status
  const getStatusDetails = () => {
    switch (order?.status) {
      case 'pending': return { icon: <Clock className="w-16 h-16 text-orange-400" />, title: "Order Received", message: "Your thali is in the queue!" };
      case 'preparing': return { icon: <ChefHat className="w-16 h-16 text-blue-400" />, title: "Preparing Your Thali", message: "Our chefs are on it!" };
      case 'ready': return { icon: <CheckCircle className="w-16 h-16 text-green-400" />, title: "Order Ready!", message: "Your thali is ready for pickup!" };
      case 'served': return { icon: <motion.div>🍽️</motion.div>, title: "Order Complete!", message: "Enjoy your meal!" };
      default: return { icon: <Loader className="w-16 h-16 text-gray-400 animate-spin" />, title: "Checking Status...", message: "Just a moment." };
    }
  };

  // Helper function to get descriptive text based on progress
  const getProgressText = () => {
    if (progress < 0.1) return "Getting started...";
    if (progress < 0.5) return "In the works...";
    if (progress < 0.9) return "Halfway there!";
    if (progress < 1) return "Finishing up...";
    return "Almost ready!";
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-900 flex items-center justify-center p-4">
        <Loader className="w-12 h-12 text-white animate-spin" />
      </div>
    );
  }
  
  if (!order) {
    return (
       <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-900 flex items-center justify-center p-4 text-white text-center">
         <div>
            <h2 className="text-2xl font-bold">Order Not Found</h2>
            <button
              onClick={onBackToMenu}
              className="mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl"
            >
              Back to Menu
            </button>
         </div>
       </div>
    );
  }
  
  const { icon, title, message } = getStatusDetails();

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 bg-[#0a0d1f]"
      style={{
        backgroundImage: `
          radial-gradient(circle at top left, rgba(255, 193, 7, 0.05), transparent 40%),
          radial-gradient(circle at bottom right, rgba(255, 193, 7, 0.05), transparent 40%),
          url("data:image/svg+xml,%3csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3e%3cg fill='%23FFC107' fill-opacity='0.06'%3e%3cpath d='M50 25 C 25 25 25 65 50 65 C 75 65 75 45 50 25 Z M50 30 C 69 30 69 60 50 60 C 31 60 31 30 50 30' /%3e%3cpath d='M5 5 C -20 5 -20 45 5 45 C 30 45 30 25 5 5 Z M5 10 C 24 10 24 40 5 40 C -14 40 -14 10 5 10' /%3e%3cpath d='M95 55 C 70 55 70 95 95 95 C 120 95 120 75 95 55 Z M95 60 C 114 60 114 90 95 90 C 76 90 76 60 95 60' /%3e%3ccircle cx='20' cy='80' r='3'/%3e%3ccircle cx='80' cy='20' r='3'/%3e%3ccircle cx='80' cy='80' r='2'/%3e%3ccircle cx='20' cy='20' r='2'/%3e%3cg fill-opacity='0.07'%3e%3cpath d='M50 10 C 65 5 75 15 70 25 C 65 35 55 30 50 20 C 45 10 40 5 50 10 Z' /%3e%3cpath d='M15 75 L25 60 L35 75 Z' transform='rotate(10 25 67.5)' /%3e%3cpath d='M80 60 C 90 60 95 50 90 45 C 85 40 80 45 80 50 Z' transform='rotate(-15 85 50)' /%3e%3cpath d='M90 45 C 92 42 95 40 93 38 Z' transform='rotate(-15 85 50)' /%3e%3c/g%3e%3c/g%3e%3c/svg%3e")
      `
      }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm bg-slate-900/60 backdrop-blur-lg rounded-3xl text-white text-center p-8 shadow-2xl border border-amber-500/20"
      >
        <motion.div
          key={order.status} // This makes the icon re-animate when the status changes!
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mx-auto mb-6 w-24 h-24 rounded-full flex items-center justify-center bg-slate-800/50 border border-amber-500/20"
        >
          {icon}
        </motion.div>
        
        <h1 className="text-3xl font-bold mb-4 text-amber-50">{title}</h1>
        
        {/* This block renders the 3D clock and progress text when the order is being prepared */}
        {order.status === 'preparing' && order.estimatedTime && (
          <motion.div
            className="mb-6 h-48 flex flex-col items-center justify-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <AnimatedClock
              durationMinutes={order.estimatedTime}
              progress={progress}
            />
            <p className="text-amber-100/70 text-sm mt-4 font-medium">{getProgressText()}</p>
          </motion.div>
        )}
        <div className="bg-slate-800/50 rounded-xl p-4 mb-6 border border-amber-500/20">
          <div className="flex justify-between py-2 border-b border-amber-500/10">
            <span className="text-amber-100/70">Order ID:</span>
            <span className="font-mono">{order.id.slice(-8).toUpperCase()}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-amber-500/10">
            <span className="text-amber-100/70">Table:</span>
            {/* CORRECTLY displays the table number from the LIVE order object */}
            <span className="font-bold">{order.tableNumber}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-amber-100/70">Total:</span>
            {/* CORRECTLY displays the total amount from the LIVE order object */}
            <span className="font-bold text-amber-400">₹{order.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        {order.notes && (
          <div className="bg-slate-800/50 rounded-xl p-4 mb-6 border border-amber-500/20 text-left">
            <div className="flex items-center mb-2">
              <MessageSquare className="w-5 h-5 mr-2 text-amber-400" />
              <h3 className="font-semibold text-amber-50">Your Instructions</h3>
            </div>
            <p className="text-amber-100/80 text-sm italic">"{order.notes}"</p>
          </div>
        )}

        <p className="text-lg text-amber-200 font-medium mb-8">{message}</p>
        
        <button
          onClick={() => onBackToMenu(orderId)}
          className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold py-4 rounded-xl transition-transform transform hover:scale-105 shadow-lg shadow-amber-500/20"
        >
          Order More Items
        </button>
      </motion.div>
    </div>
  );
};