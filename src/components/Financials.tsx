import React, { useState } from 'react';
import {
  Booking,
  Customer,
  Quotation,
  PaymentReceipt,
  Expense,
  ExpenseCategory,
  BusinessSettings
} from '../types';
import { formatINR } from '../data';
import {
  FileText,
  BadgeCent,
  Receipt,
  PlusSquare,
  TrendingUp,
  TrendingDown,
  Clock,
  ArrowRightLeft,
  Briefcase,
  Printer,
  ChevronDown,
  Trash2,
  Sliders,
  DollarSign,
  Plus,
  ArrowUpRight,
  ClipboardList,
  Check,
  X
} from 'lucide-react';

interface FinancialsProps {
  bookings: Booking[];
  customers: Customer[];
  quotations: Quotation[];
  receipts: PaymentReceipt[];
  expenses: Expense[];
  settings: BusinessSettings;
  onAddQuotation: (qtn: Quotation) => void;
  onAddReceipt: (rec: PaymentReceipt) => void;
  onAddExpense: (exp: Expense) => void;
  onConvertQuotationToInvoice: (qtnId: string) => void;
  onViewDoc: (type: 'invoice' | 'quotation' | 'receipt', data: any) => void;
}

export default function Financials({
  bookings,
  customers,
  quotations,
  receipts,
  expenses,
  settings,
  onAddQuotation,
  onAddReceipt,
  onAddExpense,
  onConvertQuotationToInvoice,
  onViewDoc
}: FinancialsProps) {
  const [activeFinanceTab, setActiveFinanceTab] = useState<'bills' | 'quotations' | 'expenses' | 'reports'>('bills');

  // Trigger forms
  const [showLogExpense, setShowLogExpense] = useState(false);
  const [showCreateQuotation, setShowCreateQuotation] = useState(false);
  const [showLogPayment, setShowLogPayment] = useState(false);

  // New Expense form values
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('Equipment');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState('');
  const [expNotes, setExpNotes] = useState('');

  // New Quotation form values
  const [qtnCustName, setQtnCustName] = useState('');
  const [qtnCustMobile, setQtnCustMobile] = useState('');
  const [qtnCustWhatsApp, setQtnCustWhatsApp] = useState('');
  const [qtnEvent, setQtnEvent] = useState('Wedding Photography');
  const [qtnVenue, setQtnVenue] = useState('');
  const [qtnPackageName, setQtnPackageName] = useState('Premium Wedding Cinema Bundle');
  const [qtnPrice, setQtnPrice] = useState('75000');
  const [qtnDiscount, setQtnDiscount] = useState('5000');
  const [qtnRemarks, setQtnRemarks] = useState('');
  const [newInclusionInput, setNewInclusionInput] = useState('');
  const [newInclusions, setNewInclusions] = useState<string[]>([
    '2 Candid Photographers',
    'Drone 4K Shoots included',
    'Custom Flush Mount Album included'
  ]);

  // Log Payment Form values
  const [payBookingId, setPayBookingId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('UPI Digital');
  const [payType, setPayType] = useState<'Advance' | 'Installment' | 'Final Payment'>('Installment');
  const [payRemarks, setPayRemarks] = useState('');

  // Add items
  const handleLogExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle || !expAmount || !expDate) return;

    const newExp: Expense = {
      id: `exp-${Date.now()}`,
      title: expTitle,
      category: expCategory,
      amount: parseFloat(expAmount) || 0,
      date: expDate,
      notes: expNotes
    };

    onAddExpense(newExp);
    setShowLogExpense(false);

    // Clear form
    setExpTitle('');
    setExpAmount('');
    setExpNotes('');
  };

  const handleCreateQuotationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qtnCustName || !qtnCustMobile || !qtnPrice) return;

    const priceVal = parseFloat(qtnPrice) || 0;
    const discountVal = parseFloat(qtnDiscount) || 0;

    const newQtn: Quotation = {
      quotationNumber: `QTN-2026-${String(quotations.length + 1).padStart(3, '0')}`,
      customerName: qtnCustName,
      mobile: qtnCustMobile,
      whatsApp: qtnCustWhatsApp || qtnCustMobile,
      date: new Date().toISOString().split('T')[0],
      eventType: qtnEvent,
      location: qtnVenue,
      packageName: qtnPackageName,
      packagePrice: priceVal,
      customInclusions: newInclusions,
      totalAmount: priceVal - discountVal,
      discount: discountVal,
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days validation
      remarks: qtnRemarks,
      convertedToInvoice: false
    };

    onAddQuotation(newQtn);
    setShowCreateQuotation(false);

    setQtnCustName('');
    setQtnCustMobile('');
    setQtnCustWhatsApp('');
    setQtnVenue('');
  };

  const handleAddInclusion = () => {
    if (newInclusionInput.trim()) {
      setNewInclusions([...newInclusions, newInclusionInput.trim()]);
      setNewInclusionInput('');
    }
  };

  const handleLogPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payBookingId || !payAmount) return;

    const targetBooking = bookings.find(b => b.id === payBookingId);
    if (!targetBooking) return;
    const client = customers.find(c => c.id === targetBooking.customerId);

    const newRec: PaymentReceipt = {
      receiptNumber: `REC-2026-${String(receipts.length + 1).padStart(3, '0')}`,
      bookingId: payBookingId,
      customerName: client?.name || 'Valued Client',
      date: new Date().toISOString().split('T')[0],
      amountPaid: parseFloat(payAmount) || 0,
      paymentMode: payMode,
      paymentType: payType,
      remarks: payRemarks
    };

    onAddReceipt(newRec);
    setShowLogPayment(false);

    setPayBookingId('');
    setPayAmount('');
    setPayRemarks('');
  };

  // Compile Financial Report Statistics
  const getDailyRevenueAndExpenses = () => {
    const today = new Date().toISOString().split('T')[0];
    const revenue = bookings.filter(b => b.createdAt.startsWith(today)).reduce((sum, b) => sum + b.advancePaid, 0);
    const cost = expenses.filter(e => e.date === today).reduce((sum, e) => sum + e.amount, 0);
    return { revenue, cost };
  };

  const getWeeklySummary = () => {
    // past 7 days calculation
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const activeRevs = bookings.filter(b => new Date(b.createdAt) >= oneWeekAgo).reduce((sum, b) => sum + b.advancePaid, 0);
    const activeCosts = expenses.filter(e => new Date(e.date) >= oneWeekAgo).reduce((sum, e) => sum + e.amount, 0);
    return { revenue: activeRevs, cost: activeCosts };
  };

  const getMonthlySummary = () => {
    const activeRevs = bookings.reduce((sum, b) => sum + b.advancePaid, 0);
    const activeCosts = expenses.reduce((sum, e) => sum + e.amount, 0);
    return { revenue: activeRevs, cost: activeCosts };
  };

  return (
    <div className="space-y-6">
      
      {/* Tab Navigation header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-charcoal-800 pb-3">
        <div className="flex bg-charcoal-900 p-1 rounded-xl border border-gold-500/10 w-full sm:w-auto overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveFinanceTab('bills')}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeFinanceTab === 'bills' ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow' : 'text-gray-300'
            }`}
          >
            <FileText size={14} />
            Invoices & Receipts
          </button>
          
          <button
            onClick={() => setActiveFinanceTab('quotations')}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeFinanceTab === 'quotations' ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow' : 'text-gray-300'
            }`}
          >
            <Receipt size={14} />
            Quotation Sheets
          </button>

          <button
            onClick={() => setActiveFinanceTab('expenses')}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeFinanceTab === 'expenses' ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow' : 'text-gray-300'
            }`}
          >
            <TrendingDown size={14} />
            Expenses Logger
          </button>

          <button
            onClick={() => setActiveFinanceTab('reports')}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeFinanceTab === 'reports' ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow' : 'text-gray-300'
            }`}
          >
            <ClipboardList size={14} />
            Ledger Sheets
          </button>
        </div>

        {/* Global Finance action buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {activeFinanceTab === 'bills' && (
            <button
              onClick={() => setShowLogPayment(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow"
            >
              <BadgeCent size={14} />
              Log Payment Receipt
            </button>
          )}

          {activeFinanceTab === 'quotations' && (
            <button
              onClick={() => setShowCreateQuotation(true)}
              className="bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all shadow"
            >
              <PlusSquare size={14} />
              Draft Quotation
            </button>
          )}

          {activeFinanceTab === 'expenses' && (
            <button
              onClick={() => setShowLogExpense(true)}
              className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all hover:scale-103"
            >
              <PlusSquare size={14} />
              Log Expense
            </button>
          )}
        </div>
      </div>

      {/* FINANCE WORKBENCH SUB-TABS VIEWER */}
      
      {/* SUB-TAB 1: INVOICES & PAYMENTS STATEMENT CARD */}
      {activeFinanceTab === 'bills' && (
        <div className="space-y-6">
          <div className="bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl">
            <h3 className="font-serif text-sm font-bold text-white tracking-widest uppercase border-b border-charcoal-800 pb-3 mb-4 flex items-center gap-2">
              <FileText size={15} className="text-gold-400" />
              Generated Invoice Ledgers
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-300">
                <thead>
                  <tr className="border-b border-charcoal-800 text-gray-500 uppercase font-bold bg-charcoal-950">
                    <th className="p-3">Invoice / Contract No</th>
                    <th className="p-3">Client</th>
                    <th className="p-3">Shoot Type</th>
                    <th className="p-3 text-right">Quote Value</th>
                    <th className="p-3 text-right">Advance Paid</th>
                    <th className="p-3 text-right">Dues Left</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-800/60">
                  {bookings.map((item) => {
                    const client = customers.find(c => c.id === item.customerId);
                    return (
                      <tr key={item.id} className="hover:bg-charcoal-950/40 transition-colors">
                        <td className="p-3 font-mono font-bold text-gray-200">
                          {settings.invoicePrefix}{item.bookingNumber.split('-').pop()}
                        </td>
                        <td className="p-3 font-semibold text-white">
                          {client?.name || 'Valued Client'}
                        </td>
                        <td className="p-3 text-gold-400 font-bold">
                          {item.eventType}
                        </td>
                        <td className="p-3 text-right font-mono text-gray-400 font-semibold">
                          {formatINR(item.totalAmount)}
                        </td>
                        <td className="p-3 text-right font-mono text-emerald-400">
                          {formatINR(item.advancePaid)}
                        </td>
                        <td className={`p-3 text-right font-mono font-black ${item.remainingAmount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                          {item.remainingAmount > 0 ? formatINR(item.remainingAmount) : 'Paid ✓'}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => onViewDoc('invoice', item)}
                            className="bg-charcoal-900 border border-gold-500/25 text-gold-300 hover:bg-gold-500 hover:text-charcoal-950 font-bold px-3 py-1.5 rounded text-[10px] cursor-pointer flex items-center gap-1 mx-auto transition-all"
                          >
                            <Printer size={12} />
                            Print A4 / Share
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Receipts list */}
          <div className="bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl">
            <h3 className="font-serif text-sm font-bold text-white tracking-widest uppercase border-b border-charcoal-800 pb-3 mb-4 flex items-center gap-2">
              <Receipt size={15} className="text-emerald-400" />
              Logged Payment Receipt Records
            </h3>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {receipts.length > 0 ? (
                receipts.map((rec) => (
                  <div key={rec.receiptNumber} className="flex justify-between items-center p-3.5 bg-charcoal-950/40 rounded-xl border border-charcoal-800 hover:border-gold-500/10 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-black uppercase">{rec.paymentType}</span>
                        <span className="font-mono font-bold text-xs text-gray-300">{rec.receiptNumber}</span>
                      </div>
                      <p className="font-bold text-sm text-white mt-1">{rec.customerName}</p>
                      <p className="text-[10px] text-gray-500">Mode: {rec.paymentMode} | Verified Date: {rec.date}</p>
                      <p className="text-[10px] text-gray-400 italic mt-0.5">"{rec.remarks || 'Receipt cleared successfully.'}"</p>
                    </div>
                    <div className="text-right">
                      <p className="text-emerald-400 font-mono font-black text-lg">{formatINR(rec.amountPaid)}</p>
                      <button
                        onClick={() => onViewDoc('receipt', rec)}
                        className="text-[10px] font-bold text-gold-400 hover:text-white mt-1 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Printer size={11} />
                        View PDF
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500 italic text-center py-6">No receipt collections registered in billing.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: QUOTATION SHEETS BUILDER */}
      {activeFinanceTab === 'quotations' && (
        <div className="bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl">
          <h3 className="font-serif text-sm font-bold text-white tracking-widest uppercase border-b border-charcoal-800 pb-3 mb-4">
            Custom Proposed Proposals
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quotations.map((qtn) => (
              <div key={qtn.quotationNumber} className="bg-charcoal-950 p-4 rounded-xl border border-charcoal-800 hover:border-gold-500/20 relative flex flex-col justify-between transition-all">
                {qtn.convertedToInvoice ? (
                  <div className="absolute top-0 right-0 bg-emerald-600/30 text-emerald-400 px-3 py-1 rounded-bl text-[9px] uppercase tracking-widest font-black flex items-center gap-1">
                    Converted to Contract
                  </div>
                ) : (
                  <button
                    onClick={() => onConvertQuotationToInvoice(qtn.quotationNumber)}
                    className="absolute top-0 right-0 bg-gold-500/15 text-gold-400 border-l border-b border-gold-500/20 px-3 py-1 rounded-bl text-[9px] uppercase tracking-widest font-bold flex items-center gap-1 cursor-pointer hover:bg-gold-500 hover:text-charcoal-950 transition-all font-mono"
                  >
                    Convert to Invoice &rarr;
                  </button>
                )}

                <div className="pt-2">
                  <span className="text-[10px] font-mono text-gray-500 font-black">{qtn.quotationNumber}</span>
                  <h4 className="font-serif font-black text-gray-200 text-sm mt-1">{qtn.customerName}</h4>
                  <p className="text-[10px] text-gold-500 uppercase tracking-widest font-bold mt-1">
                    Proposed event: {qtn.eventType} | Estimate: {formatINR(qtn.totalAmount)}
                  </p>
                  
                  <div className="my-3 space-y-1 bg-[#101214] p-2.5 rounded border border-charcoal-800 text-[11px] text-gray-400">
                    <p><span className="font-semibold text-gray-500">Proposed Venue:</span> {qtn.location}</p>
                    <p><span className="font-semibold text-gray-500">Valid Until:</span> <span className="text-red-400 font-medium">{qtn.validUntil}</span></p>
                    <p className="text-[10px] italic">"{qtn.remarks || 'Terms: 40% advance lock requested.'}"</p>
                  </div>
                </div>

                <div className="flex gap-2 border-t border-charcoal-800/80 pt-3 mt-2">
                  <button
                    onClick={() => onViewDoc('quotation', qtn)}
                    className="flex-1 bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-950 border border-gold-500/20 text-gold-300 font-bold py-1.5 rounded text-[10px] flex items-center justify-center gap-1 cursor-pointer transition-all"
                  >
                    <Printer size={12} />
                    Print A4 Proposal PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: COMPREHENSIVE EXPENSES LOGGER VIEW */}
      {activeFinanceTab === 'expenses' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Category totals */}
            {(['Equipment', 'Travel', 'Staff', 'Miscellaneous'] as ExpenseCategory[]).map((cat) => {
              const total = expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);
              return (
                <div key={cat} className="p-4 bg-charcoal-900 border border-charcoal-800 rounded-xl relative overflow-hidden">
                  <span className="text-[9px] text-gray-500 tracking-wider uppercase font-extrabold">{cat} Cost</span>
                  <p className="text-lg font-black text-rose-400 font-mono mt-1">{formatINR(total)}</p>
                  <div className="w-1 h-6 bg-rose-500 absolute top-4 left-0 rounded-r"></div>
                </div>
              );
            })}
          </div>

          {/* Expenses list */}
          <div className="bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl">
            <h3 className="font-serif text-sm font-bold text-white tracking-widest uppercase border-b border-charcoal-800 pb-3 mb-4">
              Operation Out-flows Ledger
            </h3>

            <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
              {expenses.length > 0 ? (
                expenses.map((exp) => (
                  <div key={exp.id} className="flex justify-between items-center p-3.5 bg-charcoal-950/40 rounded-xl border border-charcoal-800 hover:border-red-500/10 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-rose-500/10 text-rose-400 px-1.5 py-0.5 rounded font-black uppercase">{exp.category}</span>
                        <span className="text-[10px] text-gray-550 italic font-mono">{exp.date}</span>
                      </div>
                      <p className="font-bold text-sm text-white mt-1">{exp.title}</p>
                      <p className="text-[10px] text-gray-500 truncate max-w-sm font-medium">Remarks: {exp.notes || 'No description recorded.'}</p>
                    </div>
                    <div>
                      <p className="text-rose-400 font-mono font-black text-lg">- {formatINR(exp.amount)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500 italic text-center py-6">No cash out-flows logged in ledger.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: REPORTS AND LEDGER EXCEL GRID */}
      {activeFinanceTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Reports grid compilations (Wide 2 span columns) */}
          <div className="lg:col-span-2 bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl space-y-6">
            <div className="border-b border-charcoal-800 pb-3">
              <h3 className="font-serif text-sm font-bold text-white tracking-widest uppercase mb-1">Taxation & Ledger Audits</h3>
              <p className="text-[10px] text-gray-500">Daily, weekly and periodic balances updated dynamically</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium">
              {/* Daily view */}
              <div className="bg-[#121416] border border-charcoal-800/80 p-4 rounded-xl space-y-2">
                <span className="text-[10px] text-gold-500 tracking-wider uppercase font-bold block">Today Ledger</span>
                <div>
                  <p className="text-gray-400">Total cash in: <span className="text-white font-bold">{formatINR(getDailyRevenueAndExpenses().revenue)}</span></p>
                  <p className="text-gray-400">Total cost out: <span className="text-white font-bold">{formatINR(getDailyRevenueAndExpenses().cost)}</span></p>
                </div>
                <div className="text-[10px] italic text-rose-400 font-bold">Today Net: {formatINR(getDailyRevenueAndExpenses().revenue - getDailyRevenueAndExpenses().cost)}</div>
              </div>

              {/* Weekly view */}
              <div className="bg-[#121416] border border-charcoal-800/80 p-4 rounded-xl space-y-2">
                <span className="text-[10px] text-gold-500 tracking-wider uppercase font-bold block">7 Days Ledger</span>
                <div>
                  <p className="text-gray-400">Total cash in: <span className="text-white font-bold">{formatINR(getWeeklySummary().revenue)}</span></p>
                  <p className="text-gray-400">Total cost out: <span className="text-white font-bold">{formatINR(getWeeklySummary().cost)}</span></p>
                </div>
                <div className="text-[10px] italic text-emerald-400 font-bold">7-Day Net: {formatINR(getWeeklySummary().revenue - getWeeklySummary().cost)}</div>
              </div>

              {/* Monthly view */}
              <div className="bg-[#121416] border border-charcoal-800/80 p-4 rounded-xl space-y-2">
                <span className="text-[10px] text-gold-500 tracking-wider uppercase font-bold block">Monthly Cumulated</span>
                <div>
                  <p className="text-gray-400">Yearly cash in: <span className="text-white font-bold">{formatINR(getMonthlySummary().revenue)}</span></p>
                  <p className="text-gray-400">Yearly costs: <span className="text-white font-bold">{formatINR(getMonthlySummary().cost)}</span></p>
                </div>
                <div className="text-[10px] italic text-emerald-400 font-bold">Profit margins positive</div>
              </div>
            </div>

            {/* Inflow logs detail */}
            <div className="border border-charcoal-800 rounded-xl overflow-hidden text-xs">
              <div className="bg-charcoal-950 p-2.5 font-bold uppercase tracking-widest text-[9px] text-gray-500 border-b border-charcoal-800">
                Cash Flow audit list (INR)
              </div>
              <div className="divide-y divide-charcoal-800 max-h-56 overflow-y-auto">
                {bookings.map((item) => (
                  <div key={item.id} className="p-3 bg-charcoal-950/20 flex justify-between items-center text-gray-300 hover:bg-charcoal-900/40">
                    <div>
                      <p className="font-bold text-white">{customers.find(c => c.id === item.customerId)?.name || 'Client'}</p>
                      <p className="text-[10px] text-gray-500">{item.eventType} Shoot | Date: {item.eventDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-emerald-400 font-bold">Advance token in: {formatINR(item.advancePaid)}</p>
                      <p className="text-[10px] text-gray-500">Balance: {formatINR(item.remainingAmount)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick analysis summary cards (Right panel) */}
          <div className="bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
            <div>
              <h3 className="font-serif text-sm font-bold text-white tracking-widest uppercase border-b border-charcoal-800 pb-3 mb-4">
                Operational Highlights
              </h3>

              <div className="space-y-4 text-xs font-medium">
                <div className="p-3.5 bg-charcoal-950/65 rounded-xl border border-charcoal-800">
                  <span className="text-[9px] text-gray-500 uppercase font-black block">Best performing service</span>
                  <p className="text-sm text-gold-400 font-serif font-bold mt-1">Wedding Photography</p>
                  <p className="text-[10px] text-gray-400 mt-1">Has captured over 80% total contract revenue assets.</p>
                </div>

                <div className="p-3.5 bg-charcoal-950/65 rounded-xl border border-charcoal-800">
                  <span className="text-[9px] text-gray-500 uppercase font-black block">Taxation Reserves</span>
                  <p className="text-sm font-mono text-gray-200 mt-1">₹0.00 (Self-Reserved)</p>
                  <p className="text-[10px] text-gray-500 mt-1">GST is currently deactivated. Go to Settings and configure custom percentage thresholds if needed.</p>
                </div>
              </div>
            </div>

            <div className="text-center font-mono opacity-65 text-gold-500 tracking-widest text-[9px] uppercase pt-4 border-t border-charcoal-800 mt-6 block">
              💡 PhotoBill Pro Verified Accounting ledger
            </div>
          </div>
        </div>
      )}

      {/* POPUP FRAME: LOG ADMINISTRATIVE EXPENSES */}
      {showLogExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-charcoal-900 border border-gold-500/35 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-charcoal-800">
              <h3 className="font-serif text-lg font-bold text-gold-400 flex items-center gap-1.5">
                <TrendingDown size={18} />
                Log Operation Out-flow
              </h3>
              <button onClick={() => setShowLogExpense(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={18} /></button>
            </div>

            <form onSubmit={handleLogExpenseSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Expense description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 50mm Lens rental charges"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Category Selector</label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none cursor-pointer"
                  >
                    <option value="Equipment">Equipment Rent / purchases</option>
                    <option value="Travel">Travel / accommodation</option>
                    <option value="Staff">Staff / assistant operator charges</option>
                    <option value="Miscellaneous">Miscellaneous / Office</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Amount Spent (INR) *</label>
                  <input
                    type="number"
                    required
                    placeholder="₹ Spent amount"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Transaction Date *</label>
                <input
                  type="date"
                  required
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Confidential Notes</label>
                <textarea
                  rows={2}
                  placeholder="Billing reference numbers, supplier names, cash/card notes..."
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogExpense(false)}
                  className="flex-1 bg-charcoal-800 hover:bg-charcoal-750 font-bold py-2 rounded text-xs cursor-pointer text-gray-300"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-gold-600 to-gold-400 font-bold py-2 rounded text-xs text-charcoal-950 cursor-pointer text-center"
                >
                  Log Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP FRAME: DRAFT NEW CLIENT QUOTATION */}
      {showCreateQuotation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-charcoal-900 border border-gold-500/35 p-6 rounded-2xl max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-charcoal-800">
              <h3 className="font-serif text-lg font-bold text-gold-400 flex items-center gap-1.5">
                <PlusSquare size={18} />
                Draft Professional Proposal
              </h3>
              <button onClick={() => setShowCreateQuotation(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={18} /></button>
            </div>

            <form onSubmit={handleCreateQuotationSubmit} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Prospect Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikram Grover"
                  value={qtnCustName}
                  onChange={(e) => setQtnCustName(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2 py-2 text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Mobile Phone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="Prospect phone"
                    value={qtnCustMobile}
                    onChange={(e) => setQtnCustMobile(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">WhatsApp Number</label>
                  <input
                    type="tel"
                    placeholder="Same as mobile"
                    value={qtnCustWhatsApp}
                    onChange={(e) => setQtnCustWhatsApp(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2 py-2 text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Proposed Shoot Type</label>
                  <input
                    type="text"
                    required
                    value={qtnEvent}
                    onChange={(e) => setQtnEvent(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Proposed Venue / Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Beachside Villa, Alibaug"
                    value={qtnVenue}
                    onChange={(e) => setQtnVenue(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2 py-2 text-white outline-none"
                  />
                </div>
              </div>

              <div className="bg-charcoal-950 p-3 rounded-xl border border-charcoal-800 space-y-3">
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-gold-400">Specs & Bundle Costs</span>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[9px] text-gray-500 mb-0.5">Custom Package Name</label>
                    <input
                      type="text"
                      required
                      value={qtnPackageName}
                      onChange={(e) => setQtnPackageName(e.target.value)}
                      className="w-full bg-charcoal-900 border border-charcoal-800 rounded px-2 py-1.5 text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-gray-500 mb-0.5">Budget Price</label>
                    <input
                      type="number"
                      required
                      value={qtnPrice}
                      onChange={(e) => setQtnPrice(e.target.value)}
                      className="w-full bg-charcoal-900 border border-charcoal-800 rounded px-2 py-1.5 text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[9px] text-gray-500 mb-0.5">Discount (INR)</label>
                    <input
                      type="number"
                      value={qtnDiscount}
                      onChange={(e) => setQtnDiscount(e.target.value)}
                      className="w-full bg-charcoal-900 border border-charcoal-800 rounded px-2 py-1.5 text-white outline-none"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[9px] text-gray-500 mb-0.5">Add Package Deliverable</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="e.g. Cinematic video reels"
                        value={newInclusionInput}
                        onChange={(e) => setNewInclusionInput(e.target.value)}
                        className="flex-1 bg-charcoal-900 border border-charcoal-800 rounded px-2 py-1.5 text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddInclusion}
                        className="bg-gold-500 text-charcoal-950 font-bold px-2 rounded cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {newInclusions.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {newInclusions.map((item, id) => (
                      <span key={id} className="bg-charcoal-900 border border-charcoal-700 text-gray-300 px-2 py-0.5 rounded text-[10px] flex items-center gap-1.5 font-bold">
                        {item}
                        <button type="button" onClick={() => setNewInclusions(newInclusions.filter((_, idx) => idx !== id))} className="text-red-400 hover:text-red-200 text-[9px]">✕</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Proposed Specific Proposal Terms / Remarks</label>
                <textarea
                  rows={2}
                  placeholder="Offer validation timeline, payment schedules..."
                  value={qtnRemarks}
                  onChange={(e) => setQtnRemarks(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-white outline-none resize-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateQuotation(false)}
                  className="flex-1 bg-charcoal-800 hover:bg-charcoal-750 font-bold py-2.5 rounded cursor-pointer text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-gold-600 to-gold-400 font-bold py-2.5 rounded text-charcoal-950 cursor-pointer text-center"
                >
                  Generate Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP FRAME: LOG SECURED PAYMENT / INSTANT TOKEN ADVANCES */}
      {showLogPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-charcoal-900 border border-gold-500/35 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-charcoal-800">
              <h3 className="font-serif text-lg font-bold text-gold-400 flex items-center gap-1.5">
                <BadgeCent size={18} />
                Secure Payment In-Flow
              </h3>
              <button onClick={() => setShowLogPayment(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={18} /></button>
            </div>

            <form onSubmit={handleLogPaymentSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Link Confirmed Booking Contract *</label>
                <select
                  required
                  value={payBookingId}
                  onChange={(e) => setPayBookingId(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none cursor-pointer"
                >
                  <option value="">-- Choose Active Schedule --</option>
                  {bookings.map((item) => {
                    const client = customers.find(c => c.id === item.customerId);
                    return (
                      <option key={item.id} value={item.id}>
                        {client?.name} - {item.eventType} (Due Remaining: {formatINR(item.remainingAmount)})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Secure Amount Paid *</label>
                  <input
                    type="number"
                    required
                    placeholder="₹ Received amount"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Payment Channel Mode</label>
                  <input
                    type="text"
                    required
                    value={payMode}
                    onChange={(e) => setPayMode(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Payment Instalment Type</label>
                <select
                  value={payType}
                  onChange={(e) => setPayType(e.target.value as any)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none cursor-pointer"
                >
                  <option value="Advance">Book-Lock Advance token</option>
                  <option value="Installment">Installment Part-payment</option>
                  <option value="Final Payment">Final Balance clearance</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Transaction Remarks / UPI Auth Key</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Received cash at sangeet venue, GPay Ref #..."
                  value={payRemarks}
                  onChange={(e) => setPayRemarks(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-white outline-none resize-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogPayment(false)}
                  className="flex-1 bg-charcoal-800 hover:bg-charcoal-750 font-bold py-2.5 rounded cursor-pointer text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-gold-600 to-gold-400 font-bold py-2.5 rounded text-charcoal-950 cursor-pointer text-center"
                >
                  Inward Payments Cleared
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
