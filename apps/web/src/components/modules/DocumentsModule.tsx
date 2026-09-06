'use client';

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Filter,
  X,
  Printer,
  FileSpreadsheet,
  Download,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Folder,
  Layers,
  FileCode,
  ShieldCheck,
  Edit,
  Trash2,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { exportToCSV, exportToPDFPrint } from '../../utils/exportUtils';
import { getTodayIsoString } from '../../utils/dateUtils';
import { CustomRole, hasPermission } from '../../types/rbac';
import { AlertModal } from '../modals/AlertModal';

export interface ProjectDocument {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  category: 'MİMARİ' | 'STATİK' | 'MEKANİK_ELEKTRİK' | 'RUHSAT_RESMİ';
  version: string;
  isValidForSite: boolean;
  fileType: 'PDF' | 'DWG' | 'DOCX' | 'ZIP';
  fileSize: string;
  uploaderName: string;
  uploadDate: string;
  notes?: string;
  fileUrl?: string;
  isCancelled?: boolean;
}

interface DocumentsModuleProps {
  currentUserRole?: string;
  customRoles?: CustomRole[];
  documents?: ProjectDocument[];
  projects?: any[];
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  handleAddDocument?: (doc: ProjectDocument) => void;
  handleUpdateDocument?: (doc: ProjectDocument) => void;
  handleSoftDeleteDocument?: (id: string) => void;
  handleRestoreDocument?: (id: string) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeGreen?: string;
}

const INITIAL_DOCUMENTS: ProjectDocument[] = [];

