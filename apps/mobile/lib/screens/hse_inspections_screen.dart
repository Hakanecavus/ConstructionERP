import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/responsive/adaptive_layout.dart';
import '../core/theme/app_theme.dart';
import '../models/field_models.dart';
import '../providers/auth_provider.dart';
import '../providers/field_data_provider.dart';

class HseInspectionsScreen extends StatefulWidget {
  const HseInspectionsScreen({super.key});

  @override
  State<HseInspectionsScreen> createState() => _HseInspectionsScreenState();
}

class _HseInspectionsScreenState extends State<HseInspectionsScreen> {
  HseInspectionModel? _selectedHse;

  void _showAddHseDialog(BuildContext context) {
    final titleCtrl = TextEditingController();
    final locationCtrl = TextEditingController();
    final subCtrl = TextEditingController();
    String selectedSeverity = 'DANGER';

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
                      final auth = Provider.of<AuthProvider>(context, listen: false);
                      final newHse = HseInspectionModel(
                        id: 'hse-${DateTime.now().millisecondsSinceEpoch}',
                        title: titleCtrl.text.trim(),
                        severity: selectedSeverity,
                        location: locationCtrl.text.trim(),
                        assignedSubcontractor: subCtrl.text.trim(),
                        date: DateTime.now().toString().split(' ')[0],
                        status: 'OPEN',
                      );
                      Provider.of<FieldDataProvider>(context, listen: false).addHseInspection(
                        newHse,
                        auth.apiBaseUrl,
                        auth.currentUser?.token ?? '',
                        auth.selectedTenantSlug,
                      );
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
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final fieldData = Provider.of<FieldDataProvider>(context);
    final hseList = fieldData.hseInspections;
    final isTablet = ResponsiveLayout.isTablet(context);

    if (_selectedHse == null && hseList.isNotEmpty) {
      _selectedHse = hseList.first;
    }

    Widget listWidget = Scaffold(
      backgroundColor: AppTheme.bgDark,
      appBar: AppBar(
        title: const Text('🤿 İSG Denetim & İhlal Kayıtları'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_alert_rounded, color: Colors.redAccent, size: 26),
            onPressed: () => _showAddHseDialog(context),
          ),
        ],
      ),
      body: hseList.isEmpty
          ? const Center(child: Text('Açık İSG ihlali kaydı bulunmuyor.', style: TextStyle(color: Color(0xFF94A3B8))))
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: hseList.length,
              itemBuilder: (context, index) {
                final hse = hseList[index];
                final isDanger = hse.severity == 'DANGER';
                final isSelected = isTablet && _selectedHse?.id == hse.id;

                return Card(
                  color: isSelected ? Colors.redAccent.withValues(alpha: 0.15) : AppTheme.cardDark,
                  margin: const EdgeInsets.only(bottom: 12),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                    side: BorderSide(
                      color: isSelected ? Colors.redAccent : AppTheme.cardDarkBorder,
                      width: isSelected ? 2 : 1,
                    ),
                  ),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(16),
                    onTap: () {
                      setState(() => _selectedHse = hse);
                      if (!isTablet) {
                        _showDetailBottomSheet(context, hse);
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
                            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: Colors.white),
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

    Widget detailWidget = Container(
      color: AppTheme.bgDark,
      padding: const EdgeInsets.all(20),
      child: _selectedHse == null
          ? const Center(child: Text('Detay görmek için soldaki listeden İSG kaydı seçin', style: TextStyle(color: Color(0xFF94A3B8))))
          : _buildDetailPanel(_selectedHse!),
    );

    return MasterDetailLayout(
      listWidget: listWidget,
      detailWidget: detailWidget,
      listFlex: 2,
      detailFlex: 3,
    );
  }

  void _showDetailBottomSheet(BuildContext context, HseInspectionModel hse) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppTheme.bgDark,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(20.0),
        child: SingleChildScrollView(child: _buildDetailPanel(hse)),
      ),
    );
  }

  Widget _buildDetailPanel(HseInspectionModel hse) {
    final isDanger = hse.severity == 'DANGER';

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Text(hse.title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white)),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
              decoration: BoxDecoration(
                color: isDanger ? Colors.redAccent.withValues(alpha: 0.15) : Colors.orangeAccent.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                isDanger ? '🔴 ACİL RİSK' : '🟠 UYARI',
                style: TextStyle(fontWeight: FontWeight.w900, color: isDanger ? Colors.redAccent : Colors.orangeAccent, fontSize: 11),
              ),
            ),
          ],
        ),
        const Divider(height: 24, color: AppTheme.cardDarkBorder),

        Row(
          children: [
            _buildDetailStatCard('Şantiye Lokasyonu', hse.location, Icons.location_on_rounded, AppTheme.primarySky),
            const SizedBox(width: 10),
            _buildDetailStatCard('Sorumlu Taşeron', hse.assignedSubcontractor, Icons.engineering_rounded, Colors.amber),
          ],
        ),
        const SizedBox(height: 20),

        const Text('📅 İhlal Tarihi:', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.white)),
        const SizedBox(height: 6),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(color: AppTheme.cardDark, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppTheme.cardDarkBorder)),
          child: Text(hse.date, style: const TextStyle(color: Colors.white, fontSize: 13)),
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
