'use client';

import React from 'react';
import { FileText, X, Plus, Trash2, Edit } from 'lucide-react';

interface DailyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  reportData: any;
  setReportData: (data: any) => void;
  workerEntries: { id: string; trade: string; count: number | string }[];
  setWorkerEntries: React.Dispatch<React.SetStateAction<{ id: string; trade: string; count: number | string }[]>>;
  projects: any[];
  isDarkMode: boolean;
  cardBg: string;
  textTitle: string;
  textSub: string;
  inputBg: string;
  title: string;
  isEditing?: boolean;
}

const TRADE_OPTIONS = [
  'Kalıpçı Ustası',
  'Demirci Ustası',
  'Betoncu Formen',
  'Elektrikçi Ustası',
  'Tesisatçı Ustası',
  'Kule Vinç Operatörü',
  'İskele Kurulum Ekibi',
  'Sıvacı / Boyacı Ustası',
  'Hafriyat / Kepçe Operatörü',
  'İşçi / Düz İşçi',
  'Saha Şefi / Mühendis',
];

export const DailyReportModal: React.FC<DailyReportModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  reportData,
  setReportData,
  workerEntries,
  setWorkerEntries,
  projects,
  isDarkMode,
  cardBg,
  textTitle,
  textSub,
  inputBg,
  title,
  isEditing = false,
}) => {
  React.useEffect(() => {
    if (isOpen && !isEditing) {
      setReportData((prev: any) => ({
        ...prev,
        description: '',
        issues: '',
      }));
      setWorkerEntries([]);
    }
  }, [isOpen, isEditing]);

  React.useEffect(() => {
    if (isOpen && isEditing && reportData?.workerDetails && workerEntries.length === 0) {
      const parts = reportData.workerDetails.split(',');
      const parsed = parts.map((part: string, index: number) => {
        const trimmed = part.trim();
        const match = trimmed.match(/^(\d+)\s+(.*)$/);
        if (match) {
          return { id: `w-edit-${index}`, count: match[1], trade: match[2] };
        }
        return { id: `w-edit-${index}`, count: 1, trade: trimmed };
      });
      if (parsed.length > 0) {
        setWorkerEntries(parsed);
      }
    }
  }, [isOpen, isEditing, reportData]);

  if (!isOpen) return null;

  const handleAddWorkerEntry = () => {
    setWorkerEntries([
      ...workerEntries,
      { id: `w-${Date.now()}`, trade: 'Kalıpçı Ustası', count: 5 },
    ]);
  };

  const handleRemoveWorkerEntry = (id: string) => {
    setWorkerEntries(workerEntries.filter((w) => w.id !== id));
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-2xl overflow-hidden shadow-2xl ${cardBg}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
            {isEditing ? <Edit className="w-5 h-5 text-amber-500" /> : <FileText className="w-5 h-5 text-cyan-400" />}
            <span>{title}</span>
          </h3>
          <button onClick={onClose} className={textSub}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4 text-xs font-semibold max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block mb-1 ${textSub}`}>Şantiye Seçimi</label>
              <select
                value={reportData.projectId || projects[0]?.id || ''}
                onChange={(e) => setReportData({ ...reportData, projectId: e.target.value })}
                className={`w-full rounded-xl px-3 py-2.5 border focus:outline-none ${inputBg}`}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    🏗️ {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block mb-1 ${textSub}`}>Rapor Tarihi</label>
              <input
                type="date"
                required
                max={new Date().toISOString().split('T')[0]}
                value={reportData.reportDate || ''}
                onChange={(e) => setReportData({ ...reportData, reportDate: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-mono border focus:outline-none ${inputBg}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block mb-1 ${textSub}`}>Raporlayan Personel (Saha Şefi)</label>
              <input
                type="text"
                placeholder="Örn: Hakan Emre Çavuş (Saha Şefi)"
                value={reportData.preparedByName || reportData.requestedBy || ''}
                onChange={(e) => setReportData({ ...reportData, preparedByName: e.target.value, requestedBy: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block mb-1 ${textSub}`}>Hava Durumu</label>
              <input
                type="text"
                required
                placeholder="Güneşli / 26°C"
                value={reportData.weather || ''}
                onChange={(e) => setReportData({ ...reportData, weather: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
            </div>
          </div>

          {/* WORKER ENTRIES */}
          <div className="space-y-2 pt-2 border-t border-slate-800/40">
            <div className="flex items-center justify-between">
              <label className={`text-xs font-extrabold ${textTitle}`}>Usta & İşçi Sayıları (Branş Bazlı)</label>
              <button
                type="button"
                onClick={handleAddWorkerEntry}
                className="px-2.5 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded-lg text-[11px] font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Branş Ekle
              </button>
            </div>

            {workerEntries.map((w, idx) => (
              <div key={w.id} className="flex items-center gap-2">
                <select
                  value={w.trade}
                  onChange={(e) => {
                    const updated = [...workerEntries];
                    updated[idx].trade = e.target.value;
                    setWorkerEntries(updated);
                  }}
                  className={`flex-1 rounded-xl px-3 py-2 border font-bold focus:outline-none ${inputBg}`}
                >
                  <option value="">Branş / İş Grubu Seçiniz...</option>
                  {TRADE_OPTIONS.map((trade) => (
                    <option key={trade} value={trade}>
                      👷 {trade}
                    </option>
                  ))}
                  {w.trade && !TRADE_OPTIONS.includes(w.trade) && (
                    <option value={w.trade}>{w.trade}</option>
                  )}
                </select>
                <input
                  type="number"
                  placeholder="Kişi"
                  value={w.count}
                  onChange={(e) => {
                    const updated = [...workerEntries];
                    updated[idx].count = e.target.value;
                    setWorkerEntries(updated);
                  }}
                  className={`w-20 rounded-xl px-3 py-2 border text-center focus:outline-none ${inputBg}`}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveWorkerEntry(w.id)}
                  className="p-2 text-rose-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div>
            <label className={`block mb-1 ${textSub}`}>Yapılan İmalat Açıklaması</label>
            <textarea
              rows={3}
              required
              placeholder="Gün içerisinde yapılan kalıp, donatı, beton döküm imalatları..."
              value={reportData.description || ''}
              onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
              className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
            />
          </div>

          <div>
            <label className={`block mb-1 ${textSub}`}>Aksama / İSG Notları</label>
            <input
              type="text"
              placeholder="Herhangi bir iş kazası veya aksama yaşanmadı."
              value={reportData.issues || ''}
              onChange={(e) => setReportData({ ...reportData, issues: e.target.value })}
              className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
            />
          </div>

          <div className="pt-4 flex justify-end gap-2 font-bold">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
              }`}
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-cyan-500 text-white rounded-xl shadow-md shadow-cyan-500/20"
            >
              {isEditing ? 'Raporu Güncelle' : 'Raporu Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
