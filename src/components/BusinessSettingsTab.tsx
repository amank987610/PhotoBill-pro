import React, { useState } from 'react';
import { BusinessSettings } from '../types';
import {
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Download,
  Upload,
  RefreshCw,
  Eye,
  CheckCircle,
  FileCheck2,
  Trash2,
  QrCode,
  Image,
  Cloud,
  LogOut,
  ExternalLink,
  Lock,
  User
} from 'lucide-react';

interface BusinessSettingsTabProps {
  settings: BusinessSettings;
  onUpdateSettings: (newSettings: BusinessSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetToDefault: () => void;
  googleToken: string | null;
  googleUser: any;
  onInitiateGoogleSync: () => void;
  onDisconnectGoogle: () => void;
  isSyncingDrive: boolean;
  lastDriveSyncAt: string | null;
  onTriggerDriveSync: () => void;
  customClientId: string;
  onCcidChange: (val: string) => void;
}

export default function BusinessSettingsTab({
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onResetToDefault,
  googleToken,
  googleUser,
  onInitiateGoogleSync,
  onDisconnectGoogle,
  isSyncingDrive,
  lastDriveSyncAt,
  onTriggerDriveSync,
  customClientId,
  onCcidChange
}: BusinessSettingsTabProps) {
  const [activeSettingsSection, setActiveSettingsSection] = useState<'branding' | 'security' | 'backup'>('branding');
  
  // Form elements clone states
  const [busName, setBusName] = useState(settings.businessName);
  const [busAddress, setBusAddress] = useState(settings.businessAddress);
  const [busPhone, setBusPhone] = useState(settings.contactNumber);
  const [busEmail, setBusEmail] = useState(settings.email);
  const [invPrefix, setInvPrefix] = useState(settings.invoicePrefix);
  const [upi, setUpi] = useState(settings.upiId);
  const [gstE, setGstE] = useState(settings.gstEnabled);
  const [gstNum, setGstNum] = useState(settings.gstNumber);
  const [gstPer, setGstPer] = useState(String(settings.gstRate));
  const [terms, setTerms] = useState(settings.termsAndConditions);
  const [qrUrl, setQrUrl] = useState(settings.qrCodeUrl || '');

  // Security elements
  const [adminPinInput, setAdminPinInput] = useState(settings.adminPin);
  const [securityQ, setSecurityQ] = useState(settings.securityQuestion);
  const [securityA, setSecurityA] = useState(settings.securityAnswer);

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [importNotice, setImportNotice] = useState('');

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setQrUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);

    const updated: BusinessSettings = {
      ...settings,
      businessName: busName,
      businessAddress: busAddress,
      contactNumber: busPhone,
      email: busEmail,
      invoicePrefix: invPrefix,
      upiId: upi,
      gstEnabled: gstE,
      gstNumber: gstNum,
      gstRate: parseFloat(gstPer) || 18,
      termsAndConditions: terms,
      qrCodeUrl: qrUrl
    };

    onUpdateSettings(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);

    const updated: BusinessSettings = {
      ...settings,
      adminPin: adminPinInput,
      securityQuestion: securityQ,
      securityAnswer: securityA
    };

