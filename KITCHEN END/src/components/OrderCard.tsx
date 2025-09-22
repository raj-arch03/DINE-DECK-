import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Users, IndianRupee, Timer, UtensilsCrossed } from 'lucide-react';
import { Order, OrderStatus } from '../types/Order';
import { ETAInput } from './ETAInput';

interface OrderCardProps {
  order: Order;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
  onETAChange: (orderId: string, eta: number) => void;
}

const statusColors = {
  pending: 'border-amber-500',
  preparing: 'border-indigo-500',
  ready: 'border-cyan-500',
  served: 'bg-gray-50 border-gray-200 text-gray-800',
};

const statusOptions: { value: OrderStatus; label: string; color: string }[] = [
  { value: 'pending', label: 'Pending', color: 'bg-orange-500 hover:bg-orange-600' },
  { value: 'preparing', label: 'Preparing', color: 'bg-blue-500 hover:bg-blue-600' },
  { value: 'ready', label: 'Ready', color: 'bg-teal-500 hover:bg-teal-600' },
];

export const OrderCard: React.FC<OrderCardProps> = ({ order, onStatusChange, onETAChange }) => {
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTimeElapsed = (timestamp: number) => {
    const now = Date.now();
    const elapsed = Math.floor((now - timestamp) / 1000 / 60);
    return elapsed;
  };

  const getRemainingETA = () => {
    if (!order.estimatedTime || !order.etaSetAt) return null;
    
    const now = Date.now();
    const elapsedSinceETA = Math.floor((now - order.etaSetAt) / 1000 / 60);
    const remaining = order.estimatedTime - elapsedSinceETA;
    
    return Math.max(0, remaining);
  };

  const timeElapsed = getTimeElapsed(order.orderTime);
  const remainingETA = getRemainingETA();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -5, rotateY: 2, boxShadow: '0px 15px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)' }}
      transition={{ layout: { duration: 0.4, type: 'spring' } }}
      className={`flex flex-col bg-white rounded-2xl shadow-lg border-l-4 p-5 ${statusColors[order.status]}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="flex items-center gap-3">
            <h3 className="text-2xl font-bold text-gray-800">Order #{order.id.slice(-4)}</h3>
            <div className="flex items-center gap-1 text-gray-600">
              <Users size={16} />
              <span className="text-sm font-medium">Table {order.tableNumber}</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
            <div className="flex items-center gap-1">
              <Clock size={14} />
              <span>{formatTime(order.orderTime)}</span>
            </div>
            <span className={`font-medium ${timeElapsed > 15 ? 'text-red-500' : timeElapsed > 10 ? 'text-orange-500' : 'text-green-500'}`}>
              {timeElapsed}m ago
            </span>
            {remainingETA !== null && (
              <div className="flex items-center gap-1 font-semibold">
                <Timer size={14} />
                <span className={`font-medium ${remainingETA <= 2 ? 'text-red-500' : remainingETA <= 5 ? 'text-orange-500' : 'text-green-500'}`}>
                  {remainingETA}m left
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-gray-800">
            <IndianRupee size={16} />
            <span className="text-xl font-bold">₹{order.totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="my-4">
        <ETAInput
          currentETA={order.estimatedTime}
          onETAChange={(eta) => onETAChange(order.id, eta)}
        />
      </div>

      <div className="mb-5 bg-gray-50 p-3 rounded-lg max-h-32 overflow-y-auto flex-grow">
        <div className="space-y-2">
          {order.items.map((item) => (
            <div key={item.id}>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-800">
                  {item.quantity}x {item.name}
                </span>
                <span className="text-gray-600 font-mono">₹{item.price.toFixed(2)}</span>
              </div>
              {item.notes && (
                <p className="text-xs text-amber-800 italic pl-4">- {item.notes}</p>
              )}
            </div>
          ))}
        </div>
        {order.notes && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs font-semibold text-amber-700">Instructions:</p>
            <p className="text-sm text-amber-800 italic">{order.notes}</p>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-auto">
        {order.status === 'ready' ? (
          <button
            onClick={() => onStatusChange(order.id, 'served')}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-white font-bold text-sm transition-all duration-200 bg-green-500 hover:bg-green-600 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-green-500/50"
          >
            <UtensilsCrossed size={16} /> Serve
          </button>
        ) : (
          statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onStatusChange(order.id, option.value)}
              disabled={order.status === option.value}
              className={`
                flex-1 py-2.5 px-3 rounded-lg text-white font-semibold text-sm transition-all duration-200
                ${order.status === option.value
                  ? 'bg-gray-400 cursor-not-allowed opacity-70'
                  : `${option.color} transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg`
                }
              `}
            >
              {option.label}
            </button>
          ))
        )}
      </div>
    </motion.div>
  );
};