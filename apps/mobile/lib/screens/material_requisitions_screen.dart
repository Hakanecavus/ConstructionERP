import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme/app_theme.dart';
import '../models/field_models.dart';
import '../providers/field_data_provider.dart';

class MaterialRequisitionsScreen extends StatelessWidget {
  const MaterialRequisitionsScreen({super.key});

  void _showAddReqDialog(BuildContext context) {
    final titleCtrl = TextEditingController();
    final qtyCtrl = TextEditingController(text: '10 Ton');
    final nameCtrl = TextEditingController(text: 'Hakan Emre Çavuş (Saha Müh.)');
    String selectedUrgency = 'HIGH';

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
                        '📦 Sahadan Yeni Malzeme Talebi',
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
                      labelText: 'İstenen Malzeme Adı',
                      hintText: 'Örn: Ø14 S420 Nervürlü Demir / Plywood 18mm',
                    ),
                  ),
                  const SizedBox(height: 12),

                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: qtyCtrl,
                          decoration: const InputDecoration(labelText: 'İstenen Miktar'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          isExpanded: true,
                          initialValue: selectedUrgency,
                          decoration: const InputDecoration(labelText: 'Aciliyet Seviyesi'),
                          dropdownColor: AppTheme.cardDark,
                          items: const [
                            DropdownMenuItem(value: 'HIGH', child: Text('⚡ ACİL İMALAT', style: TextStyle(color: AppTheme.primaryRose, fontWeight: FontWeight.bold), overflow: TextOverflow.ellipsis)),
                            DropdownMenuItem(value: 'NORMAL', child: Text('🔹 NORMAL STOK', style: TextStyle(color: AppTheme.primarySky, fontWeight: FontWeight.bold), overflow: TextOverflow.ellipsis)),
                          ],
                          onChanged: (val) {
                            if (val != null) setModalState(() => selectedUrgency = val);
                          },
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  TextField(
                    controller: nameCtrl,
                    decoration: const InputDecoration(labelText: 'Talebi Açan Saha Mühendisi / Şef'),
                  ),
                  const SizedBox(height: 20),

                  ElevatedButton(
                    onPressed: () {
                      if (titleCtrl.text.trim().isEmpty) return;

                      final newReq = MaterialRequisitionModel(
                        id: 'mat-${DateTime.now().millisecondsSinceEpoch}',
                        itemTitle: titleCtrl.text.trim(),
                        quantity: qtyCtrl.text.trim(),
                        urgency: selectedUrgency,
                        requestedBy: nameCtrl.text.trim(),
                        date: '2026-09-06',
                        status: 'PENDING',
                      );
                      Provider.of<FieldDataProvider>(context, listen: false).addMaterialRequisition(newReq);
                      Navigator.pop(context);
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.primaryIndigo,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                    ),
                    child: const Text('Malzeme Talebini Gönder', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold)),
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
    final reqs = fieldData.materialRequisitions;

    return Scaffold(
      appBar: AppBar(
        title: const Text('📦 Saha Malzeme Talepleri (Requisitions)'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_shopping_cart_rounded, color: AppTheme.primaryIndigo, size: 26),
            onPressed: () => _showAddReqDialog(context),
          ),
        ],
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: reqs.length,
        itemBuilder: (context, index) {
          final req = reqs[index];
          final isHigh = req.urgency == 'HIGH';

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
                          color: isHigh ? AppTheme.primaryRose.withValues(alpha: 0.15) : AppTheme.primarySky.withValues(alpha: 0.15),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          isHigh ? '⚡ ACİL İMALAT' : '🔹 NORMAL STOK',
                          style: TextStyle(
                            fontWeight: FontWeight.w900,
                            color: isHigh ? AppTheme.primaryRose : AppTheme.primarySky,
                            fontSize: 10,
                          ),
                        ),
                      ),
                      Text(
                        req.date,
                        style: const TextStyle(fontSize: 11, color: Color(0xFF64748B), fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text(
                    req.itemTitle,
                    style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w900, color: Colors.white),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Miktar: ${req.quantity}',
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppTheme.primaryIndigo),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          'Talep Eden: ${req.requestedBy}',
                          textAlign: TextAlign.right,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8)),
                        ),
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
        onPressed: () => _showAddReqDialog(context),
        backgroundColor: AppTheme.primaryIndigo,
        icon: const Icon(Icons.add_rounded, color: Colors.white),
        label: const Text('Talep Aç', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
      ),
    );
  }
}
