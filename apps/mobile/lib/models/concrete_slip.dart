class ConcreteSlip {
  final String id;
  final String slipNumber;
  final String supplierName;
  final String concreteClass;
  final String slump;
  final double volume;
  final String elementName;
  final String mixerPlate;
  final String pumpPlate;
  final DateTime pourDate;

  ConcreteSlip({
    required this.id,
    required this.slipNumber,
    required this.supplierName,
    required this.concreteClass,
    required this.slump,
    required this.volume,
    required this.elementName,
    required this.mixerPlate,
    required this.pumpPlate,
    required this.pourDate,
  });

  factory ConcreteSlip.fromJson(Map<String, dynamic> json) {
    return ConcreteSlip(
      id: json['id'] ?? '',
      slipNumber: json['slipNumber'] ?? '',
      supplierName: json['supplierName'] ?? '',
      concreteClass: json['concreteClass'] ?? 'C30',
      slump: json['slump'] ?? 'S4',
      volume: (json['volume'] as num).toDouble(),
      elementName: json['elementName'] ?? '',
      mixerPlate: json['mixerPlate'] ?? '',
      pumpPlate: json['pumpPlate'] ?? '',
      pourDate: DateTime.parse(json['pourDate']),
    );
  }
}
