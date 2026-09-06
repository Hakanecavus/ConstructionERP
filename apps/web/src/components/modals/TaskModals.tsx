import React, { useState, useRef } from 'react';
import { X, Plus, Edit, Check, Camera, MessageSquare, Search, Upload, Trash2, CheckCircle2, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { PartySelectDropdown } from '../common/PartySelectDropdown';
import { addWatermarkToImage } from '../../utils/watermarkUtils';

interface AddTaskModalProps {
  show?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  newTask?: any;
  taskData?: any;
  setNewTask?: (task: any) => void;
  setTaskData?: (task: any) => void;
  projects?: any[];
  personnelList?: any[];
  personnel?: any[];
  subcontractorList?: any[];
  taskPersonnelSearch?: string;
  setTaskPersonnelSearch?: (q: string) => void;
  toggleWorkerSelection?: (name: string, isEdit?: boolean) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  title?: string;
  isEditing?: boolean;
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  show,
  isOpen,
  onClose,
  onSubmit,
  newTask: customNewTask,
  taskData,
  setNewTask: customSetNewTask,
  setTaskData,
  projects = [],
  personnelList: customPersonnelList,
  personnel,
  subcontractorList = [],
  taskPersonnelSearch = '',
  setTaskPersonnelSearch = () => {},
  toggleWorkerSelection = () => {},
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  title = 'Yeni Şantiye Görevi Tanımla',
  isEditing = false,
}) => {
  const isVisible = show ?? isOpen ?? false;
  const newTask = customNewTask || taskData || {};
  const setNewTask = customSetNewTask || setTaskData || (() => {});

  React.useEffect(() => {
    if (isVisible && !isEditing && setNewTask) {
      setNewTask((prev: any) => ({
        ...prev,
        title: '',
        description: '',
        assignedWorkerNames: [],
        subcontractorName: '',
      }));
    }
  }, [isVisible, isEditing]);

  if (!isVisible) return null;
  const personnelList = customPersonnelList || personnel || [];

  const filteredPersonnel = personnelList.filter(
    (p: any) =>
      !taskPersonnelSearch ||
      (p.fullName && p.fullName.toLowerCase().includes(taskPersonnelSearch.toLowerCase())) ||
      (p.trade && p.trade.toLowerCase().includes(taskPersonnelSearch.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            {isEditing ? <Edit className="w-5 h-5 text-amber-500" /> : <Plus className="w-5 h-5 text-[#f06e5b]" />}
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
              value={newTask.projectId}
              onChange={(e) => setNewTask({ ...newTask, projectId: e.target.value })}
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

          <div>
            <label className={`block font-bold mb-1 ${textSub}`}>Görev Başlığı / İmalat Tanımı</label>
            <input
              type="text"
              required
              placeholder="Örn: A Blok 4. Kat Kolon Kalıplarının Kapatılması"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
            />
          </div>

          <div>
            <label className={`block font-bold mb-1 ${textSub}`}>Detaylı Açıklama & Notlar</label>
            <textarea
              rows={2}
              placeholder="Demir donatı kontrolü yapıldıktan sonra kapatılacaktır."
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block font-bold mb-1 ${textSub}`}>İş Planı Tarihi</label>
              <input
                type="date"
                required
                value={newTask.targetDate}
                onChange={(e) => setNewTask({ ...newTask, targetDate: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block font-bold mb-1 ${textSub}`}>Öncelik Seviyesi</label>
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 font-bold border focus:outline-none ${inputBg}`}
              >
                <option value="Normal">Normal Öncelik</option>
                <option value="Yüksek">Yüksek Öncelik</option>
              </select>
            </div>
          </div>

          <div>
            <label className={`block font-bold mb-1 ${textSub}`}>Sorumlu Kişi / Taşeron Firma</label>
            <PartySelectDropdown
              value={newTask.subcontractorName || (newTask.assignedWorkerNames && newTask.assignedWorkerNames[0]) || ''}
              onChange={(val) =>
                setNewTask({
                  ...newTask,
                  subcontractorName: val,
                  assignedWorkerNames: val ? [val] : [],
                })
              }
              subcontractors={subcontractorList}
              personnel={personnelList}
              placeholder="Sorumlu Personel veya Taşeron Firma Seçin / Ara..."
              inputBg={inputBg}
              textTitle={textTitle}
              textSub={textSub}
              isDarkMode={isDarkMode}
            />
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
              Görevi Kaydet ve Yayınla
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CompleteTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  task: any;
  completionData: { notes: string; photoUrl: string };
  setCompletionData: (data: { notes: string; photoUrl: string }) => void;
  requireCompletionPhoto?: boolean;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
}

export const CompleteTaskModal: React.FC<CompleteTaskModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  task,
  completionData,
  setCompletionData,
  requireCompletionPhoto = false,
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');

  if (!isOpen || !task) return null;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Lütfen geçerli bir görsel/fotoğraf dosyası seçin (PNG, JPG, WEBP vb.).');
      return;
    }

    setPhotoError('');
    setIsProcessingPhoto(true);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const rawDataUrl = event.target?.result as string;
        const watermarked = await addWatermarkToImage(rawDataUrl, task?.projectName, task?.title);
        setCompletionData({ ...completionData, photoUrl: watermarked });
        setIsProcessingPhoto(false);
      };
      reader.onerror = () => {
        setPhotoError('Fotoğraf okunurken bir hata oluştu.');
        setIsProcessingPhoto(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Error processing photo:', err);
      setPhotoError('Fotoğraf işlenirken hata oluştu.');
      setIsProcessingPhoto(false);
    } finally {
      e.target.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const fakeEvent = { target: { files: [file] } } as any;
      handleFileSelect(fakeEvent);
    }
  };

  const handleRemovePhoto = () => {
    setCompletionData({ ...completionData, photoUrl: '' });
    setPhotoError('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (requireCompletionPhoto && (!completionData.photoUrl || !completionData.photoUrl.trim())) {
      setPhotoError('Ayarlarda "İş Tamamlama İçin Fotoğraf Zorunluluğu" aktiftir. Lütfen tamamlamadan önce kameradan fotoğraf çekin veya bir görsel dosyası yükleyin.');
      return;
    }
    onSubmit(e);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
            <Check className="w-5 h-5 text-emerald-500" />
            <span>Saha Görevini Tamamla</span>
          </h3>
          <button onClick={onClose} className={textSub}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hidden Camera & File Inputs */}
        <input
          type="file"
          ref={cameraInputRef}
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileSelect}
        />
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
        />

        <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <div className="font-extrabold text-sm mb-0.5">{task.title}</div>
            <div className="text-[11px] opacity-80">{task.projectName}</div>
          </div>

          <div>
            <label className={`block mb-1 ${textSub}`}>Tamamlama / İmalat Notu</label>
            <textarea
              rows={3}
              required
              placeholder="Örn: Demir donatı ve kalıp kontrolleri tamamlandı, beton dökümü başarılı şekilde gerçekleşti."
              value={completionData.notes}
              onChange={(e) => setCompletionData({ ...completionData, notes: e.target.value })}
              className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={`font-bold text-xs ${textTitle} flex items-center gap-1.5`}>
                <Camera className="w-4 h-4 text-emerald-500" />
                <span>Saha Fotoğrafı / İmalat Görseli</span>
                {requireCompletionPhoto ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/10 text-rose-500 border border-rose-500/30">
                    Zorunlu *
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-slate-400">
                    (Opsiyonel)
                  </span>
                )}
              </label>
            </div>

            {requireCompletionPhoto && (
              <div className="mb-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[11px] flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
                <span>Sistem ayarlarında iş tamamlanırken saha imalat görseli yüklenmesi zorunlu kılınmıştır.</span>
              </div>
            )}

            {completionData.photoUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-emerald-500/40 bg-slate-950/40 p-2 space-y-2">
                <div className="relative h-48 w-full rounded-xl overflow-hidden group">
                  <img
                    src={completionData.photoUrl}
                    alt="Saha Görseli Önizleme"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="p-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-lg transition-transform active:scale-95 flex items-center gap-1 font-bold text-xs"
                      title="Fotoğrafı Kaldır"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Kaldır</span>
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-emerald-400 font-bold px-2">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Fotoğraf Yüklendi (Filigran Eklendi)
                  </span>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="text-xs text-indigo-400 hover:underline flex items-center gap-1 font-bold"
                  >
                    <Camera className="w-3.5 h-3.5" /> Yeniden Çek
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={`rounded-2xl border-2 border-dashed p-4 text-center transition-all ${
                  photoError
                    ? 'border-rose-500 bg-rose-500/5'
                    : isDarkMode
                    ? 'border-slate-700 bg-slate-800/40 hover:border-emerald-500/50 hover:bg-slate-800/80'
                    : 'border-slate-300 bg-slate-50 hover:border-emerald-500/50 hover:bg-slate-100'
                }`}
              >
                {isProcessingPhoto ? (
                  <div className="py-6 flex flex-col items-center justify-center gap-2">
                    <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs text-emerald-500 font-bold">Fotoğraf işleniyor ve filigran ekleniyor...</span>
                  </div>
                ) : (
                  <div className="space-y-3 py-2">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className={`font-bold text-xs ${textTitle}`}>
                        Cihazdan Fotoğraf Çekin veya Görsel Yükleyin
                      </div>
                      <div className={`text-[11px] mt-0.5 ${textSub}`}>
                        Akıllı telefon veya tabletinizin kamerasını açabilir ya da cihaz galerisinden seçim yapabilirsiniz.
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => cameraInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Kameradan Çek</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className={`px-3.5 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 active:scale-95 transition-transform ${
                          isDarkMode
                            ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Upload className="w-4 h-4 text-indigo-500" />
                        <span>Galeriden / Cihazdan Seç</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {photoError && (
              <div className="mt-2 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] flex items-center gap-1.5 font-bold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{photoError}</span>
              </div>
            )}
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
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white font-bold rounded-xl shadow-md shadow-emerald-500/20"
            >
              İşi Tamamlandı Olarak İşaretle
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface AddArchitectNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  task: any;
  architectNoteInput: string;
  setArchitectNoteInput: (val: string) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
}

export const AddArchitectNoteModal: React.FC<AddArchitectNoteModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  task,
  architectNoteInput,
  setArchitectNoteInput,
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
}) => {
  if (!isOpen || !task) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
            <MessageSquare className="w-5 h-5 text-amber-500" />
            <span>Mimar / Mühendis Revizyon Notu Ekle</span>
          </h3>
          <button onClick={onClose} className={textSub}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4 text-xs font-semibold">
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <div className="font-extrabold text-sm mb-0.5">{task.title}</div>
            <div className="text-[11px] opacity-80">{task.projectName}</div>
          </div>

          <div>
            <label className={`block mb-1 ${textSub}`}>Revizyon / İmalat Notu</label>
            <textarea
              rows={3}
              required
              placeholder="Örn: Paftaya uygun olarak aks ölçüleri tekrar kontrol edilmeli ve paspayı takozları yerleştirilmelidir."
              value={architectNoteInput}
              onChange={(e) => setArchitectNoteInput(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
            />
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
              className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:opacity-95 text-white font-bold rounded-xl shadow-md shadow-amber-500/20"
            >
              Revizyon Notunu Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
