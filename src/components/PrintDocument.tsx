import React, { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import {
  Booking,
  Customer,
  BusinessSettings,
  Quotation,
  PaymentReceipt
} from '../types';
import { formatINR } from '../data';
import { Printer, Share2, MessageSquare, Mail, X, Check, FileText, Download, Loader2 } from 'lucide-react';

interface PrintDocumentProps {
  type: 'invoice' | 'quotation' | 'receipt';
  booking?: Booking;
  customer?: Customer;
  quotation?: Quotation;
  receipt?: PaymentReceipt;
  settings: BusinessSettings;
  onClose: () => void;
}

export default function PrintDocument({
  type,
  booking,
  customer,
  quotation,
  receipt,
  settings,
  onClose
}: PrintDocumentProps) {
  const [includeGst, setIncludeGst] = useState(settings.gstEnabled);
  const [customTerms, setCustomTerms] = useState(settings.termsAndConditions);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrLoadError, setQrLoadError] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const printAreaRef = useRef<HTMLDivElement>(null);

  // Derive display values
  const businessName = settings.businessName || 'Vivid Memories Photography';
  const businessAddress = settings.businessAddress || 'Mumbai, India';
  const contactNo = settings.contactNumber || '+91 98765 43210';
  const emailId = settings.email || 'hello@vividmemories.in';
  
  const clientName = customer?.name || quotation?.customerName || 'Valued Client';
  const clientPhone = customer?.mobile || quotation?.mobile || '';
  const clientWhatsApp = customer?.whatsApp || quotation?.whatsApp || clientPhone;
  const clientAddress = customer?.address || quotation?.location || 'India';

  const docNumber = 
    type === 'invoice' && booking 
      ? `${settings.invoicePrefix}${booking.bookingNumber.split('-').pop()}`
      : type === 'quotation' && quotation
      ? quotation.quotationNumber
      : type === 'receipt' && receipt
      ? receipt.receiptNumber
      : 'PB-TEMP-001';

  const docDate = 
    type === 'invoice' && booking ? booking.createdAt.split('T')[0]
    : type === 'quotation' && quotation ? quotation.date
    : type === 'receipt' && receipt ? receipt.date
    : new Date().toISOString().split('T')[0];

  // Calculations
  let subtotal = 0;
  let discount = 0;
  let taxAmount = 0;
  let totalPayable = 0;
  let advancePaid = 0;
  let balanceDue = 0;
  let inclusionsList: string[] = [];
  let eventType = 'Photography & Videography Shoot';
  let eventDate = '';
  let venue = '';

  if (type === 'invoice' && booking) {
    subtotal = booking.packagePrice;
    discount = booking.discount;
    
    const taxableAmount = subtotal - discount;
    if (includeGst) {
      taxAmount = taxableAmount * (settings.gstRate / 100);
    }
    totalPayable = taxableAmount + taxAmount;
    advancePaid = booking.advancePaid;
    balanceDue = totalPayable - advancePaid;
    inclusionsList = booking.customInclusions || [];
    eventType = booking.eventType;
    eventDate = booking.eventDate;
    venue = booking.location;
  } else if (type === 'quotation' && quotation) {
    subtotal = quotation.packagePrice;
    discount = quotation.discount;
    const taxableAmount = subtotal - discount;
    if (includeGst) {
      taxAmount = taxableAmount * (settings.gstRate / 100);
    }
    totalPayable = taxableAmount + taxAmount;
    balanceDue = totalPayable;
    inclusionsList = quotation.customInclusions || [];
    eventType = quotation.eventType;
    venue = quotation.location;
  } else if (type === 'receipt' && receipt) {
    totalPayable = receipt.amountPaid;
    remarks: receipt.remarks;
  }

  // Handle printing
  const handlePrint = () => {
    window.print();
  };

  // Convert A4 layout directly to PDF and save on device
  const handleDownloadPDF = async () => {
    if (!printAreaRef.current) return;
    setIsDownloading(true);
    try {
      const element = printAreaRef.current;
      
      // Expand limits momentarily for crisp screenshot container rendering
      const originalMaxHeight = element.style.maxHeight;
      const originalOverflow = element.style.overflow;
      
      element.style.maxHeight = 'none';
      element.style.overflow = 'visible';

      const canvas = await html2canvas(element, {
        scale: 2, // High resolution Retinal scaling
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false
      });

      // Restore elements immediately
      element.style.maxHeight = originalMaxHeight;
      element.style.overflow = originalOverflow;

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 210; // A4 Standard Width in mm
      const pageHeight = 297; // A4 Standard Height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      let position = 0;

      // Draw standard single page image
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      const filename = `${type}_${docNumber}.pdf`.toLowerCase().replace(/\s+/g, '_');
      pdf.save(filename);
    } catch (error) {
      console.error('Error generating PDF file:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  // Notification generation
  const getWhatsAppShareUrl = () => {
    let message = '';
    if (type === 'invoice' && booking) {
      message = `Hello *${clientName}*,\n\nWe are sharing your invoice *${docNumber}* with *${businessName}* for the upcoming *${eventType}* on *${eventDate}*.\n\n*Summary:*\n• Package Value: ${formatINR(subtotal)}\n• Discount: ${formatINR(discount)}\n${includeGst ? `• GST (${settings.gstRate}%): ${formatINR(taxAmount)}\n` : ''}• *Total Value*: ${formatINR(totalPayable)}\n• *Advance Paid*: ${formatINR(advancePaid)}\n• *Balance Due*: ${formatINR(balanceDue)}\n\n*Payment Details:*\nUPI ID: ${settings.upiId}\n\nThank you for choosing us to capture your beautiful moments!`;
    } else if (type === 'quotation' && quotation) {
      message = `Hello *${clientName}*,\n\nBased on our discussion, here is the professional quotation *${docNumber}* from *${businessName}* for your proposed *${eventType}* shoot.\n\n*Quotation Details:*\n• Package Name: ${quotation.packageName}\n• Proposed Budget: ${formatINR(subtotal)}\n• Discount Applied: ${formatINR(discount)}\n• *Net Investment*: ${formatINR(totalPayable)}\n\n*Inclusions Checklist:*\n${inclusionsList.map(inc => `✓ ${inc}`).join('\n')}\n\nLooking forward to working together!\nWarm regards,\n${businessName}`;
    } else if (type === 'receipt' && receipt) {
      message = `Hello *${clientName}*,\n\nThank you! We have received your payment of *${formatINR(receipt.amountPaid)}* (${receipt.paymentType}) on *${receipt.date}* for your shoot booking.\n\n*Receipt Ref: ${docNumber}*\nMode: ${receipt.paymentMode}\nRemarks: ${receipt.remarks || 'N/A'}\n\nWarm regards,\n${businessName}`;
    }

    return `https://api.whatsapp.com/send?phone=91${clientWhatsApp}&text=${encodeURIComponent(message)}`;
  };

  const getEmailShareUrl = () => {
    const subject = `${type === 'invoice' ? 'Invoice' : type === 'quotation' ? 'Quotation' : 'Payment Receipt'} Ref: ${docNumber} - ${businessName}`;
    const body = `Dear ${clientName},\n\nPlease find details for your recent transaction with us:\n\nReference: ${docNumber}\nTotal Amount: ${formatINR(totalPayable)}\n${type === 'invoice' ? `Paid Advance: ${formatINR(advancePaid)}\nBalance Due: ${formatINR(balanceDue)}\n` : ''}\nThank you for your business.\n\nBest regards,\n${businessName}\n${contactNo}`;
    return `mailto:${emailId}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const smsText = `Hi ${clientName}, your ${type} (${docNumber}) from ${businessName} is generated. Total: ${formatINR(totalPayable)}. Thank you. Details: ${settings.upiId}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      {/* Configuration Hub / Floating Header (No Print) */}
      <div className="absolute top-4 right-4 flex items-center gap-3 no-print z-50">
        {type !== 'receipt' && (
          <label className="flex items-center gap-2 bg-charcoal-800 border border-gold-500/30 px-3 py-2 rounded-lg text-xs cursor-pointer text-gold-300 font-medium">
            <input
              type="checkbox"
              checked={includeGst}
              onChange={(e) => setIncludeGst(e.target.checked)}
              className="accent-gold-500 rounded"
            />
            {settings.gstRate}% GST Included
          </label>
        )}
        <button
          onClick={handlePrint}
          className="bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-charcoal-950 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-2 shadow-lg cursor-pointer transition-all duration-300 transform hover:scale-105"
        >
          <Printer size={15} />
          Print / Download A4 PDF
        </button>
        <button
          onClick={handleDownloadPDF}
          disabled={isDownloading}
          className="bg-charcoal-800 hover:bg-charcoal-700 text-gold-400 border border-gold-500/40 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
        >
          {isDownloading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Download size={15} />
          )}
          {isDownloading ? 'Downloading...' : 'Download as PDF'}
        </button>
        <button
          onClick={() => setShowShareModal(true)}
          className="bg-charcoal-800 hover:bg-charcoal-700 text-gold-400 border border-gold-500/40 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-2 cursor-pointer transition-all"
        >
          <Share2 size={15} />
          Share Document
        </button>
        <button
          onClick={onClose}
          className="bg-charcoal-800 hover:bg-charcoal-700 text-gray-300 p-2 rounded-lg border border-charcoal-500/30 cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Screen container backdrop */}
      <div ref={printAreaRef} id="document-print-area" className="w-full max-w-4xl bg-white rounded-xl shadow-2xl p-8 my-10 relative overflow-hidden print-only-container text-black border border-gray-100 max-h-[90vh] overflow-y-auto no-scrollbar print:max-h-full print:overflow-visible print:border-none print:shadow-none">
        
        {/* Dynamic Watermark backdrop */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] print:opacity-[0.05] print-watermark">
          <div className="border-[15px] border-gold-500 rounded-full p-16 rotate-12">
            <p className="font-serif text-charcoal-900 text-5xl font-black tracking-widest text-center">VIVID MEMORIES</p>
            <p className="text-xl font-bold tracking-widest text-center mt-2">PRO LABS & FILMS</p>
          </div>
        </div>

        {/* Brand Banner Header Section */}
        <div className="flex flex-col md:flex-row justify-between border-b pb-8 pt-4 items-start gap-6 border-gold-500/10">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-charcoal-950 rounded-lg flex items-center justify-center border-2 border-gold-500 text-gold-500 font-serif font-bold text-2xl shadow-md">
                {businessName.substring(0, 1)}
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold tracking-tight text-charcoal-950">{businessName}</h1>
                <p className="text-xs text-amber-800 font-medium tracking-widest uppercase">Wedding & Cinematic Film Studios</p>
              </div>
            </div>
            <div className="text-xs text-gray-600 mt-4 max-w-md space-y-1">
              <p>{businessAddress}</p>
              <p>Phone: {contactNo} | Email: {emailId}</p>
              {settings.gstEnabled && settings.gstNumber && (
                <p className="font-semibold text-charcoal-900">GSTIN: {settings.gstNumber}</p>
              )}
            </div>
          </div>
          
          <div className="text-right flex flex-col items-end">
            <span className="bg-gold-500/10 text-gold-700 font-bold px-3 py-1 rounded text-xs tracking-widest uppercase mb-3">
              {type}
            </span>
            <div className="space-y-1 text-xs text-gray-700">
              <p><span className="font-medium text-gray-500">{type === 'invoice' ? 'Invoice' : type === 'quotation' ? 'Quotation' : 'Receipt'} No:</span> <span className="font-mono font-bold text-charcoal-950">{docNumber}</span></p>
              <p><span className="font-medium text-gray-500">Date:</span> <span className="font-semibold text-charcoal-950">{docDate}</span></p>
              {type === 'invoice' && booking && (
                <p><span className="font-medium text-gray-500">Event Date:</span> <span className="font-bold text-[#b58925]">{eventDate}</span></p>
              )}
              {type === 'quotation' && quotation && (
                <p><span className="font-medium text-gray-500">Valid Until:</span> <span className="font-semibold text-red-600">{quotation.validUntil}</span></p>
              )}
            </div>
          </div>
        </div>

        {/* Client Address Segment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-8 text-xs">
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
            <h3 className="font-bold text-gray-500 uppercase tracking-wider mb-2">Billing To</h3>
            <p className="font-bold text-sm text-charcoal-950 mb-1">{clientName}</p>
            <p className="text-gray-600 mb-2">{clientAddress}</p>
            <p className="text-gray-700"><span className="font-semibold">WhatsApp:</span> +91 {clientWhatsApp}</p>
          </div>
          
          {type !== 'receipt' && (
            <div className="p-4 bg-amber-50/40 rounded-lg border border-amber-100/50 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-amber-800 uppercase tracking-wider mb-1">Shoot Spec</h3>
                <p className="text-charcoal-900 font-bold">{eventType}</p>
                <p className="text-gray-600 mt-1"><span className="font-medium">Venue:</span> {venue || 'Main Studio Room'}</p>
              </div>
              <p className="text-[10px] text-gray-400 italic mt-2">✨ Photographers locked for scheduled timeframe.</p>
            </div>
          )}
        </div>

        {/* Invoice Item Details Grid */}
        {type !== 'receipt' ? (
          <div className="my-8">
            <table className="w-full text-left border-collapse border border-gray-100 text-xs">
              <thead>
                <tr className="bg-charcoal-900 text-white print:bg-gray-100 print:text-black">
                  <th className="p-3 font-semibold uppercase">Services Summary & Packages</th>
                  <th className="p-3 text-right font-semibold uppercase w-32">Base Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="p-4">
                    <p className="font-bold text-charcoal-950 text-sm">
                      {booking ? booking.packageName : quotation ? quotation.packageName : 'Shoot Custom Package'}
                    </p>
                    {inclusionsList.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <p className="font-semibold text-gray-400 text-[10px] uppercase tracking-widest">Included deliveries:</p>
                        <ul className="list-disc pl-4 space-y-0.5 text-gray-600 text-[11px] grid grid-cols-2 gap-x-4">
                          {inclusionsList.map((inc, i) => (
                            <li key={i}>{inc}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </td>
                  <td className="p-4 text-right font-semibold text-sm align-top">
                    {formatINR(subtotal)}
                  </td>
                </tr>
                {discount > 0 && (
                  <tr>
                    <td className="p-3 text-right text-gray-500 font-medium">Seasonal Discount Applied:</td>
                    <td className="p-3 text-right text-green-700 font-bold">- {formatINR(discount)}</td>
                  </tr>
                )}
                {includeGst && (
                  <tr>
                    <td className="p-3 text-right text-gray-500 font-medium">GST Support ({settings.gstRate}% Group rate):</td>
                    <td className="p-3 text-right text-charcoal-950 font-semibold">{formatINR(taxAmount)}</td>
                  </tr>
                )}
                <tr className="bg-amber-50/50 font-bold text-sm">
                  <td className="p-4 text-right text-amber-900 border-t">Net Due Pay:</td>
                  <td className="p-4 text-right text-amber-900 border-t text-base">{formatINR(totalPayable)}</td>
                </tr>
                {type === 'invoice' && (
                  <>
                    <tr>
                      <td className="p-3 text-right text-gray-500 font-medium">Advance Token Secured:</td>
                      <td className="p-3 text-right text-amber-700 font-semibold">{formatINR(advancePaid)}</td>
                    </tr>
                    <tr className="bg-red-50/50 text-red-900 font-black text-sm">
                      <td className="p-4 text-right border-t">Outstanding Remaining Due:</td>
                      <td className="p-4 text-right border-t text-base text-red-700">{formatINR(balanceDue)}</td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="border rounded-xl p-6 bg-amber-50/10 border-gold-500/20 text-center my-6">
            <h2 className="text-gray-500 text-xs uppercase tracking-widest font-bold">Transaction Receipt Cleared</h2>
            <p className="text-4xl text-emerald-600 font-black my-3">{formatINR(receipt?.amountPaid || 0)}</p>
            <p className="text-xs text-gray-600 mb-2">Received via <span className="font-bold text-charcoal-950">{receipt?.paymentMode}</span> for Booking ID <span className="font-bold">{docNumber}</span></p>
            <div className="w-16 h-0.5 bg-gold-200 mx-auto my-3"></div>
            <p className="text-[11px] text-gray-500 italic max-w-sm mx-auto">"{receipt?.remarks || 'Token payment validated successfully.'}"</p>
          </div>
        )}

        {/* Business Bank / UPI QR Code Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-gray-100 items-center justify-between text-xs">
          <div>
            <h4 className="font-bold text-charcoal-950 mb-2">Digital Payment Instruction</h4>
            {settings.upiId || settings.qrCodeUrl ? (
              <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <div className="w-20 h-20 bg-white border rounded flex items-center justify-center p-1.5 shadow-sm overflow-hidden select-none">
                  {settings.qrCodeUrl ? (
                    <img
                      src={settings.qrCodeUrl}
                      alt="Business Static QR"
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : !qrLoadError ? (
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                        `upi://pay?pa=${(settings.upiId || '').trim()}&pn=${encodeURIComponent(
                          businessName
                        )}&am=${type === 'invoice' ? balanceDue : totalPayable}&cu=INR&tn=${encodeURIComponent(docNumber)}`
                      )}`}
                      alt="Dynamic UPI QR"
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                      onError={() => setQrLoadError(true)}
                    />
                  ) : (
                    <svg className="w-full h-full" viewBox="0 0 100 100">
                      <rect x="0" y="0" width="100" height="100" fill="#ffffff" />
                      <rect x="5" y="5" width="20" height="20" fill="#000000" />
                      <rect x="8" y="8" width="14" height="14" fill="#ffffff" />
                      <rect x="11" y="11" width="8" height="8" fill="#000000" />
                      
                      <rect x="75" y="5" width="20" height="20" fill="#000000" />
                      <rect x="78" y="8" width="14" height="14" fill="#ffffff" />
                      <rect x="81" y="11" width="8" height="8" fill="#000000" />
                      
                      <rect x="5" y="75" width="20" height="20" fill="#000000" />
                      <rect x="8" y="78" width="14" height="14" fill="#ffffff" />
                      <rect x="11" y="81" width="8" height="8" fill="#000000" />

                      <rect x="35" y="15" width="4" height="25" fill="#d4af37" />
                      <rect x="45" y="3" width="10" height="4" fill="#000000" />
                      <rect x="42" y="25" width="20" height="4" fill="#000000" />
                      <rect x="65" y="32" width="12" height="12" fill="#000000" />
                      <rect x="32" y="55" width="12" height="12" fill="#d4af37" />
                      <rect x="50" y="50" width="25" height="4" fill="#000000" />
                      <rect x="80" y="50" width="15" height="12" fill="#000000" />
                      <rect x="50" y="65" width="4" height="20" fill="#000000" />
                      <rect x="65" y="75" width="20" height="4" fill="#000000" />
                      <rect x="40" y="85" width="15" height="10" fill="#d4af37" />
                    </svg>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-500">
                    {settings.qrCodeUrl ? 'Scan static code to transfer funds' : 'Scan to pay instantly via any UPI app'}
                  </p>
                  {settings.upiId && (
                    <p className="text-gray-900 font-mono font-bold mt-1 select-all">{settings.upiId}</p>
                  )}
                  {type !== 'receipt' && (
                    <p className="text-[10px] text-amber-800 font-bold mt-0.5">
                      Amount Requested: {formatINR(type === 'invoice' ? balanceDue : totalPayable)}
                    </p>
                  )}
                  <p className="text-[10px] text-gray-400 mt-1">Accepts GPay, PhonePe, Paytm, BHIM</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 italic">No QR payments configuration entered in Business Settings.</p>
            )}
          </div>

          <div className="text-right flex flex-col items-end pt-4 justify-end">
            <p className="text-[10px] uppercase text-gray-400 tracking-wider mb-8">Authorized Digital Signature</p>
            <div className="w-36 h-0.5 bg-gray-300"></div>
            <p className="font-serif font-bold text-xs mt-1 text-charcoal-900">{businessName}</p>
            <p className="text-[10px] text-gray-500">Operations Lead</p>
          </div>
        </div>

        {/* Dynamic Terms & Conditions */}
        {type !== 'receipt' && customTerms && (
          <div className="mt-8 border-t pt-4 text-[10px] text-gray-500">
            <h5 className="font-bold text-gray-700 uppercase tracking-widest mb-2">Terms and Conditions</h5>
            <div className="whitespace-pre-line leading-relaxed">
              {customTerms}
            </div>
          </div>
        )}

        {/* Small business footer */}
        <div className="mt-8 pt-4 border-t text-center text-gray-400 text-[10px]">
          <p>Thank you for letting us frame your beautiful memories. We celebrate your story!</p>
          <p className="mt-1 font-semibold text-gold-600 tracking-widest uppercase">PhotoBill Pro Suite Gold Edition</p>
        </div>
      </div>

      {/* Share Document Drawer/Modal (No Print) */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm no-print">
          <div className="bg-charcoal-900 border border-gold-500/30 p-6 rounded-xl w-full max-w-md shadow-2xl text-white">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-charcoal-700">
              <h3 className="font-serif text-lg font-bold text-gold-400 flex items-center gap-2">
                <Share2 size={18} />
                Send Notification to Client
              </h3>
              <button
                onClick={() => setShowShareModal(false)}
                className="text-gray-400 hover:text-white p-1"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-gray-400 mb-4 bg-charcoal-950 p-2 rounded border border-charcoal-800">
              Trigger instant delivery directly on user device apps based on offline data parameters.
            </p>

            <div className="space-y-4">
              {/* WhatsApp Share Action */}
              <a
                href={getWhatsAppShareUrl()}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 bg-green-950/40 hover:bg-green-900/40 border border-green-500/30 rounded-xl transition-all cursor-pointer group"
                onClick={() => setShowShareModal(false)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/20 text-green-400 flex items-center justify-center">
                    <MessageSquare size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-green-200">Share via WhatsApp</h4>
                    <p className="text-xs text-green-400/70">Sends invoice details & UPI message</p>
                  </div>
                </div>
                <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded font-black uppercase">Launch</span>
              </a>

              {/* Email Share Action */}
              <a
                href={getEmailShareUrl()}
                className="flex items-center justify-between p-3 bg-blue-950/40 hover:bg-blue-900/40 border border-blue-500/30 rounded-xl transition-all cursor-pointer"
                onClick={() => setShowShareModal(false)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
                    <Mail size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-blue-200">Send via Email Client</h4>
                    <p className="text-xs text-blue-400/70">Formats structured audit email</p>
                  </div>
                </div>
                <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded font-black uppercase">Compose</span>
              </a>

              {/* SMS Copier */}
              <div
                onClick={() => {
                  navigator.clipboard.writeText(smsText);
                  setCopied(true);
                  setTimeout(() => {
                    setCopied(false);
                    setShowShareModal(false);
                  }, 1500);
                }}
                className="flex items-center justify-between p-3 bg-purple-950/40 hover:bg-purple-900/40 border border-purple-500/30 rounded-xl transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 text-purple-405 flex items-center justify-center">
                    <FileText size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-purple-200">Copy SMS Template</h4>
                    <p className="text-xs text-purple-400/70">Securely formats transaction text</p>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded font-black uppercase ${copied ? 'bg-green-500 text-charcoal-950 animate-pulse' : 'bg-purple-500/25 text-purple-400'}`}>
                  {copied ? 'Copied ✓' : 'Copy'}
                </span>
              </div>
            </div>

            <div className="mt-5 text-center text-gray-500 text-[10px]">
              Direct connections configured under business profile settings.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
