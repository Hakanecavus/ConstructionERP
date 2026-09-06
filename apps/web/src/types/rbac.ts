export interface PermissionDefinition {
  key: string;
  name: string;
  category: string;
  description: string;
}

export interface CustomRole {
  id: string;
  name: string;
  description: string;
  permissions: string[]; // List of permission keys granted to this role
  icon?: string; // Emoji icon for role badge, e.g. 🛒, 👑, 🏗️
  isSystemRole?: boolean;
}

export const ALL_PERMISSIONS: PermissionDefinition[] = [
  // 0. DASHBOARD & GENEL EKRAN
  { key: 'page:dashboard', name: 'Genel Dashboard Sayfasına Erişim', category: '📊 Yönetim Dashboard', description: 'Ana yönetim paneli ve canlı istatistikleri görme.' },

  // 1. SATINALMA & İHALELER (PROCUREMENT)
  { key: 'page:procurement', name: 'Satınalma Sayfasına Erişim', category: '🛒 Satınalma & İhaleler', description: 'Satınalma ihale listesini ve teklifleri görüntüleme.' },
  { key: 'procurement:po_manage', name: 'Satınalma Siparişi (PO) Oluşturma & Yönetme', category: '🛒 Satınalma & İhaleler', description: 'Yeni PO siparişi bağlama ve PO formlarını yazdırma yetkisi.' },
  { key: 'procurement:rfq_manage', name: 'İhale & Teklif Toplama (RFQ) Yönetimi', category: '🛒 Satınalma & İhaleler', description: 'Saha taleplerinden yeni satınalma ihalesi (RFQ) oluşturma.' },
  { key: 'procurement:delivery_slip_manage', name: 'İrsaliye ile Mal Teslim Alma & Stoğa Alma', category: '🛒 Satınalma & İhaleler', description: 'Sahada kantar teslimatını alma ve malzeme stoğuna ekleme yetkisi.' },
  { key: 'procurement:invoice_match_manage', name: 'Tedarikçi e-Faturası Girme & 3-Way Eşleştirme', category: '🛒 Satınalma & İhaleler', description: 'Tedarikçi e-faturası işleme ve 3-Way Matching çapraz kontrol yetkisi.' },
  { key: 'procurement:create_rfq', name: 'Yeni İhale Başlatma', category: '🛒 Satınalma & İhaleler', description: 'Saha taleplerinden yeni satınalma ihalesi (RFQ) oluşturma.' },
  { key: 'procurement:add_bid', name: 'Tedarikçi Teklifi Girme', category: '🛒 Satınalma & İhaleler', description: 'Gelen tedarikçi birim fiyat tekliflerini matrise ekleme.' },
  { key: 'procurement:award', name: 'Teklif Onaylama & İhale Verme', category: '🛒 Satınalma & İhaleler', description: 'Kazanan tedarikçiyi onaylama ve Satınalma Siparişi (PO) çıkarma.' },
  { key: 'procurement:delete_rfq', name: 'İhale Silme', category: '🛒 Satınalma & İhaleler', description: 'Satınalma ihale paketini silme yetkisi.' },

  // 2. MALZEME TALEPLERİ (MATERIALS)
  { key: 'page:materials', name: 'Malzeme Talepleri Sayfasına Erişim', category: '📦 Stok & Malzeme', description: 'Şantiye malzeme talepleri modülüne giriş.' },
  { key: 'materials:create', name: 'Malzeme Talebi Oluşturma', category: '📦 Stok & Malzeme', description: 'Sahadan yeni malzeme rekişisyonu açma.' },
  { key: 'materials:approve', name: 'Malzeme Talebi Onaylama / Reddetme', category: '📦 Stok & Malzeme', description: 'Gelen malzeme taleplerini inceleyip onaylama veya reddetme.' },
  { key: 'materials:cancel_approved', name: 'Onaylanmış Malzeme Talebini İptal Etme Yetkisi', category: '📦 Stok & Malzeme', description: 'Onaylanmış şantiye malzeme taleplerini iptal etme yetkisi.' },

  // 2.1. DEPO STOK & KALEM KATALOĞU (INVENTORY)
  { key: 'page:inventory', name: 'Depo Stok & Kalem Kataloğu Sayfasına Erişim', category: '📦 Stok & Malzeme', description: 'Master satınalma kalem kataloğu ve depo stok modülüne erişim.' },
  { key: 'inventory:catalog_manage', name: 'Malzeme Kalem Kataloğu Tanımlama', category: '📦 Stok & Malzeme', description: 'Master satınalma kalem kataloğuna yeni malzeme ürünü ekleme ve düzenleme.' },
  { key: 'inventory:audit_create', name: 'Şantiye Stok Sayımı Yapma', category: '📦 Stok & Malzeme', description: 'Günlük veya haftalık fiziki saha stok sayım fişi kaydetme.' },

  // 2.2. TEDARİKÇİ ANA VERİLERİ & CARİ YÖNETİMİ (SUPPLIERS)
  { key: 'page:suppliers', name: 'Tedarikçi Ana Verileri & Cari Yönetim Sayfasına Erişim', category: '🏢 Tedarikçi & Cari Yönetimi', description: 'Tedarikçi firma kartları, vergi dairesi/no ve borç/alacak cari hesap dökümü.' },
  { key: 'suppliers:manage', name: 'Tedarikçi Kartı Tanımlama & Düzenleme', category: '🏢 Tedarikçi & Cari Yönetimi', description: 'Yeni tedarikçi firması ekleme ve vergi/iletişim bilgilerini güncelleme.' },
  { key: 'suppliers:ledger', name: 'Tedarikçi Cari Ekstre & Ödeme İşleme', category: '🏢 Tedarikçi & Cari Yönetimi', description: 'Tedarikçi cari hesap borç/alacak ekstresi ve ödeme dekontu işleme.' },

  // 3. KALİTE KONTROL & PUNCH LIST (QUALITY)
  { key: 'page:quality', name: 'Kalite & Punch List Sayfasına Erişim', category: '📋 Kalite Kontrol & Punch List', description: 'Kalite onay formları ve kusur listesini görme.' },
  { key: 'quality:create_punch', name: 'Kusur / Eksik Ekleme (Punch)', category: '📋 Kalite Kontrol & Punch List', description: 'Fotoğraflı imalat hatası kaydı oluşturma ve taşerona atama.' },
  { key: 'quality:resolve_punch', name: 'Kusur Giderildi Bildirimi', category: '📋 Kalite Kontrol & Punch List', description: 'Taşeron veya saha ekibinin kusuru giderildi olarak bildirmesi.' },
  { key: 'quality:verify_punch', name: 'Kusur Onaylama / Kapatma', category: '📋 Kalite Kontrol & Punch List', description: 'Taşeronun giderdiği kusuru kontrol edip onaylama/kapatma.' },
  { key: 'quality:delete_punch', name: 'Kusur Kaydı Silme', category: '📋 Kalite Kontrol & Punch List', description: 'Hatalı veya iptal edilen kusur kaydını silme.' },
  { key: 'quality:create_checklist', name: 'İmalat Onay Formu Oluşturma', category: '📋 Kalite Kontrol & Punch List', description: 'Donatı/Kalıp döküm kontrol formu açma.' },
  { key: 'quality:approve_checklist', name: 'Döküm İzni Onaylama', category: '📋 Kalite Kontrol & Punch List', description: 'İmalata beton döküm izni verme/revizyon isteme.' },

  // 4. SAHA GÖREV & İŞ PLANLAMA (TASKS)
  { key: 'page:tasks', name: 'Saha Görevleri Sayfasına Erişim', category: '📌 Saha Görev & İş Planlama', description: 'Günlük imalat ve taşeron iş planını görme.' },
  { key: 'tasks:create', name: 'Görev / İş Ekleme', category: '📌 Saha Görev & İş Planlama', description: 'Yeni imalat görevi planlama.' },
  { key: 'tasks:complete', name: 'Görev Tamamlama & İşaretleme', category: '📌 Saha Görev & İş Planlama', description: 'Sahadaki işi tamamlandı olarak işaretleme.' },
  { key: 'tasks:architect_note', name: 'Mimar & Mühendis Revizyon Notu Ekleme', category: '📌 Saha Görev & İş Planlama', description: 'Sahadaki göreve mimari/mühendislik revizyon notu ekleme yetkisi.' },
  { key: 'tasks:edit', name: 'Saha Görevi Düzenleme', category: '📌 Saha Görev & İş Planlama', description: 'Planlanan saha görevinin detay ve tarihlerini güncelleme.' },
  { key: 'tasks:delete', name: 'Saha Görevi Silme', category: '📌 Saha Görev & İş Planlama', description: 'Saha görev kaydını silme veya arşivleme.' },

  // 5. İSG & SAHA DENETİMİ (HSE)
  { key: 'page:hse', name: 'İSG Sayfasına Erişim', category: '🤿 İSG & Denetim', description: 'İSG denetim ve KKD zimmet listesini görme.' },
  { key: 'hse:create_inspection', name: 'İSG İhlal / Risk Kaydı Ekleme', category: '🤿 İSG & Denetim', description: 'Saha uygunsuzluk fotoğrafı ve tehlike kaydı açma.' },
  { key: 'hse:resolve', name: 'Şantiye Şefi İhlal Düzeltme', category: '🤿 İSG & Denetim', description: 'İhlali düzelttim açıklaması girme.' },
  { key: 'hse:reopen', name: 'İSG Uzmanı Tekrar Açma / Kapatma', category: '🤿 İSG & Denetim', description: 'İhlal kontrolünü tamamlayıp tekrar açma veya onaylayıp kapatma.' },

  // 6. GANTT İŞ PROGRAMI (GANTT)
  { key: 'page:gantt', name: 'Gantt Şemasına Erişim', category: '📅 Gantt & CPM İş Programı', description: 'Gantt takvimi ve CPM kritik yol görünümü.' },
  { key: 'gantt:edit', name: 'Gantt İş Tarihlerini Sürükleme / Düzenleme', category: '📅 Gantt & CPM İş Programı', description: 'Çizelgede iş günlerini kaydırma ve dikey sıralama.' },

  // 7. TAŞERON & HAKEDİŞ (SUBCONTRACTORS)
  { key: 'page:subcontractors', name: 'Taşeron & Hakediş Sayfasına Erişim', category: '👷 Taşeron & Hakediş', description: 'Taşeron sözleşmeleri ve hakediş cetvelleri.' },
  { key: 'subcontractors:create_contract', name: 'Sözleşme Oluşturma', category: '👷 Taşeron & Hakediş', description: 'Yeni taşeron birim fiyatlı sözleşmesi tanımlama.' },
  { key: 'subcontractors:approve_payment', name: 'Hakediş Onaylama', category: '👷 Taşeron & Hakediş', description: 'Taşeron imalat hakedişini onaylama ve ödemeye sevk etme.' },

  // 8. MAKİNE & EKİPMAN (EQUIPMENT)
  { key: 'page:equipment', name: 'Ekipman Parkı Sayfasına Erişim', category: '🚜 Makine & Ekipman', description: 'İş makinesi ve kiralık araç parkı.' },
  { key: 'equipment:edit', name: 'Çalışma Saati & Bakım Girişi', category: '🚜 Makine & Ekipman', description: 'Sayaç güncelleme ve servis bakımı işleme.' },

  // 9. PAFTA & DOKÜMANLAR (DOCUMENTS)
  { key: 'page:documents', name: 'Pafta & Doküman Sayfasına Erişim', category: '📂 Pafta & EDMS Dokümanlar', description: 'Proje paftaları ve resmi belgeler.' },
  { key: 'documents:upload', name: 'Pafta / Doküman Yükleme & Revizyon', category: '📂 Pafta & EDMS Dokümanlar', description: 'Yeni revizyon paftası yükleme ve saha onayı verme.' },

  // 10. DİĞER SAHA MODÜLLERİ
  { key: 'page:quantities', name: 'Saha Metraj Girişi Sayfası', category: '📐 Metraj & İmalat', description: 'Metraj ve hakediş girişleri.' },
  { key: 'page:concrete', name: 'Beton Fişleri Sayfası', category: '🚛 Beton & Döküm', description: 'Beton döküm fişleri ve santral irsaliyeleri.' },
  { key: 'page:daily', name: 'Şantiye Günlük Rapor Sayfası', category: '📄 Günlük Rapor', description: 'Günlük şantiye raporları.' },
  { key: 'page:personnel', name: 'Personel & Puantaj Sayfası', category: '👥 Personel', description: 'Saha çalışanları ve puantaj cetveli.' },

  // 11. YÖNETİM & BÜTÇE
  { key: 'page:projects', name: 'Şantiyeler & Bütçe Sayfası', category: '🏢 Yönetim & Bütçe', description: 'Proje oluşturma ve mali bütçe.' },
  { key: 'page:settings', name: 'Sistem & Yetki Ayarları Sayfası', category: '⚙️ Ayarlar', description: 'Rol yetki matrisi ve kullanıcı yönetimi.' },
];

