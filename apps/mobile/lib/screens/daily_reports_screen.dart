import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/responsive/adaptive_layout.dart';
import '../core/theme/app_theme.dart';
import '../models/field_models.dart';
import '../providers/auth_provider.dart';
import '../providers/field_data_provider.dart';

class DailyReportsScreen extends StatefulWidget {
  const DailyReportsScreen({super.key});

  @override
  State<DailyReportsScreen> createState() => _DailyReportsScreenState();
}

class _DailyReportsScreenState extends State<DailyReportsScreen> {
  DailyReportModel? _selectedReport;

  void _showNewReportModal() {
    final auth = Provider.of<AuthProvider>(context, listen: false);
    final fieldData = Provider.of<FieldDataProvider>(context, listen: false);
    final tradeOptions = fieldData.tradeOptions;

    final weatherController = TextEditingController(text: 'Güneşli / 26°C');
    final reporterController = TextEditingController(text: auth.currentUser?.fullName ?? 'Hakan Emre Çavuş (Saha Şefi)');
    final summaryController = TextEditingController();
    final issuesController = TextEditingController();
    DateTime selectedDate = DateTime.now();

    List<Map<String, dynamic>> workerEntries = [
      {'trade': tradeOptions.first, 'count': 5},
      {'trade': tradeOptions.length > 1 ? tradeOptions[1] : tradeOptions.first, 'count': 4},
    ];

    AdaptiveDialog.show(
      context: context,
      maxWidth: 640,
      child: Container(
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: AppTheme.cardDark,
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: AppTheme.cardDarkBorder),
        ),
        child: StatefulBuilder(
          builder: (modalCtx, setModalState) {
            int totalWorkersCount = workerEntries.fold(0, (sum, item) => sum + ((int.tryParse(item['count'].toString())) ?? 0));

            return SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Row(
                        children: [
                          Icon(Icons.assignment_rounded, color: AppTheme.primarySky, size: 24),
                          SizedBox(width: 8),
                          Text(
                            'Yeni Günlük Şantiye Raporu',
                            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white),
                          ),
                        ],
                      ),
                      IconButton(
                        icon: const Icon(Icons.close_rounded, color: Colors.white54),
                        onPressed: () => Navigator.of(context).pop(),
                      ),
                    ],
                  ),
                  const Divider(color: AppTheme.cardDarkBorder),
                  const SizedBox(height: 12),

