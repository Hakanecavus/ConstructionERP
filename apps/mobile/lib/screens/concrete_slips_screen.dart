import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme/app_theme.dart';
import '../models/field_models.dart';
import '../providers/field_data_provider.dart';

class ConcreteSlipsScreen extends StatelessWidget {
  const ConcreteSlipsScreen({super.key});

  void _showAddSlipDialog(BuildContext context) {
    final slipNoCtrl = TextEditingController(text: 'IRS-2026-${100 + DateTime.now().second}');
    final companyCtrl = TextEditingController(text: 'Şahin Beton Çözümleri');
    final volumeCtrl = TextEditingController(text: '12.5');
    final locationCtrl = TextEditingController(text: 'Blok A - 3. Kat Tabliye');
    final slumpCtrl = TextEditingController(text: 'S4 (18 cm)');
    String selectedClass = 'C35';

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
                        '🚛 Yeni Beton İrsaliye Kaydı',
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

                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: slipNoCtrl,
                          decoration: const InputDecoration(labelText: 'İrsaliye No'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          isExpanded: true,
                          initialValue: selectedClass,
                          decoration: const InputDecoration(labelText: 'Beton Sınıfı'),
                          dropdownColor: AppTheme.cardDark,
                          items: ['C25', 'C30', 'C35', 'C40', 'C45'].map((c) {
                            return DropdownMenuItem(value: c, child: Text(c, style: const TextStyle(fontWeight: FontWeight.bold)));
                          }).toList(),
                          onChanged: (val) {
                            if (val != null) setModalState(() => selectedClass = val);
                          },
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  TextField(
                    controller: companyCtrl,
                    decoration: const InputDecoration(labelText: 'Beton Santral Firması'),
                  ),
                  const SizedBox(height: 12),

                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: volumeCtrl,
                          keyboardType: const TextInputType.numberWithOptions(decimal: true),
                          decoration: const InputDecoration(labelText: 'Hacim (m³)'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: TextField(
                          controller: slumpCtrl,
                          decoration: const InputDecoration(labelText: 'Slump Değeri'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  TextField(
                    controller: locationCtrl,
                    decoration: const InputDecoration(labelText: 'Döküm Yapılan Yer / Eleman'),
                  ),
                  const SizedBox(height: 16),

                  // CAMERA PHOTO CAPTURE PREVIEW BANNER
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0F172A),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppTheme.primarySky.withValues(alpha: 0.3)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.add_a_photo_rounded, color: AppTheme.primarySky, size: 24),
                        const SizedBox(width: 12),
                        const Expanded(
                          child: Text(
                            'İrsaliye Fişinin Fotoğrafını Çek',
                            style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
                          ),
                        ),
                        TextButton(
                          onPressed: () {},
                          child: const Text('Foto Ekle', style: TextStyle(color: AppTheme.primarySky, fontWeight: FontWeight.bold)),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 20),

                  ElevatedButton(
                    onPressed: () {
                      final newSlip = ConcreteSlipModel(
                        id: 'slip-${DateTime.now().millisecondsSinceEpoch}',
                        slipNo: slipNoCtrl.text.trim(),
                        concreteCompany: companyCtrl.text.trim(),
                        concreteClass: selectedClass,
                        volumeM3: double.tryParse(volumeCtrl.text.trim()) ?? 12.0,
                        castingLocation: locationCtrl.text.trim(),
                        slump: slumpCtrl.text.trim(),
                        date: '2026-09-06',
                        status: 'ONAYLANDI',
                      );
                      Provider.of<FieldDataProvider>(context, listen: false).addConcreteSlip(newSlip);
                      Navigator.pop(context);
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.primarySky,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                    ),
                    child: const Text('Beton İrsaliyesini Kaydet', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold)),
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
    final slips = fieldData.concreteSlips;

    return Scaffold(
      appBar: AppBar(
        title: const Text('🚛 Beton Fişleri & Pompa İrsaliyeleri'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_outline_rounded, color: AppTheme.primarySky, size: 28),
            onPressed: () => _showAddSlipDialog(context),
          ),
        ],
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: slips.length,
        itemBuilder: (context, index) {
          final slip = slips[index];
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
                      Expanded(
                        child: Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                              decoration: BoxDecoration(
                                color: AppTheme.primarySky.withValues(alpha: 0.15),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                slip.concreteClass,
                                style: const TextStyle(fontWeight: FontWeight.w900, color: AppTheme.primarySky, fontSize: 13),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                slip.slipNo,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Colors.white),
                              ),
                            ),
                          ],
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: AppTheme.successGreen.withValues(alpha: 0.15),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          '✅ ${slip.status}',
                          style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.successGreen),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text(
                    '🏭 Santral: ${slip.concreteCompany}',
                    style: const TextStyle(fontSize: 12, color: Color(0xFFCBD5E1), fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '📍 Döküm Yeri: ${slip.castingLocation}',
                    style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8)),
                  ),
                  const SizedBox(height: 10),
                  const Divider(color: AppTheme.cardDarkBorder),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Döküm Hacmi: ${slip.volumeM3} m³',
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w900, color: AppTheme.primarySky),
                      ),
                      Text(
                        'Slump: ${slip.slump}',
                        style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8), fontWeight: FontWeight.w600),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showAddSlipDialog(context),
        backgroundColor: AppTheme.primarySky,
        icon: const Icon(Icons.add_rounded, color: Colors.white),
        label: const Text('Yeni Fiş Ekle', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
      ),
    );
  }
}
