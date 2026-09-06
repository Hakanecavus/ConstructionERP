'use client';

import React from 'react';
import { X, Plus, Edit, Truck } from 'lucide-react';
import { getLiveDateTimeLocal } from '../../utils/exportUtils';

interface AddConcreteModalProps {
  show?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  newConcreteSlip?: any;
  slipData?: any;
  setNewConcreteSlip?: (slip: any) => void;
  setSlipData?: (slip: any) => void;
  projects?: any[];
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  title?: string;
  isEditing?: boolean;
}

export const AddConcreteModal: React.FC<AddConcreteModalProps> = ({
  show,
  isOpen,
  onClose,
  onSubmit,
  newConcreteSlip: customSlip,
  slipData,
  setNewConcreteSlip: customSetSlip,
  setSlipData,
  projects = [],
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  title = 'Yeni Beton İrsaliye Fişi Girişi',
  isEditing = false,
}) => {
  const isVisible = show ?? isOpen ?? false;
  const newConcreteSlip = customSlip || slipData || {};
  const setNewConcreteSlip = customSetSlip || setSlipData || (() => {});

  React.useEffect(() => {
    if (isVisible && !isEditing) {
      setNewConcreteSlip((prev: any) => ({
        ...prev,
        slipNumber: '',
        supplierName: '',
        volume: '',
        elementName: '',
        mixerPlate: '',
        pumpPlate: '',
        pourDate: getLiveDateTimeLocal(),
      }));
    }
  }, [isVisible, isEditing]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            {isEditing ? <Edit className="w-5 h-5 text-amber-500" /> : <Truck className="w-5 h-5 text-[#f06e5b]" />}
            <span>{title}</span>
          </h3>
          <button onClick={onClose} className={textSub}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
          <div>
            <label className={`block font-bold mb-1 ${textSub}`}>Şantiye Seçimi</label>
            <select
              required
              value={newConcreteSlip.projectId}
              onChange={(e) => setNewConcreteSlip({ ...newConcreteSlip, projectId: e.target.value })}
              className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
            >
              <option value="">Şantiye Seçiniz...</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  🏗️ {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block font-bold mb-1 ${textSub}`}>Fiş / İrsaliye Numarası</label>
              <input
                type="text"
                required
                placeholder="Örn: BTS-2026-0895"
                value={newConcreteSlip.slipNumber}
                onChange={(e) => setNewConcreteSlip({ ...newConcreteSlip, slipNumber: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block font-bold mb-1 ${textSub}`}>Döküm Tarihi & Saati</label>
              <input
                type="datetime-local"
                required
                value={newConcreteSlip.pourDate}
                onChange={(e) => setNewConcreteSlip({ ...newConcreteSlip, pourDate: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block font-bold mb-1 ${textSub}`}>Beton Santrali / Tedarikçi</label>
              <input
                type="text"
                required
                placeholder="Örn: Oyak Beton - Maslak Santral"
                value={newConcreteSlip.supplierName}
                onChange={(e) => setNewConcreteSlip({ ...newConcreteSlip, supplierName: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block font-bold mb-1 ${textSub}`}>Beton Sınıfı</label>
              <select
                value={newConcreteSlip.concreteClass}
                onChange={(e) => setNewConcreteSlip({ ...newConcreteSlip, concreteClass: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
              >
                <option value="C30">C30 / 37</option>
                <option value="C35">C35 / 45</option>
                <option value="C40">C40 / 50</option>
                <option value="C50">C50 / 60</option>
                <option value="Grobeton">Grobeton C16</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block font-bold mb-1 ${textSub}`}>Metraj (m³)</label>
              <input
                type="number"
                step="0.5"
                required
                placeholder="Örn: 12"
                value={newConcreteSlip.volume}
                onChange={(e) => setNewConcreteSlip({ ...newConcreteSlip, volume: parseFloat(e.target.value) || 0 })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block font-bold mb-1 ${textSub}`}>Döküm Yeri / Eleman</label>
              <input
                type="text"
                required
                placeholder="Örn: A Blok 4. Kat Kolon & Perde"
                value={newConcreteSlip.elementName}
                onChange={(e) => setNewConcreteSlip({ ...newConcreteSlip, elementName: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block font-bold mb-1 ${textSub}`}>Mikser Plaka</label>
              <input
                type="text"
                required
                placeholder="Örn: 34 ER 5021"
                value={newConcreteSlip.mixerPlate}
                onChange={(e) => setNewConcreteSlip({ ...newConcreteSlip, mixerPlate: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block font-bold mb-1 ${textSub}`}>Pompa Plaka (Opsiyonel)</label>
              <input
                type="text"
                placeholder="Örn: 34 PM 901"
                value={newConcreteSlip.pumpPlate}
                onChange={(e) => setNewConcreteSlip({ ...newConcreteSlip, pumpPlate: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 font-bold">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl font-bold transition-colors ${
                isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold rounded-xl shadow-md shadow-rose-500/20"
            >
              Fişi Kaydet ve Teslim Al
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
