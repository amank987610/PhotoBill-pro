import React, { useState } from 'react';
import { Booking, Expense, Activity, Customer } from '../types';
import { formatINR } from '../data';
import {
  TrendingUp,
  Briefcase,
  AlertTriangle,
  CalendarDays,
  PlusSquare,
  Users,
  Search,
  CheckCircle,
  Clock,
  ArrowUpRight,
  TrendingDown
} from 'lucide-react';

interface DashboardProps {
  bookings: Booking[];
  expenses: Expense[];
  activities: Activity[];
  customers: Customer[];
  onNavigate: (tab: string) => void;
  onQuickInvoice: (booking: Booking) => void;
}

export default function Dashboard({
  bookings,
  expenses,
  activities,
  customers,
  onNavigate,
  onQuickInvoice
}: DashboardProps) {
  const [metricYear, setMetricYear] = useState('2026');

  // Compute stats
  const activeBookings = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Completed');
  const totalRevenueBooked = activeBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalAdvancePaid = activeBookings.reduce((sum, b) => sum + b.advancePaid, 0);
  const pendingPayments = activeBookings.reduce((sum, b) => sum + b.remainingAmount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = totalAdvancePaid - totalExpenses; // Cash profit

  // Upcoming shoot counts (next 30 days)
  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingEvents = bookings.filter((b) => b.status === 'Confirmed' && b.eventDate >= todayStr);

  // Generate monthly values for chart
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyRevenue = Array(12).fill(0);
  const monthlyExpenses = Array(12).fill(0);

  // Distribute based on bookings and expenses
  bookings.forEach((b) => {
    if (b.status === 'Confirmed' || b.status === 'Completed') {
      const date = new Date(b.eventDate);
      if (date.getFullYear().toString() === metricYear) {
        const mIdx = date.getMonth();
        monthlyRevenue[mIdx] += b.advancePaid; // actual received cash flow
      }
    }
  });

  expenses.forEach((e) => {
    const date = new Date(e.date);
    if (date.getFullYear().toString() === metricYear) {
      const mIdx = date.getMonth();
      monthlyExpenses[mIdx] += e.amount;
    }
  });

  // Calculate highest limit for charting
  const maxVal = Math.max(...monthlyRevenue, ...monthlyExpenses, 20000) * 1.15;

  return (
    <div className="space-y-6">
      
      {/* Upper Welcome Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gold-500/5 rounded-full blur-3xl"></div>
        <div>
          <h2 className="text-xl font-serif font-black text-white tracking-wide">
            Namaste, Studio Admin ✨
          </h2>
          <p className="text-xs text-gold-500/80 font-medium mt-1">
            Capturing royal moments and managing professional books smoothly.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={metricYear}
            onChange={(e) => setMetricYear(e.target.value)}
            className="bg-charcoal-950 border border-gold-500/30 text-gold-400 font-bold rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-gold-500"
          >
            <option value="2026">Financial Year 2026</option>
            <option value="2025">Financial Year 2025</option>
          </select>
          <button
            onClick={() => onNavigate('bookings')}
            className="flex-1 md:flex-none bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-charcoal-950 font-bold px-4 py-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-md shadow-gold-500/10 cursor-pointer transition-all"
          >
            <PlusSquare size={14} />
            Capture Shoot
          </button>
        </div>
      </div>

      {/* Bento Stats Matrix */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Received Revenue */}
        <div className="bg-charcoal-900/60 border border-gold-500/10 hover:border-gold-500/30 p-4 rounded-xl shadow-lg relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 p-2 bg-emerald-500/5 rounded-bl-xl text-emerald-400">
            <TrendingUp size={16} />
          </div>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Total Received</span>
          <h3 className="text-lg lg:text-2xl font-black text-white mt-1 font-mono tracking-tight">{formatINR(totalAdvancePaid)}</h3>
          <p className="text-[10px] text-green-400 font-semibold mt-1 block">
            Actual Cash Collected
          </p>
        </div>

        {/* Metric 2: Under-Contract Pending Dues */}
        <div className="bg-charcoal-900/60 border border-gold-500/10 hover:border-gold-500/30 p-4 rounded-xl shadow-lg relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 p-2 bg-amber-500/5 rounded-bl-xl text-amber-400">
            <AlertTriangle size={16} />
          </div>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Pending Receivables</span>
          <h3 className="text-lg lg:text-2xl font-black text-amber-500 mt-1 font-mono tracking-tight">{formatINR(pendingPayments)}</h3>
          <p className="text-[10px] text-amber-300 mt-1 font-semibold block">
            On-Book Unpaid Balance
          </p>
        </div>

        {/* Metric 3: Active Bookings */}
        <div className="bg-charcoal-900/60 border border-gold-500/10 hover:border-gold-500/30 p-4 rounded-xl shadow-lg relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 p-2 bg-gold-500/5 rounded-bl-xl text-gold-400">
            <Briefcase size={16} />
          </div>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Confirmed Bookings</span>
          <h3 className="text-lg lg:text-2xl font-black text-white mt-1 font-mono tracking-tight">{bookings.length}</h3>
          <p className="text-[10px] text-gold-400 font-semibold mt-1 block">
            Contractual Shoots
          </p>
        </div>

        {/* Metric 4: Upcoming Shoot Calendar Countdown */}
        <div className="bg-charcoal-900/60 border border-gold-500/10 hover:border-gold-500/30 p-4 rounded-xl shadow-lg relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 p-2 bg-indigo-500/5 rounded-bl-xl text-indigo-400">
            <CalendarDays size={16} />
          </div>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Upcoming Events</span>
          <h3 className="text-lg lg:text-2xl font-black text-white mt-1 font-mono tracking-tight">{upcomingEvents.length}</h3>
          <p className="text-[10px] text-indigo-300 font-semibold mt-1 block">
            Next 30 Days Operations
          </p>
        </div>
      </div>

      {/* Graphs and Financial Trends Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core SVG Revenue and Budget Chart (Wide Column) */}
        <div className="lg:col-span-2 bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div className="flex justify-between items-center pb-4 border-b border-charcoal-800">
            <div>
              <h3 className="font-serif text-sm font-bold text-white tracking-wider">Cash Analytics Timeline</h3>
              <p className="text-[10px] text-gray-400">Received Advance/Final installments vs Month expenses</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-semibold text-gray-400">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-gold-500 block"></span> Revenue</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#e11d48] block"></span> Expenses</span>
            </div>
          </div>

          {/* Interactive SVG Bar chart visualizer */}
          <div className="h-56 mt-6 relative flex flex-col justify-end">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[9px] font-mono text-gray-500">
              {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
                <div key={ratio} className="w-full border-b border-charcoal-800/60 pb-1 flex justify-between pr-2">
                  <span>{formatINR(Math.round(maxVal * ratio))}</span>
                </div>
              ))}
            </div>

            {/* Bars Column */}
            <div className="grid grid-cols-12 gap-1 lg:gap-4 h-44 items-end relative z-10 pl-14 pt-2">
              {months.map((m, idx) => {
                const revHeight = Math.max(2, (monthlyRevenue[idx] / maxVal) * 100);
                const expHeight = Math.max(2, (monthlyExpenses[idx] / maxVal) * 100);

                return (
                  <div key={m} className="flex flex-col items-center h-full justify-end group">
                    <div className="w-full flex items-end justify-center gap-0.5 lg:gap-1.5 h-full relative">
                      {/* Revenue Bar */}
                      <div
                        style={{ height: `${revHeight}%` }}
                        className="w-2 bg-gradient-to-t from-gold-600 to-gold-400 rounded-t-sm relative transition-all group-hover:scale-y-105"
                        title={`${m} Revenue: ${formatINR(monthlyRevenue[idx])}`}
                      >
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-charcoal-950 text-gold-400 text-[9px] font-mono px-1 py-0.5 rounded border border-gold-500/20 shadow-lg hidden group-hover:block z-40 whitespace-nowrap">
                          Rev: {formatINR(monthlyRevenue[idx])}
                        </div>
                      </div>

                      {/* Expense Bar */}
                      <div
                        style={{ height: `${expHeight}%` }}
                        className="w-2 bg-gradient-to-t from-red-600 to-rose-400 rounded-t-sm relative transition-all group-hover:scale-y-105"
                        title={`${m} Expenses: ${formatINR(monthlyExpenses[idx])}`}
                      >
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-charcoal-950 text-red-400 text-[9px] font-mono px-1 py-0.5 rounded border border-red-500/20 shadow-lg hidden group-hover:block z-40 whitespace-nowrap">
                          Exp: {formatINR(monthlyExpenses[idx])}
                        </div>
                      </div>
                    </div>
                    <span className="text-[9px] font-mono text-gray-500 mt-2 block">{m}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dynamic Studio Status / Quick Profit Widget (Right narrow column) */}
        <div className="bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="font-serif text-sm font-bold text-white tracking-wider pb-3 border-b border-charcoal-800">
              Net Profit Projection
            </h3>
            
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Total Cash Earned</p>
                <p className="text-2xl font-black text-emerald-400 font-mono mt-1">{formatINR(netProfit)}</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
                <TrendingUp size={22} className="animate-pulse" />
              </div>
            </div>

            <div className="space-y-3 mt-6">
              <div className="flex justify-between text-xs items-center p-2 rounded bg-charcoal-950">
                <span className="text-gray-400 flex items-center gap-1.5"><TrendingUp size={13} className="text-gold-400" /> Booked Contract Assets</span>
                <span className="font-bold text-white font-mono">{formatINR(totalRevenueBooked)}</span>
              </div>
              <div className="flex justify-between text-xs items-center p-2 rounded bg-charcoal-950">
                <span className="text-gray-400 flex items-center gap-1.5"><TrendingDown size={13} className="text-rose-500" /> Administrative Out-Flows</span>
                <span className="font-bold text-rose-400 font-mono">- {formatINR(totalExpenses)}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3 bg-gold-500/5 rounded-xl border border-gold-500/10 text-center">
            <p className="text-[10px] text-gold-300 font-bold uppercase tracking-widest">Revenue Status Index</p>
            <p className="text-xs text-gray-400 mt-1.5">
              Cash flow is positive with <span className="text-emerald-400 font-bold">{( (netProfit / (totalAdvancePaid || 1)) * 100 ).toFixed(1)}%</span> margin on general captures.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Activities & Quick Payments Review */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Activities Section */}
        <div className="bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl">
          <div className="flex justify-between items-center pb-3 border-b border-charcoal-800">
            <h3 className="font-serif text-sm font-bold text-white tracking-wider flex items-center gap-2">
              <CheckCircle size={15} className="text-gold-400" />
              Recent Studio Actions
            </h3>
            <span className="text-[10px] bg-charcoal-950 text-gold-400 border border-gold-500/10 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              Live Feed
            </span>
          </div>

          <div className="divide-y divide-charcoal-800/60 max-h-72 overflow-y-auto pr-1 mt-3 space-y-1">
            {activities.length > 0 ? (
              activities.map((act) => (
                <div key={act.id} className="py-3 flex items-start gap-3 text-xs transition-colors hover:bg-charcoal-950/20 p-2 rounded">
                  <div className={`p-2 rounded-lg mt-0.5 text-xs ${
                    act.type === 'booking' ? 'bg-gold-500/10 text-gold-400'
                    : act.type === 'payment' ? 'bg-emerald-500/10 text-emerald-400'
                    : act.type === 'expense' ? 'bg-rose-500/10 text-rose-400'
                    : 'bg-indigo-500/10 text-indigo-400'
                  }`}>
                    {act.type === 'booking' ? <Briefcase size={14} />
                     : act.type === 'payment' ? <TrendingUp size={14} />
                     : act.type === 'expense' ? <TrendingDown size={14} />
                     : <Users size={14} />}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-200">{act.title}</span>
                      <span className="text-[9px] text-gray-500 font-mono">
                        {act.date.split('T')[0]}
                      </span>
                    </div>
                    <p className="text-gray-400 text-[11px] leading-normal">{act.description}</p>
                    {act.amount !== undefined && (
                      <p className="font-mono text-[10px] font-bold text-amber-500">Value: {formatINR(act.amount)}</p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-500 italic text-center py-6">No raw studio activities logged yet.</p>
            )}
          </div>
        </div>

        {/* Quick Outstanding Due Receivables Tracker Card */}
        <div className="bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="font-serif text-sm font-bold text-white tracking-wider pb-3 border-b border-charcoal-800 flex items-center gap-2">
              <Clock size={15} className="text-rose-500" />
              Pending Payment Follow-ups
            </h3>
            
            <div className="divide-y divide-charcoal-800 mt-2 max-h-72 overflow-y-auto pr-1">
              {bookings.filter(b => b.remainingAmount > 0 && b.status === 'Confirmed').map(b => {
                const client = customers.find(c => c.id === b.customerId);
                return (
                  <div key={b.id} className="py-2.5 flex justify-between items-center text-xs group">
                    <div>
                      <p className="font-bold text-gray-200 group-hover:text-gold-400 transition-colors">{client?.name || 'Valued Client'}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{b.eventType} shoot | Due date: <span className="font-semibold text-gray-300">{b.eventDate}</span></p>
                    </div>
                    
                    <div className="text-right flex items-center gap-2">
                      <div>
                        <p className="font-mono font-bold text-red-400">{formatINR(b.remainingAmount)}</p>
                        <p className="text-[9px] text-gray-505 bg-red-950/20 text-red-500 rounded px-1 mt-0.5 uppercase tracking-wider inline-block">Due</p>
                      </div>
                      <button
                        onClick={() => onQuickInvoice(b)}
                        className="bg-charcoal-850 hover:bg-gold-500 hover:text-charcoal-950 p-1.5 rounded text-gray-400 cursor-pointer transition-all"
                        title="Draft Client Invoice / Send reminder"
                      >
                        <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
              {bookings.filter(b => b.remainingAmount > 0 && b.status === 'Confirmed').length === 0 && (
                <p className="text-xs text-gray-500 italic text-center py-8">Superb! 100% of confirmed dues are cleared.</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-charcoal-800 flex justify-between text-xs font-semibold text-gray-400">
            <span>Dues Track</span>
            <span className="text-amber-500 font-bold">{bookings.filter(b => b.remainingAmount > 0 && b.status === 'Confirmed').length} client balances pending</span>
          </div>
        </div>
      </div>
    </div>
  );
}
