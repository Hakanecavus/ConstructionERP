'use client';

import React, { useState } from 'react';
import {
  ShoppingCart,
  Plus,
  Filter,
  X,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Building2,
  FileText,
  TrendingDown,
  DollarSign,
  Truck,
  Layers,
  ArrowRight,
  BadgeCheck,
  PackageCheck,
  Eye,
  Edit,
  Trash2,
  UserPlus,
  Scale,
  ShieldAlert,
  FileCheck,
  FileSearch,
  Send,
  Check,
  AlertCircle,
  HelpCircle,
  Package,
  ClipboardList,
} from 'lucide-react';
import { exportToCSV, exportToPDFPrint } from '../../utils/exportUtils';
import { CustomRole, hasPermission } from '../../types/rbac';
import { Supplier } from './SuppliersModule';
import { PartySelectDropdown } from '../common/PartySelectDropdown';

export interface SupplierBid {
  supplierId: string;
  supplierName: string;
  unitPrice: number; // Unit price in TRY
  shippingIncluded: boolean; // Includes transport
  paymentTermDays: number; // Payment term in days (e.g. 30, 60, 90)
  deliveryDays: number;
  notes?: string;
  isWinningBid?: boolean;
}

export interface ProcurementRfq {
  id: string;
  projectId: string;
  projectName: string;
  rfqNo: string; // e.g. RFQ-2026-089
  title: string; // e.g. Maslak Towers C35 Hazır Beton Satınalması
  category: string; // e.g. Hazır Beton, Demir, Kereste
  quantity: number;
  unit: string;
  targetDeliveryDate: string;
  status: 'DRAFT' | 'COLLECTING_BIDS' | 'AWARDED' | 'PO_ISSUED';
  supplierBids: SupplierBid[];
  awardedSupplierName?: string;
  awardedTotalPrice?: number;
  poNumber?: string;
  isCancelled?: boolean;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string; // e.g. PO-2026-089
  rfqId?: string;
  projectId: string;
  projectName: string;
  supplierId?: string;
  supplierCode?: string; // e.g. TED-001 (Carinin Kodu)
  supplierName: string; // e.g. Oyak Beton A.Ş.
  supplierTaxNo?: string;
  catalogItemId?: string;
  itemCode?: string; // e.g. KALEM-001
  materialTitle: string;
  category: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalAmount: number;
  orderDate: string;
  targetDeliveryDate: string;
  receivedQuantity: number;
  status: 'OPEN' | 'PARTIALLY_DELIVERED' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
}

export interface ThreeWayMatchItem {
  id: string;
  projectId: string;
  projectName: string;
  poNumber: string; // e.g. PO-2026-089
  supplierId?: string;
  supplierCode?: string; // e.g. TED-001
  supplierName: string; // e.g. Oyak Beton A.Ş.
  materialTitle: string; // e.g. C35/40 Hazır Beton
  category: string;
  unit: string;

  // 1. Purchase Order (PO) Details
  poQuantity: number;
  poUnitPrice: number;
  poTotalPrice: number;

  // 2. Goods Receipt / Delivery Slip (İrsaliye) Details
  deliverySlipNo: string;
  receivedQuantity: number;
  receivedDate: string;
  receiverPerson: string;

  // 3. Supplier Invoice Details
  invoiceNo?: string;
  invoiceQuantity?: number;
  invoiceUnitPrice?: number;
  invoiceTotalPrice?: number;
  invoiceDate?: string;

  // 4. Matching Status & Analysis
  quantityDiscrepancy: number; // invoiceQuantity - receivedQuantity
  priceDiscrepancy: number; // (invoiceUnitPrice - poUnitPrice) * invoiceQuantity
  status: 'MATCHED' | 'QUANTITY_MISMATCH' | 'PRICE_MISMATCH' | 'PENDING_INVOICE';
  resolutionNotes?: string;
  isResolved?: boolean;
}

interface ProcurementModuleProps {
  rfqs: ProcurementRfq[];
  purchaseOrders?: PurchaseOrder[];
  threeWayMatches?: ThreeWayMatchItem[];
  suppliersList?: Supplier[];
  projects: any[];
  procurementCategories?: string[];
  selectedProjectId: string;
  activeSelectedProjectName?: string;
  handleAddRfq: (rfq: ProcurementRfq) => void;
  handleAwardRfq: (rfqId: string, supplierId: string) => void;
  handleCreatePoFromRfq: (rfqId: string) => void;
  handleAddPurchaseOrder?: (po: PurchaseOrder) => void;
  handleUpdatePurchaseOrder?: (updatedPo: PurchaseOrder) => void;
  handleCancelPoDeliveries?: (poNumber: string) => void;
  handleAddSupplierBid?: (rfqId: string, bid: SupplierBid) => void;
  handleRemoveSupplierBid?: (rfqId: string, supplierId: string) => void;
  handleDeleteRfq?: (id: string) => void;
  handleResolveThreeWayMatch?: (matchId: string, notes: string) => void;
  handleAddDeliverySlip?: (data: {
    poNumber: string;
    deliverySlipNo: string;
    receivedQuantity: number;
    receivedDate: string;
    receiverPerson: string;
    updateStock: boolean;
  }) => void;
  handleAddInvoice?: (data: {
    matchId: string;
    invoiceNo: string;
    invoiceQuantity: number;
    invoiceUnitPrice: number;
    invoiceDate: string;
  }) => void;
  currentUserRole?: string;
  customRoles?: CustomRole[];
  isDarkMode: boolean;
  cardBg: string;
  textTitle: string;
  textSub: string;
  inputBg: string;
  badgeGreen: string;
}

