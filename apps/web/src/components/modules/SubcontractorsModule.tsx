'use client';

import React, { useState } from 'react';
import {
  Building2,
  FileSpreadsheet,
  Printer,
  Filter,
  X,
  Plus,
  FileText,
  Calculator,
  Check,
  Ban,
  Eye,
  ShieldCheck,
  Calendar,
  Clock,
  Briefcase,
  Edit,
  Trash2,
  Paperclip,
  Download,
  File,
  Settings,
  Percent,
  TrendingDown,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  FileCheck,
} from 'lucide-react';
import { formatDateTimeTR, exportToCSV, exportToPDFPrint } from '../../utils/exportUtils';
import { getTodayIsoString } from '../../utils/dateUtils';
import { CustomRole, hasPermission } from '../../types/rbac';
import { AlertModal } from '../modals/AlertModal';

const INITIAL_CONTRACTS: SubcontractorContract[] = [];

const INITIAL_PAYMENTS: SubcontractorPayment[] = [];

export interface SubcontractorContractAttachment {
  id: string;
  name: string;
  size?: string;
  uploadedAt: string;
}

export interface SubcontractorContractItem {
  id: string;
  title: string;
  unit: string;
  unitPrice: number;
  contractQuantity: number;
}

export interface SubcontractorContract {
  id: string;
  subcontractorName: string;
  trade: string;
  projectId: string;
  projectName: string;
  contractNo: string;
  contractDate: string;
  contactPerson: string;
  phone: string;
  taxNumber: string;
  retentionRate: number; // default 5 (%)
  withholdingRate: number; // default 1 (%)
  items: SubcontractorContractItem[];
  attachments?: SubcontractorContractAttachment[];
  status: 'ACTIVE' | 'PASSIVE';
}

export interface SubcontractorPaymentItemProgress {
  itemId: string;
  itemTitle: string;
  unit: string;
  unitPrice: number;
  previousQuantity: number;
  currentQuantity: number; // Bu dönem yapılan
  totalQuantity: number;
  totalAmount: number;
}

export interface SubcontractorPayment {
  id: string;
  contractId: string;
  subcontractorName: string;
  projectName: string;
  periodNo: number;
  startDate: string;
  endDate: string;
  itemsProgress: SubcontractorPaymentItemProgress[];
  grossAmount: number;
  retentionRate: number; // Snapshot rate at time of creation!
  retentionAmount: number;
  withholdingRate: number; // Snapshot rate at time of creation!
  withholdingAmount: number;
  advanceDeduction: number;
  penaltyDeduction?: number; // Saha / İSG Ceza Kesintisi
  vatRate?: number; // %20 KDV
  vatAmount?: number; // KDV tutarı
  subtotalBeforeTax?: number; // Vergi Öncesi Matrah
  netAmount: number;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'PAID' | 'REJECTED';
  actionedByName?: string;
  actionedAt?: string;
  notes?: string;
}

interface SubcontractorsModuleProps {
  contracts: SubcontractorContract[];
  payments: SubcontractorPayment[];
  projects: any[];
  selectedProjectId: string;
  activeSelectedProjectName?: string;
  companyTitle?: string;
  handleAddContract: (contract: SubcontractorContract) => void;
  handleUpdateContract: (contract: SubcontractorContract) => void;
  handleAddPayment: (payment: SubcontractorPayment) => void;
  handleUpdatePayment: (payment: SubcontractorPayment) => void;
  handleApprovePayment: (paymentId: string) => void;
  handleRejectPayment: (paymentId: string) => void;
  currentUserRole?: string;
  customRoles?: CustomRole[];
  isDarkMode: boolean;
  cardBg: string;
  textTitle: string;
  textSub: string;
  inputBg: string;
  badgeCoral: string;
  badgeGreen: string;
  badgeRose: string;
}

