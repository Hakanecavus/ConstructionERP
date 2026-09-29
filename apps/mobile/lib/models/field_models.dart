class ConcreteSlipModel {
  final String id;
  final String slipNo;
  final String concreteCompany;
  final String concreteClass;
  final double volumeM3;
  final String castingLocation;
  final String slump;
  final String date;
  final String status;
  final String? photoPath;
  final String? mixerPlate;
  final String? pumpPlate;
  final String? projectName;

  ConcreteSlipModel({
    required this.id,
    required this.slipNo,
    required this.concreteCompany,
    required this.concreteClass,
    required this.volumeM3,
    required this.castingLocation,
    required this.slump,
    required this.date,
    required this.status,
    this.photoPath,
    this.mixerPlate,
    this.pumpPlate,
    this.projectName,
  });
}

class HseInspectionModel {
  final String id;
  final String title;
  final String severity; // DANGER, WARNING, INFO
  final String location;
  final String assignedSubcontractor;
  final String date;
  final String status; // OPEN, RESOLVED, CLOSED
  final String? photoPath;

  HseInspectionModel({
    required this.id,
    required this.title,
    required this.severity,
    required this.location,
    required this.assignedSubcontractor,
    required this.date,
    required this.status,
    this.photoPath,
  });
}

class MaterialRequisitionModel {
  final String id;
  final String itemTitle;
  final String quantity;
  final String urgency; // HIGH, NORMAL
  final String requestedBy;
  final String date;
  final String status; // PENDING, APPROVED, DELIVERED
  final String? projectName;

  MaterialRequisitionModel({
    required this.id,
    required this.itemTitle,
    required this.quantity,
    required this.urgency,
    required this.requestedBy,
    required this.date,
    required this.status,
    this.projectName,
  });
}

class DailyReportModel {
  final String id;
  final String date;
  final String weather; // GÜNEŞLİ, YAĞMURLU, BULUTLU, KARLI
  final int temperature;
  final int totalWorkers;
  final int activeEquipments;
  final String progressSummary;
  final String delaysOrIssues;
  final String preparedBy;
  final String status; // DRAFT, SUBMITTED, APPROVED
  final String? workerDetails;
  final String? projectName;
  final List<String>? photoUrls;

  DailyReportModel({
    required this.id,
    required this.date,
    required this.weather,
    required this.temperature,
    required this.totalWorkers,
    required this.activeEquipments,
    required this.progressSummary,
    required this.delaysOrIssues,
    required this.preparedBy,
    required this.status,
    this.workerDetails,
    this.projectName,
    this.photoUrls,
  });
}

class FieldTaskModel {
  final String id;
  final String title;
  final String blockLocation;
  final String floorLocation;
  final String assignedSubcontractor;
  final String priority; // HIGH, MEDIUM, LOW
  final String dueDate;
  final String status; // PENDING, IN_PROGRESS, COMPLETED, APPROVED
  final String? notes;
  final String? completionNotes;
  final String? completionPhotoUrl;
  final List<String>? architectNotes;
  final String? projectName;

  FieldTaskModel({
    required this.id,
    required this.title,
    required this.blockLocation,
    required this.floorLocation,
    required this.assignedSubcontractor,
    required this.priority,
    required this.dueDate,
    required this.status,
    this.notes,
    this.completionNotes,
    this.completionPhotoUrl,
    this.architectNotes,
    this.projectName,
  });
}

