import React, { useState } from 'react';
import { Booking, Customer } from '../types';
import { formatINR } from '../data';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  ExternalLink,
  MessageSquare,
  AlertCircle
} from 'lucide-react';

interface ShootCalendarProps {
  bookings: Booking[];
  customers: Customer[];
}

export default function ShootCalendar({ bookings, customers }: ShootCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 1)); // Start at June 2026 based on metadata

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Generate calendar days
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const days: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];

  // Previous month fill days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dNum = daysInPrevMonth - i;
    const prevMonthStr = month === 0 ? '12' : String(month).padStart(2, '0');
    const prevYearStr = month === 0 ? String(year - 1) : String(year);
    days.push({
      dateStr: `${prevYearStr}-${prevMonthStr}-${String(dNum).padStart(2, '0')}`,
      dayNum: dNum,
      isCurrentMonth: false
    });
  }

  // Current month days
  for (let i = 1; i <= totalDays; i++) {
    const curMonthStr = String(month + 1).padStart(2, '0');
    days.push({
      dateStr: `${year}-${curMonthStr}-${String(i).padStart(2, '0')}`,
      dayNum: i,
      isCurrentMonth: true
    });
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Get bookings for a specific day key
  const getBookingsForDate = (dateKey: string) => {
    return bookings.filter((b) => b.eventDate === dateKey && b.status !== 'Cancelled');
  };

  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>(
    new Date(2026, 5, 20).toISOString().split('T')[0] // default selection
  );

  const selectedDayBookings = getBookingsForDate(selectedCalendarDate);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Visual Dynamic Calendar grid (Spans 2 columns) */}
      <div className="lg:col-span-2 bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
        
        {/* Calendar Nav toolbar */}
        <div className="flex justify-between items-center pb-4 border-b border-charcoal-800">
          <div className="flex items-center gap-2 text-white">
            <CalendarIcon size={18} className="text-gold-400" />
            <h3 className="font-serif text-base font-bold tracking-wide">
              {monthNames[month]} {year}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 no-print">
            <button
              onClick={handlePrevMonth}
              className="bg-charcoal-950 border border-charcoal-850 hover:bg-charcoal-850 p-1.5 rounded-lg text-gray-400 hover:text-white cursor-pointer transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setCurrentDate(new Date(2026, 5, 1))}
              className="bg-charcoal-950 px-3 py-1.5 rounded-lg border border-charcoal-850 hover:bg-charcoal-850 text-[10px] text-gray-300 font-bold tracking-widest uppercase cursor-pointer"
            >
              Reset
            </button>
            <button
              onClick={handleNextMonth}
              className="bg-charcoal-950 border border-charcoal-850 hover:bg-charcoal-850 p-1.5 rounded-lg text-gray-400 hover:text-white cursor-pointer transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Calendar Grid Sheet */}
        <div className="mt-4">
          
          {/* Days of week */}
          <div className="grid grid-cols-7 text-center text-[10px] font-black uppercase text-gray-500 tracking-widest mb-2 pb-2 border-b border-charcoal-800/40">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 h-72">
            {days.map((day, index) => {
              const dayBookings = getBookingsForDate(day.dateStr);
              const isSelected = selectedCalendarDate === day.dateStr;
              const hasEvents = dayBookings.length > 0;
              const hasPendingDues = dayBookings.some((b) => b.remainingAmount > 0);

              return (
                <div
                  key={index}
                  onClick={() => setSelectedCalendarDate(day.dateStr)}
                  className={`rounded-lg p-1.5 cursor-pointer flex flex-col justify-between transition-all duration-150 border relative ${
                    !day.isCurrentMonth
                      ? 'text-gray-600 border-transparent bg-charcoal-950/20 opacity-40'
                      : isSelected
                      ? 'bg-gradient-to-br from-gold-600/20 to-gold-400/10 border-gold-500 text-gold-200 font-bold scale-102 shadow shadow-gold-500/10'
                      : 'hover:bg-charcoal-850 bg-charcoal-950/30 border-charcoal-850 text-gray-300'
                  }`}
                >
                  <span className="text-[11px] font-bold font-mono">{day.dayNum}</span>

                  {/* Indicator Dot flags */}
                  {hasEvents && (
                    <div className="flex gap-1 justify-center mt-3">
                      {dayBookings.map((bk, bIdx) => (
                        <div
                          key={bIdx}
                          className={`w-1.5 h-1.5 rounded-full ${
                            bk.remainingAmount > 0 ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
                          }`}
                          title={`Shoot locked: ${bk.eventType}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-charcoal-800/60 flex justify-between text-[10px] text-gray-500">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-emerald-400 block"></span> Cleared Events</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-amber-400 block animate-pulse"></span> Shoot Scheduled with Dues</span>
        </div>
      </div>

      {/* Date detail sidebar cards panel (1 column) */}
      <div className="bg-charcoal-900 border border-gold-500/10 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <div className="pb-3 border-b border-charcoal-800 flex justify-between items-center">
            <h4 className="font-serif text-sm font-bold text-white tracking-widest uppercase">
              Schedule: {selectedCalendarDate}
            </h4>
            <span className="text-[9px] bg-gold-500/10 text-gold-400 font-bold px-2 py-0.5 rounded uppercase">
              {selectedDayBookings.length} locked
            </span>
          </div>

          <div className="divide-y divide-charcoal-800 mt-4 space-y-4 max-h-[350px] overflow-y-auto pr-1">
            {selectedDayBookings.length > 0 ? (
              selectedDayBookings.map((b) => {
                const client = customers.find((c) => c.id === b.customerId);
                
                // Formulate urgent dues message for WhatsApp link
                const shareRemindLink = `https://api.whatsapp.com/send?phone=91${client?.whatsApp}&text=${encodeURIComponent(
                  `Namaste ${client?.name},\n\nThis is a friendly reminder from digital team regarding remaining due balance for your scheduled shoot ${b.eventType} on date ${b.eventDate}.\n\nPending Balance Amount Due: *${formatINR(b.remainingAmount)}*.\n\nPlease clear balance prior to shoot commencement. Warm thanks!`
                )}`;

                return (
                  <div key={b.id} className="pt-2 text-xs text-gray-300">
                    <div className="flex justify-between font-bold text-white text-sm">
                      <span className="text-gold-400 font-serif">{b.eventType}</span>
                      <span className="font-mono text-xs">{b.bookingNumber}</span>
                    </div>

                    <div className="mt-3 space-y-2 bg-[#121416] p-3 rounded-lg border border-charcoal-850">
                      <p className="font-bold text-gray-250">Client: {client?.name}</p>
                      <p className="flex items-center gap-1"><MapPin size={11} className="text-gray-500" /> {b.location}</p>
                      <p className="flex items-center gap-1"><Clock size={11} className="text-gray-500" /> Contract Inclusions: {b.packageName}</p>
                    </div>

                    <div className="flex justify-between items-center mt-3 p-2 bg-charcoal-950 border border-charcoal-850 rounded text-[11px]">
                      <div>
                        <span className="text-gray-500 block text-[9px] uppercase font-semibold">Remaining balance due</span>
                        <span className={`font-mono font-bold ${b.remainingAmount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                          {b.remainingAmount > 0 ? formatINR(b.remainingAmount) : 'Fully Cleared'}
                        </span>
                      </div>

                      {b.remainingAmount > 0 && (
                        <a
                          href={shareRemindLink}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-emerald-950/50 hover:bg-emerald-900/50 text-emerald-400 font-bold px-2.5 py-1.5 rounded flex items-center gap-1 border border-emerald-500/20 cursor-pointer text-[10px] uppercase tracking-widest"
                        >
                          <MessageSquare size={12} />
                          Overdue Alert
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-20 text-center text-gray-500 italic text-xs">
                <AlertCircle size={30} className="mx-auto text-gold-500/35 mb-2" />
                No shoots registered for this calendar day.
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-charcoal-800 text-[10px] text-gray-500 text-center uppercase tracking-widest font-bold">
          ✓ Syncs automatically with local directories
        </div>
      </div>
    </div>
  );
}
