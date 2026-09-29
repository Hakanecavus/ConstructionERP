import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/responsive/adaptive_layout.dart';
import '../core/theme/app_theme.dart';
import '../models/field_models.dart';
import '../providers/auth_provider.dart';
import '../providers/field_data_provider.dart';

class MaterialRequisitionsScreen extends StatefulWidget {
  const MaterialRequisitionsScreen({super.key});

  @override
  State<MaterialRequisitionsScreen> createState() => _MaterialRequisitionsScreenState();
}

class _MaterialRequisitionsScreenState extends State<MaterialRequisitionsScreen> {
  MaterialRequisitionModel? _selectedReq;

  void _showAddReqDialog(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context, listen: false);
    final fieldData = Provider.of<FieldDataProvider>(context, listen: false);

    final catalogItems = fieldData.catalogItems;
    bool isCustomItem = false;
    String selectedCatalogItem = catalogItems.first['name']!;
    final customTitleCtrl = TextEditingController();
    final qtyCtrl = TextEditingController();

    final List<String> personnelOptions = fieldData.personnelList.isNotEmpty
        ? fieldData.personnelList.map((p) {
            final name = p['name'] ?? '';
            final role = p['role'] ?? '';
            return role.isNotEmpty ? '$name ($role)' : name;
          }).where((s) => s.isNotEmpty).toList()
        : <String>[auth.currentUser?.fullName ?? 'Saha Şefi', 'Ahmet Yılmaz (Kalıpçı Usta)', 'Mehmet Kaya (Demirci Usta)'];
    String selectedRequestedBy = personnelOptions.first;
    String selectedUrgency = 'HIGH';

