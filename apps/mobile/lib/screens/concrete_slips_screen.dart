import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/responsive/adaptive_layout.dart';
import '../core/theme/app_theme.dart';
import '../models/field_models.dart';
import '../providers/auth_provider.dart';
import '../providers/field_data_provider.dart';

class ConcreteSlipsScreen extends StatefulWidget {
  const ConcreteSlipsScreen({super.key});

  @override
  State<ConcreteSlipsScreen> createState() => _ConcreteSlipsScreenState();
}

class _ConcreteSlipsScreenState extends State<ConcreteSlipsScreen> {
  ConcreteSlipModel? _selectedSlip;

  void _showAddSlipDialog(BuildContext context) {
    final slipNoCtrl = TextEditingController();
    final companyCtrl = TextEditingController();
    final volumeCtrl = TextEditingController();
    final locationCtrl = TextEditingController();
    final slumpCtrl = TextEditingController(text: 'S4');
    final mixerPlateCtrl = TextEditingController();
    final pumpPlateCtrl = TextEditingController();
    String selectedClass = 'C35';

    AdaptiveDialog.show(
      context: context,
      maxWidth: 600,
      child: Container(
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: AppTheme.cardDark,
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: AppTheme.cardDarkBorder),
        ),
        child: StatefulBuilder(
          builder: (context, setModalState) {
            return SingleChildScrollView(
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
                          value: selectedClass,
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

                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: mixerPlateCtrl,
                          decoration: const InputDecoration(labelText: 'Mikser Plaka', hintText: '34 XYZ 123'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: TextField(
                          controller: pumpPlateCtrl,
                          decoration: const InputDecoration(labelText: 'Pompa Plaka', hintText: '34 ABC 456'),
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

                  ElevatedButton(
                    onPressed: () {
                      final auth = Provider.of<AuthProvider>(context, listen: false);
                      final newSlip = ConcreteSlipModel(
                        id: 'slip-${DateTime.now().millisecondsSinceEpoch}',
                        slipNo: slipNoCtrl.text.trim(),
                        concreteCompany: companyCtrl.text.trim(),
                        concreteClass: selectedClass,
                        volumeM3: double.tryParse(volumeCtrl.text.trim()) ?? 12.0,
                        castingLocation: locationCtrl.text.trim(),
                        slump: slumpCtrl.text.trim(),
                        date: DateTime.now().toString().split(' ')[0],
                        status: 'ONAYLANDI',
                        mixerPlate: mixerPlateCtrl.text.trim(),
                        pumpPlate: pumpPlateCtrl.text.trim(),
                      );
                      Provider.of<FieldDataProvider>(context, listen: false).addConcreteSlip(
                        newSlip,
                        auth.apiBaseUrl,
                        auth.currentUser?.token ?? '',
                        auth.selectedTenantSlug,
                      );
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
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final fieldData = Provider.of<FieldDataProvider>(context);
    final slips = fieldData.concreteSlips;
    final isTablet = ResponsiveLayout.isTablet(context);

    if (_selectedSlip == null && slips.isNotEmpty) {
      _selectedSlip = slips.first;
    }

    Widget listWidget = Scaffold(
      backgroundColor: AppTheme.bgDark,
      appBar: AppBar(
        title: const Text('🚛 Beton Fişleri & Pompa İrsaliyeleri'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_outline_rounded, color: AppTheme.primarySky, size: 28),
            onPressed: () => _showAddSlipDialog(context),
          ),
        ],
      ),
      body: slips.isEmpty
          ? const Center(child: Text('Henüz beton irsaliyesi eklenmedi.', style: TextStyle(color: Color(0xFF94A3B8))))
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: slips.length,
              itemBuilder: (context, index) {
                final slip = slips[index];
                final isSelected = isTablet && _selectedSlip?.id == slip.id;

                return Card(
                  color: isSelected ? AppTheme.primarySky.withValues(alpha: 0.15) : AppTheme.cardDark,
                  margin: const EdgeInsets.only(bottom: 12),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                    side: BorderSide(
                      color: isSelected ? AppTheme.primarySky : AppTheme.cardDarkBorder,
                      width: isSelected ? 2 : 1,
                    ),
                  ),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(16),
                    onTap: () {
                      setState(() => _selectedSlip = slip);
                      if (!isTablet) {
                        _showDetailBottomSheet(context, slip);
                      }
                    },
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
                        ],
                      ),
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

    Widget detailWidget = Container(
      color: AppTheme.bgDark,
      padding: const EdgeInsets.all(20),
      child: _selectedSlip == null
          ? const Center(child: Text('Detay görüntülemek için soldaki listeden irsaliye seçin', style: TextStyle(color: Color(0xFF94A3B8))))
          : _buildDetailPanel(_selectedSlip!),
    );

    return MasterDetailLayout(
      listWidget: listWidget,
      detailWidget: detailWidget,
      listFlex: 2,
      detailFlex: 3,
    );
  }

  void _showDetailBottomSheet(BuildContext context, ConcreteSlipModel slip) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppTheme.bgDark,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(20.0),
        child: SingleChildScrollView(child: _buildDetailPanel(slip)),
      ),
    );
  }

  Widget _buildDetailPanel(ConcreteSlipModel slip) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('İrsaliye: ${slip.slipNo}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
            Text(slip.date, style: const TextStyle(color: Color(0xFF94A3B8), fontSize: 12)),
          ],
        ),
        const Divider(height: 24, color: AppTheme.cardDarkBorder),

        Row(
          children: [
            _buildDetailStatCard('Beton Sınıfı', slip.concreteClass, Icons.layers_rounded, AppTheme.primarySky),
            const SizedBox(width: 10),
            _buildDetailStatCard('Döküm Hacmi', '${slip.volumeM3} m³', Icons.local_shipping_rounded, AppTheme.successGreen),
            const SizedBox(width: 10),
            _buildDetailStatCard('Slump', slip.slump, Icons.straighten_rounded, AppTheme.warningAmber),
          ],
        ),
        const SizedBox(height: 20),

        const Text('🏭 Santral Firması:', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.white)),
        const SizedBox(height: 6),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(color: AppTheme.cardDark, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppTheme.cardDarkBorder)),
          child: Text(slip.concreteCompany, style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold)),
        ),
        const SizedBox(height: 14),

        const Text('📍 Döküm Yeri / Eleman:', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.white)),
        const SizedBox(height: 6),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(color: AppTheme.cardDark, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppTheme.cardDarkBorder)),
          child: Text(slip.castingLocation, style: const TextStyle(color: Colors.white, fontSize: 13)),
        ),
      ],
    );
  }

  Widget _buildDetailStatCard(String label, String val, IconData icon, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(color: AppTheme.cardDark, borderRadius: BorderRadius.circular(14), border: Border.all(color: AppTheme.cardDarkBorder)),
        child: Column(
          children: [
            Icon(icon, color: color, size: 22),
            const SizedBox(height: 6),
            Text(label, style: const TextStyle(fontSize: 10, color: Color(0xFF94A3B8)), textAlign: TextAlign.center),
            const SizedBox(height: 2),
            Text(val, style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: color), textAlign: TextAlign.center),
          ],
        ),
      ),
    );
  }
}
