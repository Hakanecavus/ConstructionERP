import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/field_models.dart';

class FieldDataProvider extends ChangeNotifier {
  final List<ConcreteSlipModel> _concreteSlips = [];
  final List<HseInspectionModel> _hseInspections = [];
  final List<MaterialRequisitionModel> _materialRequisitions = [];
  final List<DailyReportModel> _dailyReports = [];
  final List<FieldTaskModel> _fieldTasks = [];
  final List<Map<String, String>> _personnelList = [];
  int _personnelCount = 0;
  bool _isLoading = false;

  List<ConcreteSlipModel> get concreteSlips => List.unmodifiable(_concreteSlips);
  List<HseInspectionModel> get hseInspections => List.unmodifiable(_hseInspections);
  List<MaterialRequisitionModel> get materialRequisitions => List.unmodifiable(_materialRequisitions);
  List<DailyReportModel> get dailyReports => List.unmodifiable(_dailyReports);
  List<FieldTaskModel> get fieldTasks => List.unmodifiable(_fieldTasks);
  List<Map<String, String>> get personnelList => List.unmodifiable(_personnelList);
  int get personnelCount => _personnelCount;
  bool get isLoading => _isLoading;

  List<String> get tradeOptions {
    final set = <String>{};
    for (var p in _personnelList) {
      final role = p['role'] ?? '';
      if (role.isNotEmpty && role != 'Personel' && role != 'Taşeron Firma') {
        set.add(role);
      }
    }
    return set.toList()..sort();
  }

  List<Map<String, String>> get catalogItems {
    final Map<String, String> map = {};
    for (var m in _materialRequisitions) {
      if (m.itemTitle.isNotEmpty) {
        final unit = m.quantity.contains(' ') ? m.quantity.split(' ')[1] : 'Adet';
        map[m.itemTitle] = unit;
      }
    }
    return map.entries.map((e) => {'name': e.key, 'unit': e.value}).toList();
  }