    AdaptiveDialog.show(
      context: context,
      maxWidth: 600,
      child: Container(
        padding: const EdgeInsets.all(20),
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

                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('İstenen Malzeme Tanımı', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 12, fontWeight: FontWeight.bold)),
                      TextButton.icon(
                        onPressed: () {
                          setModalState(() {
                            isCustomItem = !isCustomItem;
                          });
                        },
                        icon: Icon(isCustomItem ? Icons.list_alt_rounded : Icons.add_circle_outline_rounded, size: 16, color: AppTheme.primarySky),
                        label: Text(
                          isCustomItem ? '📋 Kataloğa Dön' : '+ Özel Kalem Gir',
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppTheme.primarySky),
                        ),
                        style: TextButton.styleFrom(padding: EdgeInsets.zero, minimumSize: const Size(50, 30)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),

                  if (!isCustomItem)
                    DropdownButtonFormField<String>(
                      initialValue: catalogItems.any((i) => i['name'] == selectedCatalogItem) ? selectedCatalogItem : catalogItems.first['name'],
                      isExpanded: true,
                      dropdownColor: AppTheme.cardDark,
                      style: const TextStyle(color: Colors.white, fontSize: 13),
                      decoration: const InputDecoration(
                        labelText: 'Sistem Malzeme Kataloğu',
                        prefixIcon: Icon(Icons.inventory_2_rounded, color: AppTheme.primarySky, size: 18),
                        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      ),
                      items: catalogItems.map((item) {
                        return DropdownMenuItem<String>(
                          value: item['name'],
                          child: Text('${item['name']} (${item['unit']})', overflow: TextOverflow.ellipsis),
                        );
                      }).toList(),
                      onChanged: (val) {
                        if (val != null) {
                          setModalState(() => selectedCatalogItem = val);
                        }
                      },
                    )
                  else
                    TextField(
                      controller: customTitleCtrl,
                      style: const TextStyle(fontSize: 13),
                      decoration: const InputDecoration(
                        labelText: 'Özel Malzeme / Kalem Adı',
                        hintText: 'Örn: Özel Ebat Yalıtım Panosu',
                        prefixIcon: Icon(Icons.edit_note_rounded, color: Colors.amberAccent, size: 18),
                        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      ),
                    ),

                  const SizedBox(height: 12),

                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: qtyCtrl,
                          style: const TextStyle(fontSize: 13),
                          decoration: const InputDecoration(
                            labelText: 'İstenen Miktar',
                            hintText: 'Örn: 25 Ton / 100 m³',
                            contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          isExpanded: true,
                          initialValue: selectedUrgency,
                          decoration: const InputDecoration(
                            labelText: 'Aciliyet Seviyesi',
                            contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                          ),
                          dropdownColor: AppTheme.cardDark,
                          style: const TextStyle(color: Colors.white, fontSize: 13),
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

                  DropdownButtonFormField<String>(
                    initialValue: personnelOptions.contains(selectedRequestedBy) ? selectedRequestedBy : personnelOptions.first,
                    isExpanded: true,
                    dropdownColor: AppTheme.cardDark,
                    style: const TextStyle(color: Colors.white, fontSize: 13),
                    decoration: const InputDecoration(
                      labelText: 'Talebi Açan Saha Mühendisi / Personel',
                      prefixIcon: Icon(Icons.person_outline_rounded, color: AppTheme.primaryIndigo, size: 18),
                      contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                    ),
                    items: personnelOptions.map((p) {
                      return DropdownMenuItem<String>(
                        value: p,
                        child: Text(p, overflow: TextOverflow.ellipsis),
                      );
                    }).toList(),
                    onChanged: (val) {
                      if (val != null) {
                        setModalState(() => selectedRequestedBy = val);
                      }
                    },
                  ),
                  const SizedBox(height: 20),

                  ElevatedButton(
                    onPressed: () {
                      final itemTitle = isCustomItem ? customTitleCtrl.text.trim() : selectedCatalogItem;
                      if (itemTitle.isEmpty) return;

                      final newReq = MaterialRequisitionModel(
                        id: 'mat-${DateTime.now().millisecondsSinceEpoch}',
                        itemTitle: itemTitle,
                        quantity: qtyCtrl.text.trim().isEmpty ? '1 Miktar' : qtyCtrl.text.trim(),
                        urgency: selectedUrgency,
                        requestedBy: selectedRequestedBy,
                        date: DateTime.now().toString().split(' ')[0],
                        status: 'PENDING',
                      );
                      Provider.of<FieldDataProvider>(context, listen: false).addMaterialRequisition(
                        newReq,
                        auth.apiBaseUrl,
                        auth.currentUser?.token ?? '',
                        auth.selectedTenantSlug,
                      );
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
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final fieldData = Provider.of<FieldDataProvider>(context);
    final reqs = fieldData.materialRequisitions;
    final isTablet = ResponsiveLayout.isTablet(context);

    if (_selectedReq == null && reqs.isNotEmpty) {
      _selectedReq = reqs.first;
    }

    Widget listWidget = Scaffold(
      backgroundColor: AppTheme.bgDark,
      appBar: AppBar(
        title: const Text('📦 Saha Malzeme Talepleri'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_shopping_cart_rounded, color: AppTheme.primaryIndigo, size: 26),
            onPressed: () => _showAddReqDialog(context),
          ),
        ],
      ),
      body: reqs.isEmpty
          ? const Center(child: Text('Henüz malzeme talebi bulunmuyor.', style: TextStyle(color: Color(0xFF94A3B8))))
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: reqs.length,
              itemBuilder: (context, index) {
                final req = reqs[index];
                final isHigh = req.urgency == 'HIGH';
                final isSelected = isTablet && _selectedReq?.id == req.id;

                return Card(
                  color: isSelected ? AppTheme.primaryIndigo.withValues(alpha: 0.15) : AppTheme.cardDark,
                  margin: const EdgeInsets.only(bottom: 12),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                    side: BorderSide(
                      color: isSelected ? AppTheme.primaryIndigo : AppTheme.cardDarkBorder,
                      width: isSelected ? 2 : 1,
                    ),
                  ),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(16),
                    onTap: () {
                      setState(() => _selectedReq = req);
                      if (!isTablet) {
                        _showDetailBottomSheet(context, req);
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
                            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: Colors.white),
                          ),
                          const SizedBox(height: 4),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'Miktar: ${req.quantity}',
                                style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppTheme.primaryIndigo),
                              ),
                              Text(
                                'Talep Eden: ${req.requestedBy}',
                                style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8)),
                              ),
                            ],
                          ),
                        ],
                      ),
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

    Widget detailWidget = Container(
      color: AppTheme.bgDark,
      padding: const EdgeInsets.all(20),
      child: _selectedReq == null
          ? const Center(child: Text('Detay görmek için soldaki listeden talep seçin', style: TextStyle(color: Color(0xFF94A3B8))))
          : _buildDetailPanel(_selectedReq!),
    );

    return MasterDetailLayout(
      listWidget: listWidget,
      detailWidget: detailWidget,
      listFlex: 2,
      detailFlex: 3,
    );
  }

  void _showDetailBottomSheet(BuildContext context, MaterialRequisitionModel req) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppTheme.bgDark,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(20.0),
        child: SingleChildScrollView(child: _buildDetailPanel(req)),
      ),
    );
  }

  Widget _buildDetailPanel(MaterialRequisitionModel req) {
    final isHigh = req.urgency == 'HIGH';

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Text(req.itemTitle, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white)),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
              decoration: BoxDecoration(
                color: isHigh ? AppTheme.primaryRose.withValues(alpha: 0.15) : AppTheme.primarySky.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                isHigh ? '⚡ ACİL İMALAT' : '🔹 NORMAL STOK',
                style: TextStyle(fontWeight: FontWeight.w900, color: isHigh ? AppTheme.primaryRose : AppTheme.primarySky, fontSize: 10),
              ),
            ),
          ],
        ),
        const Divider(height: 24, color: AppTheme.cardDarkBorder),

        Row(
          children: [
            _buildDetailStatCard('Talep Edilen Miktar', req.quantity, Icons.numbers_rounded, AppTheme.primaryIndigo),
            const SizedBox(width: 10),
            _buildDetailStatCard('Talep Eden', req.requestedBy, Icons.person_rounded, AppTheme.primarySky),
          ],
        ),
        const SizedBox(height: 20),

        const Text('📅 Talep Tarihi:', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.white)),
        const SizedBox(height: 6),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(color: AppTheme.cardDark, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppTheme.cardDarkBorder)),
          child: Text(req.date, style: const TextStyle(color: Colors.white, fontSize: 13)),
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