export const ProcurementModule: React.FC<ProcurementModuleProps> = ({
  rfqs,
  purchaseOrders = [],
  threeWayMatches = [],
  suppliersList = [],
  projects,
  procurementCategories,
  selectedProjectId,
  activeSelectedProjectName,
  handleAddRfq,
  handleAwardRfq,
  handleCreatePoFromRfq,
  handleAddPurchaseOrder,
  handleUpdatePurchaseOrder,
  handleCancelPoDeliveries,
  handleAddSupplierBid,
  handleRemoveSupplierBid,
  handleDeleteRfq,
  handleResolveThreeWayMatch,
  handleAddDeliverySlip,
  handleAddInvoice,
  currentUserRole = 'SYSTEM_ADMIN',
  customRoles = [],
  isDarkMode,
  cardBg,
  textTitle,
  textSub,
  inputBg,
  badgeGreen,
}) => {
  // Sub-Tab Switcher State: 'RFQ' | 'PURCHASE_ORDERS' | 'THREE_WAY_MATCH'
  const [subTab, setSubTab] = useState<'RFQ' | 'PURCHASE_ORDERS' | 'THREE_WAY_MATCH'>('PURCHASE_ORDERS');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [selectedRfqDetail, setSelectedRfqDetail] = useState<ProcurementRfq | null>(null);
  const [selectedPoDetail, setSelectedPoDetail] = useState<PurchaseOrder | null>(null);
  const [editingPo, setEditingPo] = useState<PurchaseOrder | null>(null);
  const [selectedMatchDetail, setSelectedMatchDetail] = useState<ThreeWayMatchItem | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddPoModal, setShowAddPoModal] = useState(false);
  const [showAddBidModal, setShowAddBidModal] = useState(false);

  // Modals for Goods Receipt (İrsaliye) and Invoice Entry (Fatura Gir)
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const [resolutionInputNotes, setResolutionInputNotes] = useState('');

  // Delivery Slip Form State
  const [deliveryFormData, setDeliveryFormData] = useState({
    selectedPoNumber: purchaseOrders[0]?.poNumber || 'PO-2026-089',
    deliverySlipNo: `IRS-${Math.floor(Math.random() * 899999 + 100000)}`,
    receivedQuantity: 500,
    receivedDate: '2026-09-02',
    receiverPerson: 'Ahmet Şahin (Şantiye Şefi)',
    updateStock: true,
  });

  // Invoice Entry Form State
  const [invoiceFormData, setInvoiceFormData] = useState({
    selectedMatchId: threeWayMatches[0]?.id || '',
    invoiceNo: `FAT-2026-${Math.floor(Math.random() * 8999 + 1000)}`,
    invoiceQuantity: 500,
    invoiceUnitPrice: 2400,
    invoiceDate: '2026-09-02',
  });

  // New Purchase Order Form State
  const [newPoData, setNewPoData] = useState<Partial<PurchaseOrder>>({
    poNumber: `PO-2026-0${purchaseOrders.length + 105}`,
    projectId: projects[0]?.id || 'proj-1',
    supplierName: 'Akçansa Hazır Beton A.Ş.',
    materialTitle: 'C35/40 Hazır Beton',
    category: 'Hazır Beton',
    quantity: 500,
    unit: 'm³',
    unitPrice: 2400,
    orderDate: '2026-09-02',
    targetDeliveryDate: '2026-09-15',
    notes: 'Şantiye döküm takvimine uygun teslim edilecek.',
  });

  // New Supplier Bid State
  const [newBid, setNewBid] = useState<Partial<SupplierBid>>({
    supplierName: '',
    unitPrice: 3000,
    shippingIncluded: true,
    paymentTermDays: 60,
    deliveryDays: 2,
    notes: '',
  });

  const categories =
    procurementCategories && procurementCategories.length > 0
      ? procurementCategories
      : ['Hazır Beton', 'Nervürlü İnşaat Demiri', 'Kalıp Kerestesi & Plywood', 'Yalıtım & Su Membranı', 'Tesisat Boruları'];

  // New RFQ State
  const [newRfq, setNewRfq] = useState<Partial<ProcurementRfq>>({
    projectId: projects[0]?.id || 'proj-1',
    title: '',
    category: categories[0] || 'Hazır Beton',
    quantity: 100,
    unit: 'm³',
    targetDeliveryDate: '2026-09-15',
    supplierBids: [],
  });

  // Filtered RFQs
  const filteredRfqs = rfqs.filter((r) => {
    const matchProject = selectedProjectId === 'ALL' || r.projectId === selectedProjectId;
    const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q || r.title.toLowerCase().includes(q) || r.rfqNo.toLowerCase().includes(q) || r.category.toLowerCase().includes(q);

    return matchProject && matchStatus && matchQuery;
  });

  // Filtered POs
  const filteredPOs = purchaseOrders.filter((po) => {
    const matchProject = selectedProjectId === 'ALL' || po.projectId === selectedProjectId;
    const matchStatus = statusFilter === 'ALL' || po.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      po.poNumber.toLowerCase().includes(q) ||
      po.supplierName.toLowerCase().includes(q) ||
      po.materialTitle.toLowerCase().includes(q);

    return matchProject && matchStatus && matchQuery;
  });

  // Filtered 3-Way Matches
  const filteredMatches = threeWayMatches.filter((m) => {
    const matchProject = selectedProjectId === 'ALL' || m.projectId === selectedProjectId;
    const matchStatus = statusFilter === 'ALL' || m.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      m.materialTitle.toLowerCase().includes(q) ||
      m.supplierName.toLowerCase().includes(q) ||
      m.poNumber.toLowerCase().includes(q) ||
      m.deliverySlipNo.toLowerCase().includes(q) ||
      (m.invoiceNo && m.invoiceNo.toLowerCase().includes(q));

    return matchProject && matchStatus && matchQuery;
  });

  // Calculate RFQ Metrics
  const totalRfqCount = filteredRfqs.length;
  const collectingBidsCount = filteredRfqs.filter((r) => r.status === 'COLLECTING_BIDS').length;
  const awardedCount = filteredRfqs.filter((r) => r.status === 'AWARDED' || r.status === 'PO_ISSUED').length;

  // Calculate PO Metrics
  const totalPoAmount = filteredPOs.reduce((sum, po) => sum + (po.totalAmount || 0), 0);
  const activePoCount = filteredPOs.filter((po) => po.status === 'OPEN' || po.status === 'PARTIALLY_DELIVERED').length;
  const completedPoCount = filteredPOs.filter((po) => po.status === 'COMPLETED').length;

  // Calculate 3-Way Match Metrics
  const matchedTotalAmount = threeWayMatches
    .filter((m) => m.status === 'MATCHED')
    .reduce((sum, m) => sum + (m.invoiceTotalPrice || 0), 0);

  const discrepancyRiskAmount = threeWayMatches
    .filter((m) => m.status === 'QUANTITY_MISMATCH' || m.status === 'PRICE_MISMATCH')
    .reduce((sum, m) => sum + Math.abs(m.priceDiscrepancy + m.quantityDiscrepancy * (m.invoiceUnitPrice || m.poUnitPrice)), 0);

  const pendingInvoiceAmount = threeWayMatches
    .filter((m) => m.status === 'PENDING_INVOICE')
    .reduce((sum, m) => sum + m.poTotalPrice, 0);

  // Create Manual Purchase Order Form Submit
  const handlePoFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPoData.materialTitle || !newPoData.supplierName) return;

    const selectedProjObj = projects.find((p) => p.id === newPoData.projectId);
    const qty = Number(newPoData.quantity) || 100;
    const price = Number(newPoData.unitPrice) || 1000;

    const po: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: newPoData.poNumber || `PO-2026-0${purchaseOrders.length + 105}`,
      projectId: newPoData.projectId || 'proj-1',
      projectName: selectedProjObj ? selectedProjObj.name : 'Maslak Towers Projesi',
      supplierName: newPoData.supplierName || 'Akçansa Hazır Beton A.Ş.',
      materialTitle: newPoData.materialTitle || 'C35/40 Hazır Beton',
      category: newPoData.category || 'Hazır Beton',
      quantity: qty,
      unit: newPoData.unit || 'm³',
      unitPrice: price,
      totalAmount: qty * price,
      orderDate: newPoData.orderDate || '2026-09-02',
      targetDeliveryDate: newPoData.targetDeliveryDate || '2026-09-15',
      receivedQuantity: 0,
      status: 'OPEN',
      notes: newPoData.notes || '',
    };

    if (handleAddPurchaseOrder) {
      handleAddPurchaseOrder(po);
    }
    setShowAddPoModal(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRfq.title || !newRfq.quantity) return;

    const selectedProjObj = projects.find((p) => p.id === newRfq.projectId);

    const rfq: ProcurementRfq = {
      id: `rfq-${Date.now()}`,
      projectId: newRfq.projectId || 'proj-1',
      projectName: selectedProjObj ? selectedProjObj.name : 'Sarıyer Konut Projesi',
      rfqNo: `RFQ-2026-0${rfqs.length + 10}`,
      title: newRfq.title || '',
      category: newRfq.category || 'Hazır Beton',
      quantity: Number(newRfq.quantity) || 100,
      unit: newRfq.unit || 'm³',
      targetDeliveryDate: newRfq.targetDeliveryDate || '2026-09-15',
      status: 'COLLECTING_BIDS',
      supplierBids: [],
    };

    handleAddRfq(rfq);
    setShowAddModal(false);
  };

  const handleBidFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRfqDetail || !newBid.supplierName || !newBid.unitPrice) return;

    const bid: SupplierBid = {
      supplierId: `sup-${Date.now()}`,
      supplierName: newBid.supplierName || '',
      unitPrice: Number(newBid.unitPrice) || 0,
      shippingIncluded: !!newBid.shippingIncluded,
      paymentTermDays: Number(newBid.paymentTermDays) || 30,
      deliveryDays: Number(newBid.deliveryDays) || 2,
      notes: newBid.notes || '',
    };

    if (handleAddSupplierBid) {
      handleAddSupplierBid(selectedRfqDetail.id, bid);
      setSelectedRfqDetail({
        ...selectedRfqDetail,
        supplierBids: [...selectedRfqDetail.supplierBids, bid],
      });
    }

    setShowAddBidModal(false);
    setNewBid({ supplierName: '', unitPrice: 3000, shippingIncluded: true, paymentTermDays: 60, deliveryDays: 2, notes: '' });
  };

  // Submit Goods Receipt (İrsaliye Teslim Al) Form
  const handleDeliveryFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetPo = purchaseOrders.find((po) => po.poNumber === deliveryFormData.selectedPoNumber) || purchaseOrders[0];
    if (!targetPo) return;

    if (handleAddDeliverySlip) {
      handleAddDeliverySlip({
        poNumber: targetPo.poNumber,
        deliverySlipNo: deliveryFormData.deliverySlipNo,
        receivedQuantity: Number(deliveryFormData.receivedQuantity) || 0,
        receivedDate: deliveryFormData.receivedDate,
        receiverPerson: deliveryFormData.receiverPerson,
        updateStock: deliveryFormData.updateStock,
      });
    }

    setShowDeliveryModal(false);
  };

  // Submit Invoice Entry (Tedarikçi e-Faturası Gir) Form
  const handleInvoiceFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetMatch = threeWayMatches.find((m) => m.id === invoiceFormData.selectedMatchId) || threeWayMatches[0];
    if (!targetMatch) return;

    if (handleAddInvoice) {
      handleAddInvoice({
        matchId: targetMatch.id,
        invoiceNo: invoiceFormData.invoiceNo,
        invoiceQuantity: Number(invoiceFormData.invoiceQuantity) || 0,
        invoiceUnitPrice: Number(invoiceFormData.invoiceUnitPrice) || 0,
        invoiceDate: invoiceFormData.invoiceDate,
      });
    }

    setShowInvoiceModal(false);
  };

  // Print Official PO Document Certificate
  const handlePrintPoCertificate = (po: PurchaseOrder) => {
    const certTitle = `SATİNALMA SİPARİŞİ (PO) — ${po.poNumber}`;
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b;">
        <div style="text-align: center; border-bottom: 2px solid #f06e5b; padding-bottom: 12px; margin-bottom: 20px;">
          <h2 style="margin: 0; color: #f06e5b; font-size: 20px;">T.C. İNŞAAT ERP SAAS PLATFORMU</h2>
          <h3 style="margin: 4px 0 0 0; font-size: 16px; color: #334155;">RESMİ SATİNALMA SİPARİŞ FORMU (PO)</h3>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px;">
          <tr>
            <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; background: #f8fafc;">PO Sipariş No:</td>
            <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; color: #0284c7;">${po.poNumber}</td>
            <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; background: #f8fafc;">Sipariş Tarihi:</td>
            <td style="padding: 6px; border: 1px solid #cbd5e1;">${po.orderDate}</td>
          </tr>
          <tr>
            <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; background: #f8fafc;">Tedarikçi Yüklenici:</td>
            <td style="padding: 6px; border: 1px solid #cbd5e1;"><b>${po.supplierName}</b></td>
            <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; background: #f8fafc;">Teslim Şantiyesi:</td>
            <td style="padding: 6px; border: 1px solid #cbd5e1;">${po.projectName}</td>
          </tr>
        </table>

        <h4 style="color: #f06e5b; margin: 12px 0 6px 0; font-size: 13px;">SİPARİŞ EDİLEN MALZEME & BİRİM FİYAT DETAYLARI</h4>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 11px;">
          <thead>
            <tr style="background: #e2e8f0; text-align: left;">
              <th style="padding: 8px; border: 1px solid #cbd5e1;">Malzeme Tanımı</th>
              <th style="padding: 8px; border: 1px solid #cbd5e1;">Kategori</th>
              <th style="padding: 8px; border: 1px solid #cbd5e1;">Sipariş Miktarı</th>
              <th style="padding: 8px; border: 1px solid #cbd5e1;">Birim Fiyat</th>
              <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: right;">Toplam Tutar (TL)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 8px; border: 1px solid #cbd5e1;"><b>${po.materialTitle}</b></td>
              <td style="padding: 8px; border: 1px solid #cbd5e1;">${po.category}</td>
              <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">${po.quantity} ${po.unit}</td>
              <td style="padding: 8px; border: 1px solid #cbd5e1;">₺${po.unitPrice.toLocaleString('tr-TR')} / ${po.unit}</td>
              <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: right; font-weight: bold; color: #059669;">₺${po.totalAmount.toLocaleString('tr-TR')}</td>
            </tr>
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; margin-top: 40px; text-align: center; font-size: 11px;">
          <div style="width: 30%; border-top: 1px solid #94a3b8; padding-top: 6px;">
            <b>Hazırlayan</b><br/>Satınalma Uzmanı
          </div>
          <div style="width: 30%; border-top: 1px solid #94a3b8; padding-top: 6px;">
            <b>Onaylayan</b><br/>Satınalma Müdürü
          </div>
          <div style="width: 30%; border-top: 1px solid #94a3b8; padding-top: 6px;">
            <b>Kabul Eden</b><br/>Tedarikçi Firma Yetkilisi
          </div>
        </div>
      </div>
    `;
    exportToPDFPrint(certTitle, htmlContent, { hideDefaultHeader: true });
  };

  // Export Excel
  const handleExportCSV = () => {
    if (subTab === 'PURCHASE_ORDERS') {
      const headers = ['PO No', 'Tedarikçi', 'Malzeme Başlığı', 'Şantiye', 'Sipariş Miktarı', 'Birim Fiyat', 'Toplam Tutar (TL)', 'Teslim Edilen', 'Durum'];
      const rows = filteredPOs.map((po) => [
        po.poNumber,
        po.supplierName,
        po.materialTitle,
        po.projectName,
        `${po.quantity} ${po.unit}`,
        `₺${po.unitPrice}`,
        po.totalAmount,
        `${po.receivedQuantity} ${po.unit}`,
        po.status === 'COMPLETED' ? 'Tamamlandı' : po.status === 'PARTIALLY_DELIVERED' ? 'Kısmi Teslim' : 'Açık Sipariş',
      ]);
      exportToCSV('Satinalma_Siparisleri_PO_Raporu', headers, rows);
    } else if (subTab === 'RFQ') {
      const headers = ['RFQ No', 'İhale Başlığı', 'Kategori', 'Miktar', 'Şantiye', 'Teklif Sayısı', 'Kazanan Tedarikçi', 'Tutar (TL)', 'Durum'];
      const rows = filteredRfqs.map((r) => [
        r.rfqNo,
        r.title,
        r.category,
        `${r.quantity} ${r.unit}`,
        r.projectName,
        r.supplierBids.length,
        r.awardedSupplierName || '-',
        r.awardedTotalPrice ? r.awardedTotalPrice : '-',
        r.status === 'PO_ISSUED' ? 'Sipariş Oluşturuldu' : r.status === 'AWARDED' ? 'İhale Kazananı Belli' : 'Teklif Toplanıyor',
      ]);
      exportToCSV('Satinalma_Ihale_Raporu', headers, rows);
    } else {
      const headers = ['PO No', 'Malzeme Başlığı', 'Tedarikçi', 'Sipariş (PO)', 'İrsaliye Teslim', 'Fatura', 'Miktar Sapması', 'Fiyat Sapması (TL)', 'Eşleşme Durumu'];
      const rows = filteredMatches.map((m) => [
        m.poNumber,
        m.materialTitle,
        m.supplierName,
        `${m.poQuantity} ${m.unit} @ ₺${m.poUnitPrice}`,
        `${m.receivedQuantity} ${m.unit}`,
        m.invoiceNo ? `${m.invoiceQuantity} ${m.unit} @ ₺${m.invoiceUnitPrice}` : 'Bekliyor',
        m.quantityDiscrepancy ? `${m.quantityDiscrepancy} ${m.unit}` : '0',
        m.priceDiscrepancy ? `₺${m.priceDiscrepancy}` : '0',
        m.status === 'MATCHED' ? 'Tam Eşleşti' : m.status === 'QUANTITY_MISMATCH' ? 'Miktar Uyuşmazlığı' : m.status === 'PRICE_MISMATCH' ? 'Fiyat Uyuşmazlığı' : 'Faturası Bekleyen',
      ]);
      exportToCSV('3Way_Matching_Eslestirme_Raporu', headers, rows);
    }
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* MODULE HEADER */}
      <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <ShoppingCart className="w-5 h-5 text-[#f06e5b]" />
            <span>Satınalma Siparişleri (PO) & 3-Way Matching Çapraz Eşleştirme</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            {selectedProjectId === 'ALL'
              ? 'Malzeme ihale teklifleri, Satınalma Siparişleri (PO), Saha İrsaliyeleri ve e-Fatura 3\'lü otomatik çapraz kontrolü.'
              : `${activeSelectedProjectName || 'Seçili Şantiye'} şantiyesine ait satınalma ve irsaliye/fatura eşleştirme kayıtları.`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* SUB-TAB 1: PO ACTIONS */}
          {subTab === 'PURCHASE_ORDERS' && hasPermission(currentUserRole, 'procurement:po_manage', customRoles) && (
            <button
              onClick={() => setShowAddPoModal(true)}
              className="px-3.5 py-2 bg-gradient-to-r from-sky-600 to-indigo-600 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Sipariş (PO) Oluştur</span>
            </button>
          )}

          {/* SUB-TAB 2: RFQ ACTIONS */}
          {subTab === 'RFQ' && (hasPermission(currentUserRole, 'procurement:rfq_manage', customRoles) || hasPermission(currentUserRole, 'procurement:create_rfq', customRoles)) && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni İhale Talebi (RFQ) Ekle</span>
            </button>
          )}

          {/* SUB-TAB 3: 3-WAY MATCHING ACTIONS */}
          {subTab === 'THREE_WAY_MATCH' && (
            <>
              {hasPermission(currentUserRole, 'procurement:delivery_slip_manage', customRoles) && (
                <button
                  onClick={() => setShowDeliveryModal(true)}
                  className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
                >
                  <Truck className="w-4 h-4" />
                  <span>📦 İrsaliye ile Malı Teslim Al</span>
                </button>
              )}

              {hasPermission(currentUserRole, 'procurement:invoice_match_manage', customRoles) && (
                <button
                  onClick={() => setShowInvoiceModal(true)}
                  className="px-3.5 py-2 bg-gradient-to-r from-sky-600 to-indigo-600 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
                >
                  <FileText className="w-4 h-4" />
                  <span>🧾 Tedarikçi e-Faturası Gir</span>
                </button>
              )}
            </>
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

      {/* SUB-TABS NAVIGATION (3 SUB TABS: POs, RFQs, 3-WAY MATCH) */}
      <div className={`px-6 pt-4 border-b flex items-center gap-6 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <button
          onClick={() => {
            setSubTab('PURCHASE_ORDERS');
            setStatusFilter('ALL');
          }}
          className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 ${
            subTab === 'PURCHASE_ORDERS' ? 'border-[#f06e5b] text-[#f06e5b]' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>🛒 Satınalma Siparişleri (PO - Purchase Orders)</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-rose-500/10 text-[#f06e5b] border border-rose-500/30">
            {filteredPOs.length}
          </span>
        </button>

        <button
          onClick={() => {
            setSubTab('RFQ');
            setStatusFilter('ALL');
          }}
          className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 ${
            subTab === 'RFQ' ? 'border-[#f06e5b] text-[#f06e5b]' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>📊 İhaleler & Teklif Toplama (RFQ)</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-slate-500/10 text-slate-400 border border-slate-500/30">
            {filteredRfqs.length}
          </span>
        </button>

        <button
          onClick={() => {
            setSubTab('THREE_WAY_MATCH');
            setStatusFilter('ALL');
          }}
          className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 ${
            subTab === 'THREE_WAY_MATCH' ? 'border-[#f06e5b] text-[#f06e5b]' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>🚨 İrsaliye - PO - Fatura 3'lü Eşleştirme Motoru</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/30 font-extrabold">
            {threeWayMatches.filter((m) => m.status !== 'MATCHED').length} Risk
          </span>
        </button>
      </div>

      {/* BANNER FOR POs */}
      {subTab === 'PURCHASE_ORDERS' && (
        <div className={`p-5 border-b grid grid-cols-1 md:grid-cols-3 gap-4 ${isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200/80'}`}>
          <div className="p-3.5 rounded-2xl border border-sky-500/30 bg-sky-500/5 space-y-1">
            <div className="text-[10px] font-bold uppercase text-sky-400">Toplam PO Sipariş Hacmi</div>
            <div className="text-xl font-black text-white font-mono">₺{totalPoAmount.toLocaleString('tr-TR')}</div>
            <div className="text-[10px] text-slate-400">Tedarikçilere bağlanan tüm resmi siparişler</div>
          </div>

          <div className="p-3.5 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-1">
            <div className="text-[10px] font-bold uppercase text-amber-400">Aktif Açık Siparişler</div>
            <div className="text-xl font-black text-amber-400 font-mono">{activePoCount} Sipariş</div>
            <div className="text-[10px] text-slate-400">Şantiyeye malzeme teslimatı devam edenler</div>
          </div>

          <div className="p-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-1">
            <div className="text-[10px] font-bold uppercase text-emerald-400">Tamamlanan Siparişler</div>
            <div className="text-xl font-black text-emerald-400 font-mono">{completedPoCount} Sipariş</div>
            <div className="text-[10px] text-slate-400">İrsaliye teslimatı %100 tamamlanan PO'lar</div>
          </div>
        </div>
      )}

      {/* SEARCH TOOLBAR */}
      <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full md:w-96">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder={
              subTab === 'PURCHASE_ORDERS'
                ? 'PO sipariş no, malzeme veya tedarikçi ara...'
                : subTab === 'RFQ'
                ? 'İhale başlığı, RFQ no veya kategori ile ara...'
                : 'PO no, irsaliye no, malzeme veya tedarikçi ara...'
            }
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
      </div>

      {/* SUB-TAB 1: SATİNALMA SİPARİŞLERİ TABLOSU (PO MANAGEMENT) */}
      {subTab === 'PURCHASE_ORDERS' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="py-4 px-4">PO Sipariş No & Tarih</th>
                <th className="py-4 px-4">Cari Kodu & Tedarikçi Firma</th>
                <th className="py-4 px-4">Malzeme & Şantiye</th>
                <th className="py-4 px-4">Sipariş Miktarı & Birim Fiyat</th>
                <th className="py-4 px-4 text-right">Toplam Tutar (TL)</th>
                <th className="py-4 px-4 text-center">İrsaliye Teslimat İlerlemesi</th>
                <th className="py-4 px-4 text-center">Sipariş Durumu</th>
                <th className="py-4 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredPOs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun Satınalma Siparişi (PO) kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredPOs.map((po) => {
                  const deliveryPercent = Math.min(100, Math.round((po.receivedQuantity / (po.quantity || 1)) * 100));

                  return (
                    <tr key={po.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                      <td className="py-4 px-4 font-mono font-bold text-sky-400">
                        <div>{po.poNumber}</div>
                        <div className="text-[10px] text-slate-500 font-normal">{po.orderDate}</div>
                      </td>
                      <td className={`py-4 px-4 font-bold ${textTitle}`}>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Building2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span className="font-mono font-extrabold text-indigo-400 text-xs px-1.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/30">
                            {po.supplierCode || 'TED-001'}
                          </span>
                          <span className="text-slate-100">{po.supplierName}</span>
                        </div>
                      </td>
                      <td className={`py-4 px-4 font-bold ${textTitle}`}>
                        <div>{po.materialTitle}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{po.projectName}</div>
                      </td>
                      <td className="py-4 px-4 font-mono">
                        <div className="font-bold text-slate-200">{po.quantity} {po.unit}</div>
                        <div className="text-[10px] text-slate-400">₺{po.unitPrice.toLocaleString('tr-TR')}/{po.unit}</div>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-black text-emerald-400 text-sm">
                        ₺{po.totalAmount.toLocaleString('tr-TR')}
                      </td>
                      <td className="py-4 px-4 text-center font-mono">
                        <div className="w-32 mx-auto space-y-1">
                          <div className="flex justify-between text-[10px]">
                            <span className="text-slate-400">{po.receivedQuantity}/{po.quantity} {po.unit}</span>
                            <span className="font-bold text-emerald-400">%{deliveryPercent}</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
                            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" style={{ width: `${deliveryPercent}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center whitespace-nowrap">
                        {po.status === 'COMPLETED' ? (
                          <span className={badgeGreen}>✓ Tamamlandı</span>
                        ) : po.status === 'PARTIALLY_DELIVERED' ? (
                          <span className="bg-sky-500/10 text-sky-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-sky-500/30">
                            📦 Kısmi Teslim
                          </span>
                        ) : (
                          <span className="bg-amber-500/10 text-amber-500 text-xs px-2.5 py-0.5 rounded-full font-bold border border-amber-500/30">
                            🟡 Açık Sipariş
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* BUTTON: İRSALİYE İLE TESLİM AL */}
                          <button
                            onClick={() => {
                              setDeliveryFormData({
                                ...deliveryFormData,
                                selectedPoNumber: po.poNumber,
                                receivedQuantity: po.quantity - po.receivedQuantity > 0 ? po.quantity - po.receivedQuantity : po.quantity,
                              });
                              setShowDeliveryModal(true);
                            }}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-1 transition-all"
                            title="Bu PO için Sahaya İrsaliye Teslimatı Al"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>İrsaliye Al</span>
                          </button>

                          {/* BUTTON: PO SİPARİŞ FORMU YAZDIR / PDF */}
                          <button
                            onClick={() => handlePrintPoCertificate(po)}
                            className="px-2.5 py-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-xs font-bold flex items-center gap-1 transition-all"
                            title="Resmi PO Sipariş Formunu Yazdır / PDF İndir"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>PO Formu</span>
                          </button>

                          {/* BUTTON: PO DÜZENLE */}
                          <button
                            onClick={() => setEditingPo(po)}
                            className="p-1.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                            title="PO Siparişini Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB-TAB 2: RFQ İHALELER TABLOSU */}
      {subTab === 'RFQ' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="py-4 px-4">RFQ No</th>
                <th className="py-4 px-4">İhale Başlığı & Kategori</th>
                <th className="py-4 px-4">Şantiye</th>
                <th className="py-4 px-4 text-center">Talep Miktarı</th>
                <th className="py-4 px-4 text-center">Teklif Sayısı</th>
                <th className="py-4 px-4">Kazanan Tedarikçi</th>
                <th className="py-4 px-4 text-center">Durum</th>
                <th className="py-4 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredRfqs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun satınalma ihale kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredRfqs.map((r) => (
                  <tr key={r.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className="py-4 px-4 font-mono font-bold text-rose-400">{r.rfqNo}</td>
                    <td className={`py-4 px-4 font-bold ${textTitle}`}>
                      <div>{r.title}</div>
                      <div className="text-[10px] text-slate-400 font-normal">🏷️ {r.category}</div>
                    </td>
                    <td className={`py-4 px-4 font-semibold ${textSub}`}>{r.projectName}</td>
                    <td className="py-4 px-4 text-center font-mono font-bold text-sky-400">
                      {r.quantity} {r.unit}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-extrabold text-[11px] border border-slate-700">
                        {r.supplierBids.length} Teklif
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {r.awardedSupplierName ? (
                        <div>
                          <div className="font-bold text-emerald-400 flex items-center gap-1">
                            <BadgeCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{r.awardedSupplierName}</span>
                          </div>
                          {r.awardedTotalPrice && (
                            <div className="text-[10px] font-mono text-slate-400">
                              ₺{r.awardedTotalPrice.toLocaleString('tr-TR')}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-500 text-[11px]">Değerlendirmede</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      {r.status === 'PO_ISSUED' ? (
                        <span className={badgeGreen}>✅ Sipariş Bağlandı</span>
                      ) : r.status === 'AWARDED' ? (
                        <span className="bg-sky-500/10 text-sky-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-sky-500/30">
                          🏆 Kazanan Belli
                        </span>
                      ) : (
                        <span className="bg-amber-500/10 text-amber-500 text-xs px-2.5 py-0.5 rounded-full font-bold border border-amber-500/30">
                          🟡 Teklif Toplanıyor
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedRfqDetail(r)}
                          className="px-3 py-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-xs font-bold flex items-center gap-1 transition-all"
                          title="İhale Detayını ve Teklifleri İncele"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Teklifleri Gör</span>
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

      {/* SUB-TAB 3: İRSALİYE - PO - FATURA 3'LÜ EŞLEŞTİRME MOTORU (FAZ-A.2 TABLE) */}
      {subTab === 'THREE_WAY_MATCH' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="py-4 px-4">PO Sipariş No</th>
                <th className="py-4 px-4">Malzeme & Tedarikçi</th>
                <th className="py-4 px-4">1. Sipariş (PO)</th>
                <th className="py-4 px-4">2. İrsaliye (Saha Teslim)</th>
                <th className="py-4 px-4">3. Tedarikçi e-Faturası</th>
                <th className="py-4 px-4 text-center">Çapraz Eşleşme Durumu</th>
                <th className="py-4 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredMatches.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun 3-Way Matching çapraz eşleştirme kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredMatches.map((m) => (
                  <tr key={m.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className="py-4 px-4 font-mono font-bold text-sky-400">{m.poNumber}</td>
                    <td className={`py-4 px-4 font-bold ${textTitle}`}>
                      <div>{m.materialTitle}</div>
                      <div className="text-[10px] text-slate-400 font-normal">🏢 {m.supplierName} ({m.projectName})</div>
                    </td>
                    <td className="py-4 px-4 font-mono">
                      <div className="font-bold text-slate-200">{m.poQuantity} {m.unit}</div>
                      <div className="text-[10px] text-slate-400">₺{m.poUnitPrice}/{m.unit} (₺{m.poTotalPrice.toLocaleString('tr-TR')})</div>
                    </td>
                    <td className="py-4 px-4 font-mono">
                      <div className="font-extrabold text-emerald-400">📦 {m.receivedQuantity} {m.unit}</div>
                      <div className="text-[10px] text-slate-400">İrsaliye: {m.deliverySlipNo} ({m.receivedDate})</div>
                    </td>
                    <td className="py-4 px-4 font-mono">
                      {m.invoiceNo ? (
                        <div>
                          <div className={`font-extrabold ${m.status === 'MATCHED' ? 'text-slate-200' : 'text-rose-400'}`}>
                            🧾 {m.invoiceQuantity} {m.unit} @ ₺{m.invoiceUnitPrice}
                          </div>
                          <div className="text-[10px] text-slate-400">Fatura: {m.invoiceNo} (₺{(m.invoiceTotalPrice || 0).toLocaleString('tr-TR')})</div>
                        </div>
                      ) : (
                        <span className="text-amber-500 font-bold text-[11px] flex items-center gap-1">
                          <Truck className="w-3.5 h-3.5" /> e-Fatura Gelmedi
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      {m.status === 'MATCHED' ? (
                        <span className={badgeGreen}>✓ Tam Eşleşti</span>
                      ) : m.status === 'QUANTITY_MISMATCH' ? (
                        <span className="bg-rose-500/10 text-rose-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-rose-500/30 inline-flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> Miktar Uyuşmazlığı (+{m.quantityDiscrepancy} {m.unit})
                        </span>
                      ) : m.status === 'PRICE_MISMATCH' ? (
                        <span className="bg-rose-500/10 text-rose-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-rose-500/30 inline-flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5" /> Fiyat Zam Sapması (+₺{m.priceDiscrepancy.toLocaleString('tr-TR')})
                        </span>
                      ) : (
                        <span className="bg-amber-500/10 text-amber-500 text-xs px-2.5 py-0.5 rounded-full font-bold border border-amber-500/30 inline-flex items-center gap-1">
                          <Truck className="w-3.5 h-3.5" /> Faturası Bekliyor
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedMatchDetail(m);
                            setResolutionInputNotes(m.resolutionNotes || '');
                          }}
                          className="px-3 py-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-xs font-bold flex items-center gap-1 transition-all"
                          title="3-Way Matching Çapraz Kontrol Modalını Aç"
                        >
                          <Scale className="w-3.5 h-3.5" />
                          <span>Çapraz İncele</span>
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

      {/* POPUP MODAL 1: YENİ SATİNALMA SİPARİŞİ (PO) OLUŞTUR */}
      {showAddPoModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>🛒 Yeni Satınalma Siparişi (PO) Oluştur</h3>
                  <p className={`text-xs ${textSub}`}>Tedarikçi firma ile resmi PO siparişini bağlayın.</p>
                </div>
              </div>

              <button onClick={() => setShowAddPoModal(false)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePoFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>PO Sipariş No</label>
                  <input
                    type="text"
                    required
                    value={newPoData.poNumber}
                    onChange={(e) => setNewPoData({ ...newPoData, poNumber: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-sky-400 ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Teslim Şantiyesi</label>
                  <select
                    value={newPoData.projectId}
                    onChange={(e) => setNewPoData({ ...newPoData, projectId: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Tedarikçi Firma (Aktif Cariler) *</label>
                  <select
                    required
                    value={newPoData.supplierCode || ''}
                    onChange={(e) => {
                      const code = e.target.value;
                      const selectedSup = suppliersList.find((s) => s.supplierCode === code);
                      if (selectedSup) {
                        setNewPoData({
                          ...newPoData,
                          supplierId: selectedSup.id,
                          supplierCode: selectedSup.supplierCode,
                          supplierName: selectedSup.companyName,
                        });
                      }
                    }}
                    className={`w-full rounded-xl px-3 py-2 border font-extrabold ${inputBg}`}
                  >
                    <option value="">-- Aktif Tedarikçi Seçin --</option>
                    {suppliersList
                      .filter((s) => s.isActive !== false)
                      .map((s) => (
                        <option key={s.id} value={s.supplierCode}>
                          🏢 {s.supplierCode} — {s.companyName}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Malzeme Tanımı</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: C35/40 Hazır Beton"
                    value={newPoData.materialTitle}
                    onChange={(e) => setNewPoData({ ...newPoData, materialTitle: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sipariş Miktarı</label>
                  <input
                    type="number"
                    required
                    value={newPoData.quantity}
                    onChange={(e) => setNewPoData({ ...newPoData, quantity: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Birim</label>
                  <select
                    value={newPoData.unit}
                    onChange={(e) => setNewPoData({ ...newPoData, unit: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="m³">m³</option>
                    <option value="Ton">Ton</option>
                    <option value="m²">m²</option>
                    <option value="mt">mt</option>
                    <option value="ad">ad</option>
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Birim Fiyat (TL)</label>
                  <input
                    type="number"
                    required
                    value={newPoData.unitPrice}
                    onChange={(e) => setNewPoData({ ...newPoData, unitPrice: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-emerald-400 ${inputBg}`}
                  />
                </div>
              </div>

              <div className={`p-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setShowAddPoModal(false)} className="px-4 py-2 rounded-xl border font-bold">
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-extrabold shadow-md">
                  🛒 PO Siparişini Kaydet & Bağla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL: PO SİPARİŞİ DÜZENLE MODALI */}
      {editingPo && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>✏️ PO Siparişini Düzenle ({editingPo.poNumber})</h3>
                  <p className={`text-xs ${textSub}`}>Satınalma sipariş detaylarını güncelleyin.</p>
                </div>
              </div>

              <button onClick={() => setEditingPo(null)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* CASE 1: İRSALİYE İLE TESLİM ALINMIŞSA ÖNCE İRSALİYE VE STOK İPTAL EDİLMELİ */}
            {editingPo.receivedQuantity > 0 ? (
              <div className="p-6 space-y-4">
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 space-y-2">
                  <div className="flex items-center gap-2 font-black text-sm text-amber-400">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <span>Teslimatı Alınmış PO Doğrudan Düzenlenemez!</span>
                  </div>
                  <p className="text-xs font-semibold leading-relaxed">
                    Bu PO siparişine ait <strong className="text-white font-mono">{editingPo.receivedQuantity} {editingPo.unit}</strong> malzeme irsaliye ile sahada teslim alınmıştır.
                    PO miktar, fiyat veya tedarikçi bilgilerini değiştirebilmek için <strong>önce teslimatı ve depodaki stok girişini iptal etmelisiniz</strong>.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Mevcut Sipariş Miktarı:</span>
                    <span className="font-mono font-bold text-slate-200">{editingPo.quantity} {editingPo.unit}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Teslim Alınan İrsaliye Miktarı:</span>
                    <span className="font-mono font-bold text-emerald-400">{editingPo.receivedQuantity} {editingPo.unit}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Stok Durumu:</span>
                    <span className="font-semibold text-sky-400">İptal işleminde depoya girilmiş stoklar geri çekilecektir</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (handleCancelPoDeliveries) {
                        handleCancelPoDeliveries(editingPo.poNumber);
                        setEditingPo({
                          ...editingPo,
                          receivedQuantity: 0,
                          status: 'OPEN',
                        });
                      }
                    }}
                    className="w-full py-3 px-4 bg-gradient-to-r from-rose-600 to-amber-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>🗑️ İrsaliye Teslimatını & Depo Stok Girişini İptal Et</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingPo(null)}
                    className="w-full py-2.5 rounded-xl border text-slate-400 hover:text-slate-200 font-bold text-xs"
                  >
                    Vazgeç
                  </button>
                </div>
              </div>
            ) : (
              /* CASE 2: İRSALİYE TESLİMATI YOKSA EDIT FORM */
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (handleUpdatePurchaseOrder && editingPo) {
                    handleUpdatePurchaseOrder(editingPo);
                  }
                  setEditingPo(null);
                }}
                className="p-6 space-y-4 text-xs font-semibold"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>PO Sipariş No</label>
                    <input
                      type="text"
                      disabled
                      value={editingPo.poNumber}
                      className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-slate-400 opacity-60 bg-slate-900 border-slate-800`}
                    />
                  </div>
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Teslim Şantiyesi</label>
                    <select
                      value={editingPo.projectId}
                      onChange={(e) => {
                        const proj = projects.find((p) => p.id === e.target.value);
                        setEditingPo({
                          ...editingPo,
                          projectId: e.target.value,
                          projectName: proj ? proj.name : editingPo.projectName,
                        });
                      }}
                      className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Tedarikçi Firma (Aktif Cariler) *</label>
                    <select
                      required
                      value={editingPo.supplierCode || ''}
                      onChange={(e) => {
                        const code = e.target.value;
                        const selectedSup = suppliersList.find((s) => s.supplierCode === code);
                        if (selectedSup) {
                          setEditingPo({
                            ...editingPo,
                            supplierId: selectedSup.id,
                            supplierCode: selectedSup.supplierCode,
                            supplierName: selectedSup.companyName,
                          });
                        }
                      }}
                      className={`w-full rounded-xl px-3 py-2 border font-extrabold ${inputBg}`}
                    >
                      {suppliersList
                        .filter((s) => s.isActive !== false)
                        .map((s) => (
                          <option key={s.id} value={s.supplierCode}>
                            🏢 {s.supplierCode} — {s.companyName}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Malzeme Tanımı</label>
                    <input
                      type="text"
                      required
                      value={editingPo.materialTitle}
                      onChange={(e) => setEditingPo({ ...editingPo, materialTitle: e.target.value })}
                      className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Sipariş Miktarı</label>
                    <input
                      type="number"
                      required
                      value={editingPo.quantity}
                      onChange={(e) => {
                        const qty = Number(e.target.value) || 0;
                        setEditingPo({
                          ...editingPo,
                          quantity: qty,
                          totalAmount: qty * (editingPo.unitPrice || 0),
                        });
                      }}
                      className={`w-full rounded-xl px-3 py-2 border font-mono font-bold ${inputBg}`}
                    />
                  </div>
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Birim Fiyat (TL)</label>
                    <input
                      type="number"
                      required
                      value={editingPo.unitPrice}
                      onChange={(e) => {
                        const price = Number(e.target.value) || 0;
                        setEditingPo({
                          ...editingPo,
                          unitPrice: price,
                          totalAmount: (editingPo.quantity || 0) * price,
                        });
                      }}
                      className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-emerald-400 ${inputBg}`}
                    />
                  </div>
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Birim</label>
                    <input
                      type="text"
                      required
                      value={editingPo.unit}
                      onChange={(e) => setEditingPo({ ...editingPo, unit: e.target.value })}
                      className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex justify-between items-center">
                  <span className="text-slate-300 font-bold">Hesaplanan Toplam Sipariş Tutarı:</span>
                  <span className="font-mono font-black text-emerald-400 text-sm">
                    ₺{(editingPo.totalAmount || 0).toLocaleString('tr-TR')}
                  </span>
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Hedef Teslimat Tarihi</label>
                  <input
                    type="date"
                    value={editingPo.targetDeliveryDate}
                    onChange={(e) => setEditingPo({ ...editingPo, targetDeliveryDate: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sipariş Notları / Şartlar</label>
                  <textarea
                    rows={2}
                    value={editingPo.notes || ''}
                    onChange={(e) => setEditingPo({ ...editingPo, notes: e.target.value })}
                    className={`w-full rounded-xl p-3 border font-semibold ${inputBg}`}
                  />
                </div>

                <div className={`pt-4 border-t flex justify-between items-center ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  <button
                    type="button"
                    onClick={() => setEditingPo(null)}
                    className="px-4 py-2 rounded-xl border text-slate-400 hover:text-slate-200 font-bold"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-extrabold shadow-md flex items-center gap-1.5"
                  >
                    <Edit className="w-4 h-4" />
                    <span>💾 Değişiklikleri Kaydet</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* POPUP MODAL 2: RFQ DETAY MODALI VE TEDARİKÇİ FİYAT TEKLİFLERİ TABLOSU */}
      {selectedRfqDetail && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-2xl overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-[#ff8a75] flex items-center justify-center text-white font-black shadow-md">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>{selectedRfqDetail.title}</h3>
                  <p className={`text-xs ${textSub}`}>{selectedRfqDetail.rfqNo} • {selectedRfqDetail.projectName}</p>
                </div>
              </div>

              <button onClick={() => setSelectedRfqDetail(null)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl border border-slate-800 bg-slate-900/40">
                <div>
                  <div className="text-slate-400 font-medium">Kategori:</div>
                  <div className="font-bold text-slate-200">{selectedRfqDetail.category}</div>
                </div>
                <div>
                  <div className="text-slate-400 font-medium">Talep Miktarı:</div>
                  <div className="font-bold text-sky-400">{selectedRfqDetail.quantity} {selectedRfqDetail.unit}</div>
                </div>
              </div>

              {/* GELEN TEDARİKÇİ FİYAT TEKLİFLERİ TABLOSU */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-extrabold uppercase text-[#f06e5b]">Gelen Tedarikçi Fiyat Teklifleri</h4>
                  <button
                    onClick={() => setShowAddBidModal(true)}
                    className="px-2.5 py-1 rounded-xl bg-rose-500/10 text-[#f06e5b] border border-rose-500/30 text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Teklif Ekle</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-800">
                  <table className="w-full text-left">
                    <thead>
                      <tr className={`border-b text-[10px] uppercase font-black ${isDarkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-700'}`}>
                        <th className="p-3">Tedarikçi Firma</th>
                        <th className="p-3">Birim Fiyat</th>
                        <th className="p-3">Nakliye</th>
                        <th className="p-3">Vade</th>
                        <th className="p-3 text-right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800' : 'divide-slate-200'}`}>
                      {selectedRfqDetail.supplierBids.length === 0 ? (
                        <tr>
                          <td colSpan={5} className={`p-4 text-center ${textSub}`}>Henüz teklif girilmemiş.</td>
                        </tr>
                      ) : (
                        selectedRfqDetail.supplierBids.map((b) => (
                          <tr key={b.supplierId}>
                            <td className={`p-3 font-bold ${textTitle}`}>{b.supplierName}</td>
                            <td className="p-3 font-mono font-extrabold text-emerald-400">₺{b.unitPrice.toLocaleString('tr-TR')}/{selectedRfqDetail.unit}</td>
                            <td className="p-3 font-semibold text-slate-400">{b.shippingIncluded ? '✅ Dahil' : '❌ Haric'}</td>
                            <td className="p-3 font-mono">{b.paymentTermDays} Gün Vade</td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => {
                                  handleAwardRfq(selectedRfqDetail.id, b.supplierId);
                                  setSelectedRfqDetail(null);
                                }}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs"
                              >
                                İhaleyi Ver & PO Oluştur
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className={`p-4 border-t flex justify-end ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <button onClick={() => setSelectedRfqDetail(null)} className="px-5 py-2 rounded-xl text-xs font-bold border hover:bg-slate-800 text-slate-300">
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 3: İRSALİYE İLE MALI TESLİM AL MODALI */}
      {showDeliveryModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>📦 İrsaliye ile Malı Teslim Al & Stoğa Ekle</h3>
                  <p className={`text-xs ${textSub}`}>Saha kantar/teslim alım irsaliyesini sisteme işleyin.</p>
                </div>
              </div>

              <button onClick={() => setShowDeliveryModal(false)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDeliveryFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Siparişi Bağlanmış PO</label>
                <select
                  value={deliveryFormData.selectedPoNumber}
                  onChange={(e) => setDeliveryFormData({ ...deliveryFormData, selectedPoNumber: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                >
                  {purchaseOrders.map((po) => (
                    <option key={po.id} value={po.poNumber}>
                      {po.poNumber}: {po.materialTitle} — {po.supplierName} ({po.quantity} {po.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Saha İrsaliye No</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: IRS-902820"
                    value={deliveryFormData.deliverySlipNo}
                    onChange={(e) => setDeliveryFormData({ ...deliveryFormData, deliverySlipNo: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Teslim Alma Tarihi</label>
                  <input
                    type="date"
                    required
                    value={deliveryFormData.receivedDate}
                    onChange={(e) => setDeliveryFormData({ ...deliveryFormData, receivedDate: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Teslim Alınan Fiziki Miktar</label>
                  <input
                    type="number"
                    required
                    value={deliveryFormData.receivedQuantity}
                    onChange={(e) => setDeliveryFormData({ ...deliveryFormData, receivedQuantity: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-extrabold text-emerald-400 ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Teslim Alan Sorumlu</label>
                  <PartySelectDropdown
                    value={deliveryFormData.receiverPerson}
                    onChange={(val) => setDeliveryFormData({ ...deliveryFormData, receiverPerson: val })}
                    placeholder="Teslim Alan Sorumlu Personel Seçin / Ara..."
                    inputBg={inputBg}
                    textTitle={textTitle}
                    textSub={textSub}
                    isDarkMode={isDarkMode}
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex items-center gap-3">
                <input
                  type="checkbox"
                  id="chkUpdateStock"
                  checked={deliveryFormData.updateStock}
                  onChange={(e) => setDeliveryFormData({ ...deliveryFormData, updateStock: e.target.checked })}
                  className="w-4 h-4 text-emerald-500 rounded cursor-pointer"
                />
                <label htmlFor="chkUpdateStock" className="cursor-pointer text-slate-200 font-bold text-xs">
                  ✓ Teslim Alınan Miktarı Otomatik Depo Stoğuna Ekle (Stock Sync)
                </label>
              </div>

              <div className={`p-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setShowDeliveryModal(false)} className="px-4 py-2 rounded-xl border font-bold">
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold shadow-md">
                  📦 İrsaliye Kaydını Aç & Stoğa Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL 4: TEDARİKÇİ E-FATURASI GİR MODALI */}
      {showInvoiceModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>🧾 Tedarikçi e-Faturası Gir & Eşleştir</h3>
                  <p className={`text-xs ${textSub}`}>İrsaliye ve PO ile e-Faturayı çapraz kontrol edin.</p>
                </div>
              </div>

              <button onClick={() => setShowInvoiceModal(false)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInvoiceFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Eşleştirilecek İrsaliye / PO</label>
                <select
                  value={invoiceFormData.selectedMatchId}
                  onChange={(e) => setInvoiceFormData({ ...invoiceFormData, selectedMatchId: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                >
                  {threeWayMatches.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.poNumber} — {m.materialTitle} ({m.supplierName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Resmi e-Fatura No</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: FAT-2026-9920"
                    value={invoiceFormData.invoiceNo}
                    onChange={(e) => setInvoiceFormData({ ...invoiceFormData, invoiceNo: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Fatura Tarihi</label>
                  <input
                    type="date"
                    required
                    value={invoiceFormData.invoiceDate}
                    onChange={(e) => setInvoiceFormData({ ...invoiceFormData, invoiceDate: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Faturadaki Miktar</label>
                  <input
                    type="number"
                    required
                    value={invoiceFormData.invoiceQuantity}
                    onChange={(e) => setInvoiceFormData({ ...invoiceFormData, invoiceQuantity: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Faturadaki Birim Fiyat (TL)</label>
                  <input
                    type="number"
                    required
                    value={invoiceFormData.invoiceUnitPrice}
                    onChange={(e) => setInvoiceFormData({ ...invoiceFormData, invoiceUnitPrice: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-emerald-400 ${inputBg}`}
                  />
                </div>
              </div>

              <div className={`p-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setShowInvoiceModal(false)} className="px-4 py-2 rounded-xl border font-bold">
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-extrabold shadow-md">
                  🧾 Faturayı Kaydet & 3-Way Eşleştir
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL 5: YENİ RFQ İHALE TALEBİ EKLE */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>➕ Yeni Satınalma İhale Talebi (RFQ)</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>İhale Başlığı</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Maslak Towers C35/40 Beton Satınalması"
                  value={newRfq.title || ''}
                  onChange={(e) => setNewRfq({ ...newRfq, title: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                />
              </div>

              <div className={`p-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-xl border font-bold">
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white font-extrabold shadow-md">
                  İhaleyi Yayınla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
