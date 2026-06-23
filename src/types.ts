export interface BusinessSettings {
  businessName: string;
  businessAddress: string;
  contactNumber: string;
  email: string;
  invoicePrefix: string;
  currencySymbol: string;
  upiId: string;
  gstEnabled: boolean;
  gstNumber: string;
  gstRate: number;
  termsAndConditions: string;
  logoUrl: string;
  adminPin: string;
  securityQuestion: string;
  securityAnswer: string;
  theme: 'black-gold' | 'royal-dark';
  qrCodeUrl?: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  whatsApp: string;
  address: string;
  notes: string;
  createdAt: string;
}

export enum LeadStatus {
  NEW = 'NEW',
  HOT = 'HOT',
  FOLLOW_UP = 'FOLLOW_UP',
  CONVERTED = 'CONVERTED',
  LOST = 'LOST'
}

export interface Lead {
  id: string;
  customerName: string;
  mobile: string;
  whatsApp: string;
  source: string; // e.g. Instagram, Referral, WeddingWire
  status: LeadStatus;
  eventType: string;
  estimatedBudget: number;
  notes: string;
  followUpDate: string;
  createdAt: string;
}

export interface Package {
  id: string;
  name: string;
  price: number;
  inclusions: string[];
  isCustom?: boolean;
}

export type EventType =
  | 'Wedding'
  | 'Pre-Wedding'
  | 'Engagement'
  | 'Birthday'
  | 'Reception'
  | 'Cinematic Video'
  | 'Drone Shoot'
  | 'Album Design'
  | 'Corporate Event'
  | 'Custom Event';

export interface BookingAttachment {
  name: string;
  size: string;
  type: string;
  dateAdded: string;
  dataUrl?: string; // Simulate upload
}

export interface Booking {
  id: string;
  bookingNumber: string;
  customerId: string;
  eventType: EventType;
  customEventType?: string;
  eventDate: string;
  location: string;
  packageId: string; // references package ID or "custom"
  packageName: string;
  packagePrice: number;
  customInclusions?: string[];
  totalAmount: number;
  discount: number;
  advancePaid: number;
  remainingAmount: number;
  notes: string;
  status: 'Inquiry' | 'Confirmed' | 'Completed' | 'Cancelled';
  paymentStatus: 'Pending' | 'Completely Paid' | 'Advance Paid' | 'No Advance';
  createdAt: string;
  attachments: BookingAttachment[];
}

export interface Invoice {
  invoiceNumber: string;
  bookingId: string;
  date: string;
  dueDate: string;
  gstEnabled: boolean;
  gstRate: number;
  discount: number;
  remarks: string;
  paymentMode: string;
}

export interface Quotation {
  quotationNumber: string;
  leadId?: string;
  customerName: string;
  mobile: string;
  whatsApp: string;
  date: string;
  eventType: string;
  location: string;
  packageName: string;
  packagePrice: number;
  customInclusions: string[];
  totalAmount: number;
  discount: number;
  validUntil: string;
  remarks: string;
  convertedToInvoice: boolean;
  invoiceNumber?: string;
}

export interface PaymentReceipt {
  receiptNumber: string;
  bookingId: string;
  customerName: string;
  date: string;
  amountPaid: number;
  paymentMode: string;
  paymentType: 'Advance' | 'Installment' | 'Final Payment';
  remarks: string;
}

export type ExpenseCategory = 'Equipment' | 'Travel' | 'Staff' | 'Miscellaneous';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  notes: string;
}

export interface Activity {
  id: string;
  type: 'booking' | 'payment' | 'expense' | 'customer' | 'lead';
  title: string;
  description: string;
  amount?: number;
  date: string;
}

export interface SessionState {
  isAdminLoggedIn: boolean;
  isLocked: boolean;
}
