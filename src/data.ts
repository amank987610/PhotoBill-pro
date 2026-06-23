import {
  BusinessSettings,
  Customer,
  Lead,
  LeadStatus,
  Package,
  Booking,
  Expense,
  PaymentReceipt,
  Quotation,
  Activity
} from './types';

export const INITIAL_SETTINGS: BusinessSettings = {
  businessName: 'Vivid Memories Photography & Cinematic Films',
  businessAddress: 'Suite 405, Gold Crest Corporate Complex, Juhu-Tara Road, Mumbai - 400049',
  contactNumber: '+91 98765 43210',
  email: 'hello@vividmemories.in',
  invoicePrefix: 'VM-2026-',
  currencySymbol: '₹',
  upiId: 'vividmemories@okaxis',
  gstEnabled: false,
  gstNumber: '27AAAAA1111A1Z1',
  gstRate: 18,
  termsAndConditions: '1. 40% Advance is required to lock the event date. Remaining balance is due on or before the event date.\n2. Audio / video approvals must be communicated within 7 days of receiving raw samples.\n3. Raw files will only be shared after 100% contract payment is cleared.\n4. Travel & accommodation outside Mumbai to be taken care of by the client.\n5. Wedding Album design includes 2 revisions. Extra revisions will be charged at ₹5,000 per draft.',
  logoUrl: '', // Will simulate an elegant fallback monogram
  adminPin: '1234',
  securityQuestion: 'What is your photography brand signature style?',
  securityAnswer: 'Cinematic Gold',
  theme: 'black-gold',
  qrCodeUrl: ''
};

