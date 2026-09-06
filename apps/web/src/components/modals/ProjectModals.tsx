'use client';

import React from 'react';
import { Building2, X, Edit } from 'lucide-react';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  projectData: any;
  setProjectData: (data: any) => void;
  isDarkMode: boolean;
  cardBg: string;
  textTitle: string;
  textSub: string;
  inputBg: string;
  title: string;
  isEditing?: boolean;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  projectData,
  setProjectData,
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
      setProjectData({
        name: '',
        city: 'İstanbul',
        district: '',
        neighborhood: '',
        fullAddress: '',
        blockParcel: '',
        permitNumber: '',
        siteManagerName: '',
      });
    }
  }, [isOpen, isEditing]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
            {isEditing ? <Edit className="w-5 h-5 text-amber-500" /> : <Building2 className="w-5 h-5 text-rose-500" />}
            <span>{title}</span>
          </h3>
          <button onClick={onClose} className={textSub}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4 text-xs font-semibold">
          <div>
            <label className={`block mb-1 ${textSub}`}>Şantiye Proje Adı</label>
            <input
              type="text"
              required
              placeholder="ör: Maslak Towers Projesi"
              value={projectData.name || ''}
              onChange={(e) => setProjectData({ ...projectData, name: e.target.value })}
              className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block mb-1 ${textSub}`}>İl</label>
              <input
                type="text"
                required
                placeholder="İstanbul"
                value={projectData.city || ''}
                onChange={(e) => setProjectData({ ...projectData, city: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block mb-1 ${textSub}`}>İlçe</label>
              <input
                type="text"
                required
                placeholder="Sarıyer"
                value={projectData.district || ''}
                onChange={(e) => setProjectData({ ...projectData, district: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
            </div>
          </div>

          <div>
            <label className={`block mb-1 ${textSub}`}>Şantiye Şefi / Proje Müdürü</label>
            <input
              type="text"
              required
              placeholder="Müh. Ahmet Yılmaz"
              value={projectData.siteManagerName || ''}
              onChange={(e) => setProjectData({ ...projectData, siteManagerName: e.target.value })}
              className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block mb-1 ${textSub}`}>Ada / Parsel No</label>
              <input
                type="text"
                placeholder="Ada: 1042 / Parsel: 8"
                value={projectData.blockParcel || ''}
                onChange={(e) => setProjectData({ ...projectData, blockParcel: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block mb-1 ${textSub}`}>Yapı Ruhsat No</label>
              <input
                type="text"
                placeholder="RUH-2025/8920"
                value={projectData.permitNumber || ''}
                onChange={(e) => setProjectData({ ...projectData, permitNumber: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
            </div>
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
              className="px-5 py-2 bg-gradient-to-r from-rose-500 to-rose-600 text-white rounded-xl shadow-md shadow-rose-500/20"
            >
              {isEditing ? 'Şantiyeyi Güncelle' : 'Şantiyeyi Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