    onUpdateSettings(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const triggerFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportNotice('');
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
        setImportNotice('Incorrect file type. Only .json backup files are supported.');
        return;
      }
      onImportBackup(file);
      setImportNotice('Database restored successfully! App will refresh ledger databases.');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      
      {/* Settings Navigation links (1 column) */}
      <div className="bg-charcoal-900 border border-gold-500/10 p-4 rounded-2xl shadow-xl space-y-1.5 h-fit text-xs font-semibold uppercase tracking-wider">
        <button
          onClick={() => setActiveSettingsSection('branding')}
          className={`w-full text-left p-3 rounded-lg flex items-center gap-2.5 cursor-pointer transition-all ${
            activeSettingsSection === 'branding'
              ? 'bg-[#151719] text-gold-400 border-l-4 border-gold-500'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Settings size={14} />
          Studio Profile & Taxes
        </button>

        <button
          onClick={() => setActiveSettingsSection('security')}
          className={`w-full text-left p-3 rounded-lg flex items-center gap-2.5 cursor-pointer transition-all ${
            activeSettingsSection === 'security'
              ? 'bg-[#151719] text-gold-400 border-l-4 border-gold-500'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <ShieldCheck size={14} />
          Security Keys & PIN
        </button>

        <button
          onClick={() => setActiveSettingsSection('backup')}
          className={`w-full text-left p-3 rounded-lg flex items-center gap-2.5 cursor-pointer transition-all ${
            activeSettingsSection === 'backup'
              ? 'bg-[#151719] text-gold-400 border-l-4 border-gold-500'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <RefreshCw size={14} />
          Backup & Databases
        </button>
      </div>

      {/* Main Form workspace (3 columns) */}
      <div className="md:col-span-3 bg-charcoal-900 border border-gold-500/10 p-6 rounded-2xl shadow-xl">
        
        {/* Banner save notice */}
        {saveSuccess && (
          <div className="mb-4 text-xs font-black text-green-300 bg-green-950/20 border border-green-500/20 p-3 rounded-lg flex items-center gap-1.5 uppercase tracking-wider">
            <CheckCircle size={15} />
            Offline Profile settings updated securely!
          </div>
        )}

        {/* SECTION A: DIGITAL BRANDING DETAILS */}
        {activeSettingsSection === 'branding' && (
          <form onSubmit={handleSaveBranding} className="space-y-4 text-xs">
            <h3 className="font-serif text-base font-bold text-white tracking-widest uppercase pb-2 border-b border-charcoal-800 flex items-center gap-1.5">
              <Sparkles size={16} className="text-gold-500 animate-spin" />
              Studio Branding Config
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">Business Trade Name</label>
                <input
                  type="text"
                  required
                  value={busName}
                  onChange={(e) => setBusName(e.target.value)}
                  className="w-full bg-charcoal-950 border border-charcoal-800 focus:border-gold-500 rounded px-3 py-2 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">Invoice/Quotation Prefix</label>
                <input
                  type="text"
                  required
                  value={invPrefix}
                  onChange={(e) => setInvPrefix(e.target.value)}
                  className="w-full bg-charcoal-950 border border-charcoal-800 focus:border-gold-500 rounded px-3 py-2 text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">Physical complesso Address</label>
                <input
                  type="text"
                  required
                  value={busAddress}
                  onChange={(e) => setBusAddress(e.target.value)}
                  className="w-full bg-charcoal-950 border border-charcoal-800 focus:border-gold-500 rounded px-3 py-2 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">UPI ID (QR Payment destination)</label>
                <input
                  type="text"
                  placeholder="e.g. vivid memories@okaxis"
                  value={upi}
                  onChange={(e) => setUpi(e.target.value)}
                  className="w-full bg-charcoal-950 border border-charcoal-800 focus:border-gold-500 rounded px-3 py-2 text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">Operations Mobile Number</label>
                <input
                  type="text"
                  required
                  value={busPhone}
                  onChange={(e) => setBusPhone(e.target.value)}
                  className="w-full bg-charcoal-950 border border-charcoal-800 focus:border-gold-500 rounded px-3 py-2 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">Branding Email Address</label>
                <input
                  type="email"
                  required
                  value={busEmail}
                  onChange={(e) => setBusEmail(e.target.value)}
                  className="w-full bg-charcoal-950 border border-charcoal-800 focus:border-gold-500 rounded px-3 py-2 text-white outline-none"
                />
              </div>
            </div>

            {/* GST Details */}
            <div className="bg-[#121416] p-4 rounded-xl border border-charcoal-850 space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-bold text-white text-xs block">Taxation (GST Options)</span>
                  <p className="text-[10px] text-gray-400">Enable State and Central GST additions in A4 PDFs (CGST / SGST split automatically 50-50)</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gstE}
                    onChange={(e) => setGstE(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-charcoal-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold-500"></div>
                </label>
              </div>

              {gstE && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[9px] text-gray-400 font-semibold uppercase mb-1">Company GSTIN Number</label>
                    <input
                      type="text"
                      placeholder="e.g. 27AAAAA1111A1Z1"
                      value={gstNum}
                      onChange={(e) => setGstNum(e.target.value)}
                      className="w-full bg-charcoal-900 border border-charcoal-800 rounded px-2 py-1.5 text-white outline-none font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-gray-400 font-semibold uppercase mb-1">GST Tax Percentage (%)</label>
                    <input
                      type="number"
                      value={gstPer}
                      onChange={(e) => setGstPer(e.target.value)}
                      className="w-full bg-charcoal-900 border border-charcoal-800 rounded px-2 py-1.5 text-white outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Payment QR Code Configurator */}
            <div className="bg-[#121416] p-4 rounded-xl border border-charcoal-850 space-y-3">
              <div>
                <span className="font-bold text-white text-xs block">Studio Payment QR Code Assets</span>
                <p className="text-[10px] text-gray-400">Generate real-time dynamic UPI payment QR codes or upload a static merchant standee QR code image (.jpg, .png)</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="md:col-span-2 space-y-3">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">UPI Instant QR Code Generator Preview</label>
                    <div className="bg-charcoal-950 p-2.5 rounded border border-charcoal-800 text-[11px] text-gray-400 leading-normal">
                      {upi ? (
                        <>
                          <p className="text-gray-300 font-medium select-none">Currently Linked VPA: <span className="font-mono text-gold-400 font-bold">{upi}</span></p>
                          <p className="text-[10px] mt-1 select-none">If no static image is uploaded below, we will auto-generate an interactive scannable pay QR code instantly matching your client invoice total value!</p>
                        </>
                      ) : (
                        <p className="text-red-400 select-none">⚠️ Enter your UPI ID in the branding field above to unlock the dynamic generator.</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">Upload Static Merchant QR Code</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="file"
                        id="qr-image-upload"
                        accept="image/*"
                        className="hidden"
                        onChange={handleQrUpload}
                      />
                      <label
                        htmlFor="qr-image-upload"
                        className="bg-charcoal-900 border border-gold-500/30 hover:border-gold-500/60 text-gold-400 hover:bg-gold-500/5 font-bold px-3 py-1.5 rounded text-[11px] cursor-pointer transition-all flex items-center gap-1.5"
                      >
                        <Upload size={13} />
                        Select Image
                      </label>
                      {qrUrl && (
                        <button
                          type="button"
                          onClick={() => setQrUrl('')}
                          className="bg-red-950/40 text-red-400 border border-red-900/30 font-bold px-3 py-1.5 rounded text-[11px] hover:bg-red-900/20 cursor-pointer transition-all flex items-center gap-1.5"
                        >
                          <Trash2 size={13} />
                          Remove QR
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center p-3.5 bg-charcoal-950 rounded-xl border border-charcoal-800/60">
                  <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold mb-2">Invoice Render Preview</span>
                  {qrUrl ? (
                    <div className="relative group w-24 h-24 bg-white rounded-lg p-1 border shadow-inner flex items-center justify-center overflow-hidden">
                      <img src={qrUrl} alt="Static Store QR Code" className="w-full h-full object-contain" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                        <span className="text-[9px] text-white font-bold tracking-widest uppercase">Custom QR</span>
                      </div>
                    </div>
                  ) : upi ? (
                    <div className="w-24 h-24 bg-white rounded-lg p-1 border shadow-inner flex flex-col items-center justify-center">
                      <svg className="w-16 h-16 opacity-80" viewBox="0 0 100 100">
                        <rect x="0" y="0" width="100" height="100" fill="#ffffff" />
                        <rect x="10" y="10" width="25" height="25" fill="#111" />
                        <rect x="15" y="15" width="15" height="15" fill="#fff" />
                        <rect x="18" y="18" width="9" height="9" fill="#111" />
                        <rect x="65" y="10" width="25" height="25" fill="#111" />
                        <rect x="70" y="15" width="15" height="15" fill="#fff" />
                        <rect x="73" y="18" width="9" height="9" fill="#111" />
                        <rect x="10" y="65" width="25" height="25" fill="#111" />
                        <rect x="15" y="70" width="15" height="15" fill="#fff" />
                        <rect x="18" y="73" width="9" height="9" fill="#111" />
                        <rect x="45" y="25" width="10" height="30" fill="#111" />
                        <rect x="55" y="45" width="20" height="10" fill="#111" />
                        <rect x="50" y="65" width="25" height="15" fill="#111" />
                      </svg>
                      <span className="text-[8px] text-gray-500 font-mono scale-90 mt-1 uppercase font-bold text-center tracking-tighter">Dynamic Live UPI</span>
                    </div>
                  ) : (
                    <div className="w-24 h-24 bg-charcoal-900 rounded-lg flex flex-col items-center justify-center border border-dashed border-charcoal-800">
                      <QrCode size={20} className="text-gray-600 mb-1 animate-pulse" />
                      <span className="text-[8px] text-gray-600 tracking-tighter">Inactive QR</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">A4 Invoice footer print Terms and Conditions</label>
              <textarea
                rows={5}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                className="w-full bg-charcoal-950 border border-charcoal-800 focus:border-gold-500 rounded px-3 py-2 text-white outline-none resize-none font-sans font-medium"
              />
            </div>

            <button
              type="submit"
              className="bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-bold px-4 py-2.5 rounded-lg text-xs cursor-pointer hover:from-gold-500 transition-all font-sans"
            >
              Update Studio profile
            </button>
          </form>
        )}

        {/* SECTION B: CONFIDENTIAL PIN & RECOVERY */}
        {activeSettingsSection === 'security' && (
          <form onSubmit={handleSaveSecurity} className="space-y-4 text-xs">
            <h3 className="font-serif text-base font-bold text-white tracking-widest uppercase pb-2 border-b border-charcoal-800 flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-gold-500" />
              Credentials & Self Lock Recovery
            </h3>

            <div>
              <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">Admin Security Key PIN (Exactly 4 digits)</label>
              <input
                type="text"
                required
                maxLength={4}
                value={adminPinInput}
                onChange={(e) => setAdminPinInput(e.target.value.replace(/\D/g, ''))}
                className="bg-charcoal-950 border border-charcoal-800 focus:border-gold-500 rounded px-4 py-2 text-white outline-none font-mono font-bold text-lg tracking-widest w-28 text-center"
              />
              <p className="text-[10px] text-gray-500 mt-1">Default PIN is 1234. Change this to lock your offline databases.</p>
            </div>

            <div className="bg-[#121416] p-4 rounded-xl border border-charcoal-850 space-y-3 mt-4">
              <span className="font-bold text-white block">Forgot PIN Reset Recovery</span>
              <p className="text-[10px] text-gray-400 leading-normal">
                If you ever lose your PIN, you can log recovery answers on app startup to configure your PIN back to default "1234".
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">Admin Secret Question</label>
                  <input
                    type="text"
                    required
                    value={securityQ}
                    onChange={(e) => setSecurityQ(e.target.value)}
                    className="w-full bg-charcoal-900 border border-charcoal-800 rounded px-3 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">Secret Self-Verification Answer</label>
                  <input
                    type="text"
                    required
                    value={securityA}
                    onChange={(e) => setSecurityA(e.target.value)}
                    className="w-full bg-charcoal-900 border border-charcoal-800 rounded px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-bold px-4 py-2.5 rounded-lg text-xs cursor-pointer hover:from-gold-500 transition-all font-sans"
            >
              Update Security PIN
            </button>
          </form>
        )}

        {/* SECTION C: JSON BACKUPS IMPORT / EXPORTS */}
        {activeSettingsSection === 'backup' && (
          <div className="space-y-6">
            <h3 className="font-serif text-base font-bold text-white tracking-widest uppercase pb-2 border-b border-charcoal-800 flex items-center gap-1.5">
              <RefreshCw size={16} className="text-gold-500" />
              Backup & Data Synchronization
            </h3>

            {/* Google Drive Real-time Cloud Sync & Auto-save Area */}
            <div className="bg-[#121416]/90 border border-gold-500/10 p-5 rounded-2xl space-y-4 shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-bold text-white flex items-center gap-2 text-sm">
                    <Cloud className="text-gold-400 animate-pulse" size={18} />
                    Google Drive Real-time Auto-Sync
                  </span>
                  <p className="text-[11px] text-gray-400 leading-normal max-w-xl">
                    Every time a booking or financial record is created, edited, or updated, photobill automatically creates a secure <strong className="text-gold-400">local 'autosave' cache</strong> inside your browser and can backup instantly to your connected Google Drive storage.
                  </p>
                </div>
                
                <div className="bg-charcoal-950 px-3.5 py-1.5 rounded-lg border border-charcoal-800 flex items-center gap-2 text-[10px] uppercase tracking-wider font-extrabold text-gray-400 self-start">
                  <span className="w-1.5 h-1.5 bg-gold-400 rounded-full animate-ping"></span>
                  Local 'autosave' status: active
                </div>
              </div>

              <div className="border-t border-charcoal-850 pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-3">
                  <div className="p-3 bg-charcoal-950 rounded-xl border border-charcoal-800 text-xs text-gray-300 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-[11px]">Primary Workspace Account</span>
                      <span className="font-mono font-bold text-gold-400">mrd462800@gmail.com</span>
                    </div>
                    {googleUser && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 text-[11px]">Active Authenticated User</span>
                        <span className="font-bold text-emerald-400 flex items-center gap-1">
                          <CheckCircle size={12} />
                          {googleUser.email}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-[11px]">Google Cloud Status</span>
                      <span className={`font-bold uppercase tracking-wider text-[10px] ${googleToken ? 'text-emerald-400' : 'text-amber-500'}`}>
                        {googleToken ? 'Connected & Synced' : 'Awaiting Authentication'}
                      </span>
                    </div>
                    {lastDriveSyncAt && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 text-[11px]">Last Cloud Sync timestamp</span>
                        <span className="font-mono text-gray-400 text-[10px]">{lastDriveSyncAt}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {!googleToken ? (
                      <button
                        type="button"
                        onClick={onInitiateGoogleSync}
                        className="bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-black px-4 py-2 rounded text-xs cursor-pointer shadow-md flex items-center gap-1.5 hover:scale-102 transition-all"
                      >
                        <User size={14} />
                        Connect Google Drive Account
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={isSyncingDrive}
                          onClick={onTriggerDriveSync}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded text-xs cursor-pointer transition-all flex items-center gap-1.5"
                        >
                          {isSyncingDrive ? (
                            <>
                              <RefreshCw size={13} className="animate-spin" />
                              Syncing Cloud...
                            </>
                          ) : (
                            <>
                              <Cloud size={14} />
                              Sync to Google Drive Now
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={onDisconnectGoogle}
                          className="bg-charcoal-900 border border-red-500/20 hover:border-red-500/40 text-red-400 px-3 py-2 rounded text-xs cursor-pointer transition-all flex items-center gap-1"
                        >
                          <LogOut size={13} />
                          Disconnect Google Token
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-charcoal-950/60 p-4 rounded-xl border border-charcoal-850 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500 block mb-1">Developer API Configuration</span>
                    <p className="text-[10px] text-gray-400 leading-normal">
                      The sandbox uses a standard Client ID. You can override it with your custom safe GCP Client ID credentials below:
                    </p>
                  </div>
                  <div className="mt-2.5">
                    <input
                      type="text"
                      value={customClientId}
                      onChange={(e) => onCcidChange(e.target.value)}
                      placeholder="Enter Google Client ID"
                      className="w-full bg-charcoal-900 border border-charcoal-800 rounded px-2.5 py-1.5 text-[11px] text-gray-300 placeholder-gray-600 outline-none focus:border-gold-500/40 font-mono transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed bg-charcoal-950/60 p-3 rounded-lg border border-charcoal-800">
              The application operates offline first! All bookings, customer history, payment templates, and receipt ledgers are saved locally on your device browser sandbox. We highly recommend downloading periodic backup templates.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Backups Export */}
              <div className="bg-[#121416] p-5 rounded-2xl border border-charcoal-850 flex flex-col justify-between">
                <div>
                  <span className="font-bold text-white block text-sm flex items-center gap-1">
                    <Download size={16} className="text-gold-400" />
                    Export Local backup (.json)
                  </span>
                  <p className="text-[11px] text-gray-400 mt-1.5 leading-normal">
                    Download complete encrypted application states (Customers, Leads, Ledger payments, Calendar dates, settings) to your device local memory.
                  </p>
                </div>
                
                <button
                  onClick={onExportBackup}
                  className="w-full mt-4 bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-bold py-2.5 rounded text-xs cursor-pointer transition-all hover:scale-102 flex items-center justify-center gap-1.5"
                >
                  Download JSON Backup
                </button>
              </div>

              {/* Restore backup */}
              <div className="bg-[#121416] p-5 rounded-2xl border border-charcoal-850 flex flex-col justify-between">
                <div>
                  <span className="font-bold text-white block text-sm flex items-center gap-1">
                    <Upload size={16} className="text-emerald-400" />
                    Restore system backup File
                  </span>
                  <p className="text-[11px] text-gray-400 mt-1.5 leading-normal">
                    Import state from a previously exported `.json` file to instantly restore databases, invoices, and settings.
                  </p>
                </div>

                <div className="mt-4">
                  <input
                    type="file"
                    id="db-backup-import"
                    accept=".json"
                    className="hidden"
                    onChange={triggerFileImport}
                  />
                  <label
                    htmlFor="db-backup-import"
                    className="w-full bg-charcoal-900 border border-gold-500/30 text-gold-300 font-bold py-2.5 rounded text-xs cursor-pointer transition-all hover:bg-gold-500/10 flex items-center justify-center gap-1.5"
                  >
                    Select JSON File
                  </label>
                </div>
              </div>
            </div>

            {importNotice && (
              <p className="text-xs text-amber-400 font-bold text-center bg-amber-950/20 border border-amber-500/10 p-2.5 rounded">
                {importNotice}
              </p>
            )}

            {/* Warning Area */}
            <div className="border border-red-500/20 bg-red-950/10 p-4 rounded-xl space-y-2 mt-4 text-xs font-semibold">
              <p className="text-red-400 block font-serif uppercase tracking-wider">⚠️ Dangerous Operations Zone</p>
              <p className="text-[11px] text-gray-400 font-medium normal-case leading-relaxed">
                Resetting the ledger removes all test metadata and seeds clean state. This operation is irreversible.
              </p>
              <button
                type="button"
                onClick={onResetToDefault}
                className="bg-red-900/30 hover:bg-red-900 border border-red-500/30 text-red-100 font-bold py-2 px-4 rounded text-[11px] cursor-pointer"
              >
                Reset Ledger Database
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