export const INITIAL_PACKAGES: Package[] = [
  {
    id: 'pkg-silver',
    name: 'Silver Wedding Package',
    price: 45000,
    inclusions: [
      '1 Traditional Photographer (1 Day)',
      '1 Traditional Videographer (1 Day)',
      '1 Professional Album (200 Photos, Glossy Finish)',
      'High-res copy of selected 150 edited pictures',
      'Delivery timeline: 45 Days'
    ]
  },
  {
    id: 'pkg-gold',
    name: 'Gold Wedding & Cinematic Package',
    price: 85000,
    inclusions: [
      '1 Candid Photographer',
      '1 Cinematic Videographer',
      '1 Traditional Photographer',
      'Cinematic Teaser (60 seconds) & Full Video (20 mins)',
      'Premium Wedding Album (300 Photos, Matte)',
      'Sangeet/Pre-wedding shoot included',
      'Delivery timeline: 30 Days'
    ]
  },
  {
    id: 'pkg-platinum',
    name: 'Platinum Elite Cinematic Package',
    price: 150000,
    inclusions: [
      '2 Candid Photographers',
      '2 Cinematic Film Shooters',
      'Drone Aerial Shoot (4K UHD, Day session)',
      'Exclusive Pre-Wedding Video & Photoshoot',
      'Signature Wedding Film (30 mins) + Reel (60s)',
      '2 Premium Flush-Mount Wedding Albums',
      'Live Streaming of Wedding ceremony on YouTube IP link',
      'Delivery timeline: 20 Days'
    ]
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'Aarav Malhotra',
    mobile: '9820012345',
    whatsApp: '9820012345',
    address: 'A-201, Whispering Palms, Bandra West, Mumbai',
    notes: 'Premium client, loves candids. Prefers warm lighting correction.',
    createdAt: '2026-03-10T12:00:00Z'
  },
  {
    id: 'cust-2',
    name: 'Ananya Sharma',
    mobile: '9833445566',
    whatsApp: '9833445566',
    address: 'Penthouse B, Lodha Park, Worli, Mumbai',
    notes: 'Bride references from Instagram. Highly detailed-oriented regarding background colors.',
    createdAt: '2026-04-12T14:30:00Z'
  },
  {
    id: 'cust-3',
    name: 'Rohit Deshmukh',
    mobile: '9111223344',
    whatsApp: '9111223344',
    address: 'Rowhouse No 14, Orchid Flora, Pune',
    notes: 'Recommended by Gold Customer Aarav. Booking Reception and Sangeet.',
    createdAt: '2026-05-01T09:15:00Z'
  }
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    customerName: 'Vikram Grover',
    mobile: '9819988776',
    whatsApp: '9819988776',
    source: 'Instagram',
    status: LeadStatus.HOT,
    eventType: 'Pre-Wedding',
    estimatedBudget: 35000,
    notes: 'Looking for a premium beachside shoot in Alibaug. Needs a photographer with drone.',
    followUpDate: '2026-06-25',
    createdAt: '2026-06-18T10:00:00Z'
  },
  {
    id: 'lead-2',
    customerName: 'Megha Singhania',
    mobile: '9788665544',
    whatsApp: '9788665544',
    source: 'WeddingWire',
    status: LeadStatus.NEW,
    eventType: 'Wedding',
    estimatedBudget: 90000,
    notes: 'Inquired about Gold Package for December 15 wedding. Sent introductory pricing.',
    followUpDate: '2026-06-27',
    createdAt: '2026-06-22T15:20:00Z'
  },
  {
    id: 'lead-3',
    customerName: 'Siddharth Roy',
    mobile: '9655443322',
    whatsApp: '9655443322',
    source: 'Referral',
    status: LeadStatus.FOLLOW_UP,
    eventType: 'Engagement',
    estimatedBudget: 25000,
    notes: 'Had initial call, client requested custom inclusions list. Sending update tomorrow.',
    followUpDate: '2026-06-24',
    createdAt: '2026-06-15T11:40:00Z'
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'book-1',
    bookingNumber: 'PB-2026-001',
    customerId: 'cust-1',
    eventType: 'Wedding',
    eventDate: '2026-07-12',
    location: 'Taj Lands End, Bandra, Mumbai',
    packageId: 'pkg-gold',
    packageName: 'Gold Wedding & Cinematic Package',
    packagePrice: 85000,
    customInclusions: ['Extended Drone Coverage during Sangeet'],
    totalAmount: 90000,
    discount: 5000,
    advancePaid: 40000,
    remainingAmount: 45000,
    notes: 'Bride entrance starts at 6 PM. Focus on candid closeups.',
    status: 'Confirmed',
    paymentStatus: 'Advance Paid',
    createdAt: '2026-03-12T16:00:00Z',
    attachments: [
      {
        name: 'TajLandsEndContract.pdf',
        size: '1.2 MB',
        type: 'application/pdf',
        dateAdded: '2026-03-12'
      }
    ]
  },
  {
    id: 'book-2',
    bookingNumber: 'PB-2026-002',
    customerId: 'cust-2',
    eventType: 'Cinematic Video',
    eventDate: '2026-08-04',
    location: 'St Regis, Lower Parel, Mumbai',
    packageId: 'pkg-platinum',
    packageName: 'Platinum Elite Cinematic Package',
    packagePrice: 150000,
    customInclusions: ['Same Day Edit Teaser'],
    totalAmount: 165000,
    discount: 0,
    advancePaid: 80000,
    remainingAmount: 85000,
    notes: 'Needs premium audio sync. Groom wants raw videos shared on SSD drive.',
    status: 'Confirmed',
    paymentStatus: 'Advance Paid',
    createdAt: '2026-04-15T10:30:00Z',
    attachments: []
  },
  {
    id: 'book-3',
    bookingNumber: 'PB-2026-003',
    customerId: 'cust-3',
    eventType: 'Birthday',
    eventDate: '2026-06-20',
    location: 'Bistro By The Bay, Marine Drive, Mumbai',
    packageId: 'custom',
    packageName: 'Custom Birthday Photography',
    packagePrice: 20000,
    customInclusions: ['1 Traditional Photographer', '1 Portrait Specialist', 'Digital Album delivery'],
    totalAmount: 20000,
    discount: 2000,
    advancePaid: 18000, // Fully cleared (18k paid, 18k total amount booked after discount)
    remainingAmount: 0,
    notes: 'First birthday shoot. 4 PM to 9 PM.',
    status: 'Completed',
    paymentStatus: 'Completely Paid',
    createdAt: '2026-05-02T11:00:00Z',
    attachments: [
      {
        name: 'VenueLayout.jpg',
        size: '800 KB',
        type: 'image/jpeg',
        dateAdded: '2026-05-02'
      }
    ]
  },
  {
    id: 'book-4',
    bookingNumber: 'PB-2026-004',
    customerId: 'cust-1',
    eventType: 'Pre-Wedding',
    eventDate: '2026-07-11',
    location: 'Gateway of India & Marine Drive, Mumbai',
    packageId: 'custom',
    packageName: 'Pre-Wedding Mini Shoot',
    packagePrice: 25000,
    customInclusions: ['3 Hours Outdoor Shooting', 'Cinematic Instagram Reel'],
    totalAmount: 25000,
    discount: 1000,
    advancePaid: 10000,
    remainingAmount: 14000,
    notes: 'Early morning shoot from 5:30 AM to avoid crowds.',
    status: 'Confirmed',
    paymentStatus: 'Advance Paid',
    createdAt: '2026-03-12T16:15:00Z',
    attachments: []
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    title: 'Camera Lens Rental (EF 70-200mm f2.8 IS III)',
    category: 'Equipment',
    amount: 3500,
    date: '2026-06-19',
    notes: 'Rented for Rohit Deshmukh birthday event.'
  },
  {
    id: 'exp-2',
    title: 'Assistant Operator and Runner charges',
    category: 'Staff',
    amount: 1500,
    date: '2026-06-20',
    notes: 'Paid cash for Marine Drive event shoot.'
  },
  {
    id: 'exp-3',
    title: 'Uber Outstation Trip to Alibaug (Recon)',
    category: 'Travel',
    amount: 4200,
    date: '2026-06-10',
    notes: 'Reconnaissance travel for Grover Lead.'
  },
  {
    id: 'exp-4',
    title: 'Custom Wooden Photo Album Box printing',
    category: 'Miscellaneous',
    amount: 6000,
    date: '2026-05-25',
    notes: 'Printed via print vendor for Aaron series.'
  }
];

