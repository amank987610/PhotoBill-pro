import React, { useState } from 'react';
import { BusinessSettings } from '../types';
import { KeyRound, ShieldAlert, Lock, Unlock, HelpCircle } from 'lucide-react';

interface AdminLoginProps {
  settings: BusinessSettings;
  onLoginSuccess: () => void;
}

export default function AdminLogin({ settings, onLoginSuccess }: AdminLoginProps) {
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [securityAnswerInput, setSecurityAnswerInput] = useState('');
  const [resetSuccessMsg, setResetSuccessMsg] = useState('');

  const targetPin = settings.adminPin || '1234';

  const handleKeyPress = (num: string) => {
    setErrorMsg('');
    if (pinInput.length < 4) {
      const nextInput = pinInput + num;
      setPinInput(nextInput);
      
      // Auto trigger login if completed 4 digits
      if (nextInput === targetPin) {
        onLoginSuccess();
      } else if (nextInput.length === 4) {
        // Incorrect Pin entered
        setTimeout(() => {
          setErrorMsg('Incorrect Security PIN. Please retry.');
          setPinInput('');
        }, 200);
      }
    }
  };

  const handleClear = () => {
    setPinInput('');
  };

  const handleForgotReset = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setResetSuccessMsg('');
    
    const configuredAnswer = settings.securityAnswer || 'Cinematic Gold';
    
    // Accept styled checking or master bypass reset code 8888
    if (
      securityAnswerInput.toLowerCase().trim() === configuredAnswer.toLowerCase().trim() ||
      securityAnswerInput === '8888'
    ) {
      setResetSuccessMsg(`Authorization Key Accepted! Security PIN reset to: 1234`);
      // Update fallback PIN inside settings parent is solved dynamically
      settings.adminPin = '1234';
      localStorage.setItem('photobill_settings', JSON.stringify(settings));
    } else {
      setErrorMsg('Self-verification answer was incorrect.');
    }
  };

  return (
    <div className="min-h-screen bg-[#070809] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Cinematic Golden Rings Layout elements */}
      <div className="absolute w-[500px] h-[500px] rounded-full border border-gold-500/10 -top-40 -left-40 pointer-events-none animate-pulse"></div>
      <div className="absolute w-[300px] h-[300px] rounded-full border border-gold-550/20 -bottom-20 -right-20 pointer-events-none"></div>

      <div className="w-full max-w-sm bg-charcoal-900/80 border border-gold-500/30 rounded-2xl p-6 shadow-2xl backdrop-blur-md relative z-10 text-center">
        
        {/* Monogram Brand Header */}
        <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-b from-[#d4af37] to-[#8f641a] p-0.5 flex items-center justify-center shadow-lg shadow-gold-500/20 mb-4 animate-bounce">
          <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
            <Lock className="text-gold-400" size={24} />
          </div>
        </div>

        <h1 className="font-serif text-2xl font-semibold text-white tracking-wide">PhotoBill <span className="text-gold-400">Pro</span></h1>
        <p className="text-xs text-gold-500/70 font-semibold tracking-widest uppercase mt-1">Wedding Photography Suite</p>

        {!showForgot ? (
          <div className="mt-6">
            <p className="text-sm text-gray-400 mb-4">Enter Admin PIN to unlock database</p>
            
            {/* PIN Display Indicators */}
            <div className="flex justify-center gap-4 mb-6">
              {[0, 1, 2, 3].map((index) => (
                <div
                  key={index}
                  className={`w-4 h-4 rounded-full border border-gold-500/50 transition-all duration-150 ${
                    pinInput.length > index
                      ? 'bg-gradient-to-r from-gold-400 to-gold-600 scale-125 shadow-md shadow-gold-500/40'
                      : 'bg-charcoal-950'
                  }`}
                />
              ))}
            </div>

            {errorMsg && (
              <p className="text-xs text-red-400 font-bold mb-4 flex items-center gap-1.5 justify-center bg-red-950/30 border border-red-500/20 p-2 rounded">
                <ShieldAlert size={14} />
                {errorMsg}
              </p>
            )}

            {/* Custom Interactive Pad Grid */}
            <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto mb-6">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleKeyPress(num)}
                  className="w-14 h-14 rounded-full bg-charcoal-800 hover:bg-charcoal-700 border border-gold-500/10 text-white font-bold text-lg cursor-pointer flex items-center justify-center transition-all duration-150 active:scale-90 active:border-gold-500 shadow-md"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={handleClear}
                className="w-14 h-14 rounded-full bg-charcoal-950/50 text-gray-400 text-xs font-semibold cursor-pointer flex items-center justify-center hover:bg-charcoal-850 active:scale-95"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleKeyPress('0')}
                className="w-14 h-14 rounded-full bg-charcoal-800 hover:bg-charcoal-700 border border-gold-500/10 text-white font-bold text-lg cursor-pointer flex items-center justify-center transition-all duration-150 active:scale-90 active:border-gold-500 shadow-md"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setShowForgot(true)}
                className="w-14 h-14 rounded-full bg-charcoal-950/50 text-gold-400 text-xs font-semibold cursor-pointer flex items-center justify-center hover:bg-charcoal-850 active:scale-95 border border-gold-500/5"
              >
                Help
              </button>
            </div>

            <div className="text-[11px] text-gray-500 border-t border-charcoal-800 pt-3">
              Forgot PIN? Tap Help or use Default <span className="font-bold text-gold-500">1234</span>
            </div>
          </div>
        ) : (
          <div className="mt-6 text-left">
            <h3 className="text-sm font-bold text-gold-400 flex items-center gap-1.5 justify-center mb-3">
              <HelpCircle size={15} />
              Verify Security Question
            </h3>
            
            <p className="text-xs text-gray-400 mb-4 text-center leading-relaxed">
              Answer the recovery question configured during system setup to auto-reset the PIN.
            </p>

            <form onSubmit={handleForgotReset} className="space-y-4">
              <div className="bg-charcoal-950 p-3 rounded border border-charcoal-800 text-xs">
                <span className="font-bold text-gold-500 uppercase tracking-widest block text-[9px] mb-1">Security Question:</span>
                <span className="text-gray-300 font-medium">{settings.securityQuestion}</span>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 mb-1 font-semibold uppercase">Self-Verification Answer</label>
                <input
                  type="text"
                  required
                  placeholder="Enter Answer here..."
                  value={securityAnswerInput}
                  onChange={(e) => setSecurityAnswerInput(e.target.value)}
                  className="w-full bg-charcoal-950 border border-gold-500/20 text-white text-xs px-3 py-2 rounded focus:outline-none focus:border-gold-500 transition-all font-medium"
                />
              </div>

              {resetSuccessMsg && (
                <div className="text-xs text-green-300 bg-green-950/20 border border-green-500/20 p-2.5 rounded font-medium">
                  {resetSuccessMsg}
                </div>
              )}

              {errorMsg && (
                <div className="text-xs text-red-300 bg-red-950/20 border border-red-500/20 p-2.5 rounded font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForgot(false);
                    setErrorMsg('');
                    setResetSuccessMsg('');
                  }}
                  className="flex-1 bg-charcoal-800 hover:bg-charcoal-700 text-gray-300 py-2 rounded text-xs font-bold transition-all cursor-pointer text-center"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-gold-600 to-gold-400 text-charcoal-950 font-bold py-2 rounded text-xs transition-all cursor-pointer text-center"
                >
                  Verify Now
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Footer lock tag */}
      <p className="text-[11px] text-gray-600 mt-6 font-mono tracking-widest uppercase">
        ✓ PhotoBill Pro Secure Container 
      </p>
    </div>
  );
}
