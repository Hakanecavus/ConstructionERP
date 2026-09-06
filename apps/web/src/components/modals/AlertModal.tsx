'use client';

import React from 'react';
import { AlertTriangle, Info, CheckCircle2, XCircle, X } from 'lucide-react';

export interface AlertModalState {
  isOpen: boolean;
  title: string;
  message: string;
  variant?: 'warning' | 'error' | 'info' | 'success';
}

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  variant?: 'warning' | 'error' | 'info' | 'success';
  buttonText?: string;
  isDarkMode?: boolean;
}

export const AlertModal: React.FC<AlertModalProps> = ({
  isOpen,
  onClose,
  title,
  message,
  variant = 'warning',
  buttonText = 'Tamam',
  isDarkMode = true,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div
        className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl transition-all animate-in fade-in zoom-in-95 duration-150 ${
          isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="p-6 text-center space-y-4 relative">
          <button
            type="button"
            onClick={onClose}
            className={`absolute top-4 right-4 p-1.5 rounded-xl border transition-colors ${
              isDarkMode ? 'border-slate-800 text-slate-400 hover:bg-slate-800' : 'border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>

          <div
            className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center shadow-lg ${
              variant === 'warning'
                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                : variant === 'error'
                ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                : variant === 'success'
                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
            }`}
          >
            {variant === 'warning' && <AlertTriangle className="w-7 h-7" />}
            {variant === 'error' && <XCircle className="w-7 h-7" />}
            {variant === 'success' && <CheckCircle2 className="w-7 h-7" />}
            {variant === 'info' && <Info className="w-7 h-7" />}
          </div>

          <div>
            <h3 className="font-extrabold text-lg tracking-tight">{title}</h3>
            <p className={`text-xs mt-2 leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600 font-medium'}`}>
              {message}
            </p>
          </div>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className={`px-8 py-2.5 text-xs font-black rounded-xl shadow-lg transition-all ${
                variant === 'warning'
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                  : variant === 'error'
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20'
                  : variant === 'success'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                  : 'bg-sky-600 hover:bg-sky-500 text-white shadow-sky-600/20'
              }`}
            >
              {buttonText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
