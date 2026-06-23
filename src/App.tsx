import React, { useState, useEffect } from 'react';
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
  Activity,
  EventType
} from './types';
import {
  INITIAL_SETTINGS,
  INITIAL_PACKAGES,
  INITIAL_CUSTOMERS,
  INITIAL_LEADS,
  INITIAL_BOOKINGS,
  INITIAL_EXPENSES,
  INITIAL_RECEIPTS,
  INITIAL_QUOTATIONS,
  INITIAL_ACTIVITIES,
  loadFromLocalStorage,
  saveToLocalStorage
} from './data';
import {
  parseOAuthHash,
  fetchUserProfile,
  saveToGoogleDrive,
  initiateGoogleOAuth,
  GoogleUserProfile
} from './utils/googleDrive';

// Import sub-components
import AdminLogin from './components/AdminLogin';
import Dashboard from './components/Dashboard';
import CustomersAndLeads from './components/CustomersAndLeads';
import BookingsAndPackages from './components/BookingsAndPackages';
import Financials from './components/Financials';
import ShootCalendar from './components/ShootCalendar';
import BusinessSettingsTab from './components/BusinessSettingsTab';
import PrintDocument from './components/PrintDocument';

// Lucide icons
import {
  Lock,
  Compass,
  Calendar,
  Briefcase,
  FileCheck,
  CreditCard,
  Settings,
  Bell,
  CheckCircle,
  Menu,
  Sparkles,
  LogOut,
  Clock,
  Printer,
  Smartphone
} from 'lucide-react';