export const INITIAL_RECEIPTS: PaymentReceipt[] = [
  {
    receiptNumber: 'REC-2026-101',
    bookingId: 'book-1',
    customerName: 'Aarav Malhotra',
    date: '2026-03-12',
    amountPaid: 40000,
    paymentMode: 'UPI / Bank Transfer',
    paymentType: 'Advance',
    remarks: 'Advance collection for taj Lands End Wedding shoot'
  },
  {
    receiptNumber: 'REC-2026-102',
    bookingId: 'book-3',
    customerName: 'Rohit Deshmukh',
    date: '2026-05-02',
    amountPaid: 10000,
    paymentMode: 'Cash',
    paymentType: 'Advance',
    remarks: 'Part payment advance'
  },
  {
    receiptNumber: 'REC-2026-103',
    bookingId: 'book-3',
    customerName: 'Rohit Deshmukh',
    date: '2026-06-20',
    amountPaid: 8000,
    paymentMode: 'GPay Digital',
    paymentType: 'Final Payment',
    remarks: 'Remaining balance paid on shoot venue'
  }
];

export const INITIAL_QUOTATIONS: Quotation[] = [
  {
    quotationNumber: 'QTN-2026-01',
    leadId: 'lead-1',
    customerName: 'Vikram Grover',
    mobile: '9819988776',
    whatsApp: '9819988776',
    date: '2026-06-19',
    eventType: 'Pre-Wedding',
    location: 'Beachside Villa & Fort, Alibaug',
    packageName: 'Pre-Wedding Elite Cinematic Package',
    packagePrice: 35000,
    customInclusions: ['1 Candid Photographer', '1 Cinematographer', 'Drone 4K aerial shots', 'Aesthetic Reels formulation'],
    totalAmount: 35000,
    discount: 2000,
    validUntil: '2026-07-15',
    remarks: 'Special beachside drone operations terms applicable.',
    convertedToInvoice: false
  }
];

export const INITIAL_ACTIVITIES: Activity[] = [
  {
    id: 'act-1',
    type: 'booking',
    title: 'New Booking Confirmed',
    description: 'Aarav Malhotra locked "Gold Wedding & Cinematic Package" on 2026-07-12',
    date: '2026-06-22T09:00:00Z'
  },
  {
    id: 'act-2',
    type: 'payment',
    title: 'Payment Received (Final)',
    description: 'Received ₹8,000 from Rohit Deshmukh for Bistro By The Bay birthday shoot',
    amount: 8000,
    date: '2026-06-20T21:10:00Z'
  },
  {
    id: 'act-3',
    type: 'expense',
    title: 'Staff Expense Logged',
    description: 'Disbursed ₹1,500 for Assistant Runner cash charges',
    amount: 1500,
    date: '2026-06-20T10:00:00Z'
  },
  {
    id: 'act-4',
    type: 'lead',
    title: 'New Lead Inquired',
    description: 'Megha Singhania via WeddingWire for Dec 15th wedding event',
    date: '2026-06-22T15:20:00Z'
  }
];

// LocalStorage Persist Helpers
export function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Error loading localStorage key "${key}":`, error);
    return defaultValue;
  }
}

export function saveToLocalStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving localStorage key "${key}":`, error);
  }
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}
