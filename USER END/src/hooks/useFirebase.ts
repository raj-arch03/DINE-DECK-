import { useState, useCallback } from 'react';
import { collection, addDoc, doc, onSnapshot, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Order } from '../types';
import { toast } from 'react-hot-toast';

export const useFirebase = () => {
  const [loading, setLoading] = useState(false);

  const createOrder = useCallback(async (order: Omit<Order, 'id'>) => {
    setLoading(true);
    try {
      const docRef = await addDoc(collection(db, 'orders'), order);
      console.log('Order created with ID:', docRef.id);
      toast.success('Order placed successfully!');
      return docRef.id;
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Failed to place order. Please try again.');
      throw error;
          } finally {
      setLoading(false);
    }
  }, []);
  
  const getOrder = useCallback(async (orderId: string): Promise<Order | null> => {
    setLoading(true);
    try {
      const orderRef = doc(db, 'orders', orderId);
      const docSnap = await getDoc(orderRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Order;
      }
      return null;
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);
  const updateOrder = useCallback(async (orderId: string, data: Partial<Order>) => {
    setLoading(true);
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, data);
      toast.success('Order updated successfully!');
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order. Please try again.');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const subscribeToOrder = useCallback((orderId: string, callback: (order: Order) => void) => {
    const unsubscribe = onSnapshot(doc(db, 'orders', orderId), (doc) => {
      if (doc.exists()) {
        callback({ id: doc.id, ...doc.data() } as Order);
      }
    });
    
    return unsubscribe;
  }, []);

  const updateOrderStatus = useCallback(async (orderId: string, status: Order['status'], eta?: number) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status, ...(eta && { eta }) });
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  }, []);

  return {
    createOrder,
    getOrder,
    updateOrder,
    subscribeToOrder,
    updateOrderStatus,
    loading
  };
};