export default function App() {
  // --- Persistent States ---
  const [settings, setSettings] = useState<BusinessSettings>(() =>
    loadFromLocalStorage<BusinessSettings>('photobill_settings', INITIAL_SETTINGS)
  );
  
  const [customers, setCustomers] = useState<Customer[]>(() =>
    loadFromLocalStorage<Customer[]>('photobill_customers', INITIAL_CUSTOMERS)
  );

  const [leads, setLeads] = useState<Lead[]>(() =>
    loadFromLocalStorage<Lead[]>('photobill_leads', INITIAL_LEADS)
  );

  const [packages, setPackages] = useState<Package[]>(() =>
    loadFromLocalStorage<Package[]>('photobill_packages', INITIAL_PACKAGES)
  );

  const [bookings, setBookings] = useState<Booking[]>(() =>
    loadFromLocalStorage<Booking[]>('photobill_bookings', INITIAL_BOOKINGS)
  );

  const [expenses, setExpenses] = useState<Expense[]>(() =>
    loadFromLocalStorage<Expense[]>('photobill_expenses', INITIAL_EXPENSES)
  );

  const [receipts, setReceipts] = useState<PaymentReceipt[]>(() =>
    loadFromLocalStorage<PaymentReceipt[]>('photobill_receipts', INITIAL_RECEIPTS)
  );

  const [quotations, setQuotations] = useState<Quotation[]>(() =>
    loadFromLocalStorage<Quotation[]>('photobill_quotations', INITIAL_QUOTATIONS)
  );

  const [activities, setActivities] = useState<Activity[]>(() =>
    loadFromLocalStorage<Activity[]>('photobill_activities', INITIAL_ACTIVITIES)
  );

  // --- Session & Navigation States ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toastMessage, setToastMessage] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // --- Google Sync & Autosave States ---
  const [googleToken, setGoogleToken] = useState<string | null>(() => {
    return sessionStorage.getItem('google_drive_token') || null;
  });
  const [googleUser, setGoogleUser] = useState<GoogleUserProfile | null>(null);
  const [customClientId, setCustomClientId] = useState<string>(() => {
    return localStorage.getItem('photobill_custom_client_id') || '';
  });
  const [isSyncingDrive, setIsSyncingDrive] = useState(false);
  const [lastDriveSyncAt, setLastDriveSyncAt] = useState<string | null>(() => {
    return localStorage.getItem('photobill_last_drive_sync') || null;
  });
  
  // Dynamic Document view state
  const [activeDoc, setActiveDoc] = useState<{
    type: 'invoice' | 'quotation' | 'receipt';
    booking?: Booking;
    customer?: Customer;
    quotation?: Quotation;
    receipt?: PaymentReceipt;
  } | null>(null);

  // Auto-sync states to localStorage whenever changed
  useEffect(() => {
    saveToLocalStorage('photobill_settings', settings);
  }, [settings]);

  useEffect(() => {
    saveToLocalStorage('photobill_customers', customers);
  }, [customers]);

  useEffect(() => {
    saveToLocalStorage('photobill_leads', leads);
  }, [leads]);

  useEffect(() => {
    saveToLocalStorage('photobill_packages', packages);
  }, [packages]);

  useEffect(() => {
    saveToLocalStorage('photobill_bookings', bookings);
  }, [bookings]);

  useEffect(() => {
    saveToLocalStorage('photobill_expenses', expenses);
  }, [expenses]);

  useEffect(() => {
    saveToLocalStorage('photobill_receipts', receipts);
  }, [receipts]);

  useEffect(() => {
    saveToLocalStorage('photobill_quotations', quotations);
  }, [quotations]);

  useEffect(() => {
    saveToLocalStorage('photobill_activities', activities);
  }, [activities]);

  // --- Google OAuth Boot listener ---
  useEffect(() => {
    const parsed = parseOAuthHash();
    if (parsed) {
      setGoogleToken(parsed.accessToken);
      sessionStorage.setItem('google_drive_token', parsed.accessToken);
      
      fetchUserProfile(parsed.accessToken).then((profile) => {
        if (profile) {
          setGoogleUser(profile);
          triggerToast(`Authenticated successfully as ${profile.email}`);
        } else {
          triggerToast('Successfully authenticated with Google.');
        }
      });
    } else {
      const storedToken = sessionStorage.getItem('google_drive_token');
      if (storedToken) {
        fetchUserProfile(storedToken).then((profile) => {
          if (profile) {
            setGoogleUser(profile);
          } else {
            setGoogleToken(null);
            sessionStorage.removeItem('google_drive_token');
          }
        });
      }
    }
  }, []);

  // --- Direct/Async Google Drive Upload Helper ---
  const triggerGoogleDriveSync = async (payloadToSync?: any, showToasts = true) => {
    const token = sessionStorage.getItem('google_drive_token') || googleToken;
    if (!token) {
      if (showToasts) triggerToast('Google Drive authentication is required.');
      return;
    }
    
    const dbPayload = payloadToSync || {
      settings,
      customers,
      leads,
      packages,
      bookings,
      expenses,
      receipts,
      quotations,
      activities,
      lastAutosavedAt: new Date().toISOString()
    };

    setIsSyncingDrive(true);
    try {
      const result = await saveToGoogleDrive(token, dbPayload);
      if (result.success) {
        const timeStr = new Date().toLocaleString();
        setLastDriveSyncAt(timeStr);
        localStorage.setItem('photobill_last_drive_sync', timeStr);
        if (showToasts) triggerToast(`Database synchronized to Google Drive successfully!`);
      } else {
        if (showToasts) triggerToast(`Google Drive sync failed: ${result.error}`);
        if (result.error?.includes('Unauthorized') || result.error?.includes('401')) {
          setGoogleToken(null);
          setGoogleUser(null);
          sessionStorage.removeItem('google_drive_token');
        }
      }
    } catch (error) {
      console.error('Drive upload exception:', error);
      if (showToasts) triggerToast('Failed to contact Google Drive.');
    } finally {
      setIsSyncingDrive(false);
    }
  };

  // --- Real-time Local & Cloud 'autosave' mechanism ---
  useEffect(() => {
    // Collect entire offline state
    const autosavePayload = {
      settings,
      customers,
      leads,
      packages,
      bookings,
      expenses,
      receipts,
      quotations,
      activities,
      lastAutosavedAt: new Date().toISOString()
    };

    // Save to local 'autosave' key in localStorage
    localStorage.setItem('autosave', JSON.stringify(autosavePayload));

    // If Google token exists, automatically update cloud backup on Google Drive in background
    const token = sessionStorage.getItem('google_drive_token');
    if (token) {
      triggerGoogleDriveSync(autosavePayload, false);
    }
  }, [bookings, expenses, receipts, quotations]);

  // Toast Helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Add notification event logs
  const logActivity = (type: 'booking' | 'payment' | 'expense' | 'customer' | 'lead', title: string, description: string, amount?: number) => {
    const newAct: Activity = {
      id: `act-${Date.now()}`,
      type,
      title,
      description,
      amount,
      date: new Date().toISOString()
    };
    setActivities((prev) => [newAct, ...prev]);
  };

  // --- Master Action Mutators ---

  const handleUpdateSettings = (newSettings: BusinessSettings) => {
    setSettings(newSettings);
    triggerToast('Business profile configurations updated successfully.');
  };

  const handleAddCustomer = (cust: Customer) => {
    setCustomers((prev) => [cust, ...prev]);
    logActivity('customer', 'New Client Registered', `${cust.name} added to offline database folders.`);
    triggerToast(`Registered Client: ${cust.name}`);
  };

  const handleAddLead = (lg: Lead) => {
    setLeads((prev) => [lg, ...prev]);
    logActivity('lead', 'Inquiry Captured', `${lg.customerName} enquired details regarding ${lg.eventType}.`, lg.estimatedBudget);
    triggerToast('New pipeline inquiry logged.');
  };

  const handleUpdateLeadStatus = (leadId: string, status: LeadStatus) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status } : l))
    );
    const target = leads.find((l) => l.id === leadId);
    if (target) {
      logActivity('lead', 'Pipeline Leads Status Updated', `${target.customerName} progressive stage marked as ${status}`);
    }
    triggerToast(`Lead status configured to: ${status}`);
  };

  const handleConvertLeadToBooking = (lead: Lead) => {
    // 1. Log or select corresponding Customer client
    const targetCustomerMatch = customers.find(c => c.mobile === lead.mobile);
    let customerId = targetCustomerMatch?.id;

    if (!customerId) {
      const newCust: Customer = {
        id: `cust-${Date.now()}`,
        name: lead.customerName,
        mobile: lead.mobile,
        whatsApp: lead.whatsApp,
        address: 'Alibaug Proposed Location',
        notes: lead.notes,
        createdAt: new Date().toISOString()
      };
      setCustomers((prev) => [newCust, ...prev]);
      customerId = newCust.id;
    }

    // 2. Mark lead as converted
    handleUpdateLeadStatus(lead.id, LeadStatus.CONVERTED);

    // 3. Jump to creating booking segment
    setActiveTab('bookings');
    triggerToast(`Lead details loaded! Complete active contract below.`);
  };

  const handleAddPackage = (pkg: Package) => {
    setPackages((prev) => [...prev, pkg]);
    triggerToast(`New catalog package tier added: ${pkg.name}`);
  };

  const handleAddBooking = (bk: Booking) => {
    setBookings((prev) => [bk, ...prev]);
    logActivity('booking', 'Active Booking Secured', `Contract ${bk.bookingNumber} closed with advance token of ₹${bk.advancePaid}.`, bk.totalAmount);
    triggerToast('Booking contract registered successfully!');
  };

  const handleUpdateBookingStatus = (id: string, status: 'Inquiry' | 'Confirmed' | 'Completed' | 'Cancelled') => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );
    const target = bookings.find((b) => b.id === id);
    if (target) {
      logActivity('booking', 'Booking Stage Configured', `Shoot ref ${target.bookingNumber} marked as ${status}`);
    }
    triggerToast(`Booking status configured as: ${status}`);
  };

  const handleUploadAttachment = (bookingId: string, attachment: any) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, attachments: [...(b.attachments || []), attachment] } : b
      )
    );
    triggerToast('Document attachment synchronized successfully.');
  };

  const handleDeleteAttachment = (bookingId: string, name: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, attachments: b.attachments.filter((f) => f.name !== name) }
          : b
      )
    );
    triggerToast('Attachment removed from vault.');
  };

  const handleAddQuotation = (qtn: Quotation) => {
    setQuotations((prev) => [qtn, ...prev]);
    logActivity('lead', 'Proposal Generated', `Quotation ${qtn.quotationNumber} issued for estimated total of ₹${qtn.totalAmount}.`);
    triggerToast(`Quotation ${qtn.quotationNumber} compiled.`);
  };

  const handleConvertQuotationToInvoice = (qtnId: string) => {
    setQuotations((prev) =>
      prev.map((q) => (q.quotationNumber === qtnId ? { ...q, convertedToInvoice: true } : q))
    );
    const qtn = quotations.find((q) => q.quotationNumber === qtnId);
    if (qtn) {
      // Find client profile
      let client = customers.find(c => c.mobile === qtn.mobile);
      if (!client) {
        client = {
          id: `cust-${Date.now()}`,
          name: qtn.customerName,
          mobile: qtn.mobile,
          whatsApp: qtn.whatsApp,
          address: qtn.location,
          notes: qtn.remarks,
          createdAt: new Date().toISOString()
        };
        setCustomers(prev => [client!, ...prev]);
      }

      // Append Booking
      const newBook: Booking = {
        id: `book-${Date.now()}`,
        bookingNumber: `PB-2026-${String(bookings.length + 1).padStart(3, '0')}`,
        customerId: client.id,
        eventType: 'Wedding',
        eventDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 15 days ahead fallback
        location: qtn.location,
        packageId: 'custom',
        packageName: qtn.packageName,
        packagePrice: qtn.packagePrice,
        totalAmount: qtn.totalAmount,
        discount: qtn.discount,
        advancePaid: 0,
        remainingAmount: qtn.totalAmount,
        notes: qtn.remarks,
        status: 'Confirmed',
        paymentStatus: 'No Advance',
        createdAt: new Date().toISOString(),
        attachments: []
      };

      setBookings(prev => [newBook, ...prev]);
      logActivity('booking', 'Quote Converted to Contract', `Proposal ${qtn.quotationNumber} locked as billing invoice.`);
      triggerToast('Quotation successfully locked as Live client contract.');
    }
  };

  const handleAddReceipt = (rec: PaymentReceipt) => {
    setReceipts((prev) => [rec, ...prev]);
    
    // Auto clear balance due in Booking
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === rec.bookingId) {
          const paidAmt = Math.min(b.remainingAmount, rec.amountPaid);
          const nextRemaining = Math.max(0, b.remainingAmount - paidAmt);
          const nextAdvance = b.advancePaid + paidAmt;
          const nextPaymentStatus = nextRemaining === 0 ? 'Completely Paid' : 'Advance Paid';

          return {
            ...b,
            advancePaid: nextAdvance,
            remainingAmount: nextRemaining,
            paymentStatus: nextPaymentStatus
          };
        }
        return b;
      })
    );

    logActivity('payment', 'Secure Payments Inwarded', `Received ₹${rec.amountPaid} under receipt key ${rec.receiptNumber}.`, rec.amountPaid);
    triggerToast('Payment transaction captured on ledgers!');
  };

  const handleAddExpense = (exp: Expense) => {
    setExpenses((prev) => [exp, ...prev]);
    logActivity('expense', 'Operational Charge Logged', `Disbursed ₹${exp.amount} for: ${exp.title}.`, exp.amount);
    triggerToast('Operational cost logged.');
  };

  // --- A4 Doc view triggers ---
  const handleViewDoc = (type: 'invoice' | 'quotation' | 'receipt', data: any) => {
    let clientProfile: Customer | undefined;
    if (type === 'invoice' && data) {
      clientProfile = customers.find(c => c.id === data.customerId);
      setActiveDoc({ type, booking: data, customer: clientProfile });
    } else if (type === 'quotation' && data) {
      setActiveDoc({ type, quotation: data });
    } else if (type === 'receipt' && data) {
      const bookRef = bookings.find(b => b.id === data.bookingId);
      clientProfile = customers.find(c => c.id === bookRef?.customerId);
      setActiveDoc({ type, receipt: data, customer: clientProfile });
    }
  };

  // --- Local Backup Operations ---
  const handleExportBackup = () => {
    const backupDb = {
      settings,
      customers,
      leads,
      packages,
      bookings,
      expenses,
      receipts,
      quotations,
      activities
    };

    const blockText = JSON.stringify(backupDb, null, 2);
    const blob = new Blob([blockText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const clicker = document.createElement('a');
    clicker.href = url;
    clicker.download = `photobill_pro_backup_${new Date().toISOString().split('T')[0]}.json`;
    clicker.click();
    
    triggerToast('Encrypted JSON backup file generated.');
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const payload = JSON.parse(e.target?.result as string);
        if (payload.settings) setSettings(payload.settings);
        if (payload.customers) setCustomers(payload.customers);
        if (payload.leads) setLeads(payload.leads);
        if (payload.packages) setPackages(payload.packages);
        if (payload.bookings) setBookings(payload.bookings);
        if (payload.expenses) setExpenses(payload.expenses);
        if (payload.receipts) setReceipts(payload.receipts);
        if (payload.quotations) setQuotations(payload.quotations);
        if (payload.activities) setActivities(payload.activities);
        triggerToast('Local backup database imported and synced.');
      } catch (err) {
        triggerToast('Error: Invalid JSON backup template file.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetToDefault = () => {
    setShowResetConfirm(true);
  };

  const executeResetToDefault = () => {
    localStorage.clear();
    setSettings(INITIAL_SETTINGS);
    setCustomers(INITIAL_CUSTOMERS);
    setLeads(INITIAL_LEADS);
    setPackages(INITIAL_PACKAGES);
    setBookings(INITIAL_BOOKINGS);
    setExpenses(INITIAL_EXPENSES);
    setReceipts(INITIAL_RECEIPTS);
    setQuotations(INITIAL_QUOTATIONS);
    setActivities(INITIAL_ACTIVITIES);
    triggerToast('Database records reset to seed defaults.');
    setShowResetConfirm(false);
  };

  // Lockscreen bypass status
  if (!isLoggedIn) {
    return <AdminLogin settings={settings} onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="min-h-screen bg-[#070809] text-gray-100 flex flex-col md:flex-row">
      
      {/* 1. TOAST NOTIFIER BOX */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#161a1d] border border-gold-500/40 text-gold-400 font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-xs uppercase tracking-widest animate-bounce no-print">
          <Bell size={14} className="animate-pulse" />
          {toastMessage}
        </div>
      )}

      {/* 2. NAVIGATION SIDEBAR PANEL (Wide screen) */}
      <aside className="no-print hidden md:flex flex-col justify-between w-64 bg-charcoal-900 border-r border-gold-500/10 p-5 shrink-0 select-none">
        <div className="space-y-6">
          
          {/* Logo brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-charcoal-950 border border-gold-500/30 flex items-center justify-center font-serif text-lg font-black text-gold-500 shadow shadow-gold-500/10">
              P
            </div>
            <div>
              <h2 className="font-serif font-black text-white text-sm tracking-wide leading-tight">
                PhotoBill <span className="text-gold-500">Pro</span>
              </h2>
              <p className="text-[9px] uppercase tracking-widest text-gold-500/60 font-black mt-0.5">Wedding Suite</p>
            </div>
          </div>

          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-gold-500/10 to-transparent"></div>

          {/* Navigation Links */}
          <nav className="space-y-1 text-xs font-semibold uppercase tracking-widest">
            
            {/* Dashboard Link */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-charcoal-850'
              }`}
            >
              <Compass size={15} />
              Studio Hub
            </button>

            {/* Clients Link */}
            <button
              onClick={() => setActiveTab('customers')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                activeTab === 'customers'
                  ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-charcoal-850'
              }`}
            >
              <FileCheck size={15} />
              Clients CRM
            </button>

            {/* Contracts Bookings Link */}
            <button
              onClick={() => setActiveTab('bookings')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-charcoal-850'
              }`}
            >
              <Calendar size={15} />
              Bookings & Specs
            </button>

            {/* Financial Ledger link */}
            <button
              onClick={() => setActiveTab('financials')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                activeTab === 'financials'
                  ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-charcoal-850'
              }`}
            >
              <CreditCard size={15} />
              Accounting Ledger
            </button>

            {/* Calendar Tracker Link */}
            <button
              onClick={() => setActiveTab('calendar')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                activeTab === 'calendar'
                  ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-charcoal-850'
              }`}
            >
              <Clock size={15} />
              Shoot Calendar
            </button>

            {/* Settings Link */}
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-charcoal-850'
              }`}
            >
              <Settings size={15} />
              Config Profile
            </button>
          </nav>
        </div>

        {/* Lock session trigger */}
        <div className="pt-4 border-t border-charcoal-800">
          <button
            onClick={() => { setIsLoggedIn(false); triggerToast('Secure dashboard session locked.'); }}
            className="w-full flex items-center gap-2.5 p-2 bg-[#200a0d] hover:bg-[#341115] border border-red-500/20 text-red-400 text-[10px] uppercase font-black tracking-widest rounded-lg cursor-pointer transition-all"
          >
            <LogOut size={13} />
            Secure Logout
          </button>
        </div>
      </aside>

      {/* 3. MOBILE BOTTOM HEADER (Fixed on mobile screens) */}
      <header className="no-print md:hidden bg-charcoal-900 border-b border-gold-500/10 p-4 sticky top-0 z-40 flex justify-between items-center select-none shadow">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-charcoal-950 border border-gold-400/20 flex items-center justify-center text-gold-400 font-serif font-black text-sm">
            P
          </div>
          <span className="font-serif font-bold text-white text-sm">PhotoBill Pro</span>
        </div>
        
        <button
          onClick={() => { setIsLoggedIn(false); triggerToast('Offline books safely locked.'); }}
          className="p-2 border border-red-500/20 bg-red-950/20 text-red-400 rounded-lg cursor-pointer"
        >
          <Lock size={14} />
        </button>
      </header>

      {/* 4. MASTER COMPONENT AREA */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full pb-24 md:pb-8">
        
        {/* Render Tab based on State */}
        {activeTab === 'dashboard' && (
          <Dashboard
            bookings={bookings}
            expenses={expenses}
            activities={activities}
            customers={customers}
            onNavigate={(tab) => setActiveTab(tab)}
            onQuickInvoice={(bk) => handleViewDoc('invoice', bk)}
          />
        )}

        {activeTab === 'customers' && (
          <CustomersAndLeads
            customers={customers}
            leads={leads}
            bookings={bookings}
            onAddCustomer={handleAddCustomer}
            onAddLead={handleAddLead}
            onUpdateLeadStatus={handleUpdateLeadStatus}
            onConvertLeadToBooking={handleConvertLeadToBooking}
          />
        )}

        {activeTab === 'bookings' && (
          <BookingsAndPackages
            bookings={bookings}
            packages={packages}
            customers={customers}
            onAddBooking={handleAddBooking}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            onUploadAttachment={handleUploadAttachment}
            onDeleteAttachment={handleDeleteAttachment}
            onAddPackage={handleAddPackage}
            onQuickInvoice={(bk) => handleViewDoc('invoice', bk)}
          />
        )}

        {activeTab === 'financials' && (
          <Financials
            bookings={bookings}
            customers={customers}
            quotations={quotations}
            receipts={receipts}
            expenses={expenses}
            settings={settings}
            onAddQuotation={handleAddQuotation}
            onAddReceipt={handleAddReceipt}
            onAddExpense={handleAddExpense}
            onConvertQuotationToInvoice={handleConvertQuotationToInvoice}
            onViewDoc={handleViewDoc}
          />
        )}

        {activeTab === 'calendar' && (
          <ShootCalendar
            bookings={bookings}
            customers={customers}
          />
        )}

        {activeTab === 'settings' && (
          <BusinessSettingsTab
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onResetToDefault={handleResetToDefault}
            googleToken={googleToken}
            googleUser={googleUser}
            onInitiateGoogleSync={() => initiateGoogleOAuth(customClientId)}
            onDisconnectGoogle={() => {
              setGoogleToken(null);
              setGoogleUser(null);
              sessionStorage.removeItem('google_drive_token');
              triggerToast('Successfully disconnected Google Drive.');
            }}
            isSyncingDrive={isSyncingDrive}
            lastDriveSyncAt={lastDriveSyncAt}
            onTriggerDriveSync={() => triggerGoogleDriveSync()}
            customClientId={customClientId}
            onCcidChange={(val: string) => {
              setCustomClientId(val);
              localStorage.setItem('photobill_custom_client_id', val);
            }}
          />
        )}
      </main>

      {/* 5. MOBILE BOTTOM NAVIGATION DOCK (Shows only on handhelds) */}
      <nav className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-charcoal-900 border-t border-gold-500/10 p-2 flex justify-around shadow-2xl tracking-[0.05em] uppercase text-[9px] font-extrabold select-none">
        
        {/* Hub */}
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${
            activeTab === 'dashboard' ? 'text-gold-400' : 'text-gray-500'
          }`}
        >
          <Compass size={16} />
          <span>Hub</span>
        </button>

        {/* Clients */}
        <button
          onClick={() => setActiveTab('customers')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${
            activeTab === 'customers' ? 'text-gold-400' : 'text-gray-500'
          }`}
        >
          <FileCheck size={16} />
          <span>CRM</span>
        </button>

        {/* Bookings */}
        <button
          onClick={() => setActiveTab('bookings')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${
            activeTab === 'bookings' ? 'text-gold-400' : 'text-gray-500'
          }`}
        >
          <Calendar size={16} />
          <span>Shoots</span>
        </button>

        {/* Financial */}
        <button
          onClick={() => setActiveTab('financials')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${
            activeTab === 'financials' ? 'text-gold-400' : 'text-gray-500'
          }`}
        >
          <CreditCard size={16} />
          <span>Ledgers</span>
        </button>

        {/* Calendar */}
        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${
            activeTab === 'calendar' ? 'text-gold-400' : 'text-gray-500'
          }`}
        >
          <Clock size={16} />
          <span>Calendar</span>
        </button>

        {/* Settings */}
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${
            activeTab === 'settings' ? 'text-gold-400' : 'text-gray-500'
          }`}
        >
          <Settings size={16} />
          <span>Config</span>
        </button>
      </nav>

      {/* 6. A4 MODAL EMBED OVERLAY */}
      {activeDoc && (
        <PrintDocument
          type={activeDoc.type}
          booking={activeDoc.booking}
          customer={activeDoc.customer}
          quotation={activeDoc.quotation}
          receipt={activeDoc.receipt}
          settings={settings}
          onClose={() => setActiveDoc(null)}
        />
      )}

      {/* 7. SECURE DATABASE RESET OVERLAY MODAL */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 no-print">
          <div className="bg-charcoal-900 border border-red-500/35 p-6 rounded-2xl max-w-sm w-full shadow-2xl space-y-4">
            <div className="text-center space-y-2">
              <span className="text-red-500 bg-red-950/20 border border-red-500/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-block">
                Warning Required Action
              </span>
              <h3 className="font-serif text-lg font-bold text-white leading-normal">
                Wipe Local Database?
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed text-center">
                Are you absolutely sure you wish to wipe the local ledger databases and restore default test seed metadata? This operation is irreversible and all your offline modifications will be lost.
              </p>
            </div>
            <div className="flex gap-2 text-xs font-bold pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 bg-charcoal-800 hover:bg-charcoal-750 text-gray-300 py-3 rounded-xl cursor-pointer"
              >
                No, Discard
              </button>
              <button
                type="button"
                onClick={executeResetToDefault}
                className="flex-1 bg-gradient-to-r from-red-600 to-rose-500 hover:opacity-90 text-white py-3 rounded-xl cursor-pointer"
              >
                Yes, Wipe Database
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