                  // DATE PICKER & WEATHER
                  Row(
                    children: [
                      Expanded(
                        child: InkWell(
                          onTap: () async {
                            final picked = await showDatePicker(
                              context: context,
                              initialDate: selectedDate,
                              firstDate: DateTime(2024),
                              lastDate: DateTime.now(),
                            );
                            if (picked != null) {
                              setModalState(() => selectedDate = picked);
                            }
                          },
                          child: InputDecorator(
                            decoration: const InputDecoration(
                              labelText: 'Rapor Tarihi',
                              prefixIcon: Icon(Icons.calendar_today_rounded, color: AppTheme.primarySky, size: 18),
                            ),
                            child: Text(
                              selectedDate.toString().split(' ')[0],
                              style: const TextStyle(fontSize: 13, color: Colors.white, fontWeight: FontWeight.bold),
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: TextField(
                          controller: weatherController,
                          style: const TextStyle(fontSize: 13),
                          decoration: const InputDecoration(
                            labelText: 'Hava Durumu',
                            prefixIcon: Icon(Icons.wb_sunny_rounded, color: Colors.amber, size: 18),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  // REPORTER NAME
                  TextField(
                    controller: reporterController,
                    style: const TextStyle(fontSize: 13),
                    decoration: const InputDecoration(
                      labelText: 'Raporlayan Personel (Saha Şefi)',
                      prefixIcon: Icon(Icons.person_rounded, color: AppTheme.primaryIndigo, size: 18),
                    ),
                  ),
                  const SizedBox(height: 16),

                  // WORKER ENTRIES (TRADE BASED)
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '👷 Usta & İşçi Sayıları ($totalWorkersCount Kişi)',
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.white),
                      ),
                      TextButton.icon(
                        onPressed: () {
                          setModalState(() {
                            workerEntries.add({'trade': tradeOptions.first, 'count': 3});
                          });
                        },
                        icon: const Icon(Icons.add_rounded, size: 16, color: AppTheme.primarySky),
                        label: const Text('Branş Ekle', style: TextStyle(fontSize: 12, color: AppTheme.primarySky, fontWeight: FontWeight.bold)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),

                  ...List.generate(workerEntries.length, (idx) {
                    final entry = workerEntries[idx];
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 8.0),
                      child: Row(
                        children: [
                          Expanded(
                            child: DropdownButtonFormField<String>(
                              initialValue: tradeOptions.contains(entry['trade']) ? entry['trade'] : tradeOptions.first,
                              dropdownColor: AppTheme.cardDark,
                              style: const TextStyle(fontSize: 12, color: Colors.white),
                              decoration: const InputDecoration(
                                contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                              ),
                              items: tradeOptions.map((t) => DropdownMenuItem(value: t, child: Text(t))).toList(),
                              onChanged: (val) {
                                if (val != null) {
                                  setModalState(() => entry['trade'] = val);
                                }
                              },
                            ),
                          ),
                          const SizedBox(width: 8),
                          SizedBox(
                            width: 70,
                            child: TextField(
                              keyboardType: TextInputType.number,
                              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
                              decoration: const InputDecoration(
                                hintText: 'Kişi',
                                contentPadding: EdgeInsets.symmetric(horizontal: 8, vertical: 8),
                              ),
                              controller: TextEditingController(text: entry['count'].toString()),
                              onChanged: (val) {
                                entry['count'] = int.tryParse(val) ?? 0;
                                setModalState(() {});
                              },
                            ),
                          ),
                          IconButton(
                            icon: const Icon(Icons.delete_outline_rounded, color: Colors.redAccent, size: 20),
                            onPressed: () {
                              setModalState(() => workerEntries.removeAt(idx));
                            },
                          ),
                        ],
                      ),
                    );
                  }),
                  const SizedBox(height: 12),

                  // WORK SUMMARY
                  TextField(
                    controller: summaryController,
                    maxLines: 3,
                    style: const TextStyle(fontSize: 13),
                    decoration: const InputDecoration(
                      labelText: 'Yapılan İmalat Açıklaması',
                      hintText: 'Gün içerisinde yapılan kalıp, donatı, beton döküm imalatları...',
                    ),
                  ),
                  const SizedBox(height: 12),

                  // ISSUES / SAFETY NOTES
                  TextField(
                    controller: issuesController,
                    maxLines: 2,
                    style: const TextStyle(fontSize: 13),
                    decoration: const InputDecoration(
                      labelText: 'Aksama / İSG Notları (Varsa)',
                      hintText: 'Herhangi bir iş kazası veya aksama yaşanmadı.',
                    ),
                  ),
                  const SizedBox(height: 20),

                  ElevatedButton(
                    onPressed: () {
                      if (summaryController.text.trim().isEmpty) return;

                      final provider = Provider.of<FieldDataProvider>(context, listen: false);

                      String workerDetailsStr = workerEntries
                          .map((w) => '${w['count']} ${w['trade']}')
                          .join(', ');
                      if (workerDetailsStr.isEmpty) workerDetailsStr = '$totalWorkersCount Saha Personeli';

                      provider.addDailyReport(
                        DailyReportModel(
                          id: 'rep-${DateTime.now().millisecondsSinceEpoch}',
                          date: selectedDate.toString().split(' ')[0],
                          weather: weatherController.text.trim().isEmpty ? 'Güneşli / 26°C' : weatherController.text.trim(),
                          temperature: 26,
                          totalWorkers: totalWorkersCount > 0 ? totalWorkersCount : 1,
                          activeEquipments: 1,
                          progressSummary: summaryController.text.trim(),
                          delaysOrIssues: issuesController.text.trim().isEmpty ? 'Yok' : issuesController.text.trim(),
                          preparedBy: reporterController.text.trim().isEmpty ? (auth.currentUser?.fullName ?? 'Saha Şefi') : reporterController.text.trim(),
                          status: 'SUBMITTED',
                          workerDetails: workerDetailsStr,
                        ),
                        auth.apiBaseUrl,
                        auth.currentUser?.token ?? '',
                        auth.selectedTenantSlug,
                      );

                      Navigator.of(context).pop();
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.primarySky,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                    ),
                    child: const Text('Raporu Kaydet & Gönder', style: TextStyle(fontWeight: FontWeight.bold)),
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
    final reports = fieldData.dailyReports;
    final isTablet = ResponsiveLayout.isTablet(context);

    if (_selectedReport == null && reports.isNotEmpty) {
      _selectedReport = reports.first;
    }

    Widget listWidget = Scaffold(
      backgroundColor: AppTheme.bgDark,
      appBar: AppBar(
        title: const Text('📋 Günlük Şantiye Raporları (Puantaj)', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_rounded, color: AppTheme.primarySky),
            onPressed: _showNewReportModal,
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _showNewReportModal,
        backgroundColor: AppTheme.primarySky,
        icon: const Icon(Icons.add_rounded),
        label: const Text('Günlük Rapor Oluştur', style: TextStyle(fontWeight: FontWeight.bold)),
      ),
      body: reports.isEmpty
          ? Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.assignment_outlined, size: 48, color: Color(0xFF64748B)),
                  const SizedBox(height: 12),
                  const Text('Henüz günlük şantiye raporu girilmemiş.', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 6),
                  ElevatedButton(
                    onPressed: _showNewReportModal,
                    child: const Text('İlk Raporu Ekle'),
                  ),
                ],
              ),
            )
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: reports.length,
              itemBuilder: (context, idx) {
                final report = reports[idx];
                final isSelected = isTablet && _selectedReport?.id == report.id;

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
                  child: ListTile(
                    contentPadding: const EdgeInsets.all(12),
                    onTap: () {
                      setState(() => _selectedReport = report);
                      if (!isTablet) {
                        _showReportDetailBottomSheet(context, report);
                      }
                    },
                    leading: Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: AppTheme.primarySky.withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(Icons.calendar_today_rounded, color: AppTheme.primarySky, size: 22),
                    ),
                    title: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          report.date,
                          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Colors.white),
                        ),
                        _buildStatusBadge(report.status),
                      ],
                    ),
                    subtitle: Padding(
                      padding: const EdgeInsets.only(top: 6.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Text('☀️ ${report.weather}', style: const TextStyle(fontSize: 11, color: Color(0xFFCBD5E1))),
                              const SizedBox(width: 12),
                              Text('👷 ${report.totalWorkers} Personel', style: const TextStyle(fontSize: 11, color: Color(0xFFCBD5E1))),
                            ],
                          ),
                          if (report.workerDetails != null && report.workerDetails!.isNotEmpty) ...[
                            const SizedBox(height: 2),
                            Text(
                              '👥 ${report.workerDetails}',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(fontSize: 11, color: AppTheme.primarySky, fontWeight: FontWeight.w600),
                            ),
                          ],
                          const SizedBox(height: 4),
                          Text(
                            report.progressSummary,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8)),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
    );

    Widget detailWidget = Container(
      color: AppTheme.bgDark,
      padding: const EdgeInsets.all(20),
      child: _selectedReport == null
          ? const Center(child: Text('Detay görüntülemek için listeden bir rapor seçin', style: TextStyle(color: Color(0xFF94A3B8))))
          : _buildDetailPanel(_selectedReport!),
    );

    return MasterDetailLayout(
      listWidget: listWidget,
      detailWidget: detailWidget,
      listFlex: 2,
      detailFlex: 3,
    );
  }

  void _showReportDetailBottomSheet(BuildContext context, DailyReportModel report) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppTheme.bgDark,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(20.0),
        child: SingleChildScrollView(child: _buildDetailPanel(report)),
      ),
    );
  }

  Widget _buildDetailPanel(DailyReportModel report) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Rapor Tarihi: ${report.date}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
                Text('Raporlayan: ${report.preparedBy}', style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8))),
              ],
            ),
            _buildStatusBadge(report.status),
          ],
        ),
        const Divider(height: 24, color: AppTheme.cardDarkBorder),

        Row(
          children: [
            _buildDetailStatCard('Hava Durumu', report.weather, Icons.wb_sunny_rounded, Colors.amber),
            const SizedBox(width: 10),
            _buildDetailStatCard('Aktif İşçi', '${report.totalWorkers} Personel', Icons.groups_rounded, AppTheme.primarySky),
          ],
        ),
        const SizedBox(height: 16),

        if (report.workerDetails != null && report.workerDetails!.isNotEmpty) ...[
          const Text('👷 Usta & İşçi Dağılımı (Branş Bazlı):', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.white)),
          const SizedBox(height: 6),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppTheme.cardDark,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppTheme.cardDarkBorder),
            ),
            child: Text(report.workerDetails!, style: const TextStyle(color: AppTheme.primarySky, fontSize: 13, fontWeight: FontWeight.bold)),
          ),
          const SizedBox(height: 16),
        ],

        const Text('📌 Yapılan İmalatlar ve İlerleme:', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white)),
        const SizedBox(height: 6),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppTheme.cardDark,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: AppTheme.cardDarkBorder),
          ),
          child: Text(report.progressSummary, style: const TextStyle(color: Color(0xFFCBD5E1), fontSize: 13, height: 1.4)),
        ),
        const SizedBox(height: 16),

        const Text('⚠️ Gecikme & Yaşanan Aksaklıklar:', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white)),
        const SizedBox(height: 6),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppTheme.cardDark,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: report.delaysOrIssues != 'Yok' ? AppTheme.warningAmber.withValues(alpha: 0.5) : AppTheme.cardDarkBorder),
          ),
          child: Text(
            report.delaysOrIssues,
            style: TextStyle(
              color: report.delaysOrIssues != 'Yok' ? AppTheme.warningAmber : const Color(0xFF94A3B8),
              fontSize: 13,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildDetailStatCard(String label, String val, IconData icon, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: AppTheme.cardDark,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: AppTheme.cardDarkBorder),
        ),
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

  Widget _buildStatusBadge(String status) {
    Color bg = Colors.grey;
    String label = status;
    if (status == 'APPROVED') {
      bg = AppTheme.successGreen;
      label = 'ONAYLANDI';
    } else if (status == 'SUBMITTED') {
      bg = AppTheme.primarySky;
      label = 'ONAY BEKLİYOR';
    }
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: bg.withValues(alpha: 0.2),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: bg, width: 1),
      ),
      child: Text(label, style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: bg)),
    );
  }
}
