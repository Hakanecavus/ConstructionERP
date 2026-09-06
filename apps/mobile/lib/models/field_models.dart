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

  MaterialRequisitionModel({
    required this.id,
    required this.itemTitle,
    required this.quantity,
    required this.urgency,
    required this.requestedBy,
    required this.date,
    required this.status,
  });
}
