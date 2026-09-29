'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { exportToCSV, exportToPDFPrint, getLiveDateTimeLocal } from '../../utils/exportUtils';
import { addWatermarkToImage } from '../../utils/watermarkUtils';
import {
  getTodayIsoString,
  formatDateTimeTR,
  calculateWorkedHours,
  getDynamicWeekDays,
  renderCustomCalendarDays,
} from '../../utils/dateUtils';
import {
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_PERSONNEL,
  INITIAL_CONCRETE_SLIPS,
  INITIAL_DAILY_REPORTS,
  INITIAL_MATERIAL_REQUESTS,
  INITIAL_MASTER_CATALOG,
} from '../../data/mockData';

import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { TopMetrics } from '../../components/layout/TopMetrics';
import { PhotoLightboxModal } from '../../components/modals/PhotoLightboxModal';
import { ConfirmModal } from '../../components/modals/ConfirmModal';

// Module Components
import { DashboardModule } from '../../components/modules/DashboardModule';
import { QuantitiesModule } from '../../components/modules/QuantitiesModule';
import { BackofficeModule } from '../../components/modules/BackofficeModule';
import { TasksModule } from '../../components/modules/TasksModule';
import { ConcreteModule } from '../../components/modules/ConcreteModule';
import { DailyReportsModule } from '../../components/modules/DailyReportsModule';
import { PersonnelModule } from '../../components/modules/PersonnelModule';
import { MaterialsModule } from '../../components/modules/MaterialsModule';
import { InventoryModule } from '../../components/modules/InventoryModule';
import { SuppliersModule } from '../../components/modules/SuppliersModule';
import { SubcontractorsModule } from '../../components/modules/SubcontractorsModule';
import { HseModule } from '../../components/modules/HseModule';
import { EquipmentModule } from '../../components/modules/EquipmentModule';
import { GanttModule } from '../../components/modules/GanttModule';
import { DocumentsModule } from '../../components/modules/DocumentsModule';
import { ProcurementModule } from '../../components/modules/ProcurementModule';
import { QualityModule } from '../../components/modules/QualityModule';
import { CostControlModule } from '../../components/modules/CostControlModule';
import { ProjectsModule } from '../../components/modules/ProjectsModule';
import { SettingsModule } from '../../components/modules/SettingsModule';

// Dedicated Modals
import { AddTaskModal, CompleteTaskModal, AddArchitectNoteModal } from '../../components/modals/TaskModals';
import { AddConcreteModal } from '../../components/modals/ConcreteModals';
import { ProjectModal } from '../../components/modals/ProjectModals';
import { DailyReportModal } from '../../components/modals/DailyReportModals';
import { AddPersonnelModal, EditAttendanceModal } from '../../components/modals/PersonnelModals';
import { AddMaterialModal } from '../../components/modals/MaterialModals';
import { AddUserModal, EditUserModal, ResetPasswordModal, ForceChangePasswordModal } from '../../components/modals/UserModals';
import { CustomRole, INITIAL_CUSTOM_ROLES } from '../../types/rbac';

