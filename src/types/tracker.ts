export type OrderStatus = 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
export type PaymentStatus = 'Pending' | 'Paid' | 'Refunded';
export type WorkStatus = 'Not Started' | 'In Progress' | 'On Hold' | 'Completed';
export type PaymentMethod = 'Cash on Delivery' | 'Pay Later';

export interface ClientRecord {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface CategoryRecord {
  id: number;
  name: string;
  description: string;
  active: boolean;
}

export interface DesignRecord {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  imageUrl: string;
  price: number;
  available: boolean;
  dateAdded: string;
}

export interface ProductRecord {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  imageUrl: string;
  price: number;
  stockQuantity: number;
  available: boolean;
}

export interface CartItemRecord {
  id: number;
  clientId: number;
  itemType: 'DESIGN' | 'PRODUCT';
  itemId: number;
  quantity: number;
}

export interface WishlistItemRecord {
  id: number;
  clientId: number;
  itemType: 'DESIGN' | 'PRODUCT';
  itemId: number;
}

export interface OrderItemRecord {
  itemType: 'DESIGN' | 'PRODUCT';
  itemId: number;
  itemName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CustomerOrderRecord {
  id: number;
  orderNumber: string;
  clientId: number;
  orderDate: string;
  totalAmount: number;
  deliveryAddress: string;
  contactPhone: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  notes: string;
  items: OrderItemRecord[];
}

export interface PaymentRecord {
  id: number;
  orderId: number;
  orderNumber: string;
  clientId: number;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  transactionRef: string;
  paymentDate: string;
  notes: string;
}

export interface WorkOrderUpdateRecord {
  id: number;
  progressPercentage: number;
  statusSnapshot: WorkStatus;
  clientVisibleNote: string;
  updatedBy: string;
  createdAt: string;
}

export interface WorkOrderRecord {
  id: number;
  workOrderCode: string;
  clientId: number;
  orderId: number | null;
  projectName: string;
  projectDescription: string;
  assignedMember: string;
  startDate: string;
  expectedCompletionDate: string;
  actualCompletionDate: string;
  workStatus: WorkStatus;
  progressPercentage: number;
  internalNotes: string;
  updates: WorkOrderUpdateRecord[];
}
