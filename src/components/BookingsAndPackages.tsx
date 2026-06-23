import React, { useState } from 'react';
import { Booking, Package, Customer, EventType, BookingAttachment } from '../types';
import { formatINR } from '../data';
import {
  Calendar,
  Briefcase,
  FileCheck2,
  PackageCheck,
  PlusSquare,
  Search,
  CheckCircle,
  Clock,
  ArrowRight,
  Sparkles,
  Paperclip,
  Trash2,
  MapPin,
  X,
  Plus,
  Compass
} from 'lucide-react';

interface BookingsAndPackagesProps {
  bookings: Booking[];
  packages: Package[];
  customers: Customer[];
  onAddBooking: (booking: Booking) => void;
  onUpdateBookingStatus: (id: string, status: 'Inquiry' | 'Confirmed' | 'Completed' | 'Cancelled') => void;
  onUploadAttachment: (bookingId: string, attachment: BookingAttachment) => void;
  onDeleteAttachment: (bookingId: string, name: string) => void;
  onAddPackage: (pkg: Package) => void;
  onQuickInvoice: (booking: Booking) => void;
}

export default function BookingsAndPackages({
  bookings,
  packages,
  customers,
  onAddBooking,
  onUpdateBookingStatus,
  onUploadAttachment,
  onDeleteAttachment,
  onAddPackage,
  onQuickInvoice
}: BookingsAndPackagesProps) {
  const [activeSegment, setActiveSegment] = useState<'bookings' | 'packages'>('bookings');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Confirmed' | 'Completed' | 'Inquiry'>('all');

  // Form toggles
  const [showAddBooking, setShowAddBooking] = useState(false);
  const [showAddPackage, setShowAddPackage] = useState(false);
  
  // Selected booking for detailed attachments view
  const [viewedBooking, setViewedBooking] = useState<Booking | null>(null);

  // New Booking Form States
  const [formCustId, setFormCustId] = useState('');
  const [formEvent, setFormEvent] = useState<EventType>('Wedding');
  const [formCustomEvent, setFormCustomEvent] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formPackageId, setFormPackageId] = useState('pkg-gold');
  const [formDiscount, setFormDiscount] = useState('0');
  const [formAdvance, setFormAdvance] = useState('0');
  const [formNotes, setFormNotes] = useState('');
  const [formCustomInclusionInput, setFormCustomInclusionInput] = useState('');
  const [formCustomInclusions, setFormCustomInclusions] = useState<string[]>([]);

  // New Package Form States
  const [pkgName, setPkgName] = useState('');
  const [pkgPrice, setPkgPrice] = useState('');
  const [pkgInclusionInput, setPkgInclusionInput] = useState('');
  const [pkgInclusions, setPkgInclusions] = useState<string[]>([]);

  // Drag and drop simulator states
  const [isDragging, setIsDragging] = useState(false);

  // Filter lists
  const filteredBookings = bookings.filter((b) => {
    const customer = customers.find((c) => c.id === b.customerId);
    const matchesSearch =
      b.bookingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.eventType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer && customer.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (statusFilter === 'all') return matchesSearch;
    return matchesSearch && b.status === statusFilter;
  });

  const handleAddInclusionToForm = () => {
    if (formCustomInclusionInput.trim()) {
      setFormCustomInclusions([...formCustomInclusions, formCustomInclusionInput.trim()]);
      setFormCustomInclusionInput('');
    }
  };

  const handleAddInclusionToPackage = () => {
    if (pkgInclusionInput.trim()) {
      setPkgInclusions([...pkgInclusions, pkgInclusionInput.trim()]);
      setPkgInclusionInput('');
    }
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustId || !formDate || !formLocation) return;

    // Resolve package cost details
    const selectedPkg = packages.find((p) => p.id === formPackageId);
    let pkgPriceVal = selectedPkg ? selectedPkg.price : 0;
    let packageNameVal = selectedPkg ? selectedPkg.name : 'Custom Shoot Package';

    if (formPackageId === 'custom') {
      pkgPriceVal = parseFloat(prompt('Enter price for custom package:', '25000') || '0');
      packageNameVal = 'Custom Negotiated Event Bundle';
    }

    const discountVal = parseFloat(formDiscount) || 0;
    const advanceVal = parseFloat(formAdvance) || 0;
    const totalAmount = pkgPriceVal - discountVal;
    
    // Auto calculate payments status
    let paymentStatus: 'Completely Paid' | 'Advance Paid' | 'No Advance' = 'No Advance';
    if (advanceVal >= totalAmount && totalAmount > 0) {
      paymentStatus = 'Completely Paid';
    } else if (advanceVal > 0) {
      paymentStatus = 'Advance Paid';
    }

    const remainingAmount = Math.max(0, totalAmount - advanceVal);

    const newBooking: Booking = {
      id: `book-${Date.now()}`,
      bookingNumber: `PB-2026-${String(bookings.length + 1).padStart(3, '0')}`,
      customerId: formCustId,
      eventType: formEvent,
      customEventType: formCustomEvent,
      eventDate: formDate,
      location: formLocation,
      packageId: formPackageId,
      packageName: packageNameVal,
      packagePrice: pkgPriceVal,
      customInclusions: formCustomInclusions.length > 0 ? formCustomInclusions : (selectedPkg?.inclusions || []),
      totalAmount: totalAmount,
      discount: discountVal,
      advancePaid: advanceVal,
      remainingAmount: remainingAmount,
      notes: formNotes,
      status: 'Confirmed',
      paymentStatus: paymentStatus,
      createdAt: new Date().toISOString(),
      attachments: []
    };

    onAddBooking(newBooking);
    setShowAddBooking(false);

    // Reset Form
    setFormCustId('');
    setFormDate('');
    setFormLocation('');
    setFormPackageId('pkg-gold');
    setFormDiscount('0');
    setFormAdvance('0');
    setFormNotes('');
    setFormCustomInclusions([]);
  };

  const handlePackageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName || !pkgPrice) return;

    const newPkg: Package = {
      id: `pkg-${Date.now()}`,
      name: pkgName,
      price: parseFloat(pkgPrice) || 0,
      inclusions: pkgInclusions
    };

    onAddPackage(newPkg);
    setShowAddPackage(false);

    // Reset Form
    setPkgName('');
    setPkgPrice('');
    setPkgInclusions([]);
  };

  // Attaching uploader simulation tools
  const triggerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const triggerDragLeave = () => {
    setIsDragging(false);
  };

  const triggerAttachmentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (viewedBooking && e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const newAttach: BookingAttachment = {
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        type: file.type,
        dateAdded: new Date().toISOString().split('T')[0]
      };
      
      onUploadAttachment(viewedBooking.id, newAttach);
      // Hot-update visual
      const updated = { ...viewedBooking };
      updated.attachments = [...(updated.attachments || []), newAttach];
      setViewedBooking(updated);
    }
  };

  const handleSimulateDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (viewedBooking && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const newAttach: BookingAttachment = {
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        type: file.type,
        dateAdded: new Date().toISOString().split('T')[0]
      };
      onUploadAttachment(viewedBooking.id, newAttach);
      // Hot-update viewed detail overlay
      const updated = { ...viewedBooking };
      updated.attachments = [...(updated.attachments || []), newAttach];
      setViewedBooking(updated);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Bookings & Packages Header Segment */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-charcoal-800 pb-3">
        <div className="flex bg-charcoal-900 p-1 rounded-xl border border-gold-500/10">
          <button
            onClick={() => setActiveSegment('bookings')}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeSegment === 'bookings'
                ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow-md'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            <Calendar size={14} />
            Shoot Bookings
            <span className="text-[10px] bg-charcoal-950 px-1.5 py-0.5 rounded text-gold-400 ml-1">
              {bookings.length}
            </span>
          </button>
          
          <button
            onClick={() => setActiveSegment('packages')}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeSegment === 'packages'
                ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black shadow-md'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            <Briefcase size={14} />
            Studio Packages
            <span className="text-[10px] bg-charcoal-950 px-1.5 py-0.5 rounded text-gold-400 ml-1">
              {packages.length}
            </span>
          </button>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {activeSegment === 'bookings' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-charcoal-900 border border-gold-500/10 text-xs rounded-lg px-3 py-2 text-gold-400 outline-none cursor-pointer font-bold"
            >
              <option value="all">All Schedules</option>
              <option value="Confirmed">Confirmed Shoots</option>
              <option value="Completed">Completed Jobs</option>
              <option value="Inquiry">Soft Inquiries</option>
            </select>
          )}

          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-2.5 top-2.5 text-gray-500" size={14} />
            <input
              type="text"
              placeholder={activeSegment === 'bookings' ? "Search shoot ledger..." : "Search catalog..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-56 bg-charcoal-900 border border-gold-500/10 rounded-lg pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
            />
          </div>

          <button
            onClick={() => activeSegment === 'bookings' ? setShowAddBooking(true) : setShowAddPackage(true)}
            className="bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1 cursor-pointer shadow-md"
          >
            <PlusSquare size={14} />
            {activeSegment === 'bookings' ? 'Lock Booking' : 'Add Package'}
          </button>
        </div>
      </div>

      {/* SEGMENT 1: BOOKED EVENT LISTS */}
      {activeSegment === 'bookings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBookings.length > 0 ? (
            filteredBookings.map((b) => {
              const client = customers.find((c) => c.id === b.customerId);
              return (
                <div
                  key={b.id}
                  className="bg-charcoal-900 border border-gold-500/10 hover:border-gold-500/20 p-5 rounded-2xl shadow-xl flex flex-col justify-between group transition-all"
                >
                  <div>
                    {/* Upper row */}
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-gray-500 font-mono text-[10px] bg-charcoal-950 px-2 py-0.5 rounded font-black">
                        {b.bookingNumber}
                      </span>
                      
                      <div className="flex items-center gap-2">
                        {/* Status dropdown */}
                        <select
                          value={b.status}
                          onChange={(e) => onUpdateBookingStatus(b.id, e.target.value as any)}
                          className={`font-semibold text-[10px] uppercase border-none px-2 py-0.5 rounded focus:outline-none cursor-pointer tracking-wider font-sans ${
                            b.status === 'Confirmed' ? 'bg-amber-950 text-amber-300 border border-amber-500/20'
                            : b.status === 'Completed' ? 'bg-emerald-900 text-emerald-300'
                            : b.status === 'Cancelled' ? 'bg-zinc-900 text-zinc-500'
                            : 'bg-indigo-950 text-indigo-300'
                          }`}
                        >
                          <option value="Inquiry">Inquiry Status</option>
                          <option value="Confirmed">Confirmed Status</option>
                          <option value="Completed">Completed / Delivered</option>
                          <option value="Cancelled">Cancelled Job</option>
                        </select>
                      </div>
                    </div>

                    <h4 className="font-serif font-black text-white text-base group-hover:text-gold-400 transition-colors">
                      {client?.name || 'Unregistered Prospect'}
                    </h4>
                    
                    <p className="text-gold-500/90 text-xs font-bold uppercase tracking-wider mt-1 flex items-center gap-1">
                      <Sparkles size={11} />
                      {b.eventType} shoot
                    </p>

                    <div className="mt-4 space-y-2 text-[11px] text-gray-400 bg-charcoal-950/50 p-3 rounded-lg border border-charcoal-800/80">
                      <p className="flex items-center gap-1.5 font-bold text-gray-200">
                        <Calendar size={12} className="text-gold-500" />
                        Shoot Date: {b.eventDate}
                      </p>
                      <p className="flex items-start gap-1.5 leading-normal">
                        <MapPin size={12} className="text-gold-500 mt-0.5" />
                        <span>{b.location}</span>
                      </p>
                      <p className="text-[10px] text-gray-500 border-t border-charcoal-800/60 pt-1.5 italic">
                        "{b.notes || 'No customer specific instructions logged.'}"
                      </p>
                    </div>

                    {/* Financial Ledger bar */}
                    <div className="grid grid-cols-2 gap-2 mt-4 bg-[#141619] p-2.5 rounded-lg border border-charcoal-800 text-[11px]">
                      <div>
                        <span className="text-gray-500 block text-[9px] uppercase font-bold">Total Quote</span>
                        <span className="font-mono font-bold text-gray-300">{formatINR(b.totalAmount)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block text-[9px] uppercase font-bold">Due Outstanding</span>
                        <span className={`font-mono font-bold ${b.remainingAmount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                          {b.remainingAmount > 0 ? formatINR(b.remainingAmount) : 'Fully Cleared ✓'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-charcoal-800/80 pt-4 mt-4 flex items-center justify-between no-print">
                    <button
                      onClick={() => setViewedBooking(b)}
                      className="text-[10px] text-gray-300 hover:text-gold-400 font-bold flex items-center gap-1 cursor-pointer transition-all uppercase tracking-widest"
                    >
                      <Paperclip size={12} />
                      Document Files ({b.attachments?.length || 0})
                    </button>

                    <button
                      onClick={() => onQuickInvoice(b)}
                      className="bg-charcoal-850 hover:bg-gold-500 hover:text-charcoal-950 font-bold px-3 py-1.5 rounded text-[10px] flex items-center gap-1 cursor-pointer transition-all"
                    >
                      Draft Invoice &rarr;
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full bg-charcoal-900 border border-gold-500/10 rounded-2xl p-12 text-center text-gray-500">
              <Calendar size={40} className="mx-auto text-gold-500/35 mb-2" />
              <p className="text-sm">No booked shoot times match your current active query filters.</p>
            </div>
          )}
        </div>
      )}

      {/* SEGMENT 2: PACKAGES DISCUSSIONS */}
      {activeSegment === 'packages' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-charcoal-900 border border-gold-500/10 hover:border-gold-500/40 p-5 rounded-2xl shadow-xl flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex justify-between items-center pb-2 border-b border-charcoal-800/70 mb-4">
                  <h4 className="font-serif font-bold text-gray-200 text-base">{pkg.name}</h4>
                  <span className="p-1 px-2.5 rounded bg-gold-500/10 text-gold-400 font-bold font-mono text-xs">
                    {formatINR(pkg.price)}
                  </span>
                </div>

                <ul className="space-y-2 mt-2">
                  {pkg.inclusions.map((inc, i) => (
                    <li key={i} className="text-xs text-gray-400 flex items-start gap-1.5 leading-relaxed">
                      <CheckCircle size={12} className="text-gold-500 mt-0.5 shrink-0" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-charcoal-800/60 pt-3 text-[10px] text-gray-500 text-center italic">
                ✨ Pre-calibrated pricing values can be chosen in booking sheets.
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DOCK DRAWER: DETAILED ATTACHMENTS MANAGER MODAL */}
      {viewedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-charcoal-900 border border-gold-500/35 p-6 rounded-2xl max-w-lg w-full shadow-2xl relative">
            <button
              onClick={() => setViewedBooking(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="font-serif text-lg font-bold text-gold-400 flex items-center gap-1.5 mb-1">
              <Paperclip size={18} />
              Booking Contracts & Sample Vault
            </h3>
            <p className="text-xs text-gray-400 pb-3 border-b border-charcoal-800 mb-4">
              Local Vault for: <span className="font-bold text-white text-[13px]">{viewedBooking.bookingNumber} shoot files</span>
            </p>

            {/* Simulated Drag & Drop Zone */}
            <div
              onDragOver={triggerDragOver}
              onDragLeave={triggerDragLeave}
              onDrop={handleSimulateDrop}
              className={`border-2 border-dashed rounded-xl p-5 text-center transition-all cursor-pointer relative ${
                isDragging
                  ? 'border-gold-550 bg-gold-500/10 scale-95'
                  : 'border-charcoal-800 hover:bg-charcoal-950/40 bg-charcoal-950'
              }`}
            >
              <input
                type="file"
                id="file-vault-upload"
                className="hidden"
                onChange={triggerAttachmentUpload}
              />
              <label htmlFor="file-vault-upload" className="cursor-pointer">
                <Paperclip size={24} className="mx-auto text-gold-400/50 mb-2 animate-bounce" />
                <p className="text-xs font-bold text-gray-300">Drag & Drop signed contracts or JPEG layouts here</p>
                <p className="text-[10px] text-gray-500 mt-1">or Click to select file from desktop local storage</p>
              </label>
            </div>

            <div className="my-5">
              <h4 className="text-xs font-bold text-gold-500/80 uppercase tracking-widest mb-2">Stored Documents</h4>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {viewedBooking.attachments && viewedBooking.attachments.length > 0 ? (
                  viewedBooking.attachments.map((file, i) => (
                    <div key={i} className="flex justify-between items-center p-2.5 rounded bg-charcoal-950 border border-charcoal-800/80 text-xs text-gray-300 font-medium">
                      <div className="flex items-center gap-2">
                        <FileCheck2 size={13} className="text-emerald-400" />
                        <div>
                          <p className="font-semibold text-gray-200 truncate max-w-[200px]">{file.name}</p>
                          <p className="text-[9px] text-gray-500">Added: {file.dateAdded} | {file.size}</p>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => {
                          onDeleteAttachment(viewedBooking.id, file.name);
                          // hot update overlay state
                          const updated = { ...viewedBooking };
                          updated.attachments = updated.attachments.filter(item => item.name !== file.name);
                          setViewedBooking(updated);
                        }}
                        className="text-gray-500 hover:text-red-400 p-1.5 rounded cursor-pointer"
                        title="Remove Document reference"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-500 italic text-center py-4 bg-charcoal-950 rounded border border-charcoal-800/40">No signed files attached to this booking contract yet.</p>
                )}
              </div>
            </div>

            <button
              onClick={() => setViewedBooking(null)}
              className="w-full bg-charcoal-800 hover:bg-charcoal-700 font-bold py-2.5 rounded-lg text-xs cursor-pointer text-gray-300"
            >
              Secure & Exit Vault
            </button>
          </div>
        </div>
      )}

      {/* POPUP CONTAINER: LOCK NEW BOOKING FORM */}
      {showAddBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-charcoal-900 border border-gold-500/35 p-6 rounded-2xl max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-charcoal-800">
              <h3 className="font-serif text-lg font-bold text-gold-400 flex items-center gap-1.5">
                <FileCheck2 size={18} className="animate-spin" />
                Initialize New Event Contract
              </h3>
              <button onClick={() => setShowAddBooking(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={18} /></button>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs">
              
              {/* Select Client & Event Type */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Link Customer Client *</label>
                  <select
                    required
                    value={formCustId}
                    onChange={(e) => setFormCustId(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none cursor-pointer"
                  >
                    <option value="">-- Choose Client --</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>{c.name} (+91 {c.mobile})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Event Shoots Category</label>
                  <select
                    value={formEvent}
                    onChange={(e) => setFormEvent(e.target.value as EventType)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none cursor-pointer"
                  >
                    <option value="Wedding">Wedding</option>
                    <option value="Pre-Wedding">Pre-Wedding</option>
                    <option value="Engagement">Engagement</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Reception">Reception</option>
                    <option value="Cinematic Video">Cinematic Video</option>
                    <option value="Drone Shoot">Drone Shoot</option>
                    <option value="Album Design">Album Design</option>
                    <option value="Corporate Event">Corporate Event</option>
                    <option value="Custom Event">Custom Event</option>
                  </select>
                </div>
              </div>

              {/* Event Location & Target calendar date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Target Event Date *</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Event Shoot Venue/Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Taj Lands End, Mumbai"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none"
                  />
                </div>
              </div>

              {/* Package Select */}
              <div className="grid grid-cols-2 gap-3 border-t border-charcoal-800/80 pt-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Base Catalog Package</label>
                  <select
                    value={formPackageId}
                    onChange={(e) => setFormPackageId(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none cursor-pointer"
                  >
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({formatINR(p.price)})</option>
                    ))}
                    <option value="custom">-- Negotiate Custom Bundle --</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Client Discount (INR)</label>
                  <input
                    type="number"
                    placeholder="₹ Discount to offer"
                    value={formDiscount}
                    onChange={(e) => setFormDiscount(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none"
                  />
                </div>
              </div>

              {/* Initial token advance and Custom insertions */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Book-Lock Advance (INR)</label>
                  <input
                    type="number"
                    placeholder="₹ Advance Token amount"
                    value={formAdvance}
                    onChange={(e) => setFormAdvance(e.target.value)}
                    className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Custom Deliverable Checklist</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. 1 Drone video"
                      value={formCustomInclusionInput}
                      onChange={(e) => setFormCustomInclusionInput(e.target.value)}
                      className="flex-1 bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-2.5 py-2 text-white outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddInclusionToForm}
                      className="bg-charcoal-850 hover:bg-gold-500 hover:text-charcoal-950 p-2 rounded text-gold-400 cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Extra Inclusions Badge Checklist list rendering */}
              {formCustomInclusions.length > 0 && (
                <div className="bg-charcoal-950 p-2.5 rounded-lg border border-charcoal-800">
                  <p className="text-[9px] uppercase tracking-wider font-bold mb-1 text-gray-500">Target custom inclusions:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {formCustomInclusions.map((inc, i) => (
                      <span key={i} className="bg-gold-500/10 border border-gold-500/20 text-gold-400 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                        {inc}
                        <button type="button" onClick={() => setFormCustomInclusions(formCustomInclusions.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-200">
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Shoot Directives / Capturing Notes</label>
                <textarea
                  rows={2}
                  placeholder="Key pointers regarding bride outfit colors, couple names, visual guides..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-white outline-none resize-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBooking(false)}
                  className="flex-1 bg-charcoal-800 hover:bg-charcoal-750 font-bold py-2.5 rounded text-xs cursor-pointer text-gray-300"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-gold-600 to-gold-400 font-bold py-2.5 rounded text-xs text-charcoal-950 cursor-pointer text-center"
                >
                  Create Booking Contract
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP CONTAINER: ADD CATALOG PACKAGE */}
      {showAddPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-charcoal-900 border border-gold-500/35 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-charcoal-800">
              <h3 className="font-serif text-lg font-bold text-gold-400 flex items-center gap-1.5">
                <Briefcase size={18} />
                Create Studio Package Tier
              </h3>
              <button onClick={() => setShowAddPackage(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={18} /></button>
            </div>

            <form onSubmit={handlePackageSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Package Tier Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Diamond Wedding Package"
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Benchmark Value Cost (INR) *</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 125000"
                  value={pkgPrice}
                  onChange={(e) => setPkgPrice(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-semibold mb-1 uppercase">Add Inclusions list *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 2 Professional Flush-Mount Albums"
                    value={pkgInclusionInput}
                    onChange={(e) => setPkgInclusionInput(e.target.value)}
                    className="flex-1 bg-charcoal-950 border border-gold-500/10 focus:border-gold-500 rounded px-3 py-2 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddInclusionToPackage}
                    className="bg-charcoal-850 hover:bg-gold-500 hover:text-charcoal-950 px-3 rounded text-gold-300 cursor-pointer font-bold"
                  >
                    Add
                  </button>
                </div>
              </div>

              {pkgInclusions.length > 0 && (
                <div className="bg-charcoal-950 p-2.5 rounded border border-charcoal-800">
                  <p className="text-[9px] uppercase tracking-wider font-bold mb-1 text-gray-500">Group specifications:</p>
                  <ul className="space-y-1 text-xs">
                    {pkgInclusions.map((spec, i) => (
                      <li key={i} className="flex justify-between items-center text-gray-300">
                        <span>✓ {spec}</span>
                        <button type="button" onClick={() => setPkgInclusions(pkgInclusions.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-200">
                          <X size={12} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddPackage(false)}
                  className="flex-1 bg-charcoal-800 hover:bg-charcoal-750 font-bold py-2 rounded text-xs cursor-pointer text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-gold-600 to-gold-400 font-bold py-2 rounded text-xs text-charcoal-950 cursor-pointer text-center"
                >
                  Register Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