export default function TenantAppDashboard() {
  const router = useRouter();
  
  const [mounted, setMounted] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Custom Roles & Theme State
  const [customRoles, setCustomRoles] = useState<CustomRole[]>(INITIAL_CUSTOM_ROLES);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Operational Datasets - Clean initial states for real tenants
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [personnel, setPersonnel] = useState<any[]>([]);
  const [concreteSlips, setConcreteSlips] = useState<any[]>([]);
  const [dailyReports, setDailyReports] = useState<any[]>([]);
  const [materialRequests, setMaterialRequests] = useState<any[]>([]);
  const [subcontractors, setSubcontractors] = useState<any[]>([]);
  const [masterCatalog, setMasterCatalog] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      setIsDemoMode(localStorage.getItem('isDemoMode') === 'true');

      const savedRoles = localStorage.getItem('erp_custom_roles');
      if (savedRoles) {
        try {
          const parsed = JSON.parse(savedRoles);
          if (Array.isArray(parsed) && parsed.length > 0) setCustomRoles(parsed);
        } catch (e) {}
      }

      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setCurrentUser(parsedUser);
          setProjects([
            {
              id: 'proj-tenant-1',
              name: `${parsedUser.tenantName || 'Çavuş İnşaat'} Şantiyesi (1. Etap)`,
              city: 'İstanbul',
              district: 'Merkez',
              neighborhood: '',
              fullAddress: 'Şantiye Adresi',
              blockParcel: 'Ada: 101 / Parsel: 1',
              permitNumber: 'RUH-2026/001',
              siteManagerName: parsedUser.fullName || 'Saha Şefi',
              budget: 10000000,
              status: 'Aktif',
              isCancelled: false,
              workItems: [
                { id: 'wi-1', name: 'Beton Dökümü', targetQuantity: 500, completedQuantity: 0, unit: 'm³' },
                { id: 'wi-2', name: 'Demir & Kalıp İmalatı', targetQuantity: 50, completedQuantity: 0, unit: 'Ton' },
              ],
            },
          ]);
        } catch (e) {}
      }
      const savedPersonnel = localStorage.getItem('erp_tenant_personnel');
      if (savedPersonnel) {
        try {
          const parsed = JSON.parse(savedPersonnel);
          if (Array.isArray(parsed) && parsed.length > 0) setPersonnel(parsed);
        } catch (e) {}
      }

      const savedTasks = localStorage.getItem('erp_tenant_tasks');
      if (savedTasks) {
        try {
          const parsed = JSON.parse(savedTasks);
          if (Array.isArray(parsed) && parsed.length > 0) setTasks(parsed);
        } catch (e) {}
      }

      const savedProjects = localStorage.getItem('erp_tenant_projects');
      if (savedProjects) {
        try {
          const parsed = JSON.parse(savedProjects);
          if (Array.isArray(parsed) && parsed.length > 0) setProjects(parsed);
        } catch (e) {}
      }

      const savedSlips = localStorage.getItem('erp_tenant_concrete_slips');
      if (savedSlips) {
        try {
          const parsed = JSON.parse(savedSlips);
          if (Array.isArray(parsed) && parsed.length > 0) setConcreteSlips(parsed);
        } catch (e) {}
      }

      const savedDaily = localStorage.getItem('erp_tenant_daily_reports');
      if (savedDaily) {
        try {
          const parsed = JSON.parse(savedDaily);
          if (Array.isArray(parsed) && parsed.length > 0) setDailyReports(parsed);
        } catch (e) {}
      }

      const savedMaterials = localStorage.getItem('erp_tenant_material_requests');
      if (savedMaterials) {
        try {
          const parsed = JSON.parse(savedMaterials);
          if (Array.isArray(parsed) && parsed.length > 0) setMaterialRequests(parsed);
        } catch (e) {}
      }

      const savedSubcontractors = localStorage.getItem('erp_tenant_subcontractors');
      if (savedSubcontractors) {
        try {
          const parsed = JSON.parse(savedSubcontractors);
          if (Array.isArray(parsed) && parsed.length > 0) setSubcontractors(parsed);
        } catch (e) {}
      }

      const savedCatalog = localStorage.getItem('erp_tenant_master_catalog');
      if (savedCatalog) {
        try {
          const parsed = JSON.parse(savedCatalog);
          if (Array.isArray(parsed)) {
            setMasterCatalog(parsed);
          } else {
            setMasterCatalog([]);
          }
        } catch (e) {
          setMasterCatalog([]);
        }
      } else {
        setMasterCatalog([]);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_custom_roles', JSON.stringify(customRoles));
    }
  }, [customRoles]);

  useEffect(() => {
    if (typeof window !== 'undefined' && masterCatalog.length > 0) {
      localStorage.setItem('erp_tenant_master_catalog', JSON.stringify(masterCatalog));
    }
  }, [masterCatalog]);

  useEffect(() => {
    if (typeof window !== 'undefined' && personnel.length > 0) {
      localStorage.setItem('erp_tenant_personnel', JSON.stringify(personnel));
    }
  }, [personnel]);

  useEffect(() => {
    if (typeof window !== 'undefined' && projects.length > 0) {
      localStorage.setItem('erp_tenant_projects', JSON.stringify(projects));
    }
  }, [projects]);

  useEffect(() => {
    if (typeof window !== 'undefined' && tasks.length > 0) {
      localStorage.setItem('erp_tenant_tasks', JSON.stringify(tasks));
    }
  }, [tasks]);

  useEffect(() => {
    if (typeof window !== 'undefined' && concreteSlips.length > 0) {
      localStorage.setItem('erp_tenant_concrete_slips', JSON.stringify(concreteSlips));
    }
  }, [concreteSlips]);

  useEffect(() => {
    if (typeof window !== 'undefined' && dailyReports.length > 0) {
      localStorage.setItem('erp_tenant_daily_reports', JSON.stringify(dailyReports));
    }
  }, [dailyReports]);

  useEffect(() => {
    if (typeof window !== 'undefined' && materialRequests.length > 0) {
      localStorage.setItem('erp_tenant_material_requests', JSON.stringify(materialRequests));
    }
  }, [materialRequests]);

  useEffect(() => {
    if (typeof window !== 'undefined' && subcontractors.length > 0) {
      localStorage.setItem('erp_tenant_subcontractors', JSON.stringify(subcontractors));
    }
  }, [subcontractors]);

  const [tenantValidating, setTenantValidating] = useState(true);
  const [tenantNotFound, setTenantNotFound] = useState(false);
  const [tenantNotFoundSlug, setTenantNotFoundSlug] = useState('');
  const [tenantSubdomain, setTenantSubdomain] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const urlToken = searchParams.get('token');
      const urlUser = searchParams.get('user');
      if (urlToken) {
        localStorage.setItem('accessToken', urlToken);
        if (urlUser) {
          try {
            const parsedUser = JSON.parse(urlUser);
            localStorage.setItem('user', urlUser);
            setCurrentUser(parsedUser);
          } catch (e) {}
        }
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      const host = window.location.host;
      const parts = host.split('.');
      const hasSubdomain = parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin';
      const subdomain = hasSubdomain ? parts[0] : '';
      if (subdomain) {
        setTenantSubdomain(`${subdomain}.constructerp.com`);
      }

      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const token = localStorage.getItem('accessToken') || '';

      if (token) {
        const reqHeaders: Record<string, string> = {
          'Authorization': `Bearer ${token}`,
        };
        if (subdomain) {
          reqHeaders['x-tenant-subdomain'] = subdomain;
        }

        fetch(`${apiHost}/api/v1/auth/me`, { headers: reqHeaders })
          .then(async (res) => {
            if (res.status === 404 && subdomain) {
              setTenantNotFound(true);
              setTenantNotFoundSlug(subdomain);
              return;
            }
            if (res.status === 401 || res.status === 403) {
              localStorage.removeItem('accessToken');
              localStorage.removeItem('user');
              const loginUrl = window.location.host.includes('lvh.me') && subdomain
                ? `http://${subdomain}.lvh.me:3000/login`
                : '/login';
              window.location.href = loginUrl;
              return;
            }
            if (res.ok) {
              const meData = await res.json();
              setCurrentUser(meData);
              localStorage.setItem('user', JSON.stringify(meData));

              const userReqHeaders: Record<string, string> = {
                'Authorization': `Bearer ${token}`,
              };
              if (meData.tenantSlug || subdomain) {
                userReqHeaders['x-tenant-subdomain'] = meData.tenantSlug || subdomain;
              }

              const savedUsersStr = typeof window !== 'undefined' ? localStorage.getItem('erp_tenant_users') : null;
              let localFallbackUsers: any[] | null = null;
              if (savedUsersStr) {
                try {
                  const p = JSON.parse(savedUsersStr);
                  if (Array.isArray(p) && p.length > 0) localFallbackUsers = p;
                } catch (e) {}
              }

              fetch(`${apiHost}/api/v1/auth/tenant-users`, { headers: userReqHeaders })
                .then((r) => (r.ok ? r.json() : null))
                .then((fetchedUsers) => {
                  if (Array.isArray(fetchedUsers) && fetchedUsers.length > 0) {
                    const merged = fetchedUsers.map((fu: any) => {
                      const localMatch = localFallbackUsers?.find((lu: any) => lu.id === fu.id || lu.email === fu.email);
                      const matchedRole = INITIAL_CUSTOM_ROLES.find(
                        (r) => r.id === fu.role || r.name === fu.role || r.id === localMatch?.role || r.name === localMatch?.role
                      );
                      const finalRole = localMatch?.role || (matchedRole ? matchedRole.id : fu.role);
                      const finalGroupRole = localMatch?.groupRole || localMatch?.roleTitle || (matchedRole ? matchedRole.name : (fu.groupRole && fu.groupRole !== 'Saha Personeli' ? fu.groupRole : 'Saha Personeli'));

                      return {
                        ...fu,
                        role: finalRole,
                        groupRole: finalGroupRole,
                        roleTitle: finalGroupRole,
                      };
                    });

                    const backendIds = new Set(fetchedUsers.map((u: any) => u.id));
                    const backendEmails = new Set(fetchedUsers.map((u: any) => u.email));
                    const extraLocal = (localFallbackUsers || []).filter((lu: any) => !backendIds.has(lu.id) && !backendEmails.has(lu.email));
                    const finalUsersList = [...merged, ...extraLocal];

                    setUsers(finalUsersList);
                    if (typeof window !== 'undefined') {
                      localStorage.setItem('erp_tenant_users', JSON.stringify(finalUsersList));
                    }
                  } else if (localFallbackUsers) {
                    setUsers(localFallbackUsers);
                  } else {
                    const defaultList = [
                      {
                        id: meData.id || 'user-me',
                        fullName: meData.fullName || 'Hakan Emre Çavuş',
                        email: meData.email || 'hakanecavus@gmail.com',
                        phone: meData.phone || '0532 000 00 00',
                        role: 'SYSTEM_ADMIN',
                        groupRole: 'Sistem Yöneticisi (IT Admin)',
                        roleTitle: 'Sistem Yöneticisi (IT Admin)',
                        assignedProjects: ['Tüm Şantiyeler'],
                        status: 'ACTIVE',
                      },
                      {
                        id: 'user-test-1',
                        fullName: 'test',
                        email: 'test@test.com',
                        phone: '05365363636',
                        role: 'role-site-engineer',
                        groupRole: 'Saha Mühendisi',
                        roleTitle: 'Saha Mühendisi',
                        assignedProjects: ['Tüm Şantiyeler'],
                        status: 'ACTIVE',
                      },
                      {
                        id: 'user-test-2',
                        fullName: 'test Hakan',
                        email: 'hakan@test.com',
                        phone: '05325323232',
                        role: 'role-site-engineer',
                        groupRole: 'Saha Mühendisi',
                        roleTitle: 'Saha Mühendisi',
                        assignedProjects: ['Tüm Şantiyeler'],
                        status: 'ACTIVE',
                      },
                    ];
                    setUsers(defaultList);
                    if (typeof window !== 'undefined') {
                      localStorage.setItem('erp_tenant_users', JSON.stringify(defaultList));
                    }
                  }
                })
                .catch(() => {
                  if (localFallbackUsers) {
                    setUsers(localFallbackUsers);
                  }
                });

              const isDemoTenant = subdomain === 'demo-insaat' || subdomain === 'test-insaat' || meData.tenantSlug === 'demo-insaat' || meData.isDemo || (typeof window !== 'undefined' && localStorage.getItem('isDemoMode') === 'true');
              if (isDemoTenant) {
                setProjects(INITIAL_PROJECTS);
                setTasks(INITIAL_TASKS);
                setPersonnel(INITIAL_PERSONNEL);
                setConcreteSlips(INITIAL_CONCRETE_SLIPS);
                setDailyReports(INITIAL_DAILY_REPORTS);
                setMaterialRequests(INITIAL_MATERIAL_REQUESTS);
              } else {
                // Fetch real live operational datasets from NestJS API
                fetch(`${apiHost}/api/v1/projects`, { headers: userReqHeaders })
                  .then((r) => (r.ok ? r.json() : []))
                  .then((data) => {
                    if (Array.isArray(data) && data.length > 0) {
                      setProjects(data);
                    } else {
                      setProjects([
                        {
                          id: 'proj-tenant-1',
                          name: `${meData.tenantName || 'Çavuş İnşaat'} Şantiyesi (1. Etap)`,
                          city: 'İstanbul',
                          district: 'Merkez',
                          neighborhood: '',
                          fullAddress: 'Şantiye Adresi',
                          blockParcel: 'Ada: 101 / Parsel: 1',
                          permitNumber: 'RUH-2026/001',
                          siteManagerName: meData.fullName || 'Hakan Emre Çavuş',
                          budget: 10000000,
                          status: 'Aktif',
                          isCancelled: false,
                          workItems: [
                            { id: 'wi-1', name: 'Beton Dökümü', targetQuantity: 500, completedQuantity: 0, unit: 'm³' },
                            { id: 'wi-2', name: 'Demir & Kalıp İmalatı', targetQuantity: 50, completedQuantity: 0, unit: 'Ton' },
                          ],
                        },
                      ]);
                    }
                  })
                  .catch(() => {});

                fetch(`${apiHost}/api/v1/personnel`, { headers: userReqHeaders })
                  .then((r) => (r.ok ? r.json() : []))
                  .then((data) => {
                    if (Array.isArray(data)) setPersonnel(data);
                  })
                  .catch(() => {});

                fetch(`${apiHost}/api/v1/tasks`, { headers: userReqHeaders })
                  .then((r) => (r.ok ? r.json() : []))
                  .then((data) => {
                    if (Array.isArray(data)) {
                      const mapped = data.map((t: any) => ({
                        ...t,
                        projectName: t.project?.name || 'Şantiye (1. Etap)',
                      }));
                      setTasks(mapped);
                    }
                  })
                  .catch(() => {});

                fetch(`${apiHost}/api/v1/concrete-slips`, { headers: userReqHeaders })
                  .then((r) => (r.ok ? r.json() : []))
                  .then((data) => {
                    if (Array.isArray(data)) {
                      const mapped = data.map((s: any) => ({
                        ...s,
                        projectName: s.project?.name || 'Şantiye (1. Etap)',
                        createdBy: s.createdBy?.fullName || 'Saha Şefi',
                        pourDate: s.pourDate || s.createdAt,
                      }));
                      setConcreteSlips(mapped);
                    }
                  })
                  .catch(() => {});

                fetch(`${apiHost}/api/v1/daily-reports`, { headers: userReqHeaders })
                  .then((r) => (r.ok ? r.json() : []))
                  .then((data) => {
                    if (Array.isArray(data)) {
                      const mapped = data.map((r: any) => ({
                        ...r,
                        projectName: r.project?.name || 'Şantiye (1. Etap)',
                        preparedByName: r.createdBy?.fullName || 'Saha Şefi',
                        requestedBy: r.createdBy?.fullName || 'Saha Şefi',
                        reportDate: r.reportDate || r.createdAt,
                        summaryWork: r.description,
                      }));
                      setDailyReports(mapped);
                    }
                  })
                  .catch(() => {});

                fetch(`${apiHost}/api/v1/material-requisitions`, { headers: userReqHeaders })
                  .then((r) => (r.ok ? r.json() : []))
                  .then((data) => {
                    if (Array.isArray(data)) {
                      const mapped = data.map((m: any) => ({
                        ...m,
                        projectName: m.project?.name || 'Şantiye (1. Etap)',
                        reqNo: m.requisitionNo || m.reqNo || `REQ-${m.id?.slice(-5)}`,
                        requestedBy: m.requestedBy?.fullName || 'Saha Şefi',
                        requestDate: m.createdAt,
                      }));
                      setMaterialRequests(mapped);
                    }
                  })
                  .catch(() => {});
              }
            }
          })
          .catch(() => {})
          .finally(() => {
            setTenantValidating(false);
          });
      } else {
        setTenantValidating(false);
        const loginUrl = window.location.host.includes('lvh.me') && subdomain
          ? `http://${subdomain}.lvh.me:3000/login`
          : '/login';
        window.location.href = loginUrl;
      }
    }
  }, []);

  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('erp_theme_mode');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else if (savedTheme === 'light') {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => {
      const nextMode = !prev;
      localStorage.setItem('erp_theme_mode', nextMode ? 'dark' : 'light');
      if (nextMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return nextMode;
    });
  }, []);

  // Main Dashboard Tab Navigation & Project Selection
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'concrete' | 'daily' | 'personnel' | 'materials' | 'inventory' | 'suppliers' | 'projects' | 'tasks' | 'settings' | 'quantities' | 'subcontractors' | 'hse' | 'equipment' | 'gantt' | 'documents' | 'procurement' | 'quality' | 'cost_control'
  >('dashboard');
  const [hasSettingsUnsavedChanges, setHasSettingsUnsavedChanges] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('ALL');
  const [currentUserRole, setCurrentUserRole] = useState<string>('IT_ADMIN');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleTabChange = (newTab: any) => {
    if (activeTab === 'settings' && hasSettingsUnsavedChanges && newTab !== 'settings') {
      askConfirmation(
        '⚠️ Kaydedilmemiş Değişiklikler Var',
        'Ayarlarda yaptığınız parametre değişiklikleri henüz kaydedilmedi. Kaydetmeden başka bir ekrana/sayfaya geçmek istediğinize emin misiniz?',
        'Kaydetmeden Ayrıl',
        'warning',
        () => {
          setHasSettingsUnsavedChanges(false);
          setActiveTab(newTab);
        }
      );
      return;
    }
    setActiveTab(newTab);
  };

  const mainContentRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
    window.scrollTo(0, 0);
  }, [activeTab]);

  // Modals Visibility State
  const [showAddConcreteModal, setShowAddConcreteModal] = useState(false);
  const [showAddDailyModal, setShowAddDailyModal] = useState(false);
  const [showAddMaterialModal, setShowAddMaterialModal] = useState(false);
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [showAddPersonnelModal, setShowAddPersonnelModal] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);

  const [showEditProjectModal, setShowEditProjectModal] = useState(false);
  const [showEditTaskModal, setShowEditTaskModal] = useState(false);
  const [showEditConcreteModal, setShowEditConcreteModal] = useState(false);
  const [showEditDailyModal, setShowEditDailyModal] = useState(false);
  const [showEditPersonnelModal, setShowEditPersonnelModal] = useState(false);
  const [showEditMaterialModal, setShowEditMaterialModal] = useState(false);

  const [editingProject, setEditingProject] = useState<any>(null);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [editingConcreteSlip, setEditingConcreteSlip] = useState<any>(null);
  const [editingDailyReport, setEditingDailyReport] = useState<any>(null);
  const [editingPersonnel, setEditingPersonnel] = useState<any>(null);
  const [editingMaterialRequest, setEditingMaterialRequest] = useState<any>(null);

  const [newMaterialRequest, setNewMaterialRequest] = useState({
    projectId: 'proj-1',
    itemName: '',
    quantity: '',
    unit: 'Ton',
    urgency: 'Normal',
    requestedBy: 'Saha Şefi',
  });

  const [dailyWorkerEntries, setDailyWorkerEntries] = useState<{ id: string; trade: string; count: number | string }[]>([]);

  // Selected Date Filter for Tasks
  const [selectedTaskDate, setSelectedTaskDate] = useState<string>(getTodayIsoString());

  // Form State Containers
  const [newProject, setNewProject] = useState({
    name: '',
    city: 'İstanbul',
    district: '',
    neighborhood: '',
    fullAddress: '',
    blockParcel: '',
    permitNumber: '',
    siteManagerName: '',
  });

  const [newTask, setNewTask] = useState({
    projectId: 'proj-1',
    title: '',
    description: '',
    assignedType: 'WORKERS',
    assignedWorkerNames: [] as string[],
    subcontractorName: '',
    targetDate: getTodayIsoString(),
    priority: 'Normal',
  });

  const [newSlip, setNewSlip] = useState({
    projectId: 'proj-1',
    slipNumber: '',
    supplierName: '',
    concreteClass: 'C35',
    slump: 'S4',
    volume: '',
    elementName: '',
    mixerPlate: '',
    pumpPlate: '',
    pourDate: getLiveDateTimeLocal(),
  });

  const [newDaily, setNewDaily] = useState({
    projectId: 'proj-1',
    reportDate: getTodayIsoString(),
    weather: 'Güneşli / 26°C',
    description: '',
    issues: '',
  });

  const [newPersonnel, setNewPersonnel] = useState({
    projectId: 'proj-1',
    fullName: '',
    trade: 'Kalıpçı Ustası',
    duty: 'Kalıpçı Ekip Başı',
    phone: '',
  });

  const [selectedWorkerForAttendance, setSelectedWorkerForAttendance] = useState<any>(null);
  const [showEditAttendanceModal, setShowEditAttendanceModal] = useState<boolean>(false);
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-09');

  const handleSaveAttendance = (workerId: string, updatedLogs: Record<number, any>, dailyRate?: number) => {
    setPersonnel((prev) =>
      prev.map((p) =>
        p.id === workerId
          ? { ...p, attendanceLogs: updatedLogs, dailyRate: dailyRate !== undefined ? dailyRate : p.dailyRate }
          : p
      )
    );
  };
  const [concreteStatusFilter, setConcreteStatusFilter] = useState<string>('ACTIVE');
  const [concreteSearchQuery, setConcreteSearchQuery] = useState<string>('');

  const [dailyStatusFilter, setDailyStatusFilter] = useState<string>('ACTIVE');
  const [dailyReportSearchQuery, setDailyReportSearchQuery] = useState<string>('');

  const [personnelStatusFilter, setPersonnelStatusFilter] = useState<string>('ACTIVE');
  const [personnelSearchQuery, setPersonnelSearchQuery] = useState<string>('');

  const [taskStatusFilter, setTaskStatusFilter] = useState<string>('ACTIVE');
  const [taskSearchQuery, setTaskSearchQuery] = useState<string>('');

  const [materialStatusFilter, setMaterialStatusFilter] = useState<string>('ACTIVE');
  const [materialSearchQuery, setMaterialSearchQuery] = useState<string>('');

  // System Settings & Users State
  const [systemSettings, setSystemSettings] = useState(() => {
    const defaultSettings = {
      autoCarryoverEnabled: true,
      requireCompletionPhoto: false,
      overtimeMultiplier: 1.5,
      emailNotifications: true,
      companyTitle: '',
      taxOfficeNo: '',
      kkdEquipmentTypes: [
        'Baret (Beyaz)',
        'Baret (Sarı)',
        'Fosforlu Yelek',
        'İş Ayakkabısı (Çelik Burunlu)',
        'Emniyet Kemeri (Çift Kol)',
        'Darbe Emici Eldiven',
        'Saha Telefonu / Tablet',
        'Saha Telsizi',
        'Koruyucu Gözlük',
        'Kulak Tıkacı / Kulaklık',
        'Toz Maskesi / Solunum Koruyucu',
      ],
      vehicleCategories: [
        'İş Makinesi',
        'Vinç & İskele',
        'Jeneratör & Kompresör',
        'Kamyon & Nakliye',
        'Binek & Arazi Aracı',
        'Saha Taksi / Pikap',
      ],
      personnelTrades: [
        'Kalıpçı Ustası',
        'Demirci Ustası',
        'Betoncu Formen',
        'Saha Mimarı',
        'Vinç Operatörü',
        'Elektrik Ustası',
        'Tesisatçı Ustası',
        'İSG Uzmanı',
        'Saha Mühendisi',
        'Şantiye Şefi',
        'Topoğraf / Harita Müh.',
      ],
      personnelDuties: [
        'Kalıpçı Ekip Başı',
        'Demir Bağlama Ustası',
        'Beton Döküm Sorumlusu',
        'Kule Vinç Operatörü',
        'Saha Mimarı',
        'Şantiye Güvenliği',
        'İSG Saha Denetçisi',
        'Ambar & Depo Sorumlusu',
        'Elektrik & Tesisat Ustası',
        'Genel Saha İşçisi',
      ],
      concreteClasses: ['C25', 'C30', 'C35', 'C40', 'C50', 'Grobeton C16', 'Gelişmiş Özel Harç'],
      materialUnits: ['Ton', 'm³', 'm²', 'Metre', 'Adet', 'Torba', 'Kg', 'Litre', 'Set'],
      procurementCategories: [
        'Hazır Beton',
        'Nervürlü İnşaat Demiri',
        'Kalıp Kerestesi & Plywood',
        'Yalıtım & Su Membranı',
        'Tesisat Boruları',
        'Elektrik Kablo & Şalt Malzemeleri',
        'Çimento & Yapı Kimyasalları',
        'Tuğla & Bims Blok',
      ],
    };

    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_system_settings');
      if (saved) {
        try {
          return { ...defaultSettings, ...JSON.parse(saved) };
        } catch (e) {
          console.error('Error loading erp_system_settings:', e);
        }
      }
    }
    return defaultSettings;
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_system_settings', JSON.stringify(systemSettings));
    }
  }, [systemSettings]);

  const [users, setUsers] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_tenant_users');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch (e) {}
      }
    }
    return [
      {
        id: 'user-me',
        fullName: 'Hakan Emre Çavuş',
        email: 'hakanecavus@gmail.com',
        phone: '0532 000 00 00',
        role: 'SYSTEM_ADMIN',
        groupRole: 'Sistem Yöneticisi (IT Admin)',
        roleTitle: 'Sistem Yöneticisi (IT Admin)',
        assignedProjects: ['Tüm Şantiyeler'],
        status: 'ACTIVE',
      },
      {
        id: 'user-test-1',
        fullName: 'test',
        email: 'test@test.com',
        phone: '05365363636',
        role: 'role-site-engineer',
        groupRole: 'Saha Mühendisi',
        roleTitle: 'Saha Mühendisi',
        assignedProjects: ['Tüm Şantiyeler'],
        status: 'ACTIVE',
      },
      {
        id: 'user-test-2',
        fullName: 'test Hakan',
        email: 'hakan@test.com',
        phone: '05325323232',
        role: 'role-site-engineer',
        groupRole: 'Saha Mühendisi',
        roleTitle: 'Saha Mühendisi',
        assignedProjects: ['Tüm Şantiyeler'],
        status: 'ACTIVE',
      },
    ];
  });

  const saveUsersState = useCallback((nextUsers: any[] | ((prev: any[]) => any[])) => {
    setUsers((prev) => {
      const updated = typeof nextUsers === 'function' ? nextUsers(prev) : nextUsers;
      if (typeof window !== 'undefined') {
        localStorage.setItem('erp_tenant_users', JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  const [userSearchQuery, setUserSearchQuery] = useState<string>('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('ALL');

  const [showAddUserModal, setShowAddUserModal] = useState<boolean>(false);
  const [showEditUserModal, setShowEditUserModal] = useState<boolean>(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState<boolean>(false);
  const [showForceChangePassword, setShowForceChangePassword] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [userForPasswordReset, setUserForPasswordReset] = useState<any>(null);

  // Lightbox & Confirm Modal State
  const [previewImageModal, setPreviewImageModal] = useState<{ isOpen: boolean; url: string; title: string } | null>(null);
  const [confirmModalConfig, setConfirmModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    variant: 'danger' | 'warning' | 'emerald';
    onConfirm: () => void;
  } | null>(null);

  const askConfirmation = useCallback((
    title: string,
    message: string,
    confirmText: string,
    variant: 'danger' | 'warning' | 'emerald',
    action: () => void
  ) => {
    setConfirmModalConfig({
      isOpen: true,
      title,
      message,
      confirmText,
      variant,
      onConfirm: () => {
        action();
        setConfirmModalConfig(null);
      },
    });
  }, []);

  const handleSaveUser = async (userData: any) => {
    try {
      const token = localStorage.getItem('accessToken') || '';
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const host = typeof window !== 'undefined' ? window.location.host : '';
      const parts = host.split('.');
      const subdomain = currentUser?.tenantSlug || ((parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') ? parts[0] : 'carpan-insaat');

      const res = await fetch(`${apiHost}/api/v1/auth/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-subdomain': subdomain,
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: userData.fullName,
          email: userData.email,
          phone: userData.phone,
          role: userData.role || 'FIELD_ENGINEER',
          password: userData.password,
          mustChangePassword: userData.mustChangePassword,
        }),
      });

      if (res.ok) {
        const created = await res.json();
        saveUsersState((prev) => [created, ...prev]);
        return { success: true };
      } else {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData.message || 'Kullanıcı eklenirken bir hata oluştu.';
        askConfirmation(
          '⚠️ Kullanıcı Limiti Uyarısı',
          errMsg,
          'Anladım',
          'warning',
          () => {}
        );
        return { success: false, error: errMsg };
      }
    } catch (e: any) {
      console.warn('User save API error:', e);
      saveUsersState((prev) => [userData, ...prev]);
      return { success: true };
    }
  };

  const handleUpdateUser = async (userData: any) => {
    try {
      const token = localStorage.getItem('accessToken') || '';
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const host = typeof window !== 'undefined' ? window.location.host : '';
      const parts = host.split('.');
      const subdomain = currentUser?.tenantSlug || ((parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') ? parts[0] : 'carpan-insaat');

      const res = await fetch(`${apiHost}/api/v1/auth/users/${userData.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-subdomain': subdomain,
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: userData.fullName,
          email: userData.email,
          phone: userData.phone,
          role: userData.role,
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        saveUsersState((prev) => prev.map((u) => (u.id === userData.id ? { ...u, ...updated, ...userData } : u)));

        if (currentUser && (currentUser.id === userData.id || currentUser.email === userData.email)) {
          const newMe = { ...currentUser, fullName: userData.fullName };
          setCurrentUser(newMe);
          localStorage.setItem('user', JSON.stringify(newMe));
        }
        return;
      }
    } catch (e) {
      console.warn('User update API error:', e);
    }

    saveUsersState((prev) => prev.map((u) => (u.id === userData.id ? { ...u, ...userData } : u)));
    if (currentUser && (currentUser.id === userData.id || currentUser.email === userData.email)) {
      const newMe = { ...currentUser, fullName: userData.fullName };
      setCurrentUser(newMe);
      localStorage.setItem('user', JSON.stringify(newMe));
    }
  };

  const handleDeleteUser = (userToDelete: any) => {
    if (!userToDelete) return;
    if (currentUser && (currentUser.id === userToDelete.id || currentUser.email === userToDelete.email)) {
      askConfirmation('⚠️ İşlem Engellendi', 'Kendi kullanıcı hesabınızı silemezsiniz.', 'Tamam', 'warning', () => {});
      return;
    }

    askConfirmation(
      '🗑️ Kullanıcıyı Sil',
      `"${userToDelete.fullName || userToDelete.email}" kullanıcısının hesabını silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`,
      'Kullanıcıyı Sil',
      'danger',
      async () => {
        try {
          const token = localStorage.getItem('accessToken') || '';
          const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
          const host = typeof window !== 'undefined' ? window.location.host : '';
          const parts = host.split('.');
          const subdomain = currentUser?.tenantSlug || ((parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') ? parts[0] : 'carpan-insaat');

          const res = await fetch(`${apiHost}/api/v1/auth/users/${userToDelete.id}`, {
            method: 'DELETE',
            headers: {
              'x-tenant-subdomain': subdomain,
              'Authorization': `Bearer ${token}`,
            },
          });

          if (res.ok) {
            saveUsersState((prev) => prev.filter((u) => u.id !== userToDelete.id));
          } else {
            const errData = await res.json().catch(() => ({}));
            askConfirmation('⚠️ Silme Hatası', errData.message || 'Kullanıcı silinirken bir hata oluştu.', 'Tamam', 'warning', () => {});
          }
        } catch (e: any) {
          saveUsersState((prev) => prev.filter((u) => u.id !== userToDelete.id));
        }
      }
    );
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      localStorage.removeItem('isDemoMode');
      sessionStorage.clear();

      const host = window.location.host;
      const parts = host.split('.');
      const hasSubdomain = parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin';
      const subdomain = hasSubdomain ? parts[0] : '';

      const loginUrl = host.includes('lvh.me') && subdomain
        ? `http://${subdomain}.lvh.me:3000/login`
        : '/login';

      window.location.replace(loginUrl);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
      const q = userSearchQuery.toLowerCase().trim();
      let matchSearch = true;
      if (q) {
        matchSearch = Boolean(
          (u.fullName && u.fullName.toLowerCase().includes(q)) ||
          (u.email && u.email.toLowerCase().includes(q)) ||
          (u.phone && u.phone.toLowerCase().includes(q)) ||
          (u.groupRole && u.groupRole.toLowerCase().includes(q))
        );
      }
      return matchRole && matchSearch;
    });
  }, [users, userRoleFilter, userSearchQuery]);

  // Filtered Datasets using useMemo for high performance & re-render avoidance
  const activeSelectedProject = useMemo(() => {
    return projects.find((p) => p.id === selectedProjectId) || null;
  }, [projects, selectedProjectId]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchProject = selectedProjectId === 'ALL' || t.projectId === selectedProjectId;
      const matchDate = !selectedTaskDate || t.targetDate === selectedTaskDate;
      const isCanc = Boolean(t.isCancelled || (t as any).status === 'CANCELLED');
      const isCompleted = t.status === 'COMPLETED';

      let matchStatus = true;
      if (taskStatusFilter === 'ACTIVE') matchStatus = !isCanc && !isCompleted;
      else if (taskStatusFilter === 'PLANNED') matchStatus = (t.status === 'PLANNED' || t.status === 'IN_PROGRESS') && !isCanc && !isCompleted;
      else if (taskStatusFilter === 'COMPLETED') matchStatus = isCompleted;
      else if (taskStatusFilter === 'CARRIED_OVER') matchStatus = t.status === 'CARRIED_OVER';
      else if (taskStatusFilter === 'CANCELLED') matchStatus = isCanc;

      const q = taskSearchQuery.toLowerCase().trim();
      let matchSearch = true;
      if (q) {
        matchSearch = Boolean(
          (t.title && t.title.toLowerCase().includes(q)) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          (t.subcontractorName && t.subcontractorName.toLowerCase().includes(q)) ||
          (t.projectName && t.projectName.toLowerCase().includes(q)) ||
          (t.assignedWorkerNames && t.assignedWorkerNames.some((w: string) => w.toLowerCase().includes(q)))
        );
      }
      return matchProject && matchDate && matchStatus && matchSearch;
    });
  }, [tasks, selectedProjectId, selectedTaskDate, taskStatusFilter, taskSearchQuery]);

  const filteredConcreteSlips = useMemo(() => {
    return concreteSlips.filter((s) => {
      const matchProject = selectedProjectId === 'ALL' || s.projectId === selectedProjectId;
      const isCanc = Boolean(s.isCancelled || s.status === 'CANCELLED');
      let matchStatus = true;
      if (concreteStatusFilter === 'ACTIVE') matchStatus = !isCanc;
      else if (concreteStatusFilter === 'CANCELLED') matchStatus = isCanc;

      const q = concreteSearchQuery.toLowerCase().trim();
      let matchSearch = true;
      if (q) {
        matchSearch = Boolean(
          (s.slipNumber && s.slipNumber.toLowerCase().includes(q)) ||
          (s.supplierName && s.supplierName.toLowerCase().includes(q)) ||
          (s.concreteClass && s.concreteClass.toLowerCase().includes(q)) ||
          (s.elementName && s.elementName.toLowerCase().includes(q)) ||
          (s.mixerPlate && s.mixerPlate.toLowerCase().includes(q)) ||
          (s.pumpPlate && s.pumpPlate.toLowerCase().includes(q)) ||
          (s.projectName && s.projectName.toLowerCase().includes(q))
        );
      }
      return matchProject && matchStatus && matchSearch;
    });
  }, [concreteSlips, selectedProjectId, concreteStatusFilter, concreteSearchQuery]);

  const filteredDailyReports = useMemo(() => {
    return dailyReports.filter((r) => {
      const matchProject = selectedProjectId === 'ALL' || r.projectId === selectedProjectId;
      const isCanc = Boolean(r.isCancelled || (r as any).status === 'CANCELLED');
      let matchStatus = true;
      if (dailyStatusFilter === 'ACTIVE') matchStatus = !isCanc;
      else if (dailyStatusFilter === 'CANCELLED') matchStatus = isCanc;

      const q = dailyReportSearchQuery.toLowerCase().trim();
      let matchSearch = true;
      if (q) {
        const reporterStr = (r.preparedByName || r.preparedBy || r.requestedBy || r.reporterName || r.authorName || r.createdByName || 'Ahmet Yılmaz (Saha Şefi)').toLowerCase();
        matchSearch = Boolean(
          reporterStr.includes(q) ||
          (r.projectName && r.projectName.toLowerCase().includes(q)) ||
          (r.description && r.description.toLowerCase().includes(q)) ||
          (r.weather && r.weather.toLowerCase().includes(q)) ||
          (r.issues && r.issues.toLowerCase().includes(q)) ||
          (r.workerDetails && r.workerDetails.toLowerCase().includes(q))
        );
      }
      return matchProject && matchStatus && matchSearch;
    });
  }, [dailyReports, selectedProjectId, dailyStatusFilter, dailyReportSearchQuery]);

  const filteredPersonnel = useMemo(() => {
    return personnel.filter((p) => {
      const matchProject = selectedProjectId === 'ALL' || p.projectId === selectedProjectId;
      const isCanc = Boolean(p.isCancelled || (p as any).status === 'CANCELLED' || (p as any).status === 'İptal Edildi' || (p as any).status === 'İşten Çıktı');
      let matchStatus = true;
      if (personnelStatusFilter === 'ACTIVE') matchStatus = !isCanc;
      else if (personnelStatusFilter === 'CANCELLED') matchStatus = isCanc;

      const q = personnelSearchQuery.toLowerCase().trim();
      let matchSearch = true;
      if (q) {
        matchSearch = Boolean(
          (p.fullName && p.fullName.toLowerCase().includes(q)) ||
          (p.trade && p.trade.toLowerCase().includes(q)) ||
          (p.duty && p.duty.toLowerCase().includes(q)) ||
          ((p as any).subcontractorName && (p as any).subcontractorName.toLowerCase().includes(q)) ||
          ((p as any).projectName && (p as any).projectName.toLowerCase().includes(q))
        );
      }
      return matchProject && matchStatus && matchSearch;
    });
  }, [personnel, selectedProjectId, personnelStatusFilter, personnelSearchQuery]);

  // Handlers
  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProject.name) {
      const created = {
        id: `proj-${Date.now()}`,
        name: newProject.name,
        city: newProject.city,
        district: newProject.district,
        neighborhood: newProject.neighborhood,
        fullAddress: newProject.fullAddress,
        blockParcel: newProject.blockParcel,
        permitNumber: newProject.permitNumber,
        siteManagerName: newProject.siteManagerName,
        budget: 0,
        status: 'Aktif',
        isCancelled: false,
        workItems: [],
      };
      setProjects([created, ...projects]);
      setShowAddProjectModal(false);
      setNewProject({ name: '', city: 'İstanbul', district: '', neighborhood: '', fullAddress: '', blockParcel: '', permitNumber: '', siteManagerName: '' });
    }
  };

  const handleUpdateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      setProjects(projects.map((p) => (p.id === editingProject.id ? editingProject : p)));
      setShowEditProjectModal(false);
      setEditingProject(null);
    }
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.title) {
      const proj = projects.find((p) => p.id === newTask.projectId);
      const created = {
        id: `t-${Date.now()}`,
        projectId: newTask.projectId,
        projectName: proj?.name || 'Şantiye',
        title: newTask.title,
        description: newTask.description,
        assignedType: newTask.assignedType,
        assignedWorkerNames: newTask.assignedWorkerNames,
        subcontractorName: newTask.subcontractorName,
        targetDate: newTask.targetDate,
        status: 'PLANNED',
        priority: newTask.priority,
        architectNotes: [],
        completionNotes: '',
        completionPhotoUrl: '',
        carriedFromDate: null,
        isCancelled: false,
      };

      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') || '' : '';
      const host = typeof window !== 'undefined' ? window.location.host : '';
      const parts = host.split('.');
      const subdomain = (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') ? parts[0] : '';
      const apiHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(subdomain ? { 'x-tenant-subdomain': subdomain } : {}),
      };

      fetch(`${apiHost}/api/v1/tasks`, {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          projectId: newTask.projectId,
          title: newTask.title,
          description: newTask.description,
          assignedType: newTask.assignedType,
          assignedWorkerNames: newTask.assignedWorkerNames,
          subcontractorName: newTask.subcontractorName,
          targetDate: newTask.targetDate,
          priority: newTask.priority,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((backendItem) => {
          if (backendItem) {
            setTasks((prev) => [{ ...backendItem, projectName: proj?.name || 'Şantiye' }, ...prev]);
          } else {
            setTasks((prev) => [created, ...prev]);
          }
        })
        .catch(() => {
          setTasks((prev) => [created, ...prev]);
        });

      setShowAddTaskModal(false);
      setNewTask({ projectId: projects[0]?.id || 'proj-1', title: '', description: '', assignedType: 'WORKERS', assignedWorkerNames: [], subcontractorName: '', targetDate: getTodayIsoString(), priority: 'Normal' });
    }
  };

  const handleCreateConcreteSlip = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSlip.slipNumber && newSlip.volume) {
      const proj = projects.find((p) => p.id === newSlip.projectId);
      const created = {
        id: `cs-${Date.now()}`,
        projectId: newSlip.projectId,
        projectName: proj?.name || 'Şantiye',
        slipNumber: newSlip.slipNumber,
        supplierName: newSlip.supplierName || 'Beton Santrali',
        concreteClass: newSlip.concreteClass,
        slump: newSlip.slump,
        volume: parseFloat(newSlip.volume) || 0,
        elementName: newSlip.elementName,
        mixerPlate: newSlip.mixerPlate,
        pumpPlate: newSlip.pumpPlate,
        pourDate: newSlip.pourDate,
        status: 'Teslim Alındı',
        isCancelled: false,
      };

      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') || '' : '';
      const host = typeof window !== 'undefined' ? window.location.host : '';
      const parts = host.split('.');
      const subdomain = (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') ? parts[0] : '';
      const apiHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(subdomain ? { 'x-tenant-subdomain': subdomain } : {}),
      };

      fetch(`${apiHost}/api/v1/concrete-slips`, {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          projectId: newSlip.projectId,
          slipNumber: newSlip.slipNumber,
          supplierName: newSlip.supplierName || 'Beton Santrali',
          concreteClass: newSlip.concreteClass,
          slump: newSlip.slump,
          volume: parseFloat(newSlip.volume) || 0,
          elementName: newSlip.elementName,
          mixerPlate: newSlip.mixerPlate,
          pumpPlate: newSlip.pumpPlate,
          pourDate: newSlip.pourDate,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((backendItem) => {
          if (backendItem) {
            setConcreteSlips((prev) => [
              {
                ...backendItem,
                projectName: proj?.name || 'Şantiye',
                createdBy: backendItem.createdBy?.fullName || 'Saha Şefi',
                pourDate: backendItem.pourDate || newSlip.pourDate,
              },
              ...prev,
            ]);
          } else {
            setConcreteSlips((prev) => [created, ...prev]);
          }
        })
        .catch(() => {
          setConcreteSlips((prev) => [created, ...prev]);
        });

      setShowAddConcreteModal(false);
      setNewSlip({ projectId: projects[0]?.id || 'proj-1', slipNumber: '', supplierName: '', concreteClass: 'C35', slump: 'S4', volume: '', elementName: '', mixerPlate: '', pumpPlate: '', pourDate: getLiveDateTimeLocal() });
    }
  };

  const handleCreateDailyReport = (e: React.FormEvent) => {
    e.preventDefault();
    const todayStr = getTodayIsoString();
    if (newDaily.reportDate && newDaily.reportDate > todayStr) {
      askConfirmation(
        '⚠️ Geçersiz Rapor Tarihi',
        'Gelecek tarihli günlük rapor oluşturulamaz. Lütfen bugün veya geçmiş bir tarihe ait günlük rapor giriniz.',
        'Tamam',
        'warning',
        () => {}
      );
      return;
    }

    if (newDaily.description) {
      const proj = projects.find((p) => p.id === newDaily.projectId);
      const workerDetailsStr = dailyWorkerEntries
        .map((w) => `${w.count} ${w.trade}`)
        .join(', ') || 'Saha Personeli';
      
      const totalWorkersCount = dailyWorkerEntries.reduce((sum, w) => sum + (parseFloat(String(w.count)) || 0), 0) || 1;

      const reporterNameStr = currentUser?.fullName
        ? `${currentUser.fullName} (${currentUser.role === 'IT_ADMIN' ? 'Sistem Yöneticisi' : 'Saha Şefi'})`
        : 'Hakan Emre Çavuş (Saha Şefi)';

      const created = {
        id: `dr-${Date.now()}`,
        projectId: newDaily.projectId,
        projectName: proj?.name || 'Şantiye',
        reportDate: newDaily.reportDate,
        weather: newDaily.weather,
        workerCount: totalWorkersCount,
        workerDetails: workerDetailsStr,
        description: newDaily.description,
        issues: newDaily.issues,
        preparedByName: reporterNameStr,
        requestedBy: reporterNameStr,
        isCancelled: false,
      };

      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') || '' : '';
      const host = typeof window !== 'undefined' ? window.location.host : '';
      const parts = host.split('.');
      const subdomain = (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') ? parts[0] : '';
      const apiHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(subdomain ? { 'x-tenant-subdomain': subdomain } : {}),
      };

      fetch(`${apiHost}/api/v1/daily-reports`, {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          projectId: newDaily.projectId,
          reportDate: newDaily.reportDate,
          weather: newDaily.weather,
          workerCount: totalWorkersCount,
          description: newDaily.description,
          issues: newDaily.issues,
          photoUrls: [],
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((backendItem) => {
          if (backendItem) {
            setDailyReports((prev) => [
              {
                ...backendItem,
                projectName: proj?.name || 'Şantiye',
                preparedByName: reporterNameStr,
                requestedBy: reporterNameStr,
                reportDate: backendItem.reportDate || newDaily.reportDate,
                summaryWork: backendItem.description || newDaily.description,
              },
              ...prev,
            ]);
          } else {
            setDailyReports((prev) => [created, ...prev]);
          }
        })
        .catch(() => {
          setDailyReports((prev) => [created, ...prev]);
        });

      setShowAddDailyModal(false);
      setNewDaily({ projectId: projects[0]?.id || 'proj-1', reportDate: getTodayIsoString(), weather: 'Güneşli / 26°C', description: '', issues: '' });
      setDailyWorkerEntries([]);
    }
  };

  const handleCreatePersonnel = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPersonnel.fullName) {
      const proj = projects.find((p) => p.id === newPersonnel.projectId);
      const created = {
        id: `p-${Date.now()}`,
        projectId: newPersonnel.projectId,
        projectName: proj?.name || 'Şantiye',
        fullName: newPersonnel.fullName,
        trade: newPersonnel.trade,
        duty: newPersonnel.duty,
        phone: newPersonnel.phone,
        dailyRate: 0,
        isCancelled: false,
        attendanceLogs: {},
      };

      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') || '' : '';
      const host = typeof window !== 'undefined' ? window.location.host : '';
      const parts = host.split('.');
      const subdomain = (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') ? parts[0] : '';
      const apiHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(subdomain ? { 'x-tenant-subdomain': subdomain } : {}),
      };

      fetch(`${apiHost}/api/v1/personnel`, {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          projectId: newPersonnel.projectId,
          fullName: newPersonnel.fullName,
          phone: newPersonnel.phone,
          trade: newPersonnel.trade,
          duty: newPersonnel.duty,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((backendItem) => {
          if (backendItem) {
            setPersonnel((prev) => [{ ...backendItem, projectName: proj?.name || 'Şantiye' }, ...prev]);
          } else {
            setPersonnel((prev) => [created, ...prev]);
          }
        })
        .catch(() => {
          setPersonnel((prev) => [created, ...prev]);
        });

      setShowAddPersonnelModal(false);
      setNewPersonnel({ projectId: projects[0]?.id || 'proj-1', fullName: '', trade: 'Kalıpçı Ustası', duty: 'Kalıpçı Ekip Başı', phone: '' });
    }
  };

  // Additional Entity Update & Soft Delete/Restore Handlers
  const handleUpdateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTask) {
      setTasks(tasks.map((t) => (t.id === editingTask.id ? editingTask : t)));
      setShowEditTaskModal(false);
      setEditingTask(null);
    }
  };

  const handleSoftDeleteTask = (task: any) => {
    askConfirmation(
      'Görevi İptal Et',
      `"${task.title}" başlıklı görevi iptal etmek istediğinize emin misiniz?`,
      'Evet, İptal Et',
      'danger',
      () => {
        setTasks(tasks.map((t) => (t.id === task.id ? { ...t, isCancelled: true, status: 'CANCELLED' } : t)));
      }
    );
  };

  const handleRestoreTask = (task: any) => {
    askConfirmation(
      'Görevi Geri Yükle',
      `"${task.title}" başlıklı görevi tekrar aktif etmek istediğinize emin misiniz?`,
      'Evet, Geri Yükle',
      'emerald',
      () => {
        setTasks(tasks.map((t) => (t.id === task.id ? { ...t, isCancelled: false, status: 'PLANNED' } : t)));
      }
    );
  };

  const handleUpdateConcreteSlip = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingConcreteSlip) {
      setConcreteSlips(concreteSlips.map((s) => (s.id === editingConcreteSlip.id ? editingConcreteSlip : s)));
      setShowEditConcreteModal(false);
      setEditingConcreteSlip(null);
    }
  };

  const handleSoftDeleteConcrete = (slip: any) => {
    askConfirmation(
      'Beton Fişini İptal Et',
      `#${slip.slipNumber} numaralı beton fişini iptal etmek istediğinize emin misiniz?`,
      'Evet, İptal Et',
      'danger',
      () => {
        setConcreteSlips(concreteSlips.map((s) => (s.id === slip.id ? { ...s, isCancelled: true } : s)));
      }
    );
  };

  const handleRestoreConcrete = (slip: any) => {
    askConfirmation(
      'Beton Fişini Geri Yükle',
      `#${slip.slipNumber} numaralı beton fişini tekrar aktif etmek istediğinize emin misiniz?`,
      'Evet, Geri Yükle',
      'emerald',
      () => {
        setConcreteSlips(concreteSlips.map((s) => (s.id === slip.id ? { ...s, isCancelled: false } : s)));
      }
    );
  };

  const handleUpdateDailyReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDailyReport) {
      setDailyReports(dailyReports.map((r) => (r.id === editingDailyReport.id ? editingDailyReport : r)));
      setShowEditDailyModal(false);
      setEditingDailyReport(null);
    }
  };

  const handleSoftDeleteDailyReport = (report: any) => {
    askConfirmation(
      'Günlük Raporu İptal Et',
      `${report.reportDate} tarihli şantiye raporunu iptal etmek istediğinize emin misiniz?`,
      'Evet, İptal Et',
      'danger',
      () => {
        setDailyReports(dailyReports.map((r) => (r.id === report.id ? { ...r, isCancelled: true } : r)));
      }
    );
  };

  const handleRestoreDailyReport = (report: any) => {
    askConfirmation(
      'Günlük Raporu Geri Yükle',
      `${report.reportDate} tarihli şantiye raporunu tekrar aktif etmek istediğinize emin misiniz?`,
      'Evet, Geri Yükle',
      'emerald',
      () => {
        setDailyReports(dailyReports.map((r) => (r.id === report.id ? { ...r, isCancelled: false } : r)));
      }
    );
  };

  const handleUpdatePersonnel = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPersonnel) {
      setPersonnel(personnel.map((p) => (p.id === editingPersonnel.id ? editingPersonnel : p)));
      setShowEditPersonnelModal(false);
      setEditingPersonnel(null);
    }
  };

  const handleSoftDeletePersonnel = (worker: any) => {
    askConfirmation(
      'Personeli Pasife Al',
      `"${worker.fullName}" isimli personeli pasife almak istediğinize emin misiniz?`,
      'Evet, Pasife Al',
      'danger',
      () => {
        setPersonnel(personnel.map((p) => (p.id === worker.id ? { ...p, isCancelled: true } : p)));
      }
    );
  };

  const handleRestorePersonnel = (worker: any) => {
    askConfirmation(
      'Personeli Geri Yükle',
      `"${worker.fullName}" isimli personeli tekrar aktif yapmak istediğinize emin misiniz?`,
      'Evet, Geri Yükle',
      'emerald',
      () => {
        setPersonnel(personnel.map((p) => (p.id === worker.id ? { ...p, isCancelled: false } : p)));
      }
    );
  };

  const handleCreateMaterialRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMaterialRequest.itemName) {
      const proj = projects.find((p) => p.id === newMaterialRequest.projectId);
      const created = {
        id: `mr-${Date.now()}`,
        projectId: newMaterialRequest.projectId,
        projectName: proj?.name || 'Şantiye',
        reqNo: `REQ-${Math.floor(10000 + Math.random() * 90000)}`,
        itemName: newMaterialRequest.itemName,
        quantity: parseFloat(String(newMaterialRequest.quantity)) || 1,
        unit: newMaterialRequest.unit,
        urgency: newMaterialRequest.urgency,
        status: 'PENDING',
        requestedBy: newMaterialRequest.requestedBy || 'Saha Şefi',
        isCancelled: false,
      };

      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') || '' : '';
      const host = typeof window !== 'undefined' ? window.location.host : '';
      const parts = host.split('.');
      const subdomain = (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') ? parts[0] : '';
      const apiHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(subdomain ? { 'x-tenant-subdomain': subdomain } : {}),
      };

      fetch(`${apiHost}/api/v1/material-requisitions`, {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          projectId: newMaterialRequest.projectId,
          itemName: newMaterialRequest.itemName,
          quantity: parseFloat(String(newMaterialRequest.quantity)) || 1,
          unit: newMaterialRequest.unit,
          urgency: newMaterialRequest.urgency,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((backendItem) => {
          if (backendItem) {
            setMaterialRequests((prev) => [
              {
                ...backendItem,
                projectName: proj?.name || 'Şantiye',
                reqNo: backendItem.requisitionNo || `REQ-${backendItem.id?.slice(-5)}`,
                requestedBy: backendItem.requestedBy?.fullName || newMaterialRequest.requestedBy || 'Saha Şefi',
                requestDate: backendItem.createdAt,
              },
              ...prev,
            ]);
          } else {
            setMaterialRequests((prev) => [created, ...prev]);
          }
        })
        .catch(() => {
          setMaterialRequests((prev) => [created, ...prev]);
        });

      setShowAddMaterialModal(false);
      setNewMaterialRequest({ projectId: projects[0]?.id || 'proj-1', itemName: '', quantity: '', unit: 'Ton', urgency: 'Normal', requestedBy: 'Saha Şefi' });
    }
  };

  const handleUpdateMaterialRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMaterialRequest) {
      setMaterialRequests(materialRequests.map((m) => (m.id === editingMaterialRequest.id ? editingMaterialRequest : m)));
      setShowEditMaterialModal(false);
      setEditingMaterialRequest(null);
    }
  };

  const handleSoftDeleteMaterial = (req: any) => {
    askConfirmation(
      'Malzeme Talebini İptal Et',
      `"${req.itemName}" malzeme talebini silmek/iptal etmek istediğinize emin misiniz?`,
      'Evet, İptal Et',
      'danger',
      () => {
        setMaterialRequests(materialRequests.map((m) => (m.id === req.id ? { ...m, isCancelled: true } : m)));
      }
    );
  };

  const handleRestoreMaterial = (req: any) => {
    askConfirmation(
      'Malzeme Talebini Geri Yükle',
      `"${req.itemName}" malzeme talebini tekrar aktif etmek istediğinize emin misiniz?`,
      'Evet, Geri Yükle',
      'emerald',
      () => {
        setMaterialRequests(materialRequests.map((m) => (m.id === req.id ? { ...m, isCancelled: false } : m)));
      }
    );
  };

  const handleApproveMaterialRequest = (id: string) => {
    setMaterialRequests(materialRequests.map((m) => (m.id === id ? { ...m, status: 'APPROVED' } : m)));
  };

  const handleRejectMaterialRequest = (id: string) => {
    setMaterialRequests(materialRequests.map((m) => (m.id === id ? { ...m, status: 'REJECTED' } : m)));
  };

  const handleSoftDeleteProject = (project: any) => {
    askConfirmation(
      'Şantiyeyi Pasife Al',
      `"${project.name}" şantiyesini pasife almak istediğinize emin misiniz?`,
      'Evet, Pasife Al',
      'danger',
      () => {
        setProjects(projects.map((p) => (p.id === project.id ? { ...p, isCancelled: true } : p)));
      }
    );
  };

  const handleRestoreProject = (project: any) => {
    askConfirmation(
      'Şantiyeyi Geri Yükle',
      `"${project.name}" şantiyesini tekrar aktif etmek istediğinize emin misiniz?`,
      'Evet, Geri Yükle',
      'emerald',
      () => {
        setProjects(projects.map((p) => (p.id === project.id ? { ...p, isCancelled: false } : p)));
      }
    );
  };

  // Work Item / Metraj Progress Handlers
  const handleAddWorkItem = useCallback((projectId: string, item: { name: string; targetQuantity: number; unit: string }) => {
    setProjects((prevProjects) =>
      prevProjects.map((p) => {
        if (p.id === projectId) {
          const newItem = {
            id: `wi-${Date.now()}`,
            name: item.name,
            targetQuantity: item.targetQuantity,
            completedQuantity: 0,
            unit: item.unit,
          };
          return {
            ...p,
            workItems: [...(p.workItems || []), newItem],
          };
        }
        return p;
      })
    );
  }, []);

  const handleUpdateWorkItemProgress = useCallback((projectId: string, itemId: string, addedQuantity: number) => {
    setProjects((prevProjects) =>
      prevProjects.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            workItems: (p.workItems || []).map((wi: any) => {
              if (wi.id === itemId) {
                return {
                  ...wi,
                  completedQuantity: Math.min(wi.targetQuantity, (wi.completedQuantity || 0) + addedQuantity),
                };
              }
              return wi;
            }),
          };
        }
        return p;
      })
    );
  }, []);

  // Task Completion & Architect Note Modal State & Handlers
  const [showCompleteTaskModal, setShowCompleteTaskModal] = useState(false);
  const [showAddArchitectNoteModal, setShowAddArchitectNoteModal] = useState(false);
  const [selectedTaskForAction, setSelectedTaskForAction] = useState<any>(null);
  const [architectNoteInput, setArchitectNoteInput] = useState('');
  const [completionData, setCompletionData] = useState({ notes: '', photoUrl: '' });

  const handleCompleteTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTaskForAction) {
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === selectedTaskForAction.id
            ? {
                ...t,
                status: 'COMPLETED',
                completionNotes: completionData.notes || 'Saha imalatı tamamlandı ve teslim alındı.',
                completionPhotoUrl: completionData.photoUrl || '',
              }
            : t
        )
      );
      setShowCompleteTaskModal(false);
      setSelectedTaskForAction(null);
      setCompletionData({ notes: '', photoUrl: '' });
    }
  };

  const handleAddArchitectNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTaskForAction && architectNoteInput.trim()) {
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === selectedTaskForAction.id
            ? {
                ...t,
                architectNotes: [...(t.architectNotes || []), architectNoteInput.trim()],
              }
            : t
        )
      );
      setShowAddArchitectNoteModal(false);
      setSelectedTaskForAction(null);
      setArchitectNoteInput('');
    }
  };

  // Theme Styling Classes
  const bgMain = isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const sidebarBg = isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const headerBg = isDarkMode ? 'bg-slate-900/90 border-slate-800 text-slate-100' : 'bg-white/90 border-slate-200 text-slate-900 shadow-sm';
  const cardBg = isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/90 shadow-sm';
  const textTitle = isDarkMode ? 'text-slate-100' : 'text-slate-900 font-extrabold';
  const textSub = isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold';
  const inputBg = isDarkMode 
    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600' 
    : 'bg-slate-50 border-slate-300 text-slate-800 placeholder:text-slate-400';

  if (!mounted || tenantValidating) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 font-sans">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-rose-500 border-t-transparent animate-spin" />
          <span className="font-bold text-sm text-slate-300">ConstructERP Yükleniyor...</span>
        </div>
      </div>
    );
  }

  if (tenantNotFound) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full text-center space-y-6 bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto text-2xl font-black border border-rose-500/30">
            404
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-slate-100">Şirket Hesabı Bulunamadı</h1>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              <strong className="text-rose-400 font-mono text-xs">"{tenantNotFoundSlug}.constructerp.com"</strong> adında kayıtlı aktif bir şirket hesabı veya alt alan adı bulunmamaktadır.
            </p>
          </div>
          <div className="pt-2 space-y-3 text-xs font-bold">
            <a
              href="http://lvh.me:3000/register"
              className="block w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-lg shadow-rose-500/20"
            >
              Yeni Şirket (Tenant) Hesabı Aç
            </a>
            <a
              href="http://lvh.me:3000"
              className="block w-full py-3.5 rounded-2xl border border-slate-800 text-slate-400 hover:bg-slate-850"
            >
              Ana Sayfaya Dön
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans ${bgMain} selection:bg-rose-500 selection:text-white transition-colors duration-200 flex`}>
      {/* SIDEBAR NAVIGATION */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        selectedProjectId={selectedProjectId}
        setSelectedProjectId={setSelectedProjectId}
        projects={projects}
        tasks={filteredTasks}
        filteredConcreteSlips={filteredConcreteSlips}
        filteredDailyReports={filteredDailyReports}
        filteredPersonnel={filteredPersonnel}
        pendingRequestsCount={materialRequests.filter((r) => r.status === 'PENDING').length}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        handleLogout={handleLogout}
        currentUserRole={currentUserRole}
        setCurrentUserRole={setCurrentUserRole}
        customRoles={customRoles}
        sidebarBg={sidebarBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
        tenantSubdomain={tenantSubdomain}
        isPhase1FieldTestMode={true}
      />

      {/* MAIN CONTENT AREA */}
      <main ref={mainContentRef} className="flex-1 min-w-0 overflow-y-auto h-screen flex flex-col">
        <Header
          activeTab={activeTab}
          selectedProjectId={selectedProjectId}
          activeSelectedProject={activeSelectedProject}
          currentUser={currentUser}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
          headerBg={headerBg}
          textTitle={textTitle}
          textSub={textSub}
          cardBg={cardBg}
          inputBg={inputBg}
          currentUserRole={currentUserRole}
          setCurrentUserRole={setCurrentUserRole}
          customRoles={customRoles}
          handleLogout={handleLogout}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          isPhase1FieldTestMode={true}
        />

        {/* DEMO BANNER */}
        {(isDemoMode || currentUser?.tenantSlug === 'demo-insaat' || currentUser?.isDemo) && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-2.5 flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-amber-300 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-base">🧪</span>
              <span>
                <strong>Canlı Demo Modundasınız (Test İnşaat A.Ş.)</strong> — Sayfayı yenilediğinizde (<kbd className="px-1.5 py-0.5 bg-amber-200/60 dark:bg-amber-900/60 rounded font-mono text-[11px]">Ctrl + F5</kbd> veya F5) eklediğiniz geçici test verileri sıfırlanır. Veritabanı boyutu etkilenmez.
              </span>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem('isDemoMode');
                localStorage.removeItem('accessToken');
                localStorage.removeItem('user');
                router.push('/');
              }}
              className="text-amber-800 dark:text-amber-200 underline text-[11px] font-bold hover:opacity-80 cursor-pointer ml-4 shrink-0"
            >
              Demodan Çık
            </button>
          </div>
        )}

        <div className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
          <TopMetrics
            activeTab={activeTab}
            filteredTasksCount={filteredTasks.length}
            completedTasksCount={filteredTasks.filter((t) => t.status === 'COMPLETED').length}
            carriedOverTasksCount={filteredTasks.filter((t) => t.status === 'CARRIED_OVER').length}
            autoCarryoverEnabled={true}
            pendingRequestsCount={materialRequests.filter((r) => r.status === 'PENDING').length}
            filteredProjectsCount={projects.length}
            dailyReportsCount={filteredDailyReports.length}
            personnelCount={filteredPersonnel.length}
            materialsCount={materialRequests.length}
            cardBg={cardBg}
            textTitle={textTitle}
            textSub={textSub}
          />

          {/* ACTIVE TAB MODULE RENDERING */}
          {activeTab === 'dashboard' && (
            <DashboardModule
              projects={projects}
              selectedProjectId={selectedProjectId}
              tasks={filteredTasks}
              concreteSlips={filteredConcreteSlips}
              dailyReports={filteredDailyReports}
              personnel={filteredPersonnel}
              materialRequests={materialRequests}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
              setActiveTab={handleTabChange}
            />
          )}

          {activeTab === 'quantities' && (
            <QuantitiesModule
              projects={projects}
              selectedProjectId={selectedProjectId}
              setSelectedProjectId={setSelectedProjectId}
              handleAddWorkItem={handleAddWorkItem}
              handleUpdateWorkItemProgress={handleUpdateWorkItemProgress}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksModule
              tasks={filteredTasks}
              filteredTasks={filteredTasks}
              selectedTaskDate={selectedTaskDate}
              setSelectedTaskDate={setSelectedTaskDate}
              taskStatusFilter={taskStatusFilter}
              setTaskStatusFilter={setTaskStatusFilter}
              setShowAddTaskModal={setShowAddTaskModal}
              onOpenAddTaskModal={() => setShowAddTaskModal(true)}
              setEditingTask={setEditingTask}
              setShowEditTaskModal={setShowEditTaskModal}
              setSelectedTaskForAction={setSelectedTaskForAction}
              setShowCompleteTaskModal={setShowCompleteTaskModal}
              setShowAddArchitectNoteModal={setShowAddArchitectNoteModal}
              handleSoftDeleteTask={handleSoftDeleteTask}
              handleRestoreTask={handleRestoreTask}
              currentUserRole={currentUserRole}
              customRoles={customRoles}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}

          {activeTab === 'concrete' && (
            <ConcreteModule
              slips={concreteSlips}
              filteredConcreteSlips={filteredConcreteSlips}
              concreteStatusFilter={concreteStatusFilter}
              setConcreteStatusFilter={setConcreteStatusFilter}
              concreteSearchQuery={concreteSearchQuery}
              setConcreteSearchQuery={setConcreteSearchQuery}
              setShowAddConcreteModal={setShowAddConcreteModal}
              onOpenAddModal={() => setShowAddConcreteModal(true)}
              setEditingConcreteSlip={setEditingConcreteSlip}
              setShowEditConcreteModal={setShowEditConcreteModal}
              handleSoftDeleteConcrete={handleSoftDeleteConcrete}
              handleRestoreConcrete={handleRestoreConcrete}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}

          {activeTab === 'daily' && (
            <DailyReportsModule
              currentUser={currentUser}
              reports={filteredDailyReports}
              filteredDailyReports={filteredDailyReports}
              dailyStatusFilter={dailyStatusFilter}
              setDailyStatusFilter={setDailyStatusFilter}
              dailySearchQuery={dailyReportSearchQuery}
              setDailySearchQuery={setDailyReportSearchQuery}
              setShowAddDailyModal={setShowAddDailyModal}
              onOpenAddModal={() => setShowAddDailyModal(true)}
              setEditingDailyReport={setEditingDailyReport}
              setShowEditDailyModal={setShowEditDailyModal}
              handleSoftDeleteDailyReport={handleSoftDeleteDailyReport}
              handleRestoreDailyReport={handleRestoreDailyReport}
              currentUserRole={currentUserRole}
              customRoles={customRoles}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}

          {activeTab === 'personnel' && (
            <PersonnelModule
              personnel={filteredPersonnel}
              filteredPersonnel={filteredPersonnel}
              projects={projects}
              personnelStatusFilter={personnelStatusFilter}
              setPersonnelStatusFilter={setPersonnelStatusFilter}
              setShowAddPersonnelModal={setShowAddPersonnelModal}
              onOpenAddModal={() => setShowAddPersonnelModal(true)}
              setEditingWorker={setEditingPersonnel}
              setShowEditPersonnelModal={setShowEditPersonnelModal}
              setSelectedWorkerForAttendance={setSelectedWorkerForAttendance}
              setShowEditAttendanceModal={setShowEditAttendanceModal}
              selectedMonth={selectedMonth}
              setSelectedMonth={setSelectedMonth}
              handleSoftDeleteWorker={handleSoftDeletePersonnel}
              handleRestoreWorker={handleRestorePersonnel}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}

          {activeTab === 'materials' && (
            <MaterialsModule
              requests={materialRequests}
              filteredMaterialRequests={materialRequests.filter((m) => selectedProjectId === 'ALL' || m.projectId === selectedProjectId)}
              materialStatusFilter={materialStatusFilter}
              setMaterialStatusFilter={setMaterialStatusFilter}
              setShowAddMaterialModal={setShowAddMaterialModal}
              onOpenAddModal={() => setShowAddMaterialModal(true)}
              setEditingMaterialRequest={setEditingMaterialRequest}
              setShowEditMaterialModal={setShowEditMaterialModal}
              handleSoftDeleteMaterial={handleSoftDeleteMaterial}
              handleRestoreMaterial={handleRestoreMaterial}
              handleApproveMaterialRequest={handleApproveMaterialRequest}
              handleRejectMaterialRequest={handleRejectMaterialRequest}
              currentUserRole={currentUserRole}
              customRoles={customRoles}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}

          {activeTab === 'inventory' && <InventoryModule currentUser={currentUser} masterCatalog={masterCatalog} isDarkMode={isDarkMode} cardBg={cardBg} textTitle={textTitle} textSub={textSub} inputBg={inputBg} />}
          {activeTab === 'projects' && (
            <ProjectsModule
              projects={projects}
              filteredProjects={projects.filter((p) => selectedProjectId === 'ALL' || p.id === selectedProjectId)}
              setShowAddProjectModal={setShowAddProjectModal}
              onOpenAddModal={() => setShowAddProjectModal(true)}
              setEditingProject={setEditingProject}
              setShowEditProjectModal={setShowEditProjectModal}
              handleSoftDeleteProject={handleSoftDeleteProject}
              handleRestoreProject={handleRestoreProject}
              handleAddWorkItem={handleAddWorkItem}
              handleUpdateWorkItemProgress={handleUpdateWorkItemProgress}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}
          {activeTab === 'hse' && (
            <HseModule
              projects={projects}
              personnelList={personnel}
              selectedProjectId={selectedProjectId}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}
          {activeTab === 'equipment' && (
            <EquipmentModule
              projects={projects}
              selectedProjectId={selectedProjectId}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}
          {activeTab === 'gantt' && (
            <GanttModule
              projects={projects}
              personnel={personnel}
              selectedProjectId={selectedProjectId}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}
          {activeTab === 'documents' && (
            <DocumentsModule
              projects={projects}
              selectedProjectId={selectedProjectId}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}
          {activeTab === 'quality' && (
            <QualityModule
              projects={projects}
              personnel={personnel}
              selectedProjectId={selectedProjectId}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}
          {activeTab === 'subcontractors' && (
            <SubcontractorsModule
              contracts={[]}
              payments={[]}
              projects={projects}
              selectedProjectId={selectedProjectId}
              handleAddContract={() => {}}
              handleUpdateContract={() => {}}
              handleAddPayment={() => {}}
              handleUpdatePayment={() => {}}
              handleApprovePayment={() => {}}
              handleRejectPayment={() => {}}
              currentUserRole={currentUserRole}
              customRoles={customRoles}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
              companyTitle={systemSettings?.companyTitle || 'Çavuş İnşaat A.Ş.'}
              badgeCoral="inline-flex items-center gap-1 bg-rose-500/10 text-rose-500 px-2.5 py-0.5 rounded-full text-xs font-bold"
              badgeGreen="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-500 px-2.5 py-0.5 rounded-full text-xs font-bold"
              badgeRose="inline-flex items-center gap-1 bg-rose-500/10 text-rose-500 px-2.5 py-0.5 rounded-full text-xs font-bold"
            />
          )}
          {activeTab === 'settings' && (
            <SettingsModule
              filteredUsers={filteredUsers}
              userSearchQuery={userSearchQuery}
              setUserSearchQuery={setUserSearchQuery}
              userRoleFilter={userRoleFilter}
              setUserRoleFilter={setUserRoleFilter}
              systemSettings={systemSettings}
              setSystemSettings={setSystemSettings}
              customRoles={customRoles}
              setCustomRoles={setCustomRoles}
              setShowAddUserModal={setShowAddUserModal}
              setEditingUser={setEditingUser}
              setShowEditUserModal={setShowEditUserModal}
              setUserForPasswordReset={setUserForPasswordReset}
              setShowResetPasswordModal={setShowResetPasswordModal}
              onDeleteUser={handleDeleteUser}
              onUnsavedChangesChange={setHasSettingsUnsavedChanges}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              textTitle={textTitle}
              textSub={textSub}
              inputBg={inputBg}
            />
          )}
        </div>
      </main>

      {/* MODALS */}
      <AddUserModal
        isOpen={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        onSave={handleSaveUser}
        customRoles={customRoles}
        projects={projects}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />

      <EditUserModal
        isOpen={showEditUserModal}
        onClose={() => {
          setShowEditUserModal(false);
          setEditingUser(null);
        }}
        onSave={handleUpdateUser}
        editingUser={editingUser}
        customRoles={customRoles}
        projects={projects}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />

      <ResetPasswordModal
        isOpen={showResetPasswordModal}
        onClose={() => {
          setShowResetPasswordModal(false);
          setUserForPasswordReset(null);
        }}
        user={userForPasswordReset}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />

      <ForceChangePasswordModal
        isOpen={showForceChangePassword || Boolean(currentUser?.mustChangePassword)}
        onSuccess={() => {
          setShowForceChangePassword(false);
          setCurrentUser((prev: any) => (prev ? { ...prev, mustChangePassword: false } : null));
          const storedUser = localStorage.getItem('user');
          if (storedUser) {
            try {
              const parsed = JSON.parse(storedUser);
              parsed.mustChangePassword = false;
              localStorage.setItem('user', JSON.stringify(parsed));
            } catch (e) {}
          }
        }}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />
      <ProjectModal
        isOpen={showAddProjectModal}
        onClose={() => setShowAddProjectModal(false)}
        onSubmit={handleCreateProject}
        projectData={newProject}
        setProjectData={setNewProject}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
        title="Yeni Şantiye Projesi Kaydı"
      />

      <ProjectModal
        isOpen={showEditProjectModal}
        onClose={() => setShowEditProjectModal(false)}
        onSubmit={handleUpdateProject}
        projectData={editingProject || {}}
        setProjectData={setEditingProject}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
        title="Şantiye Bilgilerini Güncelle"
        isEditing={true}
      />

      <AddTaskModal
        isOpen={showAddTaskModal}
        onClose={() => setShowAddTaskModal(false)}
        onSubmit={handleCreateTask}
        taskData={newTask}
        setTaskData={setNewTask}
        projects={projects}
        personnel={personnel}
        subcontractorList={subcontractors}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />

      <AddTaskModal
        isOpen={showEditTaskModal}
        onClose={() => {
          setShowEditTaskModal(false);
          setEditingTask(null);
        }}
        onSubmit={handleUpdateTask}
        taskData={editingTask || {}}
        setTaskData={setEditingTask}
        projects={projects}
        personnel={personnel}
        subcontractorList={subcontractors}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
        title="Şantiye Görevini Güncelle"
        isEditing={true}
      />

      <CompleteTaskModal
        isOpen={showCompleteTaskModal}
        onClose={() => {
          setShowCompleteTaskModal(false);
          setSelectedTaskForAction(null);
        }}
        onSubmit={handleCompleteTaskSubmit}
        task={selectedTaskForAction}
        completionData={completionData}
        setCompletionData={setCompletionData}
        requireCompletionPhoto={systemSettings?.requireCompletionPhoto}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />

      <AddArchitectNoteModal
        isOpen={showAddArchitectNoteModal}
        onClose={() => {
          setShowAddArchitectNoteModal(false);
          setSelectedTaskForAction(null);
        }}
        onSubmit={handleAddArchitectNoteSubmit}
        task={selectedTaskForAction}
        architectNoteInput={architectNoteInput}
        setArchitectNoteInput={setArchitectNoteInput}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />

      <AddConcreteModal
        isOpen={showAddConcreteModal}
        onClose={() => setShowAddConcreteModal(false)}
        onSubmit={handleCreateConcreteSlip}
        slipData={newSlip}
        setSlipData={setNewSlip}
        projects={projects}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />

      <AddConcreteModal
        isOpen={showEditConcreteModal}
        onClose={() => {
          setShowEditConcreteModal(false);
          setEditingConcreteSlip(null);
        }}
        onSubmit={handleUpdateConcreteSlip}
        slipData={editingConcreteSlip || {}}
        setSlipData={setEditingConcreteSlip}
        projects={projects}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
        title="Beton İrsaliye Fişini Güncelle"
        isEditing={true}
      />

      <DailyReportModal
        isOpen={showAddDailyModal}
        onClose={() => setShowAddDailyModal(false)}
        onSubmit={handleCreateDailyReport}
        reportData={newDaily}
        setReportData={setNewDaily}
        workerEntries={dailyWorkerEntries}
        setWorkerEntries={setDailyWorkerEntries}
        projects={projects}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
        title="Yeni Şantiye Günlük Raporu"
      />

      <DailyReportModal
        isOpen={showEditDailyModal}
        onClose={() => {
          setShowEditDailyModal(false);
          setEditingDailyReport(null);
        }}
        onSubmit={handleUpdateDailyReport}
        reportData={editingDailyReport || {}}
        setReportData={setEditingDailyReport}
        workerEntries={dailyWorkerEntries}
        setWorkerEntries={setDailyWorkerEntries}
        projects={projects}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
        title="Şantiye Günlük Raporunu Güncelle"
        isEditing={true}
      />

      <AddPersonnelModal
        isOpen={showAddPersonnelModal}
        onClose={() => setShowAddPersonnelModal(false)}
        onSubmit={handleCreatePersonnel}
        personnelData={newPersonnel}
        setPersonnelData={setNewPersonnel}
        projects={projects}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />

      <AddPersonnelModal
        isOpen={showEditPersonnelModal}
        onClose={() => {
          setShowEditPersonnelModal(false);
          setEditingPersonnel(null);
        }}
        onSubmit={handleUpdatePersonnel}
        personnelData={editingPersonnel || {}}
        setPersonnelData={setEditingPersonnel}
        projects={projects}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
        title="Personel Bilgilerini Güncelle"
        isEditing={true}
      />

      <EditAttendanceModal
        isOpen={showEditAttendanceModal}
        onClose={() => {
          setShowEditAttendanceModal(false);
          setSelectedWorkerForAttendance(null);
        }}
        worker={selectedWorkerForAttendance}
        selectedMonth={selectedMonth}
        onSaveAttendance={handleSaveAttendance}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />

      <AddMaterialModal
        isOpen={showAddMaterialModal}
        onClose={() => setShowAddMaterialModal(false)}
        onSubmit={handleCreateMaterialRequest}
        materialData={newMaterialRequest}
        setMaterialData={setNewMaterialRequest}
        projects={projects}
        masterCatalog={masterCatalog}
        personnel={personnel}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
      />

      <AddMaterialModal
        isOpen={showEditMaterialModal}
        onClose={() => {
          setShowEditMaterialModal(false);
          setEditingMaterialRequest(null);
        }}
        onSubmit={handleUpdateMaterialRequest}
        materialData={editingMaterialRequest || {}}
        setMaterialData={setEditingMaterialRequest}
        projects={projects}
        masterCatalog={masterCatalog}
        personnel={personnel}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        textTitle={textTitle}
        textSub={textSub}
        inputBg={inputBg}
        isEditing={true}
      />

      {/* CONFIRMATION MODAL & LIGHTBOX */}
      {confirmModalConfig && (
        <ConfirmModal
          isOpen={confirmModalConfig.isOpen}
          onClose={() => setConfirmModalConfig(null)}
          onConfirm={confirmModalConfig.onConfirm}
          title={confirmModalConfig.title}
          message={confirmModalConfig.message}
          confirmText={confirmModalConfig.confirmText}
          variant={confirmModalConfig.variant}
        />
      )}

      {previewImageModal && (
        <PhotoLightboxModal
          isOpen={previewImageModal.isOpen}
          onClose={() => setPreviewImageModal(null)}
          url={previewImageModal.url}
          title={previewImageModal.title}
        />
      )}
    </div>
  );
}