export const INITIAL_CUSTOM_ROLES: CustomRole[] = [
  {
    id: 'SYSTEM_ADMIN',
    name: 'Sistem Yöneticisi (IT Admin)',
    description: 'Sistemdeki tüm modüllere, sayfalara ve aksiyonlara sınırsız erişim yetkisi.',
    permissions: ALL_PERMISSIONS.map((p) => p.key),
    icon: '👑',
    isSystemRole: true,
  },
  {
    id: 'role-site-manager',
    name: 'Şantiye Şefi',
    description: 'Tüm saha operasyonlarını, puantajları ve taşeron hakedişlerini yönetebilir.',
    permissions: ALL_PERMISSIONS.filter((p) => p.key !== 'procurement:award' && p.key !== 'page:settings' && p.key !== 'page:projects' && p.key !== 'tasks:architect_note').map((p) => p.key),
    icon: '👷',
    isSystemRole: false,
  },
  {
    id: 'role-purchasing-manager',
    name: 'Satınalma Müdürü',
    description: 'Satınalma ihaleleri başlatabilir, teklif ekleyebilir ve en uygun teklifi onaylayıp ihaleyi verebilir.',
    permissions: [
      'page:dashboard',
      'page:procurement',
      'procurement:po_manage',
      'procurement:rfq_manage',
      'procurement:delivery_slip_manage',
      'procurement:invoice_match_manage',
      'procurement:create_rfq',
      'procurement:add_bid',
      'procurement:award',
      'procurement:delete_rfq',
      'page:materials',
      'materials:create',
      'materials:approve',
      'page:subcontractors',
      'subcontractors:approve_payment',
    ],
    icon: '🛒',
    isSystemRole: false,
  },
  {
    id: 'role-architect',
    name: 'Şantiye Mimarı',
    description: 'Mimari paftaları inceleyebilir, görev tamamlama notları ve kalite onayları verebilir.',
    permissions: [
      'page:dashboard',
      'page:tasks',
      'tasks:complete',
      'page:quality',
      'quality:create_checklist',
      'quality:approve_checklist',
      'page:documents',
      'documents:upload',
      'page:gantt',
    ],
    icon: '📐',
    isSystemRole: false,
  },
  {
    id: 'role-site-engineer',
    name: 'Saha Mühendisi',
    description: 'Saha işlerini yönetebilir, kusur açabilir ve kalite onay formları oluşturabilir.',
    permissions: [
      'page:dashboard',
      'page:quantities',
      'page:tasks',
      'tasks:create',
      'tasks:complete',
      'page:concrete',
      'page:daily',
      'page:quality',
      'quality:create_punch',
      'quality:create_checklist',
      'page:documents',
      'documents:upload',
      'page:gantt',
      'gantt:edit',
    ],
    icon: '🏗️',
    isSystemRole: false,
  },
  {
    id: 'role-purchasing-staff',
    name: 'Satınalma Personeli',
    description: 'Satınalma tekliflerini matrise girebilir ve talepleri inceleyebilir; fakat ihale onaylama yetkisi yoktur.',
    permissions: [
      'page:dashboard',
      'page:procurement',
      'procurement:add_bid',
      'page:materials',
      'materials:create',
      'page:subcontractors',
    ],
    icon: '📦',
    isSystemRole: false,
  },
  {
    id: 'role-hse-officer',
    name: 'İSG Uzmanı',
    description: 'İSG denetimlerini yürütür, ihlal kayıtları açar ve düzeltilen ihlalleri onaylayıp kapatır.',
    permissions: [
      'page:dashboard',
      'page:hse',
      'hse:create_inspection',
      'hse:reopen',
      'page:quality',
      'quality:create_punch',
      'quality:verify_punch',
      'page:equipment',
    ],
    icon: '🦺',
    isSystemRole: false,
  },
];