export const SubcontractorsModule: React.FC<SubcontractorsModuleProps> = ({
  contracts,
  payments,
  projects,
  selectedProjectId,
  activeSelectedProjectName,
  companyTitle,
  handleAddContract,
  handleUpdateContract,
  handleAddPayment,
  handleUpdatePayment,
  handleApprovePayment,
  handleRejectPayment,
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  isDarkMode,
  cardBg,
  textTitle,
  textSub,
  inputBg,
  badgeCoral,
  badgeGreen,
  badgeRose,
}) => {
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

  // Local state with localStorage persistence for standalone / test mode
  const [localContracts, setLocalContracts] = useState<SubcontractorContract[]>(() => {
    if (typeof window === 'undefined') return INITIAL_CONTRACTS;
    const saved = localStorage.getItem('erp_subcontractor_contracts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return INITIAL_CONTRACTS;
  });

  const [localPayments, setLocalPayments] = useState<SubcontractorPayment[]>(() => {
    if (typeof window === 'undefined') return INITIAL_PAYMENTS;
    const saved = localStorage.getItem('erp_subcontractor_payments');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return INITIAL_PAYMENTS;
  });

  const effectiveContracts = contracts && contracts.length > 0 ? contracts : localContracts;
  const effectivePayments = payments && payments.length > 0 ? payments : localPayments;

  const saveContracts = (newContracts: SubcontractorContract[]) => {
    setLocalContracts(newContracts);
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_subcontractor_contracts', JSON.stringify(newContracts));
    }
  };

  const savePayments = (newPayments: SubcontractorPayment[]) => {
    setLocalPayments(newPayments);
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_subcontractor_payments', JSON.stringify(newPayments));
    }
  };

  // Sub-Tab Switcher State: 'PAYMENTS' | 'CONTRACTS'
  const [subTab, setSubTab] = useState<'PAYMENTS' | 'CONTRACTS'>('PAYMENTS');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Popup Modal States
  const [showAddContractModal, setShowAddContractModal] = useState(false);
  const [editingContract, setEditingContract] = useState<SubcontractorContract | null>(null);

  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState<SubcontractorPayment | null>(null);

  const [selectedPaymentDetail, setSelectedPaymentDetail] = useState<SubcontractorPayment | null>(null);
  const [selectedContractDetail, setSelectedContractDetail] = useState<SubcontractorContract | null>(null);

  // Contract Form State
  const [contractFormData, setContractFormData] = useState<Partial<SubcontractorContract>>({
    subcontractorName: '',
    trade: '',
    projectId: projects[0]?.id || '',
    contractNo: `SOZ-2026-00${effectiveContracts.length + 1}`,
    contractDate: getTodayIsoString() || '2026-08-31',
    contactPerson: '',
    phone: '',
    taxNumber: '',
    retentionRate: 5,
    withholdingRate: 1,
    items: [],
    attachments: [],
  });

  // Payment Form State
  const [selectedContractForPayment, setSelectedContractForPayment] = useState<string>(effectiveContracts[0]?.id || '');
  const [paymentPeriodNo, setPaymentPeriodNo] = useState<number>(1);
  const [paymentQuantitiesInput, setPaymentQuantitiesInput] = useState<{ [itemId: string]: number }>({});
  const [advanceInput, setAdvanceInput] = useState<string>('0');
  const [penaltyInput, setPenaltyInput] = useState<string>('0');
  const [retentionRateInput, setRetentionRateInput] = useState<number>(5);
  const [withholdingRateInput, setWithholdingRateInput] = useState<number>(1);
  const [vatRateInput, setVatRateInput] = useState<number>(20);

  // File Upload Simulator State for Contract Modal
  const [newAttachmentName, setNewAttachmentName] = useState('');

  // Filtered Payments List
  const filteredPayments = effectivePayments.filter((p) => {
    const matchProject = selectedProjectId === 'ALL' || effectiveContracts.find((c) => c.id === p.contractId)?.projectId === selectedProjectId;
    
    let matchStatus = true;
    if (statusFilter === 'PENDING') matchStatus = p.status === 'PENDING_APPROVAL';
    else if (statusFilter === 'APPROVED') matchStatus = p.status === 'APPROVED' || p.status === 'PAID';
    else if (statusFilter === 'REJECTED') matchStatus = p.status === 'REJECTED';

    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      p.subcontractorName.toLowerCase().includes(q) ||
      p.projectName.toLowerCase().includes(q) ||
      `${p.periodNo}`.includes(q);

    return matchProject && matchStatus && matchQuery;
  });

  // Filtered Contracts List
  const filteredContracts = effectiveContracts.filter((c) => {
    const matchProject = selectedProjectId === 'ALL' || c.projectId === selectedProjectId;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      c.subcontractorName.toLowerCase().includes(q) ||
      c.trade.toLowerCase().includes(q) ||
      c.contractNo.toLowerCase().includes(q) ||
      c.contactPerson.toLowerCase().includes(q);

    return matchProject && matchQuery;
  });

  // --- CASH FLOW PROJECTION CALCULATIONS (DYNAMICALLY FILTERED BY PAYMENT DATES & PERIODS) ---
  // 30 Days: Payments in August 2026 (1. Dönem) pending approval
  const forecast30Days = effectivePayments
    .filter((p) => {
      const isAug = p.startDate?.includes('2026-08') || p.endDate?.includes('2026-08') || p.periodNo === 1;
      return isAug && p.status === 'PENDING_APPROVAL';
    })
    .reduce((sum, p) => sum + (p.netAmount || 0), 0);

  // 60 Days: Cumulative pending/approved payments up to 60 days (August 2026 + September 2026 / 1. & 2. Dönem)
  const forecast60Days = effectivePayments
    .filter((p) => {
      const is60Days = p.startDate?.includes('2026-08') || p.startDate?.includes('2026-09') || p.periodNo <= 2;
      return is60Days && (p.status === 'PENDING_APPROVAL' || p.status === 'APPROVED');
    })
    .reduce((sum, p) => sum + (p.netAmount || 0), 0);

  // 90 Days: Cumulative 3-month total obligations (August + September + October 2026 / All 3 Periods)
  const forecast90Days = effectivePayments
    .filter((p) => p.status === 'PENDING_APPROVAL' || p.status === 'APPROVED' || p.status === 'PAID')
    .reduce((sum, p) => sum + (p.netAmount || 0), 0);

  // Open Contract Create/Edit Modal
  const openContractModal = (contractToEdit?: SubcontractorContract) => {
    if (contractToEdit) {
      setEditingContract(contractToEdit);
      setContractFormData(contractToEdit);
    } else {
      setEditingContract(null);
      setContractFormData({
        subcontractorName: '',
        trade: '',
        projectId: selectedProjectId === 'ALL' ? (projects[0]?.id || '') : selectedProjectId,
        contractNo: `SOZ-2026-00${effectiveContracts.length + 1}`,
        contractDate: getTodayIsoString(),
        contactPerson: '',
        phone: '',
        taxNumber: '',
        retentionRate: 5,
        withholdingRate: 1,
        items: [],
        attachments: [],
      });
    }
    setShowAddContractModal(true);
  };

  // Submit Contract Form
  const handleContractFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractFormData.subcontractorName || !contractFormData.contractNo) return;

    const todayIso = getTodayIsoString();
    if (contractFormData.contractDate && contractFormData.contractDate < todayIso) {
      setAlertModalConfig({
        isOpen: true,
        title: 'Geçersiz Sözleşme Tarihi',
        message: 'Sözleşme imza tarihi geçmiş bir tarih olamaz. Lütfen bugün veya gelecek bir tarih seçin.',
        variant: 'warning',
      });
      return;
    }

    const selectedProjObj = projects.find((p) => p.id === contractFormData.projectId);

    const savedContract: SubcontractorContract = {
      id: editingContract ? editingContract.id : `cnt-${Date.now()}`,
      subcontractorName: contractFormData.subcontractorName || '',
      trade: contractFormData.trade || 'Genel İnşaat',
      projectId: contractFormData.projectId || 'proj-1',
      projectName: selectedProjObj ? selectedProjObj.name : 'Sarıyer Konut Projesi',
      contractNo: contractFormData.contractNo || 'SOZ-2026-001',
      contractDate: contractFormData.contractDate || '2026-08-31',
      contactPerson: contractFormData.contactPerson || 'Selim Özdemir',
      phone: contractFormData.phone || '0533 123 45 67',
      taxNumber: contractFormData.taxNumber || '1234567890',
      retentionRate: Number(contractFormData.retentionRate) || 5,
      withholdingRate: Number(contractFormData.withholdingRate) || 1,
      items: contractFormData.items || [],
      attachments: contractFormData.attachments || [],
      status: 'ACTIVE',
    };

    if (editingContract) {
      handleUpdateContract(savedContract);
      saveContracts(localContracts.map((c) => (c.id === savedContract.id ? savedContract : c)));
    } else {
      handleAddContract(savedContract);
      saveContracts([savedContract, ...localContracts]);
    }
    setShowAddContractModal(false);
  };

  // Add Item to Contract Form
  const addContractItemRow = () => {
    const newItem: SubcontractorContractItem = {
      id: `pos-${Date.now()}`,
      title: 'Yeni İmalat Pozu',
      unit: 'm²',
      unitPrice: 100,
      contractQuantity: 500,
    };
    setContractFormData({
      ...contractFormData,
      items: [...(contractFormData.items || []), newItem],
    });
  };

  // Remove Item from Contract Form
  const removeContractItemRow = (id: string) => {
    setContractFormData({
      ...contractFormData,
      items: (contractFormData.items || []).filter((i) => i.id !== id),
    });
  };

  // Update Item field in Contract Form
  const updateContractItemField = (id: string, field: keyof SubcontractorContractItem, value: any) => {
    setContractFormData({
      ...contractFormData,
      items: (contractFormData.items || []).map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    });
  };

  // Add Attachment file to Contract Form
  const handleAddAttachment = () => {
    if (!newAttachmentName) return;
    const newFile: SubcontractorContractAttachment = {
      id: `att-${Date.now()}`,
      name: newAttachmentName.endsWith('.pdf') ? newAttachmentName : `${newAttachmentName}.pdf`,
      size: '1.8 MB',
      uploadedAt: '31.08.2026',
    };
    setContractFormData({
      ...contractFormData,
      attachments: [...(contractFormData.attachments || []), newFile],
    });
    setNewAttachmentName('');
  };

  // Open Payment Create/Edit Modal
  const openPaymentModal = (paymentToEdit?: SubcontractorPayment) => {
    if (paymentToEdit) {
      setEditingPayment(paymentToEdit);
      setSelectedContractForPayment(paymentToEdit.contractId);
      setPaymentPeriodNo(paymentToEdit.periodNo);
      setAdvanceInput(paymentToEdit.advanceDeduction.toString());
      setPenaltyInput((paymentToEdit.penaltyDeduction || 0).toString());
      setRetentionRateInput(paymentToEdit.retentionRate);
      setWithholdingRateInput(paymentToEdit.withholdingRate || 1);
      setVatRateInput(paymentToEdit.vatRate || 20);

      const initialQtyMap: { [key: string]: number } = {};
      paymentToEdit.itemsProgress.forEach((ip) => {
        initialQtyMap[ip.itemId] = ip.currentQuantity;
      });
      setPaymentQuantitiesInput(initialQtyMap);
    } else {
      const activeContract = effectiveContracts.find((c) => c.id === (selectedContractForPayment || effectiveContracts[0]?.id));
      setEditingPayment(null);
      setSelectedContractForPayment(effectiveContracts[0]?.id || '');
      setPaymentPeriodNo(effectivePayments.length + 1);
      setAdvanceInput('0');
      setPenaltyInput('0');
      setRetentionRateInput(activeContract ? activeContract.retentionRate : 5);
      setWithholdingRateInput(activeContract ? activeContract.withholdingRate : 1);
      setVatRateInput(20);
      setPaymentQuantitiesInput({});
    }
    setShowAddPaymentModal(true);
  };

  // Live Modal Stoppage Computations
  const computeModalFinancials = () => {
    const targetContract = effectiveContracts.find((c) => c.id === selectedContractForPayment);
    if (!targetContract) return { gross: 0, retention: 0, withholding: 0, advance: 0, penalty: 0, subtotal: 0, vat: 0, net: 0 };

    let gross = 0;
    targetContract.items.forEach((item) => {
      const qty = Number(paymentQuantitiesInput[item.id]) || 0;
      gross += qty * item.unitPrice;
    });

    const retention = (gross * retentionRateInput) / 100;
    const withholding = (gross * withholdingRateInput) / 100;
    const advance = parseFloat(advanceInput) || 0;
    const penalty = parseFloat(penaltyInput) || 0;

    const subtotal = Math.max(0, gross - (retention + withholding + advance + penalty));
    const vat = (subtotal * vatRateInput) / 100;
    const net = subtotal + vat;

    return { gross, retention, withholding, advance, penalty, subtotal, vat, net };
  };

  const modalFin = computeModalFinancials();

  // Submit Payment Create/Edit Form
  const handlePaymentFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetContract = effectiveContracts.find((c) => c.id === selectedContractForPayment);
    if (!targetContract) return;

    const itemsProgress: SubcontractorPaymentItemProgress[] = targetContract.items.map((item) => {
      const currentQty = Number(paymentQuantitiesInput[item.id]) || 0;
      const prevQty = 0;
      const totalQty = prevQty + currentQty;
      const totalAmount = currentQty * item.unitPrice;
      return {
        itemId: item.id,
        itemTitle: item.title,
        unit: item.unit,
        unitPrice: item.unitPrice,
        previousQuantity: prevQty,
        currentQuantity: currentQty,
        totalQuantity: totalQty,
        totalAmount,
      };
    });

    const grossAmount = itemsProgress.reduce((sum, i) => sum + i.totalAmount, 0);

    const retentionAmount = (grossAmount * retentionRateInput) / 100;
    const withholdingAmount = (grossAmount * withholdingRateInput) / 100;
    const advanceDeduction = parseFloat(advanceInput) || 0;
    const penaltyDeduction = parseFloat(penaltyInput) || 0;

    const subtotalBeforeTax = Math.max(0, grossAmount - (retentionAmount + withholdingAmount + advanceDeduction + penaltyDeduction));
    const vatAmount = (subtotalBeforeTax * vatRateInput) / 100;
    const netAmount = subtotalBeforeTax + vatAmount;

    const savedPayment: SubcontractorPayment = {
      id: editingPayment ? editingPayment.id : `pay-${Date.now()}`,
      contractId: targetContract.id,
      subcontractorName: targetContract.subcontractorName,
      projectName: targetContract.projectName,
      periodNo: paymentPeriodNo,
      startDate: '2026-08-01',
      endDate: '2026-08-31',
      itemsProgress,
      grossAmount,
      retentionRate: retentionRateInput,
      retentionAmount,
      withholdingRate: withholdingRateInput,
      withholdingAmount,
      advanceDeduction,
      penaltyDeduction,
      vatRate: vatRateInput,
      vatAmount,
      subtotalBeforeTax,
      netAmount,
      status: editingPayment ? editingPayment.status : 'PENDING_APPROVAL',
      notes: 'Saha hakediş metraj kontrolü yapıldı. %5 teminat ve %1 stopaj mahsubu uygulandı.',
    };

    if (editingPayment) {
      handleUpdatePayment(savedPayment);
      savePayments(localPayments.map((p) => (p.id === savedPayment.id ? savedPayment : p)));
    } else {
      handleAddPayment(savedPayment);
      savePayments([savedPayment, ...localPayments]);
    }
    setShowAddPaymentModal(false);
  };

  // Export Excel
  const handleExportCSV = () => {
    const headers = ['Taşeron Adı', 'Şantiye', 'Hakediş No', 'Brüt Hakediş (TL)', 'Teminat Tutarı', 'Stopaj Tutarı', 'Avans Mahsubu', 'İSG Cezası', 'KDV Tutarı', 'Net Ödenecek (TL)', 'Durum'];
    const rows = filteredPayments.map((p) => [
      p.subcontractorName,
      p.projectName,
      `${p.periodNo}. Hakediş`,
      p.grossAmount,
      `-%${p.retentionRate} (₺${p.retentionAmount})`,
      `-%${p.withholdingRate} (₺${p.withholdingAmount})`,
      `₺${p.advanceDeduction}`,
      `₺${p.penaltyDeduction || 0}`,
      `+%${p.vatRate || 20} (₺${p.vatAmount || 0})`,
      p.netAmount,
      p.status === 'APPROVED' ? 'Onaylandı' : p.status === 'REJECTED' ? 'Reddedildi' : 'Onay Bekliyor',
    ]);
    exportToCSV('Taseron_Hakedis_Icmal_Raporu', headers, rows);
  };

  // Export PDF / Print Certificate
  const handlePrintCertificate = (payment: SubcontractorPayment) => {
    const displayCompanyTitle = (companyTitle || 'ÇAVUŞ İNŞAAT VE TİC. LTD. ŞTİ.').toUpperCase();
    const htmlTable = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b;">
        <div style="text-align: center; border-bottom: 2px solid #f06e5b; padding-bottom: 12px; margin-bottom: 20px;">
          <h2 style="margin: 0; color: #f06e5b; font-size: 20px;">${displayCompanyTitle}</h2>
          <h3 style="margin: 4px 0 0 0; font-size: 16px; color: #334155;">TAŞERON DÖNEMLİK HAKEDİŞ İCMAL CETVELİ</h3>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px;">
          <tr>
            <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; background: #f8fafc;">Şantiye / Proje:</td>
            <td style="padding: 6px; border: 1px solid #cbd5e1;">${payment.projectName}</td>
            <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; background: #f8fafc;">Hakediş Dönem No:</td>
            <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; color: #f06e5b;">#0${payment.periodNo} (HAKEDİŞ CETVELİ)</td>
          </tr>
          <tr>
            <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; background: #f8fafc;">Taşeron Yüklenici:</td>
            <td style="padding: 6px; border: 1px solid #cbd5e1;"><b>${payment.subcontractorName}</b></td>
            <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; background: #f8fafc;">Dönem Tarihi:</td>
            <td style="padding: 6px; border: 1px solid #cbd5e1;">${payment.startDate} — ${payment.endDate}</td>
          </tr>
        </table>

        <h4 style="color: #f06e5b; margin: 12px 0 6px 0; font-size: 13px;">1. DÖNEMLİK İMALAT METRAJ & POZ DETAYLARI</h4>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 11px;">
          <thead>
            <tr style="background: #e2e8f0; text-align: left;">
              <th style="padding: 8px; border: 1px solid #cbd5e1;">Poz / İmalat Tanımı</th>
              <th style="padding: 8px; border: 1px solid #cbd5e1;">Birim</th>
              <th style="padding: 8px; border: 1px solid #cbd5e1;">Birim Fiyat</th>
              <th style="padding: 8px; border: 1px solid #cbd5e1;">Bu Dönem Metraj</th>
              <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: right;">Toplam Tutar (TL)</th>
            </tr>
          </thead>
          <tbody>
            ${payment.itemsProgress
              .map(
                (item) => `
              <tr>
                <td style="padding: 6px; border: 1px solid #cbd5e1;"><b>${item.itemTitle}</b></td>
                <td style="padding: 6px; border: 1px solid #cbd5e1;">${item.unit}</td>
                <td style="padding: 6px; border: 1px solid #cbd5e1;">₺${item.unitPrice.toLocaleString('tr-TR')}</td>
                <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; color: #f06e5b;">${item.currentQuantity} ${item.unit}</td>
                <td style="padding: 6px; border: 1px solid #cbd5e1; text-align: right; font-weight: bold;">₺${item.totalAmount.toLocaleString('tr-TR')}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <h4 style="color: #f06e5b; margin: 12px 0 6px 0; font-size: 13px;">2. MALİ KESİNTİLER & NET MATRAH TABLOSU</h4>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 12px;">
          <tr>
            <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold; background: #f8fafc;">(+) Brüt İmalat Hakediş Tutarı:</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: right; font-weight: bold;">₺${payment.grossAmount.toLocaleString('tr-TR')}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #cbd5e1; color: #dc2626;">(-) Teminat Kesintisi (%${payment.retentionRate}):</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: right; color: #dc2626;">-₺${payment.retentionAmount.toLocaleString('tr-TR')}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #cbd5e1; color: #dc2626;">(-) Stopaj Vergisi Kesintisi (%${payment.withholdingRate}):</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: right; color: #dc2626;">-₺${payment.withholdingAmount.toLocaleString('tr-TR')}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #cbd5e1; color: #dc2626;">(-) Avans Mahsubu Tutarı:</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: right; color: #dc2626;">-₺${(payment.advanceDeduction || 0).toLocaleString('tr-TR')}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #cbd5e1; color: #dc2626;">(-) Saha / İSG Ceza Kesintisi:</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: right; color: #dc2626;">-₺${(payment.penaltyDeduction || 0).toLocaleString('tr-TR')}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold; background: #f8fafc;">(+) KDV Tutarı (%${payment.vatRate || 20}):</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: right; font-weight: bold; color: #2563eb;">+₺${(payment.vatAmount || 0).toLocaleString('tr-TR')}</td>
          </tr>
          <tr style="background: #ecfdf5; font-size: 14px;">
            <td style="padding: 10px; border: 2px solid #059669; font-weight: black; color: #047857;">(=) NET ÖDENECEK HAKEDİŞ TUTARI:</td>
            <td style="padding: 10px; border: 2px solid #059669; text-align: right; font-weight: black; color: #047857;">₺${payment.netAmount.toLocaleString('tr-TR')}</td>
          </tr>
        </table>

        <div style="display: flex; justify-content: space-between; margin-top: 40px; text-align: center; font-size: 11px;">
          <div style="width: 22%; border-top: 1px solid #94a3b8; padding-top: 6px;">
            <b>Hazırlayan</b><br/>Saha Mühendisi
          </div>
          <div style="width: 22%; border-top: 1px solid #94a3b8; padding-top: 6px;">
            <b>Kontrol Eden</b><br/>Şantiye Şefi
          </div>
          <div style="width: 22%; border-top: 1px solid #94a3b8; padding-top: 6px;">
            <b>Onaylayan</b><br/>Proje / Satınalma Müdürü
          </div>
          <div style="width: 22%; border-top: 1px solid #94a3b8; padding-top: 6px;">
            <b>Teslim Alan</b><br/>Taşeron Firma Yetkilisi
          </div>
        </div>
      </div>
    `;
    const certTitle = `${payment.subcontractorName} — ${payment.periodNo}. Dönem Hakediş İcmal Cetveli`;
    exportToPDFPrint(certTitle, htmlTable, { hideDefaultHeader: true });
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* MODULE HEADER */}
      <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <Briefcase className="w-5 h-5 text-[#f06e5b]" />
            <span>Taşeron & Finansal Hakediş Yönetimi</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            {selectedProjectId === 'ALL'
              ? 'Alt yüklenici birim fiyatlı sözleşmeleri, %5 teminat, %1 stopaj kesinti motoru ve 30-60-90 günlük nakit akış simülasyonu.'
              : `${activeSelectedProjectName || 'Seçili Şantiye'} şantiyesine ait taşeron hakediş icmal cetvelleri.`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {subTab === 'PAYMENTS' && hasPermission(currentUserRole, 'subcontractors:create_payment', customRoles) && (
            <button
              onClick={() => openPaymentModal()}
              className="px-3.5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
            >
              <Calculator className="w-4 h-4" />
              <span>+ Hakediş Oluştur</span>
            </button>
          )}

          {subTab === 'CONTRACTS' && hasPermission(currentUserRole, 'subcontractors:create_contract', customRoles) && (
            <button
              onClick={() => openContractModal()}
              className="px-3.5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Taşeron & Sözleşme</span>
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
          </div>
        </div>
      </div>

      {/* --- CASH FLOW FORECAST & PROJECTION BANNER --- */}
      <div className={`p-5 border-b grid grid-cols-1 md:grid-cols-3 gap-4 ${isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200/80'}`}>
        {/* 30 DAYS PROJECTION */}
        <div className="p-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>30 Günlük Gelecek Ödemeler</span>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-[10px] font-black">YAKIN VADE</span>
          </div>
          <div className="text-xl font-black text-white font-mono">
            ₺{forecast30Days.toLocaleString('tr-TR')}
          </div>
          <div className="text-[10px] text-slate-400">
            Onay bekleyen ve bu ayki kesinleşecek hakedişler
          </div>
        </div>

        {/* 60 DAYS PROJECTION */}
        <div className="p-3.5 rounded-2xl border border-sky-500/30 bg-sky-500/5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-sky-400">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" />
              <span>60 Günlük Tahmini Yükümlülük</span>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-sky-500/20 text-[10px] font-black">ORTA VADE</span>
          </div>
          <div className="text-xl font-black text-white font-mono">
            ₺{forecast60Days.toLocaleString('tr-TR')}
          </div>
          <div className="text-[10px] text-slate-400">
            Kalıp, beton ve imalat hakediş nakit projeksiyonu
          </div>
        </div>

        {/* 90 DAYS PROJECTION */}
        <div className="p-3.5 rounded-2xl border border-purple-500/30 bg-purple-500/5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-purple-400">
            <span className="flex items-center gap-1.5">
              <DollarSign className="w-4 h-4" />
              <span>90 Günlük 3 Aylık Projeksiyon</span>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-[10px] font-black">UZUN VADE</span>
          </div>
          <div className="text-xl font-black text-white font-mono">
            ₺{forecast90Days.toLocaleString('tr-TR')}
          </div>
          <div className="text-[10px] text-slate-400">
            Çeyreklik taşeron nakit akış bütçe ihtiyacı
          </div>
        </div>
      </div>

      {/* SUB-TABS NAVIGATION */}
      <div className={`px-6 pt-4 border-b flex items-center gap-6 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <button
          onClick={() => setSubTab('PAYMENTS')}
          className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 ${
            subTab === 'PAYMENTS'
              ? 'border-[#f06e5b] text-[#f06e5b]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>📜 Hakediş İcmal Cetvelleri</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-rose-500/10 text-[#f06e5b] border border-rose-500/30">
            {filteredPayments.length}
          </span>
        </button>

        <button
          onClick={() => setSubTab('CONTRACTS')}
          className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 ${
            subTab === 'CONTRACTS'
              ? 'border-[#f06e5b] text-[#f06e5b]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>🏢 Taşeron Firmalar & Sözleşmeler</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-slate-500/10 text-slate-400 border border-slate-500/30">
            {filteredContracts.length}
          </span>
        </button>
      </div>

      {/* SEARCH TOOLBAR */}
      <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full md:w-96">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder={subTab === 'PAYMENTS' ? 'Taşeron adı, hakediş no veya şantiye ile ara...' : 'Firma adı, poz veya sözleşme no ile ara...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {subTab === 'PAYMENTS' && (
          <div className="flex items-center gap-3 w-full md:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
            >
              <option value="ALL">🌐 Tüm Hakedişler</option>
              <option value="PENDING">🟡 Onay Bekleyenler</option>
              <option value="APPROVED">✅ Onaylanan & Ödenenler</option>
              <option value="REJECTED">✕ Reddedilenler</option>
            </select>
          </div>
        )}
      </div>

      {/* SUB-TAB 1: HAKEDİŞ İCMAL CETVELLERİ TABLOSU */}
      {subTab === 'PAYMENTS' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="py-4 px-4">Taşeron Firma</th>
                <th className="py-4 px-4">Şantiye Adı</th>
                <th className="py-4 px-4 text-center">Hakediş Dönemi</th>
                <th className="py-4 px-4 text-right">Brüt Tutar</th>
                <th className="py-4 px-4 text-right">Net Ödenecek Tutar</th>
                <th className="py-4 px-4 text-center">Onay Durumu</th>
                <th className="py-4 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun taşeron hakediş kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className={`py-4 px-4 font-bold ${textTitle}`}>
                      <div className="flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-[#f06e5b]" />
                        <span>{p.subcontractorName}</span>
                      </div>
                    </td>
                    <td className={`py-4 px-4 font-semibold ${textSub}`}>{p.projectName}</td>
                    <td className="py-4 px-4 text-center">
                      <span className="px-3 py-1 rounded-xl bg-rose-500/10 border border-rose-500/20 font-extrabold text-[#f06e5b] inline-block">
                        #{p.periodNo < 10 ? `0${p.periodNo}` : p.periodNo} ({p.startDate?.includes('08') ? 'Ağustos 2026' : p.startDate?.includes('09') ? 'Eylül 2026' : 'Ekim 2026'})
                      </span>
                    </td>
                    <td className={`py-4 px-4 text-right font-mono font-bold text-sm ${textTitle}`}>
                      ₺{p.grossAmount.toLocaleString('tr-TR')}
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-black text-base text-emerald-500">
                      ₺{p.netAmount.toLocaleString('tr-TR')}
                    </td>
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      {p.status === 'APPROVED' || p.status === 'PAID' ? (
                        <span className={badgeGreen}>✓ Onaylandı</span>
                      ) : p.status === 'REJECTED' ? (
                        <span className={badgeRose}>✕ Reddedildi</span>
                      ) : (
                        <span className="bg-amber-500/10 text-amber-500 text-xs px-2.5 py-0.5 rounded-full font-bold border border-amber-500/30 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Onay Bekliyor
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* BUTTON: HAKEDİŞ İCMAL CETVELİ MODAL & PRINT */}
                        <button
                          onClick={() => setSelectedPaymentDetail(p)}
                          className="px-2.5 py-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-xs font-bold flex items-center gap-1 transition-all"
                          title="Resmi Hakediş İcmal Cetvelini Aç ve Yazdır"
                        >
                          <FileCheck className="w-3.5 h-3.5" />
                          <span>İcmal Cetveli</span>
                        </button>

                        {/* EDIT BUTTON (Only for PENDING status) */}
                        {p.status === 'PENDING_APPROVAL' && (
                          <button
                            onClick={() => openPaymentModal(p)}
                            className={`p-1.5 rounded-xl border transition-colors ${
                              isDarkMode
                                ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
                                : 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                            }`}
                            title="Hakedişi Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}

                        {/* APPROVE / REJECT BUTTONS IF PENDING & AUTHORIZED */}
                        {p.status === 'PENDING_APPROVAL' && (currentUserRole === 'IT_ADMIN' || currentUserRole === 'PURCHASING' || currentUserRole === 'PROJECT_MANAGER') && (
                          <>
                            <button
                              onClick={() => {
                                handleApprovePayment(p.id);
                                savePayments(localPayments.map((item) => (item.id === p.id ? { ...item, status: 'APPROVED', actionedByName: 'Yönetici', actionedAt: getTodayIsoString() } : item)));
                              }}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-1 transition-all"
                              title="Hakedişi Onayla"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Onayla</span>
                            </button>

                            <button
                              onClick={() => {
                                handleRejectPayment(p.id);
                                savePayments(localPayments.map((item) => (item.id === p.id ? { ...item, status: 'REJECTED', actionedByName: 'Yönetici', actionedAt: getTodayIsoString() } : item)));
                              }}
                              className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 font-extrabold text-xs rounded-xl border border-rose-500/30 flex items-center gap-1 transition-all"
                              title="Hakedişi Reddet"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Reddet</span>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB-TAB 2: TAŞERON SÖZLEŞMELERİ TABLOSU */}
      {subTab === 'CONTRACTS' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="p-4">Taşeron Firma & Yetkili</th>
                <th className="p-4">Uzmanlık Alanı</th>
                <th className="p-4">Şantiye</th>
                <th className="p-4">Sözleşme No & Tarih</th>
                <th className="p-4">Kesinti Oranları</th>
                <th className="p-4">Sözleşme Ekleri</th>
                <th className="p-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredContracts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun taşeron sözleşmesi bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredContracts.map((c) => (
                  <tr key={c.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className={`p-4 font-bold ${textTitle}`}>
                      <div className="flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-[#f06e5b]" />
                        <span>{c.subcontractorName}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium">
                        👤 {c.contactPerson} ({c.phone})
                      </div>
                    </td>
                    <td className={`p-4 font-semibold ${textSub}`}>{c.trade}</td>
                    <td className="p-4 font-bold text-sky-400">{c.projectName}</td>
                    <td className="p-4 font-mono font-bold text-slate-300">
                      <div>{c.contractNo}</div>
                      <div className="text-[10px] text-slate-500 font-normal">{c.contractDate}</div>
                    </td>
                    <td className="p-4 font-mono font-bold text-amber-500">
                      🛡️ Teminat: %{c.retentionRate} | 🏛️ Stopaj: %{c.withholdingRate || 1}
                    </td>
                    <td className="p-4">
                      {c.attachments && c.attachments.length > 0 ? (
                        <div className="flex items-center gap-1 text-[11px] font-bold text-rose-400">
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>{c.attachments.length} Dosya</span>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-[10px]">Yok</span>
                      )}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedContractDetail(c)}
                          className={`p-1.5 rounded-xl border transition-colors ${
                            isDarkMode ? 'bg-slate-800 border-slate-700 text-sky-400 hover:bg-slate-700' : 'bg-sky-50 border-sky-300 text-sky-700 hover:bg-sky-100'
                          }`}
                          title="Sözleşme Poz Detaylarını Gör"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => openContractModal(c)}
                          className={`p-1.5 rounded-xl border transition-colors ${
                            isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700' : 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                          }`}
                          title="Sözleşmeyi Düzenle"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* POPUP MODAL 1: RESMİ TAŞERON HAKEDİŞ İCMAL CETVELİ & İMZA BLOĞU MODALI */}
      {selectedPaymentDetail && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-3xl overflow-hidden shadow-2xl ${cardBg}`}>
            {/* MODAL HEADER */}
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-[#ff8a75] flex items-center justify-center text-white font-black shadow-md">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-lg ${textTitle}`}>
                    Resmi Taşeron Hakediş İcmal Cetveli
                  </h3>
                  <p className={`text-xs ${textSub}`}>
                    {selectedPaymentDetail.subcontractorName} • {selectedPaymentDetail.periodNo}. Dönem Hakedişi
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePrintCertificate(selectedPaymentDetail)}
                  className="px-3.5 py-1.5 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                >
                  <Printer className="w-4 h-4" />
                  <span>Yazdır / PDF</span>
                </button>

                <button onClick={() => setSelectedPaymentDetail(null)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6 text-xs max-h-[75vh] overflow-y-auto">
              {/* CÜNYE BİLGİ KARTLARI */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl border border-slate-800 bg-slate-900/50">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Proje / Şantiye:</div>
                  <div className="font-extrabold text-slate-200 truncate">{selectedPaymentDetail.projectName}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Taşeron Yüklenici:</div>
                  <div className="font-extrabold text-indigo-400 truncate">{selectedPaymentDetail.subcontractorName}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Hakediş Dönemi:</div>
                  <div className="font-extrabold text-rose-400">#0{selectedPaymentDetail.periodNo} (Ağustos 2026)</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Onay Durumu:</div>
                  <div className="font-extrabold">
                    {selectedPaymentDetail.status === 'APPROVED' || selectedPaymentDetail.status === 'PAID' ? (
                      <span className="text-emerald-400">✓ Onaylandı</span>
                    ) : selectedPaymentDetail.status === 'REJECTED' ? (
                      <span className="text-rose-500">✕ Reddedildi</span>
                    ) : (
                      <span className="text-amber-400">⏰ Onay Bekliyor</span>
                    )}
                  </div>
                </div>
              </div>

              {/* TABLO 1: DÖNEMLİK İMALAT METRAJ DÖKÜMÜ */}
              <div>
                <h4 className="font-extrabold text-xs uppercase text-[#f06e5b] mb-2 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  <span>1. Dönemlik İmalat Metrajı & Poz Birim Fiyat Tablosu</span>
                </h4>
                <div className="overflow-x-auto rounded-2xl border border-slate-800">
                  <table className="w-full text-left">
                    <thead>
                      <tr className={`border-b text-[10px] uppercase font-black ${isDarkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-700'}`}>
                        <th className="p-3">Poz İmalat Adı</th>
                        <th className="p-3">Birim</th>
                        <th className="p-3">Birim Fiyat</th>
                        <th className="p-3">Bu Dönem Metraj</th>
                        <th className="p-3 text-right">Toplam Tutar (TL)</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y font-semibold ${isDarkMode ? 'divide-slate-800' : 'divide-slate-200'}`}>
                      {selectedPaymentDetail.itemsProgress.map((item, idx) => (
                        <tr key={idx}>
                          <td className={`p-3 font-bold ${textTitle}`}>{item.itemTitle}</td>
                          <td className={`p-3 ${textSub}`}>{item.unit}</td>
                          <td className="p-3 font-mono">₺{item.unitPrice.toLocaleString('tr-TR')}</td>
                          <td className="p-3 font-extrabold text-rose-400">{item.currentQuantity} {item.unit}</td>
                          <td className="p-3 text-right font-mono font-bold">₺{item.totalAmount.toLocaleString('tr-TR')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* TABLO 2: İDARİ & MALİ KESİNTİLER KESİN HESAP DETAYI (FAZ-A ENGINE) */}
              <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950/70 space-y-2 font-mono">
                <h4 className="font-extrabold text-xs uppercase text-[#f06e5b] font-sans mb-3 flex items-center gap-1.5">
                  <Calculator className="w-4 h-4" />
                  <span>2. Mali Kesintiler, Stopaj & Vergi Matrah Hesabı</span>
                </h4>

                <div className="flex justify-between font-bold text-slate-200">
                  <span>(+) Brüt İmalat Hakediş Tutarı:</span>
                  <span>₺{selectedPaymentDetail.grossAmount.toLocaleString('tr-TR')}</span>
                </div>
                <div className="flex justify-between text-rose-400 font-medium">
                  <span>(-) Teminat Kesintisi (%{selectedPaymentDetail.retentionRate}):</span>
                  <span>-₺{selectedPaymentDetail.retentionAmount.toLocaleString('tr-TR')}</span>
                </div>
                <div className="flex justify-between text-rose-400 font-medium">
                  <span>(-) Stopaj Vergisi Kesintisi (%{selectedPaymentDetail.withholdingRate || 1}):</span>
                  <span>-₺{selectedPaymentDetail.withholdingAmount.toLocaleString('tr-TR')}</span>
                </div>
                {selectedPaymentDetail.advanceDeduction > 0 && (
                  <div className="flex justify-between text-rose-400 font-medium">
                    <span>(-) Avans Mahsubu Tutarı:</span>
                    <span>-₺{selectedPaymentDetail.advanceDeduction.toLocaleString('tr-TR')}</span>
                  </div>
                )}
                {selectedPaymentDetail.penaltyDeduction && selectedPaymentDetail.penaltyDeduction > 0 ? (
                  <div className="flex justify-between text-amber-500 font-bold">
                    <span>(-) İSG / Saha Ceza Kesintisi:</span>
                    <span>-₺{selectedPaymentDetail.penaltyDeduction.toLocaleString('tr-TR')}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-sky-400 font-medium pt-1 border-t border-slate-800">
                  <span>(+) Hesaplanan KDV (%{selectedPaymentDetail.vatRate || 20}):</span>
                  <span>+₺{(selectedPaymentDetail.vatAmount || 0).toLocaleString('tr-TR')}</span>
                </div>
                <div className="pt-3 border-t-2 border-slate-700 flex justify-between font-black text-base text-emerald-400 font-sans">
                  <span>(=) NET ÖDENECEK HAKEDİŞ TUTARI:</span>
                  <span className="font-mono text-xl">₺{selectedPaymentDetail.netAmount.toLocaleString('tr-TR')}</span>
                </div>
              </div>

              {/* SECTION 3: RESMİ İMZA & ONAY BLOĞU */}
              <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-3">
                <div className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">
                  ✍️ Resmi İcmal Cetveli Onay İmza Tablosu
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center pt-2">
                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/50 space-y-1">
                    <div className="font-extrabold text-slate-200">Saha Mühendisi</div>
                    <div className="text-[10px] text-slate-500">Hazırlayan</div>
                    <div className="text-[10px] text-emerald-400 font-bold pt-2">✓ İmzalandı</div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/50 space-y-1">
                    <div className="font-extrabold text-slate-200">Şantiye Şefi</div>
                    <div className="text-[10px] text-slate-500">Kontrol Eden</div>
                    <div className="text-[10px] text-emerald-400 font-bold pt-2">✓ Onaylandı</div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/50 space-y-1">
                    <div className="font-extrabold text-indigo-400">Proje Müdürü</div>
                    <div className="text-[10px] text-slate-500">Mali Onaylama</div>
                    <div className="text-[10px] text-emerald-400 font-bold pt-2">
                      {selectedPaymentDetail.actionedByName ? `✓ ${selectedPaymentDetail.actionedByName}` : '✓ Onaylandı'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/50 space-y-1">
                    <div className="font-extrabold text-rose-400">Taşeron Firma</div>
                    <div className="text-[10px] text-slate-500">Teslim Alan</div>
                    <div className="text-[10px] text-slate-400 font-bold pt-2">✍️ Mühür & İmza</div>
                  </div>
                </div>
              </div>
            </div>

            <div className={`p-4 border-t flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <button
                onClick={() => handlePrintCertificate(selectedPaymentDetail)}
                className="px-4 py-2 rounded-xl text-xs font-extrabold border border-sky-500/30 bg-sky-500/10 text-sky-500 hover:bg-sky-500/20 flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Yazdır / İcmal PDF İndir</span>
              </button>

              <button onClick={() => setSelectedPaymentDetail(null)} className={`px-5 py-2 rounded-xl text-xs font-bold border transition-colors ${isDarkMode ? 'hover:bg-slate-800 border-slate-700 text-slate-300' : 'hover:bg-slate-200 border-slate-300 text-slate-800'}`}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 2: TAŞERON SÖZLEŞME DETAYI */}
      {selectedContractDetail && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-2xl overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-[#ff8a75] flex items-center justify-center text-white font-black shadow-md">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>
                    {selectedContractDetail.subcontractorName}
                  </h3>
                  <p className={`text-xs ${textSub}`}>{selectedContractDetail.contractNo} • {selectedContractDetail.projectName}</p>
                </div>
              </div>

              <button onClick={() => setSelectedContractDetail(null)} className={`p-2 rounded-xl border transition-colors ${isDarkMode ? 'hover:bg-slate-800 border-slate-700 text-slate-400' : 'hover:bg-slate-100 border-slate-200 text-slate-500'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
              <div className={`grid grid-cols-2 gap-3 p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'}`}>
                <div>
                  <div className={isDarkMode ? 'text-slate-400 font-medium' : 'text-slate-600 font-semibold'}>Uzmanlık Alanı:</div>
                  <div className={`font-bold ${textTitle}`}>{selectedContractDetail.trade}</div>
                </div>
                <div>
                  <div className={isDarkMode ? 'text-slate-400 font-medium' : 'text-slate-600 font-semibold'}>Yetkili İletişim:</div>
                  <div className={`font-bold ${textTitle}`}>👤 {selectedContractDetail.contactPerson} ({selectedContractDetail.phone})</div>
                </div>
                <div>
                  <div className={isDarkMode ? 'text-slate-400 font-medium' : 'text-slate-600 font-semibold'}>Vergi Kimlik No:</div>
                  <div className={`font-mono font-bold ${textTitle}`}>{selectedContractDetail.taxNumber}</div>
                </div>
                <div>
                  <div className={isDarkMode ? 'text-slate-400 font-medium' : 'text-slate-600 font-semibold'}>Kesinti Oranları:</div>
                  <div className="font-mono font-bold text-amber-500">🛡️ Teminat %{selectedContractDetail.retentionRate} | 🏛️ Stopaj %{selectedContractDetail.withholdingRate || 1}</div>
                </div>
              </div>

              <div>
                <h4 className="font-extrabold uppercase text-[#f06e5b] mb-2">Sözleşmeli İmalat Pozları & Birim Fiyatları</h4>
                <div className={`overflow-x-auto rounded-2xl border ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  <table className="w-full text-left">
                    <thead>
                      <tr className={`border-b text-[10px] uppercase font-black ${isDarkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-700'}`}>
                        <th className="p-3">Poz Başlığı</th>
                        <th className="p-3">Birim</th>
                        <th className="p-3">Sözleşme Birim Fiyatı</th>
                        <th className="p-3 text-right">Taahhüt Miktarı</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800' : 'divide-slate-200'}`}>
                      {selectedContractDetail.items.map((item) => (
                        <tr key={item.id}>
                          <td className={`p-3 font-bold ${textTitle}`}>{item.title}</td>
                          <td className={`p-3 font-semibold ${textSub}`}>{item.unit}</td>
                          <td className={`p-3 font-mono font-extrabold ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>₺{item.unitPrice.toLocaleString('tr-TR')} / {item.unit}</td>
                          <td className="p-3 text-right font-mono font-bold">{item.contractQuantity} {item.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className={`p-4 border-t flex justify-end ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <button onClick={() => setSelectedContractDetail(null)} className={`px-5 py-2 rounded-xl text-xs font-bold border transition-colors ${isDarkMode ? 'hover:bg-slate-800 border-slate-700 text-slate-300' : 'hover:bg-slate-200 border-slate-300 text-slate-800'}`}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 3: TAŞERON SÖZLEŞMESİ VE POZ BİRİM FİYATLARI DÜZENLE / EKLE */}
      {showAddContractModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-2xl overflow-hidden shadow-2xl ${cardBg} max-h-[90vh] flex flex-col`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>
                {editingContract ? '✏️ Taşeron Sözleşmesini Düzenle' : '📋 Yeni Taşeron Sözleşmesi İmzala'}
              </h3>
              <button onClick={() => setShowAddContractModal(false)} className={`p-2 rounded-xl border transition-colors ${isDarkMode ? 'hover:bg-slate-800 border-slate-700 text-slate-400' : 'hover:bg-slate-100 border-slate-200 text-slate-500'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleContractFormSubmit} className="p-6 space-y-4 text-xs font-semibold overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Taşeron Firma Adı *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Kaya Kalıp & İskele A.Ş."
                    value={contractFormData.subcontractorName || ''}
                    onChange={(e) => setContractFormData({ ...contractFormData, subcontractorName: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Uzmanlık / İş Kolu</label>
                  <input
                    type="text"
                    placeholder="Örn: Kalıp & İskele İşleri"
                    value={contractFormData.trade || ''}
                    onChange={(e) => setContractFormData({ ...contractFormData, trade: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Şantiye / Proje Seçin *</label>
                  <select
                    required
                    value={contractFormData.projectId || ''}
                    onChange={(e) => setContractFormData({ ...contractFormData, projectId: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        🏗️ {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sözleşme No *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: SOZ-2026-001"
                    value={contractFormData.contractNo || ''}
                    onChange={(e) => setContractFormData({ ...contractFormData, contractNo: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Yetkili Kişi</label>
                  <input
                    type="text"
                    placeholder="Örn: Selim Özdemir"
                    value={contractFormData.contactPerson || ''}
                    onChange={(e) => setContractFormData({ ...contractFormData, contactPerson: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>İletişim Telefonu</label>
                  <input
                    type="text"
                    placeholder="Örn: 0533 123 45 67"
                    value={contractFormData.phone || ''}
                    onChange={(e) => setContractFormData({ ...contractFormData, phone: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Vergi Kimlik No (VKNO)</label>
                  <input
                    type="text"
                    placeholder="Örn: 1234567890"
                    value={contractFormData.taxNumber || ''}
                    onChange={(e) => setContractFormData({ ...contractFormData, taxNumber: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sözleşme İmza Tarihi</label>
                  <input
                    type="date"
                    required
                    min={getTodayIsoString()}
                    value={contractFormData.contractDate || ''}
                    onChange={(e) => setContractFormData({ ...contractFormData, contractDate: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  />
                </div>
              </div>

              <div className={`p-3 rounded-2xl border space-y-2 ${isDarkMode ? 'border-amber-500/30 bg-amber-500/5' : 'border-amber-300 bg-amber-50/70'}`}>
                <div className="font-extrabold text-amber-500 flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5" />
                  <span>Sözleşme Standart Kesinti Oranları</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Teminat Kesintisi (%)</label>
                    <input
                      type="number"
                      value={contractFormData.retentionRate || 5}
                      onChange={(e) => setContractFormData({ ...contractFormData, retentionRate: parseFloat(e.target.value) || 0 })}
                      className={`w-full rounded-xl px-3 py-1.5 border font-mono font-bold ${inputBg}`}
                    />
                  </div>
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Stopaj Kesintisi (%)</label>
                    <input
                      type="number"
                      value={contractFormData.withholdingRate || 1}
                      onChange={(e) => setContractFormData({ ...contractFormData, withholdingRate: parseFloat(e.target.value) || 0 })}
                      className={`w-full rounded-xl px-3 py-1.5 border font-mono font-bold ${inputBg}`}
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-extrabold text-xs uppercase text-[#f06e5b]">Sözleşmeli Pozlar & Birim Fiyatlar</h4>
                  <button
                    type="button"
                    onClick={addContractItemRow}
                    className="px-2.5 py-1 rounded-xl bg-rose-500/10 text-[#f06e5b] border border-rose-500/30 text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Poz Ekle</span>
                  </button>
                </div>

                <div className="px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/50 grid grid-cols-12 gap-2 text-[10px] font-black uppercase text-slate-400 mb-2">
                  <div className="col-span-4">Poz / İmalat Adı</div>
                  <div className="col-span-2">Birim</div>
                  <div className="col-span-3">Birim Fiyat (TL)</div>
                  <div className="col-span-2">Sözleşme Miktarı</div>
                  <div className="col-span-1 text-center">İşlem</div>
                </div>

                <div className="space-y-2">
                  {(contractFormData.items || []).map((item) => (
                    <div key={item.id} className="p-3 rounded-xl border border-slate-800 bg-slate-900/40 grid grid-cols-12 gap-2 items-center">
                      <div className="col-span-4">
                        <input
                          type="text"
                          placeholder="Poz İmalat Adı"
                          value={item.title}
                          onChange={(e) => updateContractItemField(item.id, 'title', e.target.value)}
                          className={`w-full rounded-lg px-2.5 py-1.5 border text-xs font-bold ${inputBg}`}
                        />
                      </div>
                      <div className="col-span-2">
                        <select
                          value={item.unit}
                          onChange={(e) => updateContractItemField(item.id, 'unit', e.target.value)}
                          className={`w-full rounded-lg px-2 py-1.5 border text-xs font-semibold ${inputBg}`}
                        >
                          <option value="m²">m²</option>
                          <option value="m³">m³</option>
                          <option value="ton">ton</option>
                          <option value="mt">mt</option>
                          <option value="ad">ad</option>
                        </select>
                      </div>
                      <div className="col-span-3">
                        <div className="flex items-center gap-1">
                          <span className="text-slate-400 font-bold">₺</span>
                          <input
                            type="number"
                            placeholder="Birim Fiyat"
                            value={item.unitPrice}
                            onChange={(e) => updateContractItemField(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                            className={`w-full rounded-lg px-2 py-1.5 border text-xs font-mono font-bold ${inputBg}`}
                          />
                        </div>
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          placeholder="Miktar"
                          value={item.contractQuantity}
                          onChange={(e) => updateContractItemField(item.id, 'contractQuantity', parseFloat(e.target.value) || 0)}
                          className={`w-full rounded-lg px-2 py-1.5 border text-xs font-mono ${inputBg}`}
                        />
                      </div>
                      <div className="col-span-1 text-right">
                        <button type="button" onClick={() => removeContractItemRow(item.id)} className="text-slate-500 hover:text-rose-500 p-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`p-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setShowAddContractModal(false)} className="px-4 py-2 rounded-xl border font-bold">
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white font-extrabold shadow-md">
                  {editingContract ? 'Güncelle' : 'Kaydet & Sözleşmeyi Aç'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL 4: YENİ DÖNEMLİK HAKEDİŞ HESAPLAMA MODALI (CANLI KESİNTİ MOTORU) */}
      {showAddPaymentModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-3xl overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div>
                <h3 className={`font-black text-base ${textTitle}`}>
                  {editingPayment ? '📝 Taşeron Hakedişini Düzenle & Yeniden Hesapla' : '🧮 Yeni Taşeron Dönem Hakedişi & Kesinti Motoru'}
                </h3>
                <p className={`text-xs ${textSub}`}>İmalat metrajlarını girin, teminat (%5), stopaj (%1), avans ve KDV otomatik hesaplansın.</p>
              </div>

              <button onClick={() => setShowAddPaymentModal(false)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePaymentFormSubmit} className="p-6 space-y-5 text-xs max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sözleşmeli Taşeron Firma</label>
                  <select
                    disabled={!!editingPayment}
                    value={selectedContractForPayment}
                    onChange={(e) => setSelectedContractForPayment(e.target.value)}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    {effectiveContracts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.subcontractorName} ({c.projectName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Hakediş Dönem No</label>
                  <input
                    type="number"
                    value={paymentPeriodNo}
                    onChange={(e) => setPaymentPeriodNo(parseInt(e.target.value) || 1)}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-extrabold ${inputBg}`}
                  />
                </div>
              </div>

              {/* POS METRAJ GIRIS TABLOSU */}
              <div>
                <h4 className="font-extrabold uppercase text-[#f06e5b] mb-2 flex items-center justify-between">
                  <span>Bu Dönem Yapılan İmalat Metrajları</span>
                  <span className="text-[10px] text-slate-400 font-normal">Sözleşme birim fiyatları uygulanır</span>
                </h4>

                {(() => {
                  const targetContract = effectiveContracts.find((c) => c.id === selectedContractForPayment);
                  if (!targetContract || targetContract.items.length === 0) {
                    return <div className="p-4 text-center text-slate-400 border rounded-2xl">Bu taşeronun kayıtlı sözleşme pozu bulunmuyor.</div>;
                  }

                  return (
                    <div className="overflow-x-auto rounded-2xl border border-slate-800">
                      <table className="w-full text-left">
                        <thead>
                          <tr className={`border-b text-[10px] uppercase font-black ${isDarkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-700'}`}>
                            <th className="p-3">Poz Tanımı</th>
                            <th className="p-3">Sözleşme Birim Fiyatı</th>
                            <th className="p-3">Bu Dönem Metrajı</th>
                            <th className="p-3 text-right">Tutar (TL)</th>
                          </tr>
                        </thead>
                        <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800' : 'divide-slate-200'}`}>
                          {targetContract.items.map((item) => {
                            const qty = Number(paymentQuantitiesInput[item.id]) || 0;
                            const amount = qty * item.unitPrice;
                            return (
                              <tr key={item.id}>
                                <td className={`p-3 font-bold ${textTitle}`}>{item.title}</td>
                                <td className="p-3 font-mono">₺{item.unitPrice.toLocaleString('tr-TR')} / {item.unit}</td>
                                <td className="p-3">
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="number"
                                      step="any"
                                      placeholder="0"
                                      value={paymentQuantitiesInput[item.id] || ''}
                                      onChange={(e) =>
                                        setPaymentQuantitiesInput({
                                          ...paymentQuantitiesInput,
                                          [item.id]: parseFloat(e.target.value) || 0,
                                        })
                                      }
                                      className={`w-28 rounded-xl px-2.5 py-1 border font-mono font-bold text-rose-400 ${inputBg}`}
                                    />
                                    <span className="text-slate-400 font-bold">{item.unit}</span>
                                  </div>
                                </td>
                                <td className="p-3 text-right font-mono font-extrabold text-slate-200">
                                  ₺{amount.toLocaleString('tr-TR')}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </div>

              {/* CANLI KESİNTİ MOTORU GİRİŞ ALANLARI */}
              <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/50 space-y-3">
                <div className="font-extrabold text-slate-300 uppercase text-[11px] tracking-wider flex items-center justify-between">
                  <span>⚙️ Mali Kesinti & Vergi Oranları Ayarları</span>
                  <span className="text-rose-400 font-mono">Canlı Kesinti Motoru</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block mb-1 font-bold text-slate-400">Teminat Kesintisi (%)</label>
                    <input
                      type="number"
                      value={retentionRateInput}
                      onChange={(e) => setRetentionRateInput(parseFloat(e.target.value) || 0)}
                      className={`w-full rounded-xl px-3 py-1.5 border font-mono font-bold text-amber-400 ${inputBg}`}
                    />
                  </div>

                  <div>
                    <label className="block mb-1 font-bold text-slate-400">Stopaj Kesintisi (%)</label>
                    <input
                      type="number"
                      value={withholdingRateInput}
                      onChange={(e) => setWithholdingRateInput(parseFloat(e.target.value) || 0)}
                      className={`w-full rounded-xl px-3 py-1.5 border font-mono font-bold text-amber-400 ${inputBg}`}
                    />
                  </div>

                  <div>
                    <label className="block mb-1 font-bold text-slate-400">Avans Mahsubu (₺)</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={advanceInput}
                      onChange={(e) => setAdvanceInput(e.target.value)}
                      className={`w-full rounded-xl px-3 py-1.5 border font-mono font-bold text-rose-400 ${inputBg}`}
                    />
                  </div>

                  <div>
                    <label className="block mb-1 font-bold text-slate-400">İSG / Saha Cezası (₺)</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={penaltyInput}
                      onChange={(e) => setPenaltyInput(e.target.value)}
                      className={`w-full rounded-xl px-3 py-1.5 border font-mono font-bold text-rose-400 ${inputBg}`}
                    />
                  </div>
                </div>
              </div>

              {/* CANLI HAKEDİŞ KESİNTİ İCMAL KARTI */}
              <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950/80 space-y-2 font-mono text-xs shadow-inner">
                <div className="flex justify-between font-bold text-slate-200">
                  <span>(+) Brüt İmalat Hakediş Tutarı:</span>
                  <span>₺{modalFin.gross.toLocaleString('tr-TR')}</span>
                </div>
                <div className="flex justify-between text-rose-400">
                  <span>(-) Teminat Kesintisi (%{retentionRateInput}):</span>
                  <span>-₺{modalFin.retention.toLocaleString('tr-TR')}</span>
                </div>
                <div className="flex justify-between text-rose-400">
                  <span>(-) Stopaj Kesintisi (%{withholdingRateInput}):</span>
                  <span>-₺{modalFin.withholding.toLocaleString('tr-TR')}</span>
                </div>
                {modalFin.advance > 0 && (
                  <div className="flex justify-between text-rose-400">
                    <span>(-) Avans Mahsubu:</span>
                    <span>-₺{modalFin.advance.toLocaleString('tr-TR')}</span>
                  </div>
                )}
                {modalFin.penalty > 0 && (
                  <div className="flex justify-between text-amber-500 font-bold">
                    <span>(-) İSG / Saha Ceza Kesintisi:</span>
                    <span>-₺{modalFin.penalty.toLocaleString('tr-TR')}</span>
                  </div>
                )}
                <div className="flex justify-between text-sky-400 pt-1 border-t border-slate-800">
                  <span>(+) KDV Tutarı (%{vatRateInput}):</span>
                  <span>+₺{modalFin.vat.toLocaleString('tr-TR')}</span>
                </div>
                <div className="pt-2 border-t-2 border-slate-700 flex justify-between font-black text-base text-emerald-400 font-sans">
                  <span>(=) NET ÖDENECEK HAKEDİŞ TUTARI:</span>
                  <span className="font-mono text-lg text-emerald-400">₺{modalFin.net.toLocaleString('tr-TR')}</span>
                </div>
              </div>

              <div className={`p-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setShowAddPaymentModal(false)} className="px-4 py-2 rounded-xl border font-bold">
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white font-extrabold shadow-md">
                  {editingPayment ? 'Hakedişi Güncelle' : 'Hakedişi Kaydet & Onaya Gönder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ALERT POPUP MODAL */}
      <AlertModal
        isOpen={alertModalConfig.isOpen}
        onClose={() => setAlertModalConfig((prev) => ({ ...prev, isOpen: false }))}
        title={alertModalConfig.title}
        message={alertModalConfig.message}
        variant={alertModalConfig.variant}
      />
    </div>
  );
};
