import 'package:flutter/material.dart';
import '../models/field_models.dart';

class FieldDataProvider extends ChangeNotifier {
  final List<ConcreteSlipModel> _concreteSlips = [
    ConcreteSlipModel(
      id: 'slip-101',
      slipNo: 'IRS-2026-089',
      concreteCompany: 'Şahin Beton Çözümleri',
      concreteClass: 'C35',
      volumeM3: 12.5,
      castingLocation: 'Blok A - 3. Kat Tabliye',
      slump: 'S4 (18 cm)',
      date: '2026-09-06',
      status: 'ONAYLANDI',
    ),
    ConcreteSlipModel(
      id: 'slip-102',
      slipNo: 'IRS-2026-090',
      concreteCompany: 'Şahin Beton Çözümleri',
      concreteClass: 'C35',
      volumeM3: 12.0,
      castingLocation: 'Blok A - 3. Kat Perde',
      slump: 'S4 (17 cm)',
      date: '2026-09-06',
      status: 'BEKLEMEDE',
    ),
  ];

  final List<HseInspectionModel> _hseInspections = [
    HseInspectionModel(
      id: 'hse-1',
      title: 'İskele Bağlantı Takozu Eksik',
      severity: 'DANGER',
      location: 'Blok B Dış Cephe İskelesi 4. Kat',
      assignedSubcontractor: 'Kaya Kalıp & İskele A.Ş.',
      date: '2026-09-06',
      status: 'OPEN',
    ),
    HseInspectionModel(
      id: 'hse-2',
      title: 'Baret Kullanımı İhlali',
      severity: 'WARNING',
      location: 'Zemin Kat Pasaj İmalat Alanı',
      assignedSubcontractor: 'Emin Demir Demircilik A.Ş.',
      date: '2026-09-05',
      status: 'RESOLVED',
    ),
  ];

  final List<MaterialRequisitionModel> _materialRequisitions = [
    MaterialRequisitionModel(
      id: 'mat-1',
      itemTitle: 'Ø16 S420 Nervürlü İnşaat Demiri',
      quantity: '25 Ton',
      urgency: 'HIGH',
      requestedBy: 'Murat Usta (Saha Şefi)',
      date: '2026-09-06',
      status: 'APPROVED',
    ),
    MaterialRequisitionModel(
      id: 'mat-2',
      itemTitle: 'Plywood Kalıp Tahtası (18mm)',
      quantity: '50 Adet',
      urgency: 'NORMAL',
      requestedBy: 'Ahmet Yılmaz',
      date: '2026-09-06',
      status: 'PENDING',
    ),
  ];

  List<ConcreteSlipModel> get concreteSlips => List.unmodifiable(_concreteSlips);
  List<HseInspectionModel> get hseInspections => List.unmodifiable(_hseInspections);
  List<MaterialRequisitionModel> get materialRequisitions => List.unmodifiable(_materialRequisitions);

  void addConcreteSlip(ConcreteSlipModel slip) {
    _concreteSlips.insert(0, slip);
    notifyListeners();
  }

  void addHseInspection(HseInspectionModel hse) {
    _hseInspections.insert(0, hse);
    notifyListeners();
  }

  void addMaterialRequisition(MaterialRequisitionModel req) {
    _materialRequisitions.insert(0, req);
    notifyListeners();
  }
}
