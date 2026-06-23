import React, { useState } from 'react';
import { Customer, Lead, LeadStatus, Booking } from '../types';
import { formatINR } from '../data';
import {
  Users,
  UserPlus,
  Compass,
  Search,
  Plus,
  Mail,
  MapPin,
  MessageSquare,
  Sparkles,
  ArrowRightLeft,
  CalendarCheck,
  BadgeAlert,
  Sliders,
  Award,
  TrendingUp,
  X,
  FileCheck2
} from 'lucide-react';

interface CustomersAndLeadsProps {
  customers: Customer[];
  leads: Lead[];
  bookings: Booking[];
  onAddCustomer: (customer: Customer) => void;
  onAddLead: (lead: Lead) => void;
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => void;
  onConvertLeadToBooking: (lead: Lead) => void;
}

export default function CustomersAndLeads({
  customers,
  leads,
  bookings,
  onAddCustomer,
  onAddLead,
  onUpdateLeadStatus,
  onConvertLeadToBooking
}: CustomersAndLeadsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'clients' | 'leads'>('clients');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Custom states for forms
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showAddLead, setShowAddLead] = useState(false);

  // Forms values
  const [newCustName, setNewCustName] = useState('');
  const [newCustMobile, setNewCustMobile] = useState('');
  const [newCustWhatsApp, setNewCustWhatsApp] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');
  const [newCustNotes, setNewCustNotes] = useState('');

  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadMobile, setNewLeadMobile] = useState('');
  const [newLeadWhatsApp, setNewLeadWhatsApp] = useState('');
  const [newLeadSource, setNewLeadSource] = useState('Instagram');
  const [newLeadStatus, setNewLeadStatus] = useState<LeadStatus>(LeadStatus.NEW);
  const [newLeadEvent, setNewLeadEvent] = useState('Wedding');
  const [newLeadBudget, setNewLeadBudget] = useState('50000');
  const [newLeadFollowup, setNewLeadFollowup] = useState('');
  const [newLeadNotes, setNewLeadNotes] = useState('');

  // Selected customer history modal
  const [viewCustomerHistory, setViewCustomerHistory] = useState<Customer | null>(null);

  // Filter clients/leads
  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.mobile.includes(searchTerm) ||
      c.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLeads = leads.filter(
    (l) =>
      l.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.mobile.includes(searchTerm) ||
      l.eventType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper: check repeat customer status and count bookings
  const getCustomerBookingCount = (customerId: string) => {
    return bookings.filter((b) => b.customerId === customerId && (b.status === 'Confirmed' || b.status === 'Completed')).length;
  };

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName || !newCustMobile) return;

    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      name: newCustName,
      mobile: newCustMobile,
      whatsApp: newCustWhatsApp || newCustMobile,
      address: newCustAddress,
      notes: newCustNotes,
      createdAt: new Date().toISOString()
    };

    onAddCustomer(newCustomer);
    setShowAddCustomer(false);
    
    // Clear form
    setNewCustName('');
    setNewCustMobile('');
    setNewCustWhatsApp('');
    setNewCustAddress('');
    setNewCustNotes('');
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName || !newLeadMobile) return;

    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      customerName: newLeadName,
      mobile: newLeadMobile,
      whatsApp: newLeadWhatsApp || newLeadMobile,
      source: newLeadSource,
      status: newLeadStatus,
      eventType: newLeadEvent,
      estimatedBudget: parseFloat(newLeadBudget) || 0,
      notes: newLeadNotes,
      followUpDate: newLeadFollowup || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    onAddLead(newLead);
    setShowAddLead(false);

    // Clear form
    setNewLeadName('');
    setNewLeadMobile('');
    setNewLeadWhatsApp('');
    setNewLeadFollowup('');
    setNewLeadNotes('');
  };

  return (
    <div className="space-y-6">
      
      {/* CRM Navigation Toggle Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-charcoal-800 pb-3">
        <div className="flex bg-charcoal-900 p-1 rounded-xl border border-gold-500/10">
          <button
            onClick={() => { setActiveSubTab('clients'); setSearchTerm(''); }}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === 'clients'
                ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow-md'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            <Users size={14} />
            Studio Clients
            <span className="text-[10px] bg-charcoal-950 px-1.5 py-0.5 rounded text-gold-400 ml-1">
              {customers.length}
            </span>
          </button>
          
          <button
            onClick={() => { setActiveSubTab('leads'); setSearchTerm(''); }}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === 'leads'
                ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow-md'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            <Compass size={14} />
            Lead Pipeline
            <span className="text-[10px] bg-charcoal-950 px-1.5 py-0.5 rounded text-gold-400 ml-1">
              {leads.filter(l => l.status !== LeadStatus.CONVERTED && l.status !== LeadStatus.LOST).length}
            </span>
          </button>
        </div>

        {/* Action Triggers */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-2.5 top-2.5 text-gray-500" size={14} />
            <input
              type="text"
              placeholder={activeSubTab === 'clients' ? "Search client directory..." : "Search leads database..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-60 bg-charcoal-900 border border-gold-500/10 rounded-lg pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
            />
          </div>
          
          {activeSubTab === 'clients' ? (
            <button
              onClick={() => setShowAddCustomer(true)}
              className="bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-500/10"
            >
              <UserPlus size={14} />
              Add Client
            </button>
          ) : (
            <button
              onClick={() => setShowAddLead(true)}
              className="bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-500/10"
            >
              <Sparkles size={14} />
              New Inquiry
            </button>
          )}
        </div>
      </div>

      {/* SUBTAB 1: CLIENTS GRID VIEW */}
      {activeSubTab === 'clients' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.length > 0 ? (
            filteredCustomers.map((cust) => {
              const bookingCount = getCustomerBookingCount(cust.id);
              const isRepeat = bookingCount >= 2;

              return (
                <div
                  key={cust.id}
                  className="bg-charcoal-900 border border-gold-500/10 hover:border-gold-500/30 p-5 rounded-xl shadow-lg relative overflow-hidden group flex flex-col justify-between transition-all"
                >
                  {isRepeat && (
                    <div className="absolute top-0 right-0 bg-gradient-to-l from-gold-500/20 to-transparent text-gold-400 px-3 py-1 text-[9px] uppercase tracking-widest font-black flex items-center gap-1 rounded-bl">
                      <Award size={10} className="animate-spin" />
                      Repeat Creator
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-charcoal-800 border border-gold-500/30 flex items-center justify-center font-bold text-gold-400 text-sm">
                        {cust.name.substring(0, 1)}
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-gray-200 group-hover:text-gold-400 transition-colors">
                          {cust.name}
                        </h4>
                        <p className="text-[10px] text-gray-500 font-mono">Mobile: +91 {cust.mobile}</p>
                      </div>
                    </div>

                    <div className="space-y-2 mt-4 text-[11px] text-gray-400">
                      <p className="flex items-start gap-1.5 leading-normal">
                        <MapPin size={12} className="text-gold-500/60 mt-0.5 shrink-0" />
                        <span>{cust.address || 'No registered contact address.'}</span>
                      </p>
                      <p className="flex items-start gap-1.5 italic bg-[#15171a] p-2 rounded text-[10px] text-gray-500 border border-charcoal-800/80">
                        "{cust.notes || 'No client specific directives registered.'}"
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-charcoal-800/80 pt-4 mt-4 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gold-500/80 bg-gold-500/5 border border-gold-500/10 px-2 py-0.5 rounded">
                      {bookingCount} Active Bookings
                    </span>

                    <button
                      onClick={() => setViewCustomerHistory(cust)}
                      className="text-[10px] font-bold text-gray-300 hover:text-gold-400 cursor-pointer flex items-center gap-1 transition-all"
                    >
                      History Timeline &rarr;
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full bg-charcoal-900 border border-gold-500/10 rounded-2xl p-10 text-center text-gray-500">
              <Users size={40} className="mx-auto text-gold-500/35 mb-2" />
              <p className="text-sm">No customers matches your search filter parameters.</p>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: LEADS PIPELINE */}
      {activeSubTab === 'leads' && (
        <div className="space-y-4">
          
          {/* Status color coded stages explanation panel */}
          <div className="grid grid-cols-5 gap-2 text-center text-[9px] font-bold text-gray-500 uppercase tracking-widest no-print">
            <span className="bg-blue-950/20 text-blue-400 py-1.5 rounded border border-blue-500/10">1. New</span>
            <span className="bg-orange-950/20 text-orange-400 py-1.5 rounded border border-orange-500/10">2. Hot Inquiry</span>
            <span className="bg-purple-950/20 text-purple-400 py-1.5 rounded border border-purple-500/10">3. Follow-Up</span>
            <span className="bg-green-950/20 text-green-400 py-1.5 rounded border border-green-500/10">4. Converted</span>
            <span className="bg-zinc-900 text-zinc-500 py-1.5 rounded">5. Close/Lost</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLeads.length > 0 ? (
              filteredLeads.map((lg) => (
                <div
                  key={lg.id}
                  className="bg-charcoal-900 border border-charcoal-800 p-5 rounded-xl shadow-lg relative flex flex-col justify-between"
                >
                  <div>
                    {/* Source tag & status indicator */}
                    <div className="flex justify-between items-center mb-3">
                      <span className="bg-slate-800/80 text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                        Source: {lg.source}
                      </span>
                      <select
                        value={lg.status}
                        onChange={(e) => onUpdateLeadStatus(lg.id, e.target.value as LeadStatus)}
                        className={`font-semibold border-none rounded text-[10px] px-2 py-0.5 uppercase tracking-wider font-sans focus:outline-none cursor-pointer ${
                          lg.status === LeadStatus.NEW ? 'bg-blue-950 text-blue-300'
                          : lg.status === LeadStatus.HOT ? 'bg-orange-950 text-orange-300'
                          : lg.status === LeadStatus.FOLLOW_UP ? 'bg-purple-950 text-purple-300'
                          : lg.status === LeadStatus.CONVERTED ? 'bg-green-950 text-green-300'
                          : 'bg-zinc-950 text-zinc-500'
                        }`}
                      >
                        <option value={LeadStatus.NEW}>New Inquiry</option>
                        <option value={LeadStatus.HOT}>Hot Lead</option>
                        <option value={LeadStatus.FOLLOW_UP}>Follow-Up</option>
                        <option value={LeadStatus.CONVERTED}>Converted Client</option>
                        <option value={LeadStatus.LOST}>Lost Inquiry</option>
                      </select>
                    </div>

                    <h4 className="font-serif font-bold text-white text-base mb-1">{lg.customerName}</h4>
                    <p className="text-[10px] text-gold-500/70 font-bold tracking-widest uppercase mb-3">
                      Event: {lg.eventType} | Est. Budget: {lg.estimatedBudget ? `₹${lg.estimatedBudget.toLocaleString()}` : 'N/A'}
                    </p>

                    <div className="space-y-2 text-[11px] text-gray-400 bg-charcoal-950/50 p-3 rounded-lg border border-charcoal-800/70">
                      <p><span className="font-semibold text-gray-500">Contact:</span> +91 {lg.mobile}</p>
                      <p><span className="font-semibold text-gray-500">Scheduled Follow-up:</span> <span className="text-amber-500 font-bold">{lg.followUpDate}</span></p>
                      <p className="mt-1 border-t border-charcoal-800/70 pt-1.5 italic text-gray-500">"{lg.notes || 'No specific preferences logged.'}"</p>
                    </div>
                  </div>

                  <div className="border-t border-charcoal-800 pt-3 mt-4 flex items-center justify-between">
                    <span className="text-[10px] text-gray-500 font-mono">Added: {lg.createdAt.split('T')[0]}</span>
                    
                    {lg.status !== LeadStatus.CONVERTED ? (
                      <button
                        onClick={() => onConvertLeadToBooking(lg)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded text-[10px] flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-md shadow-emerald-500/10"
                      >
                        <FileCheck2 size={12} />
                        Lock Booking Deal
                      </button>
                    ) : (
                      <span className="text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                        ✓ Booking Secured
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full bg-charcoal-900 border border-gold-500/10 rounded-2xl p-10 text-center text-gray-500">
                <Compass size={40} className="mx-auto text-gold-500/35 mb-2 animate-spin" />
                <p className="text-sm">No active pipeline leads match your query.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* POPUP 1: CLIENT CRM HISTORY MODAL */}
      {viewCustomerHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-charcoal-900 border border-gold-500/35 p-6 rounded-2xl max-w-lg w-full shadow-2xl relative">
            <button
              onClick={() => setViewCustomerHistory(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="font-serif text-xl font-bold text-gold-400 mb-1 flex items-center gap-2">
              <Award size={20} className="text-gold-500 animate-bounce" />
              Client History Dossier
            </h3>
            <p className="text-xs text-gray-400 pb-3 border-b border-charcoal-800">
              Complete transaction list & contracts recorded offline for: <span className="text-white font-semibold">{viewCustomerHistory.name}</span>
            </p>

            <div className="space-y-4 my-4 max-h-[350px] overflow-y-auto pr-1">
              <div>
                <p className="text-xs font-semibold text-gray-500">Contact Coordinates:</p>
                <div className="flex gap-4 mt-1 text-xs text-gray-300">
                  <p>WhatsApp: +91 {viewCustomerHistory.whatsApp}</p>
                  <p>Registered Address: {viewCustomerHistory.address}</p>
                </div>
              </div>

              {/* Loop client specific bookings */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-gold-500">Associated Client Contracts:</p>
                {bookings.filter((b) => b.customerId === viewCustomerHistory.id).length > 0 ? (
                  bookings
                    .filter((b) => b.customerId === viewCustomerHistory.id)
                    .map((item) => (
                      <div key={item.id} className="p-3 rounded-lg bg-charcoal-950 border border-charcoal-800 text-xs">
                        <div className="flex justify-between font-bold">
                          <span className="text-gold-400">{item.eventType} Shoot Booking</span>
                          <span className="text-gray-400">{item.eventDate}</span>
                        </div>
                        <p className="text-gray-400 mt-1">Package: {item.packageName} ({formatINR(item.totalAmount)})</p>
                        <p className="text-[10px] text-gray-500 italic mt-1">Venue: {item.location}</p>
                        
                        <div className="flex justify-between items-center mt-2 border-t border-charcoal-800/60 pt-2">
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                            item.status === 'Confirmed' ? 'bg-amber-950 text-amber-300'
                            : item.status === 'Completed' ? 'bg-emerald-950 text-emerald-300'
                            : 'bg-zinc-900 text-zinc-500'
                          }`}>
                            {item.status}
                          </span>
                          
                          <span className="font-mono text-[10px] text-gray-400">
                            Due Remaining: <span className="font-bold text-red-400">{formatINR(item.remainingAmount)}</span>
                          </span>
                        </div>
                      </div>
                    ))
                ) : (
                  <p className="text-xs text-gray-500 italic py-2">No contracted events found in ledger.</p>
                )}
              </div>
            </div>

            <button
              onClick={() => setViewCustomerHistory(null)}
              className="w-full mt-2 bg-charcoal-800 hover:bg-charcoal-700 font-bold py-2.5 rounded-lg text-xs cursor-pointer text-gray-300"
            >
              Exit Dossier View
            </button>
          </div>
        </div>
      )}

      {/* POPUP 2: ADD CUSTOMER MODAL */}
      {showAddCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-charcoal-900 border border-gold-500/35 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-charcoal-800">
              <h3 className="font-serif text-lg font-bold text-gold-400 flex items-center gap-1.5">
                <UserPlus size={18} />
                Register New Client Profile
              </h3>
              <button onClick={() => setShowAddCustomer(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={18} /></button>
            </div>

            <form onSubmit={handleCreateCustomer} className="space-y-4">
              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priyesh Patel"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Mobile Phone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="10 digit number"
                    value={newCustMobile}
                    onChange={(e) => setNewCustMobile(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">WhatsApp Number</label>
                  <input
                    type="tel"
                    placeholder="Leave empty to clone Mobile"
                    value={newCustWhatsApp}
                    onChange={(e) => setNewCustWhatsApp(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Communication Address</label>
                <input
                  type="text"
                  placeholder="Street details, complex, city"
                  value={newCustAddress}
                  onChange={(e) => setNewCustAddress(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Confidential Notes (Aesthetics/Lighting/Inclusions)</label>
                <textarea
                  rows={2}
                  placeholder="Key pointers regarding aesthetic preferences..."
                  value={newCustNotes}
                  onChange={(e) => setNewCustNotes(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCustomer(false)}
                  className="flex-1 bg-charcoal-800 hover:bg-charcoal-750 font-bold py-2 rounded text-xs cursor-pointer text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-gold-600 to-gold-400 font-bold py-2 rounded text-xs text-charcoal-950 cursor-pointer text-center"
                >
                  Register Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP 3: ADD LEAD MODAL */}
      {showAddLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-charcoal-900 border border-gold-500/35 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-charcoal-800">
              <h3 className="font-serif text-lg font-bold text-gold-400 flex items-center gap-1.5">
                <Sparkles size={18} />
                Log New Pipeline Inquiry
              </h3>
              <button onClick={() => setShowAddLead(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={18} /></button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-4">
              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Prospect Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Megha Roy"
                  value={newLeadName}
                  onChange={(e) => setNewLeadName(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Inquiry Source</label>
                  <select
                    value={newLeadSource}
                    onChange={(e) => setNewLeadSource(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none cursor-pointer"
                  >
                    <option value="Instagram">Instagram Page</option>
                    <option value="Referral">Client Referral</option>
                    <option value="WeddingWire">WedMeGood / WeddingWire</option>
                    <option value="Direct Call">Direct Call Inquiry</option>
                    <option value="Portfolio Site">Portfolio Web Portal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="Inquiry Mobile"
                    value={newLeadMobile}
                    onChange={(e) => setNewLeadMobile(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Proposed Event Type</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pre-Wedding, Corporate"
                    value={newLeadEvent}
                    onChange={(e) => setNewLeadEvent(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Budget Forecast (INR)</label>
                  <input
                    type="number"
                    placeholder="₹ Estimate"
                    value={newLeadBudget}
                    onChange={(e) => setNewLeadBudget(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Followup Target Date</label>
                  <input
                    type="date"
                    value={newLeadFollowup}
                    onChange={(e) => setNewLeadFollowup(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Lead Tier status</label>
                  <select
                    value={newLeadStatus}
                    onChange={(e) => setNewLeadStatus(e.target.value as LeadStatus)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none cursor-pointer"
                  >
                    <option value={LeadStatus.NEW}>New Alert</option>
                    <option value={LeadStatus.HOT}>Hot (High Conversion)</option>
                    <option value={LeadStatus.FOLLOW_UP}>Follow-Up Scheduled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Initial Inquiry Remarks</label>
                <textarea
                  rows={2}
                  placeholder="Inclusions requested, dates discussed..."
                  value={newLeadNotes}
                  onChange={(e) => setNewLeadNotes(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddLead(false)}
                  className="flex-1 bg-charcoal-800 hover:bg-charcoal-750 font-bold py-2 rounded text-xs cursor-pointer text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-gold-600 to-gold-400 font-bold py-2 rounded text-xs text-charcoal-950 cursor-pointer text-center"
                >
                  Create Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
