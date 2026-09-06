import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/field_models.dart';

class FieldDataProvider extends ChangeNotifier {
  final List<ConcreteSlipModel> _concreteSlips = [];
  final List<HseInspectionModel> _hseInspections = [];
  final List<MaterialRequisitionModel> _materialRequisitions = [];
  int _personnelCount = 0;
  bool _isLoading = false;

  List<ConcreteSlipModel> get concreteSlips => List.unmodifiable(_concreteSlips);
  List<HseInspectionModel> get hseInspections => List.unmodifiable(_hseInspections);
  List<MaterialRequisitionModel> get materialRequisitions => List.unmodifiable(_materialRequisitions);
  int get personnelCount => _personnelCount;
  bool get isLoading => _isLoading;

  Future<void> fetchFieldData(String baseUrl, String token) async {
    _isLoading = true;
    notifyListeners();

    final dio = Dio(BaseOptions(
      baseUrl: baseUrl,
      headers: {'Authorization': 'Bearer $token'},
      connectTimeout: const Duration(seconds: 5),
    ));

    try {
      // 1. Fetch Concrete Slips
      final slipsRes = await dio.get('/concrete-slips');
      if (slipsRes.statusCode == 200 && slipsRes.data is List) {
        _concreteSlips.clear();
        for (var item in slipsRes.data) {
          _concreteSlips.add(ConcreteSlipModel(
            id: item['id'] ?? '',
            slipNo: item['slipNo'] ?? '',
            concreteCompany: item['supplier'] ?? item['concreteCompany'] ?? 'Beton Santrali',
            concreteClass: item['concreteClass'] ?? 'C30',
            volumeM3: (item['volumeM3'] ?? item['volume'] ?? 0.0).toDouble(),
            castingLocation: item['location'] ?? item['castingLocation'] ?? 'Şantiye',
            slump: item['slump'] ?? 'S4',
            date: item['createdAt']?.toString().split('T')[0] ?? '',
            status: item['status'] ?? 'ONAYLANDI',
          ));
        }
      }
    } catch (_) {}

    try {
      // 2. Fetch Material Requisitions
      final reqsRes = await dio.get('/material-requisitions');
      if (reqsRes.statusCode == 200 && reqsRes.data is List) {
        _materialRequisitions.clear();
        for (var item in reqsRes.data) {
          _materialRequisitions.add(MaterialRequisitionModel(
            id: item['id'] ?? '',
            itemTitle: item['title'] ?? item['itemTitle'] ?? '',
            quantity: '${item['quantity'] ?? ''} ${item['unit'] ?? ''}'.trim(),
            urgency: item['urgency'] ?? 'NORMAL',
            requestedBy: item['requestedBy']?['fullName'] ?? 'Saha Şefi',
            date: item['createdAt']?.toString().split('T')[0] ?? '',
            status: item['status'] ?? 'PENDING',
          ));
        }
      }
    } catch (_) {}

    try {
      // 3. Fetch Personnel Count
      final perRes = await dio.get('/personnel');
      if (perRes.statusCode == 200 && perRes.data is List) {
        _personnelCount = perRes.data.length;
      }
    } catch (_) {}

    _isLoading = false;
    notifyListeners();
  }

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
