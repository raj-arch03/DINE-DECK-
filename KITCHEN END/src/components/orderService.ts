import {
  collection,
  addDoc,
  writeBatch,
  doc,
  Timestamp,
  Firestore,
} from 'firebase/firestore';

// This interface represents the structure of an item within an order.
interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  notes?: string; // Optional notes for a specific item
}

// This interface represents the data payload for a new order,
// as it might be received from the user-facing application.
interface NewOrderData {
  tableNumber: number;
  items: OrderItem[];
  specialInstructions?: string; // Optional special instructions for the whole order
  instruction?: string;
}

/**
 * Creates a new order document in the 'orders' collection in Firestore.
 * This function would be called from the user-end application when an order is placed.
 * It includes the special instructions provided by the user.
 *
 * @param db The Firestore database instance.
 * @param orderData The details of the order from the user.
 * @returns The ID of the newly created order document.
 */
export const createOrderInFirestore = async (
  db: Firestore,
  orderData: NewOrderData
): Promise<string> => {
  try {
    // 1. Calculate the total amount for the order.
    const totalAmount = orderData.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // 2. Construct the document, including the special instructions.
    const newOrderDocument = {
      ...orderData,
      specialInstructions: orderData.specialInstructions || '',
      instruction: orderData.instruction || '',
      status: 'pending',
      orderTime: Timestamp.now(),
      totalAmount,
    };

    // 3. Add the new document to the 'orders' collection.
    const docRef = await addDoc(collection(db, 'orders'), newOrderDocument);

    console.log('Order placed successfully. Document ID: ', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating order in Firestore: ', error);
    throw new Error('Failed to place the order.');
  }
};

/**
 * Marks all orders for a table as having their bill generated.
 *
 * @param db The Firestore database instance.
 * @param orderIds The IDs of the order documents to update.
 */
export const generateBillForTable = async (
  db: Firestore,
  orderIds: string[]
): Promise<void> => {
  try {
    const batch = writeBatch(db);
    orderIds.forEach(orderId => {
      const orderRef = doc(db, 'orders', orderId);
      batch.update(orderRef, { billGenerated: true });
    });
    await batch.commit();
    console.log(`Successfully generated bill for ${orderIds.length} orders.`);
  } catch (error) {
    console.error('Error generating bill in Firestore: ', error);
    throw new Error('Failed to generate bill.');
  }
};