export const hasPermission = (
  userRole: string,
  permissionKey: string,
  customRoles: CustomRole[] = INITIAL_CUSTOM_ROLES
): boolean => {
  if (!userRole || userRole === 'SYSTEM_ADMIN' || userRole === 'IT_ADMIN' || userRole === 'Sistem Yöneticisi (IT Admin)') {
    return true;
  }

  // Normalize userRole key
  const normalizedUserRole = userRole.toUpperCase();

  // Handle preset shortcut role keys
  if (normalizedUserRole === 'PURCHASING' || userRole === 'Satınalma Müdürü') {
    const role = customRoles.find((r) => r.id === 'role-purchasing-manager' || r.name === 'Satınalma Müdürü') || INITIAL_CUSTOM_ROLES[2];
    return role ? role.permissions.includes(permissionKey) : ['page:dashboard', 'page:procurement', 'page:materials', 'page:subcontractors'].includes(permissionKey);
  }

  if (normalizedUserRole === 'PURCHASING_STAFF' || userRole === 'Satınalma Personeli') {
    const role = customRoles.find((r) => r.id === 'role-purchasing-staff' || r.name === 'Satınalma Personeli') || INITIAL_CUSTOM_ROLES[5];
    return role ? role.permissions.includes(permissionKey) : ['page:dashboard', 'page:procurement', 'page:materials', 'page:subcontractors'].includes(permissionKey);
  }

  if (normalizedUserRole === 'HSE_SPECIALIST' || userRole === 'İSG Uzmanı') {
    const role = customRoles.find((r) => r.id === 'role-hse-officer' || r.name === 'İSG Uzmanı') || INITIAL_CUSTOM_ROLES[6];
    return role ? role.permissions.includes(permissionKey) : ['page:dashboard', 'page:hse', 'page:quality', 'page:equipment'].includes(permissionKey);
  }

  if (normalizedUserRole === 'ARCHITECT' || userRole === 'Şantiye Mimarı') {
    const role = customRoles.find((r) => r.id === 'role-architect' || r.name === 'Şantiye Mimarı') || INITIAL_CUSTOM_ROLES[3];
    return role ? role.permissions.includes(permissionKey) : ['page:dashboard', 'page:tasks', 'page:quality', 'page:documents', 'page:gantt'].includes(permissionKey);
  }

  if (normalizedUserRole === 'SITE_MANAGER' || userRole === 'Şantiye Şefi') {
    const role = customRoles.find((r) => r.id === 'role-site-manager' || r.name === 'Şantiye Şefi') || INITIAL_CUSTOM_ROLES[1];
    if (role) {
      return role.permissions.includes(permissionKey);
    }
    return !permissionKey.includes('projects') && !permissionKey.includes('settings') && permissionKey !== 'procurement:award' && permissionKey !== 'tasks:architect_note';
  }

  // Lookup in customRoles array
  const role = customRoles.find(
    (r) => r.id === userRole || r.name === userRole || r.id.toUpperCase() === normalizedUserRole
  );

  if (role) {
    return role.permissions.includes(permissionKey);
  }

  return true;
};
