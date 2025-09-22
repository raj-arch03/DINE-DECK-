import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Users, IndianRupee, ListOrdered, Timer, FileText, CheckCircle } from 'lucide-react';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Order } from '../types/Order';
import { format } from 'date-fns';
import { BillGenerationModal } from './BillGenerationModal';

const statusStyles: { [key: string]: string } = {
  pending: 'bg-orange-100 text-orange-800 border-orange-300',
  preparing: 'bg-blue-100 text-blue-800 border-blue-300',
  ready: 'bg-teal-100 text-teal-800 border-teal-300',
  served: 'bg-green-100 text-green-800 border-green-300',
};

export const TodaysOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [selectedOrderForBill, setSelectedOrderForBill] = useState<Order | null>(null);
  const today = new Date();

  useEffect(() => {
    const startOfDay = new Date(today.setHours(0, 0, 0, 0)).getTime();
    const endOfDay = new Date(today.setHours(23, 59, 59, 999)).getTime();

    const q = query(
      collection(db, "orders"),
      where("orderTime", ">=", startOfDay),
      where("orderTime", "<=", endOfDay),
      orderBy("orderTime", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        ...(doc.data() as Order),
        id: doc.id,
      }));
      setOrders(ordersData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching today's orders:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleGenerateBillClick = (order: Order) => {
    setSelectedOrderForBill(order);
    setIsBillModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsBillModalOpen(false);
    setSelectedOrderForBill(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <>
    <BillGenerationModal
      isOpen={isBillModalOpen}
      onClose={handleCloseModal}
      order={selectedOrderForBill}
    />
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500 rounded-lg">
                <ListOrdered className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Today's Orders</h1>
                <p className="text-sm text-gray-500">A complete log of all orders placed today.</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg">
              <Calendar className="w-5 h-5 text-gray-500" />
              <span className="font-medium text-gray-700">{format(today, 'PPP')}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {orders.length === 0 ? (
          <div className="text-center py-16">
            <ListOrdered className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700">No Orders Yet Today</h2>
            <p className="text-gray-500 mt-1">New orders will appear here as they are placed.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -5, boxShadow: '0px 10px 20px rgba(0,0,0,0.05)' }}
                className="bg-white rounded-2xl shadow-lg p-4"
              >
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <h3 className="font-bold text-gray-800">Order #{order.id.slice(-4)}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                      <span className="flex items-center gap-1.5"><Users size={14} /> Table {order.tableNumber}</span>
                      <span className="flex items-center gap-1.5"><Clock size={14} /> {format(order.orderTime, 'p')}</span>
                      {order.estimatedTime && (
                        <span className="flex items-center gap-1.5 text-blue-600 font-medium"><Timer size={14} /> ETA: {order.estimatedTime} min</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full capitalize border ${statusStyles[order.status]}`}>
                      {order.status}
                    </span>
                    <p className="font-bold text-lg text-green-600 flex items-center gap-1"><IndianRupee size={16} />{Math.floor(order.totalAmount).toFixed(2)}</p>
                  </div>
                  <div className="w-full sm:w-auto flex justify-end mt-2 sm:mt-0">
                    {order.billGenerated ? (
                      <span className="flex items-center gap-2 text-sm font-semibold text-green-600 bg-green-100 px-3 py-1.5 rounded-lg">
                        <CheckCircle size={16} />
                        Bill Generated
                      </span>
                    ) : (
                      <button
                        onClick={() => handleGenerateBillClick(order)}
                        className="flex items-center gap-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 px-3 py-1.5 rounded-lg transition-colors shadow-sm hover:shadow-md">
                        <FileText size={16} />
                        Generate Bill
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-3 border-t border-gray-200 pt-3">
                  <h4 className="text-sm font-semibold text-gray-600 mb-2">Items:</h4>
                  <ul className="space-y-1 text-sm text-gray-700">
                    {order.items.map((item) => (
                      <li key={item.id} className="py-1">
                        <div className="flex justify-between">
                          <span>{item.quantity}x {item.name}</span>
                          <span className="font-mono">₹{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                        {item.notes && (
                          <p className="text-xs text-amber-700 italic pl-4">- {item.notes}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                  {order.notes && (
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <p className="text-xs font-semibold text-amber-700">Instructions:</p>
                      <p className="text-sm text-amber-800 italic">{order.notes}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
    </>
  );
};