  String _normalizeUrl(String baseUrl) {
    String cleanUrl = baseUrl.trim();
    if (cleanUrl.contains(':3000')) {
      cleanUrl = cleanUrl.replaceAll(':3000', ':3001');
    }
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = 'http://$cleanUrl';
    }
    if (!cleanUrl.endsWith('/api/v1')) {
      if (cleanUrl.endsWith('/')) {
        cleanUrl = '${cleanUrl}api/v1';
      } else {
        cleanUrl = '$cleanUrl/api/v1';
      }
    }
    return cleanUrl;
  }

  Dio _getDio(String baseUrl, String token, String tenantSlug) {
    return Dio(BaseOptions(
      baseUrl: _normalizeUrl(baseUrl),
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
        if (tenantSlug.isNotEmpty) 'X-Tenant-Subdomain': tenantSlug,
      },
      connectTimeout: const Duration(seconds: 6),
    ));
  }

  Future<void> fetchFieldData(String baseUrl, String token, [String tenantSlug = '']) async {
    _isLoading = true;
    notifyListeners();

    final dio = _getDio(baseUrl, token, tenantSlug);

    try {
      // 1. Fetch Concrete Slips
      final slipsRes = await dio.get('/concrete-slips');
      if (slipsRes.statusCode == 200 && slipsRes.data is List) {
        _concreteSlips.clear();
        for (var item in slipsRes.data) {
          _concreteSlips.add(ConcreteSlipModel(
            id: item['id'] ?? '',
            slipNo: item['slipNumber'] ?? item['slipNo'] ?? '',
            concreteCompany: item['supplierName'] ?? item['concreteCompany'] ?? 'Beton Santrali',
            concreteClass: item['concreteClass'] ?? 'C30',
            volumeM3: (item['volume'] ?? item['volumeM3'] ?? 0.0).toDouble(),
            castingLocation: item['elementName'] ?? item['location'] ?? 'Şantiye',
            slump: item['slump'] ?? 'S4',
            date: item['pourDate']?.toString().split('T')[0] ?? item['createdAt']?.toString().split('T')[0] ?? '',
            status: 'ONAYLANDI',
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
            itemTitle: item['itemName'] ?? item['title'] ?? '',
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
      // 3. Fetch Daily Reports
      final reportsRes = await dio.get('/daily-reports');
      if (reportsRes.statusCode == 200 && reportsRes.data is List) {
        _dailyReports.clear();
        for (var item in reportsRes.data) {
          _dailyReports.add(DailyReportModel(
            id: item['id'] ?? '',
            date: item['reportDate']?.toString().split('T')[0] ?? item['createdAt']?.toString().split('T')[0] ?? '',
            weather: item['weather'] ?? 'GÜNEŞLİ',
            temperature: 24,
            totalWorkers: (item['workerCount'] ?? 0).toInt(),
            activeEquipments: 1,
            progressSummary: item['description'] ?? '',
            delaysOrIssues: item['issues'] ?? 'Yok',
            preparedBy: item['createdBy']?['fullName'] ?? 'Saha Mühendisi',
            status: 'SUBMITTED',
          ));
        }
      }
    } catch (_) {}

    try {
      // 4. Fetch Field Tasks
      final tasksRes = await dio.get('/tasks');
      if (tasksRes.statusCode == 200 && tasksRes.data is List) {
        _fieldTasks.clear();
        for (var item in tasksRes.data) {
          _fieldTasks.add(FieldTaskModel(
            id: item['id'] ?? '',
            title: item['title'] ?? '',
            blockLocation: 'Saha',
            floorLocation: 'Genel',
            assignedSubcontractor: item['subcontractorName'] ?? 'Taşeron',
            priority: item['priority']?.toString().toUpperCase() == 'YÜKSEK' ? 'HIGH' : 'MEDIUM',
            dueDate: item['targetDate'] ?? '',
            status: item['status'] ?? 'PENDING',
            notes: item['description'] ?? '',
          ));
        }
      }
    } catch (_) {}

    try {
      // 5. Fetch HSE Inspections
      final hseRes = await dio.get('/hse-inspections');
      if (hseRes.statusCode == 200 && hseRes.data is List) {
        _hseInspections.clear();
        for (var item in hseRes.data) {
          _hseInspections.add(HseInspectionModel(
            id: item['id'] ?? '',
            title: item['title'] ?? '',
            severity: item['riskLevel'] == 'YÜKSEK' || item['riskLevel'] == 'DANGER' ? 'DANGER' : 'WARNING',
            location: item['location'] ?? 'Şantiye',
            assignedSubcontractor: item['inspector'] ?? 'İSG Ekibi',
            status: item['status'] ?? 'OPEN',
            date: item['createdAt']?.toString().split('T')[0] ?? '',
          ));
        }
      }
    } catch (_) {}

    try {
      // 6. Fetch Personnel & Subcontractor List
      final perRes = await dio.get('/personnel');
      if (perRes.statusCode == 200 && perRes.data is List && perRes.data.isNotEmpty) {
        _personnelCount = perRes.data.length;
        _personnelList.clear();
        for (var p in perRes.data) {
          final name = p['fullName'] ?? p['name'] ?? '';
          final role = p['trade'] ?? p['subcontractor'] ?? 'Personel';
          if (name.isNotEmpty) {
            _personnelList.add({'name': name.toString(), 'role': role.toString()});
          }
        }
      }
    } catch (_) {}

    _isLoading = false;
    notifyListeners();
  }

  // --- API PERSISTENCE METHODS ---

  Future<bool> addDailyReport(DailyReportModel report, String baseUrl, String token, String tenantSlug) async {
    _dailyReports.insert(0, report);
    notifyListeners();

    try {
      final dio = _getDio(baseUrl, token, tenantSlug);
      await dio.post('/daily-reports', data: {
        'reportDate': report.date,
        'weather': report.weather,
        'workerCount': report.totalWorkers,
        'description': report.progressSummary,
        'issues': report.delaysOrIssues,
      });
      fetchFieldData(baseUrl, token, tenantSlug);
      return true;
    } catch (e) {
      debugPrint('Daily report API post error: $e');
      return false;
    }
  }

  Future<bool> addConcreteSlip(ConcreteSlipModel slip, String baseUrl, String token, String tenantSlug) async {
    _concreteSlips.insert(0, slip);
    notifyListeners();

    try {
      final dio = _getDio(baseUrl, token, tenantSlug);
      await dio.post('/concrete-slips', data: {
        'slipNumber': slip.slipNo,
        'supplierName': slip.concreteCompany,
        'concreteClass': slip.concreteClass,
        'volume': slip.volumeM3,
        'slump': slip.slump,
        'elementName': slip.castingLocation,
        'pourDate': slip.date,
      });
      fetchFieldData(baseUrl, token, tenantSlug);
      return true;
    } catch (e) {
      debugPrint('Concrete slip API post error: $e');
      return false;
    }
  }

  Future<bool> addMaterialRequisition(MaterialRequisitionModel req, String baseUrl, String token, String tenantSlug) async {
    _materialRequisitions.insert(0, req);
    notifyListeners();

    try {
      final dio = _getDio(baseUrl, token, tenantSlug);
      // Extract numeric quantity if possible
      double qtyNum = double.tryParse(req.quantity.split(' ')[0]) ?? 1.0;
      String unitStr = req.quantity.contains(' ') ? req.quantity.split(' ')[1] : 'Adet';

      await dio.post('/material-requisitions', data: {
        'itemName': req.itemTitle,
        'quantity': qtyNum,
        'unit': unitStr,
        'urgency': req.urgency,
        'notes': 'Sahadan talep oluşturuldu',
      });
      fetchFieldData(baseUrl, token, tenantSlug);
      return true;
    } catch (e) {
      debugPrint('Material requisition API post error: $e');
      return false;
    }
  }

  Future<bool> addFieldTask(FieldTaskModel task, String baseUrl, String token, String tenantSlug) async {
    _fieldTasks.insert(0, task);
    notifyListeners();

    try {
      final dio = _getDio(baseUrl, token, tenantSlug);
      await dio.post('/tasks', data: {
        'title': task.title,
        'description': '${task.blockLocation} - ${task.floorLocation}: ${task.notes ?? ""}'.trim(),
        'priority': task.priority == 'HIGH' ? 'Yüksek' : 'Normal',
        'subcontractorName': task.assignedSubcontractor,
        'targetDate': task.dueDate,
        'status': task.status,
      });
      fetchFieldData(baseUrl, token, tenantSlug);
      return true;
    } catch (e) {
      debugPrint('Task API post error: $e');
      return false;
    }
  }

  Future<bool> addHseInspection(HseInspectionModel hse, String baseUrl, String token, String tenantSlug) async {
    _hseInspections.insert(0, hse);
    notifyListeners();

    try {
      final dio = _getDio(baseUrl, token, tenantSlug);
      await dio.post('/hse-inspections', data: {
        'title': hse.title,
        'riskLevel': hse.severity == 'DANGER' ? 'YÜKSEK' : 'ORTA',
        'location': hse.location,
        'inspector': hse.assignedSubcontractor,
        'category': 'İSG İhlali',
        'status': hse.status,
      });
      fetchFieldData(baseUrl, token, tenantSlug);
      return true;
    } catch (e) {
      debugPrint('HSE Inspection API post error: $e');
      return false;
    }
  }

  Future<bool> updateTaskStatus(
    String id,
    String newStatus,
    String baseUrl,
    String token,
    String tenantSlug, {
    String? completionNotes,
    String? completionPhotoUrl,
  }) async {
    final idx = _fieldTasks.indexWhere((t) => t.id == id);
    if (idx != -1) {
      final old = _fieldTasks[idx];
      _fieldTasks[idx] = FieldTaskModel(
        id: old.id,
        title: old.title,
        blockLocation: old.blockLocation,
        floorLocation: old.floorLocation,
        assignedSubcontractor: old.assignedSubcontractor,
        priority: old.priority,
        dueDate: old.dueDate,
        status: newStatus,
        notes: old.notes,
        completionNotes: completionNotes ?? old.completionNotes,
        completionPhotoUrl: completionPhotoUrl ?? old.completionPhotoUrl,
        architectNotes: old.architectNotes,
        projectName: old.projectName,
      );
      notifyListeners();

      try {
        final dio = _getDio(baseUrl, token, tenantSlug);
        await dio.put('/tasks/$id', data: {
          'status': newStatus,
          if (completionNotes != null) 'completionNotes': completionNotes,
          if (completionPhotoUrl != null) 'completionPhotoUrl': completionPhotoUrl,
        });
        return true;
      } catch (e) {
        debugPrint('Task update API error: $e');
        return false;
      }
    }
    return false;
  }

  Future<bool> addArchitectNote(
    String id,
    String note,
    String baseUrl,
    String token,
    String tenantSlug,
  ) async {
    final idx = _fieldTasks.indexWhere((t) => t.id == id);
    if (idx != -1) {
      final old = _fieldTasks[idx];
      final updatedNotes = List<String>.from(old.architectNotes ?? [])..add(note);
      _fieldTasks[idx] = FieldTaskModel(
        id: old.id,
        title: old.title,
        blockLocation: old.blockLocation,
        floorLocation: old.floorLocation,
        assignedSubcontractor: old.assignedSubcontractor,
        priority: old.priority,
        dueDate: old.dueDate,
        status: old.status,
        notes: old.notes,
        completionNotes: old.completionNotes,
        completionPhotoUrl: old.completionPhotoUrl,
        architectNotes: updatedNotes,
        projectName: old.projectName,
      );
      notifyListeners();

      try {
        final dio = _getDio(baseUrl, token, tenantSlug);
        await dio.put('/tasks/$id', data: {
          'architectNotes': updatedNotes,
        });
        return true;
      } catch (e) {
        debugPrint('Architect note update API error: $e');
        return false;
      }
    }
    return false;
  }
}
