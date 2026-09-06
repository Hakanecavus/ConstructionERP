'use client';

import React from 'react';
import { AlertTriangle, Trash2, CheckCircle2 } from 'lucide-react';

interface ConfirmModalProps {
  config?: {
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    variant: 'danger' | 'warning' | 'emerald';
    onConfirm: () => void;
  } | null;
  isOpen?: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  variant?: 'danger' | 'warning' | 'emerald';
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  config,
  isOpen: directIsOpen,
  onClose,
  onConfirm: directOnConfirm,
  title: directTitle,
  message: directMessage,
  confirmText: directConfirmText,
  variant: directVariant,
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
}) => {
  const isOpen = config ? config.isOpen : (directIsOpen ?? false);
  if (!isOpen) return null;

  const title = config ? config.title : (directTitle || 'Onay Gerekiyor');
  const message = config ? config.message : (directMessage || '');
  const confirmText = config ? config.confirmText : (directConfirmText || 'Evet, Devam Et');
  const variant = config ? config.variant : (directVariant || 'danger');
  const handleConfirm = config ? config.onConfirm : (directOnConfirm || (() => {}));

  const effectiveCardBg = (cardBg && cardBg !== 'bg-slate-900') ? cardBg : (isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-2xl');
  const effectiveTextTitle = (textTitle && textTitle !== 'text-slate-100') ? textTitle : (isDarkMode ? 'text-slate-100' : 'text-slate-900');
  const effectiveTextSub = (textSub && textSub !== 'text-slate-400') ? textSub : (isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold');

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${effectiveCardBg} animate-in fade-in zoom-in-95 duration-150`}>
        <div className="p-6 text-center space-y-4">
          <div
            className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center shadow-lg ${
              variant === 'danger'
                ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                : variant === 'warning'
                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
            }`}
          >
            {variant === 'danger' ? (
              <Trash2 className="w-7 h-7" />
            ) : variant === 'warning' ? (
              <AlertTriangle className="w-7 h-7" />
            ) : (
              <CheckCircle2 className="w-7 h-7" />
            )}
          </div>

          <div>
            <h3 className={`font-black text-lg ${effectiveTextTitle}`}>{title}</h3>
            <p className={`text-xs mt-2 leading-relaxed ${effectiveTextSub}`}>{message}</p>
          </div>

          <div className="pt-2 flex justify-center gap-3 font-bold text-xs">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl transition-colors ${
                isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Vazgeç
            </button>
            <button
              type="button"
              onClick={() => {
                handleConfirm();
                onClose();
              }}
              className={`px-5 py-2.5 text-white rounded-xl shadow-md transition-all ${
                variant === 'danger'
                  ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'
                  : variant === 'warning'
                  ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/20'
                  : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
              }`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
