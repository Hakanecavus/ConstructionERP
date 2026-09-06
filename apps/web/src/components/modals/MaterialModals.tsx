'use client';

import React, { useState, useEffect } from 'react';
import { Package, X, Plus, Edit } from 'lucide-react';

const DEFAULT_CATALOG_ITEMS: any[] = [];

interface MaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  materialData: any;
  setMaterialData: (data: any) => void;
  projects: any[];
  masterCatalog?: any[];
  personnel?: any[];
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  isEditing?: boolean;
}

export const AddMaterialModal: React.FC<MaterialModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  materialData,
  setMaterialData,
  projects = [],
  masterCatalog = [],
  personnel = [],
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  isEditing = false,
}) => {
  const catalogList = masterCatalog && masterCatalog.length > 0 ? masterCatalog : DEFAULT_CATALOG_ITEMS;
  const [isCustomItem, setIsCustomItem] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (!isEditing) {
        setMaterialData((prev: any) => ({
          ...prev,
          itemName: '',
          quantity: '',
          urgency: 'Normal',
        }));
        setIsCustomItem(false);
      } else if (materialData.itemName) {
        const match = catalogList.some((c: any) => c.title === materialData.itemName);
        setIsCustomItem(!match);
      }
    }
  }, [isOpen, isEditing]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
            {isEditing ? <Edit className="w-5 h-5 text-amber-500" /> : <Package className="w-5 h-5 text-[#f06e5b]" />}
            <span>{isEditing ? 'Malzeme Talebi Güncelle' : 'Yeni Şantiye Malzeme Talebi Oluştur'}</span>
          </h3>
          <button onClick={onClose} className={textSub}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4 text-xs font-semibold max-h-[80vh] overflow-y-auto">
          <div>
            <label className={`block mb-1 ${textSub}`}>Şantiye Seçimi</label>
            <select
              required
              value={materialData.projectId || projects[0]?.id || ''}
              onChange={(e) => setMaterialData({ ...materialData, projectId: e.target.value })}
              className={`w-full rounded-xl px-3 py-2.5 border focus:outline-none ${inputBg}`}
            >
              <option value="">Şantiye Seçiniz...</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  🏗️ {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className={`block ${textSub}`}>Malzeme Adı / Kalem Tanımı (DB Kataloğu)</label>
              {!isCustomItem ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomItem(true);
                    setMaterialData({ ...materialData, itemName: '' });
                  }}
                  className="text-[11px] text-[#f06e5b] hover:underline"
                >
                  + Özel Kalem Yaz
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomItem(false);
                    setMaterialData({ ...materialData, itemName: '' });
                  }}
                  className="text-[11px] text-sky-400 hover:underline"
                >
                  ← Kataloğdan Seç
                </button>
              )}
            </div>

            {isCustomItem ? (
              <input
                type="text"
                required
                placeholder="Örn: Özel Çelik Levha"
                value={materialData.itemName || ''}
                onChange={(e) => setMaterialData({ ...materialData, itemName: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
            ) : (
              <select
                required
                value={materialData.itemName || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__CUSTOM__') {
                    setIsCustomItem(true);
                    setMaterialData({ ...materialData, itemName: '' });
                  } else {
                    const selectedCat = catalogList.find((c: any) => c.title === val);
                    setMaterialData({
                      ...materialData,
                      itemName: val,
                      unit: selectedCat?.unit || materialData.unit || 'Ton',
                    });
                  }
                }}
                className={`w-full rounded-xl px-3 py-2.5 border focus:outline-none ${inputBg}`}
              >
                <option value="">Sistem Kataloğundan Kalem Seçiniz...</option>
                {catalogList.map((cat: any) => (
                  <option key={cat.id || cat.title} value={cat.title}>
                    📦 {cat.title} ({cat.unit || 'Birim'})
                  </option>
                ))}
                <option value="__CUSTOM__">➕ Diğer / Katalog Dışı Özel Kalem Gir...</option>
              </select>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block mb-1 ${textSub}`}>Talep Miktarı</label>
              <input
                type="number"
                step="0.1"
                required
                placeholder="Örn: 15"
                value={materialData.quantity || ''}
                onChange={(e) => setMaterialData({ ...materialData, quantity: parseFloat(e.target.value) || 0 })}
                className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block mb-1 ${textSub}`}>Birim</label>
              <select
                value={materialData.unit || 'Ton'}
                onChange={(e) => setMaterialData({ ...materialData, unit: e.target.value })}
                className={`w-full rounded-xl px-3 py-2.5 border focus:outline-none ${inputBg}`}
              >
                <option value="Ton">Ton</option>
                <option value="m³">m³</option>
                <option value="m²">m²</option>
                <option value="mt">mt (Metre)</option>
                <option value="Adet">Adet</option>
                <option value="Torba">Torba</option>
                <option value="Set">Set</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block mb-1 ${textSub}`}>Aciliyet Seviyesi</label>
              <select
                value={materialData.urgency || 'Normal'}
                onChange={(e) => setMaterialData({ ...materialData, urgency: e.target.value })}
                className={`w-full rounded-xl px-3 py-2.5 border focus:outline-none ${inputBg}`}
              >
                <option value="Düşük">🟢 Düşük Aciliyet</option>
                <option value="Normal">🟡 Normal Aciliyet</option>
                <option value="Yüksek">🔴 Yüksek (Kritik) Aciliyet</option>
              </select>
            </div>

            <div>
              <label className={`block mb-1 ${textSub}`}>Talep Eden Personel</label>
              {personnel && personnel.length > 0 ? (
                <select
                  value={materialData.requestedBy || ''}
                  onChange={(e) => setMaterialData({ ...materialData, requestedBy: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2.5 border focus:outline-none ${inputBg}`}
                >
                  <option value="">Personel Seçiniz...</option>
                  {personnel.map((p: any) => {
                    const label = `${p.fullName || p.name} (${p.title || p.role || 'Personel'})`;
                    return (
                      <option key={p.id || p.name} value={label}>
                        👤 {label}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Örn: Ahmet Yılmaz (Saha Şefi)"
                  value={materialData.requestedBy || ''}
                  onChange={(e) => setMaterialData({ ...materialData, requestedBy: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                />
              )}
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 font-bold">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl transition-colors ${
                isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold rounded-xl shadow-md shadow-rose-500/20"
            >
              {isEditing ? 'Talebi Güncelle' : 'Talep Oluştur'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

