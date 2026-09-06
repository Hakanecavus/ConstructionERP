'use client';

import React from 'react';
import { Camera, X, ShieldCheck } from 'lucide-react';

interface PhotoLightboxModalProps {
  previewImageModal?: {
    isOpen: boolean;
    url: string;
    title: string;
  } | null;
  isOpen?: boolean;
  url?: string;
  title?: string;
  onClose: () => void;
}

export const PhotoLightboxModal: React.FC<PhotoLightboxModalProps> = ({
  previewImageModal,
  isOpen: directIsOpen,
  url: directUrl,
  title: directTitle,
  onClose,
}) => {
  const isOpen = previewImageModal ? previewImageModal.isOpen : (directIsOpen ?? false);
  if (!isOpen) return null;

  const url = previewImageModal ? previewImageModal.url : (directUrl || '');
  const title = previewImageModal ? previewImageModal.title : (directTitle || 'Saha Fotoğrafı İnceleme');

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 cursor-zoom-out animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center justify-center bg-slate-900/95 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl p-5 cursor-default"
      >
        <div className="w-full flex items-center justify-between pb-3 border-b border-slate-800 text-white px-2">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#f06e5b]" />
            <span className="font-extrabold text-sm">{title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
            title="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="w-full flex-1 overflow-hidden flex items-center justify-center py-4 bg-black/50 rounded-2xl my-3 border border-slate-800/60">
          <img
            src={url}
            alt="Tam Boyut Saha Fotoğrafı"
            className="max-h-[72vh] max-w-full object-contain rounded-xl shadow-2xl"
          />
        </div>

        <div className="text-xs font-bold text-slate-400 flex items-center gap-2 pt-1">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>ConstructionERP %50 Şeffaf Saha Doğrulamalı İmalat Görseli</span>
        </div>
      </div>
    </div>
  );
};
