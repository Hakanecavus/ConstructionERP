import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme/app_theme.dart';
import '../models/field_models.dart';
import '../providers/field_data_provider.dart';

class HseInspectionsScreen extends StatelessWidget {
  const HseInspectionsScreen({super.key});

  void _showAddHseDialog(BuildContext context) {
    final titleCtrl = TextEditingController();
    final locationCtrl = TextEditingController(text: 'Blok B Dış Cephe İskelesi');
    final subCtrl = TextEditingController(text: 'Kaya Kalıp & İskele A.Ş.');
    String selectedSeverity = 'DANGER';

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppTheme.cardDark,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            return Padding(
              padding: EdgeInsets.only(
                left: 20,
                right: 20,
                top: 20,
                bottom: MediaQuery.of(context).viewInsets.bottom + 20,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        '🤿 Yeni İSG İhlal & Risk Kaydı',
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: Colors.white),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close_rounded, color: AppTheme.slateText),
                        onPressed: () => Navigator.pop(context),
                      ),
                    ],
                  ),
                  const Divider(color: AppTheme.cardDarkBorder),
                  const SizedBox(height: 10),

                  TextField(
                    controller: titleCtrl,
                    decoration: const InputDecoration(
                      labelText: 'İhlal / Tehlike Tanımı',
                      hintText: 'Örn: İskele Korkuluğu Eksik / Baret Takılmamış',
                    ),
                  ),
                  const SizedBox(height: 12),

                  DropdownButtonFormField<String>(
                    isExpanded: true,
                    initialValue: selectedSeverity,
                    decoration: const InputDecoration(labelText: 'Tehlike Derecesi'),
                    dropdownColor: AppTheme.cardDark,
                    items: const [
                      DropdownMenuItem(value: 'DANGER', child: Text('🔴 YÜKSEK RİSK (ACİL)', style: TextStyle(color: Colors.redAccent, fontWeight: FontWeight.bold), overflow: TextOverflow.ellipsis)),
                      DropdownMenuItem(value: 'WARNING', child: Text('🟠 ORTA RİSK (UYARI)', style: TextStyle(color: Colors.orangeAccent, fontWeight: FontWeight.bold), overflow: TextOverflow.ellipsis)),
                      DropdownMenuItem(value: 'INFO', child: Text('🔵 DÜŞÜK RİSK (BİLGİ)', style: TextStyle(color: Colors.lightBlueAccent, fontWeight: FontWeight.bold), overflow: TextOverflow.ellipsis)),
                    ],
                    onChanged: (val) {
                      if (val != null) setModalState(() => selectedSeverity = val);
                    },
                  ),
                  const SizedBox(height: 12),

                  TextField(
                    controller: locationCtrl,
                    decoration: const InputDecoration(labelText: 'Şantiye Lokasyon / Kat'),
                  ),
                  const SizedBox(height: 12),

                  TextField(
                    controller: subCtrl,
                    decoration: const InputDecoration(labelText: 'Sorumlu Taşeron Firma'),
                  ),
                  const SizedBox(height: 16),

                  // CAMERA CAPTURE PREVIEW
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0F172A),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: Colors.redAccent.withValues(alpha: 0.4)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.camera_alt_rounded, color: Colors.redAccent, size: 24),
                        const SizedBox(width: 12),
                        const Expanded(
                          child: Text(
                            'İhlal Fotoğrafı Çek / Yükle',
                            style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
                          ),
                        ),
                        TextButton(
                          onPressed: () {},
                          child: const Text('Foto Çek', style: TextStyle(color: Colors.redAccent, fontWeight: FontWeight.bold)),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 20),

                  ElevatedButton(
                    onPressed: () {
                      if (titleCtrl.text.trim().isEmpty) return;

                      final newHse = HseInspectionModel(
                        id: 'hse-${DateTime.now().millisecondsSinceEpoch}',
                        title: titleCtrl.text.trim(),
                        severity: selectedSeverity,
                        location: locationCtrl.text.trim(),
                        assignedSubcontractor: subCtrl.text.trim(),
                        date: '2026-09-06',
                        status: 'OPEN',
                      );
                      Provider.of<FieldDataProvider>(context, listen: false).addHseInspection(newHse);
                      Navigator.pop(context);
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.redAccent,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                    ),
                    child: const Text('İSG İhlal Kaydını Aç', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final fieldData = Provider.of<FieldDataProvider>(context);
    final hseList = fieldData.hseInspections;

    return Scaffold(
      appBar: AppBar(
        title: const Text('🤿 İSG Denetim & İhlal Kayıtları'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_alert_rounded, color: Colors.redAccent, size: 26),
            onPressed: () => _showAddHseDialog(context),
          ),
        ],
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: hseList.length,
        itemBuilder: (context, index) {
          final hse = hseList[index];
          final isDanger = hse.severity == 'DANGER';

          return Card(
            margin: const EdgeInsets.only(bottom: 12),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: isDanger ? Colors.redAccent.withValues(alpha: 0.15) : Colors.orangeAccent.withValues(alpha: 0.15),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          isDanger ? '🔴 ACİL RİSK' : '🟠 UYARI',
                          style: TextStyle(
                            fontWeight: FontWeight.w900,
                            color: isDanger ? Colors.redAccent : Colors.orangeAccent,
                            fontSize: 11,
                          ),
                        ),
                      ),
                      Text(
                        hse.date,
                        style: const TextStyle(fontSize: 11, color: Color(0xFF64748B), fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text(
                    hse.title,
                    style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w900, color: Colors.white),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '📍 Lokasyon: ${hse.location}',
                    style: const TextStyle(fontSize: 12, color: Color(0xFFCBD5E1)),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    '👷 Taşeron: ${hse.assignedSubcontractor}',
                    style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8)),
                  ),
                ],
              ),
            ),
          );
        },
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showAddHseDialog(context),
        backgroundColor: Colors.redAccent,
        icon: const Icon(Icons.add_rounded, color: Colors.white),
        label: const Text('İhlal Kaydı Aç', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
      ),
    );
  }
}