export const DocumentsModule: React.FC<DocumentsModuleProps> = ({
  documents: propDocuments = [],
  projects = [],
  selectedProjectId = 'ALL',
  activeSelectedProjectName = 'Tüm Projeler',
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  handleAddDocument = () => {},
  handleUpdateDocument = () => {},
  handleSoftDeleteDocument = () => {},
  handleRestoreDocument = () => {},
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  badgeGreen = 'bg-emerald-500/20 text-emerald-400',
}) => {
  const [localDocs, setLocalDocs] = useState<ProjectDocument[]>(() => {
    if (propDocuments && propDocuments.length > 0) return propDocuments;
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_documents');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [];
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_documents', JSON.stringify(localDocs));
    }
  }, [localDocs]);

  const [alertModalConfig, setAlertModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    variant?: 'warning' | 'error' | 'info' | 'success';
  }>({
    isOpen: false,
    title: '',
    message: '',
    variant: 'warning',
  });

  const [subTab, setSubTab] = useState<'ALL' | 'MİMARİ' | 'STATİK' | 'MEKANİK_ELEKTRİK' | 'RUHSAT_RESMİ'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCancelled, setShowCancelled] = useState(false);

  const [showAddDocModal, setShowAddDocModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState<ProjectDocument | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [newDoc, setNewDoc] = useState<Partial<ProjectDocument>>({
    projectId: projects[0]?.id || 'proj-1',
    title: '',
    category: 'MİMARİ',
    version: 'Rev 0',
    isValidForSite: true,
    fileType: 'PDF',
    fileSize: '4.5 MB',
    uploaderName: 'Ahmet Yılmaz (Şantiye Mimarı)',
    uploadDate: '2026-08-31',
    notes: '',
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const fileNameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
      const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF';
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
      
      let detectedType: 'PDF' | 'DWG' | 'DOCX' | 'ZIP' = 'PDF';
      if (ext === 'DWG') detectedType = 'DWG';
      else if (ext === 'DOCX' || ext === 'DOC') detectedType = 'DOCX';
      else if (ext === 'ZIP' || ext === 'RAR') detectedType = 'ZIP';

      setNewDoc((prev) => ({
        ...prev,
        title: prev.title || fileNameWithoutExt,
        fileSize: sizeMB,
        fileType: detectedType,
        fileUrl: URL.createObjectURL(file),
      }));
    }
  };

  const filteredDocs = localDocs.filter((doc) => {
    const matchCancelled = showCancelled ? true : !doc.isCancelled;
    const matchProject = selectedProjectId === 'ALL' || doc.projectId === selectedProjectId;
    const matchCategory = subTab === 'ALL' || doc.category === subTab;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      doc.title.toLowerCase().includes(q) ||
      doc.uploaderName.toLowerCase().includes(q) ||
      doc.version.toLowerCase().includes(q);

    return matchCancelled && matchProject && matchCategory && matchQuery;
  });

  const getUploaderName = () => {
    if (typeof window !== 'undefined') {
      try {
        const u = localStorage.getItem('user');
        if (u) {
          const parsed = JSON.parse(u);
          return (parsed.name || parsed.fullName || parsed.username || 'Hakan Emre Çavuş') + ' (Şantiye Mimarı)';
        }
      } catch (e) {}
    }
    return 'Hakan Emre Çavuş (Şantiye Mimarı)';
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoc.title) return;

    if (!selectedFile && !newDoc.fileUrl) {
      setAlertModalConfig({
        isOpen: true,
        title: 'Dosya Yükleme Zorunludur',
        message: 'Ek dosya eklenmeden pafta/doküman kaydı oluşturulamaz. Lütfen "Dosya Yükleme Alanı" üzerinden pafta veya doküman dosyanızı bilgisayarınızdan seçiniz.',
        variant: 'warning',
      });
      return;
    }

    const uploader = getUploaderName();
    const targetProj = projects.find((p) => p.id === newDoc.projectId) || projects[0] || { id: 'proj-1', name: 'Maslak Towers Projesi' };

    if (editingDoc) {
      const updated: ProjectDocument = {
        ...editingDoc,
        projectId: targetProj.id,
        projectName: targetProj.name,
        title: newDoc.title || editingDoc.title,
        category: (newDoc.category as any) || editingDoc.category,
        version: newDoc.version || editingDoc.version,
        isValidForSite: Boolean(newDoc.isValidForSite),
        fileType: (newDoc.fileType as any) || editingDoc.fileType,
        notes: newDoc.notes || editingDoc.notes,
        fileUrl: newDoc.fileUrl || editingDoc.fileUrl,
        fileSize: newDoc.fileSize || editingDoc.fileSize,
      };
      setLocalDocs((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      handleUpdateDocument(updated);
      setEditingDoc(null);
    } else {
      const created: ProjectDocument = {
        id: `doc-${Date.now()}`,
        projectId: targetProj.id,
        projectName: targetProj.name,
        title: newDoc.title,
        category: (newDoc.category as any) || 'MİMARİ',
        version: newDoc.version || 'Rev 0',
        isValidForSite: newDoc.isValidForSite !== undefined ? newDoc.isValidForSite : true,
        fileType: (newDoc.fileType as any) || 'PDF',
        fileSize: newDoc.fileSize || (selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : '3.2 MB'),
        uploaderName: uploader,
        uploadDate: getTodayIsoString(),
        notes: newDoc.notes || 'Saha uygulaması için sisteme yüklendi.',
        fileUrl: newDoc.fileUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        isCancelled: false,
      };
      setLocalDocs((prev) => [created, ...prev]);
      handleAddDocument(created);
    }
    setShowAddDocModal(false);
  };

  const openEditModal = (doc: ProjectDocument) => {
    setEditingDoc(doc);
    setNewDoc({
      projectId: doc.projectId,
      title: doc.title,
      category: doc.category,
      version: doc.version,
      isValidForSite: doc.isValidForSite,
      fileType: doc.fileType,
      fileSize: doc.fileSize,
      uploaderName: doc.uploaderName,
      uploadDate: doc.uploadDate,
      notes: doc.notes,
    });
    setShowAddDocModal(true);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Şantiye', 'Pafta / Doküman Adı', 'Kategori', 'Versiyon', 'Saha Geçerliliği', 'Format', 'Yükleyen', 'Tarih'];
    const rows = filteredDocs.map((d) => [
      d.projectName,
      d.title,
      d.category,
      d.version,
      d.isValidForSite ? 'Saha Onaylı (Geçerli)' : 'Revize Edildi (Eski)',
      d.fileType,
      d.uploaderName,
      d.uploadDate,
    ]);
    exportToCSV('Proje_Pafta_Dokuman_Listesi', headers, rows);
  };

  // Export PDF
  const handleExportPDF = () => {
    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Şantiye</th>
            <th>Doküman / Pafta Adı</th>
            <th>Kategori</th>
            <th>Versiyon</th>
            <th>Geçerlilik</th>
            <th>Yükleyen</th>
            <th>Tarih</th>
          </tr>
        </thead>
        <tbody>
          ${filteredDocs
            .map(
              (d) => `
            <tr>
              <td>${d.projectName}</td>
              <td><b>${d.title}</b></td>
              <td>${d.category}</td>
              <td>${d.version}</td>
              <td><b style="color: ${d.isValidForSite ? '#059669' : '#dc2626'};">${d.isValidForSite ? '✅ SAHA ONAYLI' : 'Eski Revizyon'}</b></td>
              <td>${d.uploaderName}</td>
              <td>${d.uploadDate}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `;
    exportToPDFPrint('Şantiye Pafta & Doküman Arşivi Raporu', htmlTable);
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* MODULE HEADER */}
      <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <Folder className="w-5 h-5 text-indigo-500" />
            <span>Proje Pafta & Doküman Yönetimi (EDMS)</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            {selectedProjectId === 'ALL'
              ? 'Tüm şantiyelere ait mimari, statik, mekanik paftalar, revizyon geçmişi ve saha onaylı belgeler.'
              : `${activeSelectedProjectName || 'Seçili Şantiye'} şantiyesine ait onaylı pafta ve evrak arşivi.`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {hasPermission(currentUserRole || '', 'documents:upload', customRoles) && (
            <button
              onClick={() => {
                setEditingDoc(null);
                setSelectedFile(null);
                setNewDoc({
                  projectId: projects[0]?.id || 'proj-1',
                  title: '',
                  category: 'MİMARİ',
                  version: 'Rev 0',
                  isValidForSite: true,
                  fileType: 'PDF',
                  fileSize: '',
                  fileUrl: '',
                  uploaderName: getUploaderName(),
                  uploadDate: getTodayIsoString(),
                  notes: '',
                });
                setShowAddDocModal(true);
              }}
              className="px-3.5 py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Pafta / Doküman Yükle</span>
            </button>
          )}

          <div className="flex items-center gap-1">
            <button
              onClick={handleExportCSV}
              className={`p-2 rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
              }`}
              title="Excel (.csv) Olarak İndir"
            >
              <FileSpreadsheet className="w-4 h-4" />
            </button>

            <button
              onClick={handleExportPDF}
              className={`p-2 rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-rose-400 hover:bg-slate-700' : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
              }`}
              title="PDF / Yazdır"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* CATEGORY NAV TABS */}
      <div className={`px-6 pt-4 border-b flex items-center justify-between gap-6 overflow-x-auto ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="flex items-center gap-4 whitespace-nowrap">
          <button
            onClick={() => setSubTab('ALL')}
            className={`pb-3 text-xs font-black flex items-center gap-1.5 transition-all border-b-2 ${
              subTab === 'ALL' ? 'border-indigo-500 text-indigo-500' : `border-transparent ${textSub} hover:${textTitle}`
            }`}
          >
            <Folder className="w-4 h-4" />
            <span>Tüm Dokümanlar</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
              {localDocs.filter((d) => !d.isCancelled).length}
            </span>
          </button>

          <button
            onClick={() => setSubTab('MİMARİ')}
            className={`pb-3 text-xs font-black flex items-center gap-1.5 transition-all border-b-2 ${
              subTab === 'MİMARİ' ? 'border-indigo-500 text-indigo-500' : `border-transparent ${textSub} hover:${textTitle}`
            }`}
          >
            <span>📐 Mimari Paftalar</span>
          </button>

          <button
            onClick={() => setSubTab('STATİK')}
            className={`pb-3 text-xs font-black flex items-center gap-1.5 transition-all border-b-2 ${
              subTab === 'STATİK' ? 'border-indigo-500 text-indigo-500' : `border-transparent ${textSub} hover:${textTitle}`
            }`}
          >
            <span>🏗️ Statik Projeler</span>
          </button>

          <button
            onClick={() => setSubTab('MEKANİK_ELEKTRİK')}
            className={`pb-3 text-xs font-black flex items-center gap-1.5 transition-all border-b-2 ${
              subTab === 'MEKANİK_ELEKTRİK' ? 'border-indigo-500 text-indigo-500' : `border-transparent ${textSub} hover:${textTitle}`
            }`}
          >
            <span>⚡ Mekanik & Elektrik</span>
          </button>

          <button
            onClick={() => setSubTab('RUHSAT_RESMİ')}
            className={`pb-3 text-xs font-black flex items-center gap-1.5 transition-all border-b-2 ${
              subTab === 'RUHSAT_RESMİ' ? 'border-indigo-500 text-indigo-500' : `border-transparent ${textSub} hover:${textTitle}`
            }`}
          >
            <span>📜 Ruhsat & Resmi Belgeler</span>
          </button>
        </div>

        <button
          onClick={() => setShowCancelled(!showCancelled)}
          className={`mb-3 text-[11px] font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 shrink-0 transition-all ${
            showCancelled
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              : isDarkMode
              ? 'border-slate-700 text-slate-400 hover:text-slate-200'
              : 'border-slate-300 text-slate-600 hover:text-slate-900'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{showCancelled ? 'Silinenleri Gizle' : 'Silinenleri Göster'}</span>
        </button>
      </div>

      {/* SEARCH TOOLBAR */}
      <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full md:w-96">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Pafta adı, revizyon (Rev 1) veya yükleyen kişi ile ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* DOCUMENTS GRID LIST */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 font-semibold text-xs">
            Aramanıza uygun pafta veya doküman bulunamadı.
          </div>
        ) : (
          filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 transition-all ${
                doc.isCancelled
                  ? 'opacity-40 bg-rose-500/5 border-rose-500/20'
                  : isDarkMode
                  ? 'border-slate-800 bg-slate-900/50 hover:border-indigo-500/40 hover:bg-slate-800/60'
                  : 'border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-slate-100'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 text-[10px] font-black">
                      {doc.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-500/10 text-slate-500 dark:text-slate-400 font-mono text-[10px] font-extrabold border border-slate-500/20">
                      {doc.version}
                    </span>
                  </div>

                  {doc.isValidForSite ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-black flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-500" />
                      <span>SAHA ONAYLI</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                      Eski Revizyon
                    </span>
                  )}
                </div>

                <div>
                  <h4 className={`font-extrabold text-sm ${textTitle} ${doc.isCancelled ? 'line-through' : ''}`}>
                    {doc.title}
                  </h4>
                  <div className="text-[11px] text-slate-400 font-medium">{doc.projectName}</div>
                </div>

                {doc.notes && (
                  <p className={`text-xs p-2.5 rounded-xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/70 text-slate-300' : 'border-slate-200 bg-white text-slate-700'} italic`}>
                    "{doc.notes}"
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800/40 flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <div className={`font-bold ${textTitle} text-[11px]`}>👤 {doc.uploaderName}</div>
                  <div className="text-[10px] font-mono text-slate-400">📅 {doc.uploadDate} • {doc.fileSize} ({doc.fileType})</div>
                </div>

                <div className="flex items-center gap-1">
                  {!doc.isCancelled && (
                    <button
                      onClick={() => openEditModal(doc)}
                      className={`p-1.5 rounded-xl border transition-colors ${
                        isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700' : 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                      }`}
                      title="Pafta Bilgilerini Düzenle"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}

                  <a
                    href={doc.fileUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className={`p-1.5 rounded-xl border transition-colors ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-indigo-400 hover:bg-slate-700' : 'bg-indigo-50 border-indigo-300 text-indigo-700 hover:bg-indigo-100'
                    }`}
                    title="İndir / Görüntüle"
                  >
                    <Download className="w-4 h-4" />
                  </a>

                  {doc.isCancelled ? (
                    <button
                      onClick={() => handleRestoreDocument(doc.id)}
                      className="p-1.5 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                      title="Geri Yükle"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSoftDeleteDocument(doc.id)}
                      className="p-1.5 rounded-xl border bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
                      title="Sil (Soft Delete)"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* POPUP MODAL: YENİ PAFTA / DOKÜMAN YÜKLE */}
      {showAddDocModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>
                {editingDoc ? '✏️ Pafta / Doküman Bilgisini Düzenle' : '📂 Yeni Pafta & Doküman Yükle'}
              </h3>
              <button onClick={() => setShowAddDocModal(false)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs font-semibold max-h-[80vh] overflow-y-auto">
              {/* FILE UPLOAD DROPZONE */}
              <div>
                <label className={`block mb-1.5 font-bold ${textSub}`}>
                  Dosya Yükleme Alanı (Pafta / Doküman) <span className="text-rose-500 font-extrabold">* (Zorunlu)</span>
                </label>
                <input
                  type="file"
                  id="documentFileInput"
                  onChange={handleFileChange}
                  accept=".pdf,.dwg,.docx,.doc,.zip,.rar,.png,.jpg,.jpeg,.xlsx"
                  className="hidden"
                />
                
                {selectedFile || newDoc.fileUrl ? (
                  <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                    isDarkMode ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  }`}>
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                        <FileCode className="w-5 h-5" />
                      </div>
                      <div className="truncate">
                        <div className="font-extrabold text-xs truncate">
                          {selectedFile ? selectedFile.name : (newDoc.title || 'Seçili Dosya')}
                        </div>
                        <div className="text-[10px] opacity-80 font-mono font-bold mt-0.5">
                          {newDoc.fileSize || '3.5 MB'} • Format: {newDoc.fileType}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setNewDoc({ ...newDoc, fileSize: '', fileUrl: '' });
                      }}
                      className="p-1.5 rounded-xl border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-500 transition-colors shrink-0"
                      title="Dosyayı Değiştir / Kaldır"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="documentFileInput"
                    className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                      isDarkMode
                        ? 'border-indigo-500/40 bg-indigo-500/5 hover:bg-indigo-500/10 hover:border-indigo-500/60'
                        : 'border-indigo-300 bg-indigo-50/50 hover:bg-indigo-100/60 hover:border-indigo-400'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 mb-2">
                      <Upload className="w-6 h-6 animate-bounce" />
                    </div>
                    <span className={`text-xs font-black ${textTitle}`}>📁 Bilgisayardan Dosya Seçin veya Sürükleyin</span>
                    <span className="text-[10px] text-slate-400 font-semibold mt-1 text-center">
                      Desteklenen formatlar: PDF, DWG, DOCX, ZIP, PNG (Maks. 50MB)
                    </span>
                  </label>
                )}
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Şantiye Seçin</label>
                <select
                  value={newDoc.projectId}
                  onChange={(e) => setNewDoc({ ...newDoc, projectId: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Pafta / Doküman Adı</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: A Blok Kalıp & Donatı Detay Paftası"
                  value={newDoc.title}
                  onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Doküman Kategorisi</label>
                  <select
                    value={newDoc.category}
                    onChange={(e) => setNewDoc({ ...newDoc, category: e.target.value as any })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="MİMARİ">📐 Mimari Paftalar</option>
                    <option value="STATİK">🏗️ Statik Projeler</option>
                    <option value="MEKANİK_ELEKTRİK">⚡ Mekanik & Elektrik</option>
                    <option value="RUHSAT_RESMİ">📜 Ruhsat & Resmi Belgeler</option>
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Versiyon No</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Rev 1 veya Rev 2"
                    value={newDoc.version}
                    onChange={(e) => setNewDoc({ ...newDoc, version: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Dosya Formatı</label>
                  <select
                    value={newDoc.fileType}
                    onChange={(e) => setNewDoc({ ...newDoc, fileType: e.target.value as any })}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  >
                    <option value="PDF">PDF Dokümanı</option>
                    <option value="DWG">DWG Çizim Dosyası</option>
                    <option value="DOCX">Word Evrakı</option>
                    <option value="ZIP">ZIP Arşivi</option>
                  </select>
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Tahmini Dosya Boyutu</label>
                  <input
                    type="text"
                    placeholder="Örn: 8.4 MB"
                    value={newDoc.fileSize}
                    onChange={(e) => setNewDoc({ ...newDoc, fileSize: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Revizyon / Uygulama Notları</label>
                <textarea
                  rows={2}
                  placeholder="Paftadaki değişiklikler ve saha uygulama direktifleri..."
                  value={newDoc.notes}
                  onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                />
              </div>

              <div className={`p-3 rounded-2xl border ${newDoc.isValidForSite ? 'border-emerald-500/40 bg-emerald-500/10' : isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'}`}>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(newDoc.isValidForSite)}
                    onChange={(e) => setNewDoc({ ...newDoc, isValidForSite: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded accent-emerald-600 cursor-pointer"
                  />
                  <div>
                    <div className="font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 text-xs">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Saha Geçerli / Onaylı Paftası Olarak İşaretle</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium">Sahadaki ustalar bu paftayı referans alacaktır.</p>
                  </div>
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddDocModal(false)} className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-extrabold shadow-md">
                  {editingDoc ? 'Güncellemeyi Kaydet' : 'Dokümanı Yükle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AlertModal
        isOpen={alertModalConfig.isOpen}
        onClose={() => setAlertModalConfig((prev) => ({ ...prev, isOpen: false }))}
        title={alertModalConfig.title}
        message={alertModalConfig.message}
        variant={alertModalConfig.variant}
        isDarkMode={isDarkMode}
      />
    </div>
  );
};
