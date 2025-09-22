import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer, IndianRupee } from 'lucide-react';
import { Order, OrderItem } from '../types/Order';
import { generateBillForTable } from './orderService';
import { db } from '../config/firebase';

interface BillGenerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
}

const CGST_RATE = 0.025; // 2.5%
const SGST_RATE = 0.025; // 2.5%
const SERVICE_CHARGE_RATE = 0.10; // 10%

export const BillGenerationModal: React.FC<BillGenerationModalProps> = ({
  isOpen,
  onClose,
  order,
}) => {
  if (!order) return null;

  // An order's items are already a list. No aggregation needed for a single order.
  const items = order.items;
  const subTotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const serviceCharge = subTotal * SERVICE_CHARGE_RATE;
  const taxableAmount = subTotal + serviceCharge;
  const cgst = taxableAmount * CGST_RATE;
  const sgst = taxableAmount * SGST_RATE;
  const grandTotal = taxableAmount + cgst + sgst;
  const roundedGrandTotal = Math.floor(grandTotal);
  const roundingAdjustment = roundedGrandTotal - grandTotal;

  const handleGenerateBill = async () => {
    // Only bill the single order passed to the modal
    if (order.id) {
      try {
        await generateBillForTable(db, [order.id]);
        console.log(`Bill generated for order ${order.id}`);
      } catch (error) {
        console.error("Failed to generate bill:", error);
      }
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative"
            onClick={e => e.stopPropagation()}
          >
            <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
              <X size={24} />
            </button>

            <div className="text-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">The Grand Eatery</h2>
                <p className="text-xs text-gray-500">123 Culinary Lane, Food City</p>
                <p className="text-xs text-gray-500">GSTIN: 27ABCDE1234F1Z5</p>
            </div>

            <div className="flex justify-between items-baseline mb-2">
                <h3 className="text-lg font-semibold text-gray-800">Bill for Table {order.tableNumber}</h3>
                <p className="text-xs text-gray-500">{new Date().toLocaleString()}</p>
            </div>

            <div className="border-t border-b border-gray-200 my-4 py-4 max-h-60 overflow-y-auto">
              {items.length > 0 ? (
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-200">
                            <th className="text-left font-medium text-gray-500 pb-2">Item</th>
                            <th className="text-center font-medium text-gray-500 pb-2">Qty</th>
                            <th className="text-right font-medium text-gray-500 pb-2">Price</th>
                            <th className="text-right font-medium text-gray-500 pb-2">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                      {items.map(item => (
                        <tr key={item.id}>
                          <td className="py-1 text-gray-700">{item.name}</td>
                          <td className="py-1 text-center text-gray-600">{item.quantity}</td>
                          <td className="py-1 text-right font-mono text-gray-600">₹{item.price.toFixed(2)}</td>
                          <td className="py-1 text-right font-mono text-gray-800 font-semibold">₹{(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                </table>
              ) : (
                <p className="text-center text-gray-500">This order has no items to bill.</p>
              )}
            </div>

            {items.length > 0 && (
              <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-mono text-gray-800">₹{subTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                      <span className="text-gray-600">Service Charge ({SERVICE_CHARGE_RATE * 100}%)</span>
                      <span className="font-mono text-gray-800">₹{serviceCharge.toFixed(2)}</span>
                  </div>
                  <hr className="border-dashed" />
                  <div className="flex justify-between">
                      <span className="text-gray-600">CGST ({CGST_RATE * 100}%)</span>
                      <span className="font-mono text-gray-800">₹{cgst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                      <span className="text-gray-600">SGST ({SGST_RATE * 100}%)</span>
                      <span className="font-mono text-gray-800">₹{sgst.toFixed(2)}</span>
                  </div>
                  {roundingAdjustment !== 0 && (
                    <div className="flex justify-between pt-2 mt-2 border-t border-dashed">
                        <span className="text-gray-600">Rounding Off</span>
                        <span className="font-mono text-gray-800">₹{roundingAdjustment.toFixed(2)}</span>
                    </div>
                  )}
                  <hr />
                  <div className="flex justify-between items-center font-bold text-lg mt-2">
                      <span className="text-gray-800">Grand Total</span>
                      <span className="text-green-600 flex items-center gap-1"><IndianRupee size={18} />{roundedGrandTotal.toFixed(2)}</span>
                  </div>
                  <p className="text-center text-xs text-gray-500 pt-4">Thank you for dining with us!</p>
              </div>
            )}

            <button onClick={handleGenerateBill} disabled={items.length === 0} className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-white font-bold transition-all duration-200 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-blue-500/50 mt-6">
              <Printer size={18} /> Confirm & Generate Bill
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};