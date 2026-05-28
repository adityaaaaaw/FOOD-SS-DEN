import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  query, 
  orderBy, 
  onSnapshot 
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase";
import { Order } from "./data";

/**
 * Validates order details to ensure all required fields are present.
 */
export function validateOrder(order: Partial<Order>): { valid: boolean; error?: string } {
  if (!order.customerName || !order.customerName.trim()) {
    return { valid: false, error: "Customer name is required" };
  }
  if (!order.phone || !order.phone.trim()) {
    return { valid: false, error: "Phone number is required" };
  }
  if (order.orderType === "delivery" && (!order.deliveryAddress || !order.deliveryAddress.trim())) {
    return { valid: false, error: "Delivery address is required for delivery orders" };
  }
  if (!order.items || order.items.length === 0) {
    return { valid: false, error: "Order items cannot be empty" };
  }
  return { valid: true };
}

/**
 * Sanitizes an order object so that it contains no undefined values,
 * making it 100% safe for Firestore setDoc/addDoc calls.
 */
export function sanitizeOrderForFirestore(order: Order): any {
  const deliveryAddress = order.deliveryAddress || "";
  const customerName = order.customerName || "";
  const phone = order.phone || "";
  const notes = order.notes || "";
  const landmark = order.landmark || "";
  const tableNumber = order.tableNumber || "";

  const sanitized: any = {
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: customerName,
    phone: phone,
    orderType: order.orderType || "dine-in",
    totalItems: order.totalItems || 0,
    totalAmount: order.totalAmount || 0,
    estimatedPrepTime: order.estimatedPrepTime || "15–20 mins",
    status: order.status || "pending",
    placedAt: order.placedAt || new Date().toISOString(),
    
    // Ensure dine-in table number is saved; delivery fields are saved as null
    tableNumber: order.orderType === "dine-in" ? tableNumber : null,
    deliveryAddress: order.orderType === "delivery" ? deliveryAddress : null,
    
    // Explicit requested fields
    notes: notes || null,
    landmark: landmark || null,
    latitude: order.latitude !== undefined && order.latitude !== null ? order.latitude : null,
    longitude: order.longitude !== undefined && order.longitude !== null ? order.longitude : null,
  };

  // Sanitize the items array as well
  if (Array.isArray(order.items)) {
    sanitized.items = order.items.map((item) => ({
      id: item.id || "",
      name: item.name || "",
      price: item.price || 0,
      quantity: item.quantity || 0,
      image: item.image || "",
    }));
  } else {
    sanitized.items = [];
  }

  // Remove any remaining undefined fields entirely or replace them with null
  Object.keys(sanitized).forEach((key) => {
    if (sanitized[key] === undefined) {
      sanitized[key] = null;
    }
  });

  return sanitized;
}

/**
 * Saves a new order to Firestore.
 */
export async function addOrderToFirestore(order: Order): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase not configured");
  }

  // Validate the order structure
  const validation = validateOrder(order);
  if (!validation.valid) {
    throw new Error(validation.error || "Invalid order details");
  }

  // Sanitize to completely eliminate undefined values
  const sanitized = sanitizeOrderForFirestore(order);

  const docRef = doc(db, "orders", sanitized.id);
  await setDoc(docRef, sanitized);
}

/**
 * Updates the status of an order in Firestore.
 */
export async function updateOrderStatusInFirestore(id: string, status: Order["status"]): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase not configured");
  }
  const docRef = doc(db, "orders", id);
  await updateDoc(docRef, { status });
}

/**
 * Subscribes to orders in real-time.
 * Returns an unsubscribe function.
 */
export function subscribeToFirestoreOrders(
  onUpdate: (orders: Order[]) => void,
  onError: (error: Error) => void
): () => void {
  if (!isFirebaseConfigured || !db) {
    onError(new Error("Firebase not configured"));
    return () => {};
  }

  // Direct collection reference to avoid any index requirement
  const colRef = collection(db, "orders");
  
  return onSnapshot(
    colRef,
    (snapshot) => {
      const orders: Order[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        orders.push({
          ...data,
          id: doc.id || data.id,
        } as Order);
      });

      // Sort in-memory by placedAt descending (newest orders first)
      orders.sort((a, b) => {
        const timeA = a.placedAt ? new Date(a.placedAt).getTime() : 0;
        const timeB = b.placedAt ? new Date(b.placedAt).getTime() : 0;
        return timeB - timeA;
      });

      onUpdate(orders);
    },
    (error) => {
      console.error("Firestore snapshot listener error:", error);
      onError(error);
    }
  );
}
