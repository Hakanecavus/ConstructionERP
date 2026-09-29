import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/responsive/adaptive_layout.dart';
import '../core/theme/app_theme.dart';
import '../providers/auth_provider.dart';
import '../providers/field_data_provider.dart';
import 'concrete_slips_screen.dart';
import 'daily_reports_screen.dart';
import 'field_tasks_screen.dart';
import 'hse_inspections_screen.dart';
import 'material_requisitions_screen.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  int _currentIndex = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final auth = Provider.of<AuthProvider>(context, listen: false);
      if (auth.currentUser != null) {
        Provider.of<FieldDataProvider>(context, listen: false).fetchFieldData(
          auth.apiBaseUrl,
          auth.currentUser!.token,
          auth.selectedTenantSlug,
        );
      }
    });
  }

  final List<Widget> _screens = [
    const FieldOverviewTab(),
    const DailyReportsScreen(),
    const FieldTasksScreen(),
    const ConcreteSlipsScreen(),
    const HseInspectionsScreen(),
    const MaterialRequisitionsScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    final isTablet = ResponsiveLayout.isTablet(context);

    if (isTablet) {
      // TABLET ADAPTIVE LAYOUT (NavigationRail Side Bar + Content)
      return Scaffold(
        backgroundColor: AppTheme.bgDark,
        body: Row(
          children: [
            NavigationRail(
              selectedIndex: _currentIndex,
              onDestinationSelected: (idx) => setState(() => _currentIndex = idx),
              backgroundColor: AppTheme.cardDark,
              indicatorColor: AppTheme.primarySky.withValues(alpha: 0.2),
              extended: MediaQuery.of(context).size.width > 900,
              minExtendedWidth: 210,
              leading: Padding(
                padding: const EdgeInsets.symmetric(vertical: 20.0),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: AppTheme.primaryRose,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(Icons.apartment_rounded, color: Colors.white, size: 24),
                    ),
                    if (MediaQuery.of(context).size.width > 900) ...[
                      const SizedBox(width: 12),
                      const Text(
                        'CONSTRUCTION',
                        style: TextStyle(fontWeight: FontWeight.w900, fontSize: 14, color: Colors.white),
                      ),
                    ],
                  ],
                ),
              ),
              destinations: const [
                NavigationRailDestination(
                  icon: Icon(Icons.space_dashboard_outlined),
                  selectedIcon: Icon(Icons.space_dashboard_rounded, color: AppTheme.primarySky),
                  label: Text('Saha Özet'),
                ),
                NavigationRailDestination(
                  icon: Icon(Icons.assignment_outlined),
                  selectedIcon: Icon(Icons.assignment_rounded, color: AppTheme.primarySky),
                  label: Text('Günlük Raporlar'),
                ),
                NavigationRailDestination(
                  icon: Icon(Icons.checklist_outlined),
                  selectedIcon: Icon(Icons.checklist_rounded, color: AppTheme.primarySky),
                  label: Text('Saha Görevleri'),
                ),
                NavigationRailDestination(
                  icon: Icon(Icons.local_shipping_outlined),
                  selectedIcon: Icon(Icons.local_shipping_rounded, color: AppTheme.primarySky),
                  label: Text('Beton Fişleri'),
                ),
                NavigationRailDestination(
                  icon: Icon(Icons.health_and_safety_outlined),
                  selectedIcon: Icon(Icons.health_and_safety_rounded, color: AppTheme.primarySky),
                  label: Text('İSG & Denetim'),
                ),
                NavigationRailDestination(
                  icon: Icon(Icons.inventory_2_outlined),
                  selectedIcon: Icon(Icons.inventory_2_rounded, color: AppTheme.primarySky),
                  label: Text('Malzeme Talepleri'),
                ),
              ],
            ),
            const VerticalDivider(thickness: 1, width: 1, color: AppTheme.cardDarkBorder),
            Expanded(child: _screens[_currentIndex]),
          ],
        ),
      );
    }

    // PHONE ADAPTIVE LAYOUT (BottomNavigationBar)
    return Scaffold(
      backgroundColor: AppTheme.bgDark,
      body: _screens[_currentIndex],
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          border: Border(top: BorderSide(color: AppTheme.cardDarkBorder, width: 1)),
        ),
        child: BottomNavigationBar(
          currentIndex: _currentIndex,
          onTap: (idx) => setState(() => _currentIndex = idx),
          backgroundColor: AppTheme.cardDark,
          selectedItemColor: AppTheme.primarySky,
          unselectedItemColor: const Color(0xFF64748B),
          type: BottomNavigationBarType.fixed,
          selectedLabelStyle: const TextStyle(fontWeight: FontWeight.bold, fontSize: 10),
          unselectedLabelStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 9),
          items: const [
            BottomNavigationBarItem(
              icon: Icon(Icons.space_dashboard_outlined),
              activeIcon: Icon(Icons.space_dashboard_rounded),
              label: 'Özet',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.assignment_outlined),
              activeIcon: Icon(Icons.assignment_rounded),
              label: 'Rapor',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.checklist_outlined),
              activeIcon: Icon(Icons.checklist_rounded),
              label: 'Görevler',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.local_shipping_outlined),
              activeIcon: Icon(Icons.local_shipping_rounded),
              label: 'Beton',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.health_and_safety_outlined),
              activeIcon: Icon(Icons.health_and_safety_rounded),
              label: 'İSG',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.inventory_2_outlined),
              activeIcon: Icon(Icons.inventory_2_rounded),
              label: 'Malzeme',
            ),
          ],
        ),
      ),
    );
  }
}

// SAHA OVERVIEW TAB WIDGET
class FieldOverviewTab extends StatelessWidget {
  const FieldOverviewTab({super.key});

  @override
  Widget build(BuildContext context) {
    final user = Provider.of<AuthProvider>(context).currentUser;
    final fieldData = Provider.of<FieldDataProvider>(context);

    double totalConcreteM3 = fieldData.concreteSlips.fold(0.0, (sum, s) => sum + s.volumeM3);
    int concreteCount = fieldData.concreteSlips.length;

    final openHseList = fieldData.hseInspections.where((h) => h.status == 'OPEN').toList();
    int openHseCount = openHseList.length;

    final pendingReqs = fieldData.materialRequisitions.where((m) => m.status == 'PENDING').toList();
    int pendingReqCount = pendingReqs.length;

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              user?.fullName ?? 'Saha Kullanıcısı',
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900),
            ),
            Text(
              '🏗️ Çavuş İnşaat Şantiyesi • ${user?.groupRole ?? "Saha Yetkilisi"}',
              style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8), fontWeight: FontWeight.w600),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded, color: AppTheme.primarySky),
            onPressed: () {
              final auth = Provider.of<AuthProvider>(context, listen: false);
              if (auth.currentUser != null) {
                fieldData.fetchFieldData('http://127.0.0.1:3001', auth.currentUser!.token);
              }
            },
          ),
          IconButton(
            icon: const Icon(Icons.logout_rounded, color: Colors.redAccent),
            onPressed: () {
              Provider.of<AuthProvider>(context, listen: false).logout();
            },
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // METRICS GRID
            LayoutBuilder(
              builder: (context, constraints) {
                int crossAxisCount = constraints.maxWidth > 600 ? 4 : 2;
                return GridView.count(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  crossAxisCount: crossAxisCount,
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                  childAspectRatio: 1.4,
                  children: [
                    _buildMetricCard(
                      title: 'BUGÜNKÜ BETON',
                      value: '${totalConcreteM3.toStringAsFixed(1)} m³',
                      subtitle: concreteCount > 0 ? '$concreteCount İrsaliye Döküldü' : 'İrsaliye Yok',
                      icon: Icons.local_shipping_rounded,
                      color: AppTheme.primarySky,
                    ),
                    _buildMetricCard(
                      title: 'AÇIK İSG İHLALİ',
                      value: '$openHseCount Kayıt',
                      subtitle: openHseCount > 0 ? openHseList.first.assignedSubcontractor : 'Açık İhlal Yok',
                      icon: Icons.warning_amber_rounded,
                      color: AppTheme.warningAmber,
                    ),
                    _buildMetricCard(
                      title: 'MALZEME TALEBİ',
                      value: '$pendingReqCount Bekleyen',
                      subtitle: fieldData.materialRequisitions.isNotEmpty ? fieldData.materialRequisitions.first.itemTitle : 'Talep Yok',
                      icon: Icons.inventory_2_rounded,
                      color: AppTheme.primaryIndigo,
                    ),
                    _buildMetricCard(
                      title: 'SAHA PERSONELİ',
                      value: '${fieldData.personnelCount} Kişi',
                      subtitle: fieldData.personnelCount > 0 ? 'Puantaj Kayıtlı' : 'Personel Bekleniyor',
                      icon: Icons.groups_rounded,
                      color: AppTheme.successGreen,
                    ),
                  ],
                );
              },
            ),
            const SizedBox(height: 20),

            // QUICK ACTIONS BANNER
            Card(
              color: const Color(0xFF0F172A),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
                side: BorderSide(color: AppTheme.primarySky.withValues(alpha: 0.3), width: 1.5),
              ),
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: AppTheme.primarySky.withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: const Icon(Icons.camera_alt_rounded, color: AppTheme.primarySky, size: 28),
                    ),
                    const SizedBox(width: 14),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '📷 Hızlı Saha İrsaliyesi / İhlal Çek',
                            style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Colors.white),
                          ),
                          SizedBox(height: 2),
                          Text(
                            'Beton irsaliyesi veya İSG fotoğrafını anında kamerayla tara',
                            style: TextStyle(fontSize: 11, color: Color(0xFF94A3B8)),
                          ),
                        ],
                      ),
                    ),
                    ElevatedButton(
                      onPressed: () {},
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppTheme.primarySky,
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      ),
                      child: const Text('Foto Çek', style: TextStyle(fontSize: 12)),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 20),

            const Text(
              '📌 Saha Aktivite Özeti',
              style: TextStyle(fontSize: 15, fontWeight: FontWeight.w900, color: Colors.white),
            ),
            const SizedBox(height: 10),

            // RECENT ACTIVITY LIST
            if (fieldData.concreteSlips.isEmpty && fieldData.hseInspections.isEmpty && fieldData.materialRequisitions.isEmpty)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppTheme.cardDark,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppTheme.cardDarkBorder),
                ),
                child: const Column(
                  children: [
                    Icon(Icons.info_outline_rounded, color: Color(0xFF64748B), size: 36),
                    SizedBox(height: 10),
                    Text(
                      'Sistemde henüz saha kaydı bulunmamaktadır.',
                      style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13),
                    ),
                    SizedBox(height: 4),
                    Text(
                      'Ekran altındaki sekmelerden yeni Beton İrsaliyesi, İSG Tespiti veya Malzeme Talebi oluşturabilirsiniz.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Color(0xFF94A3B8), fontSize: 11),
                    ),
                  ],
                ),
              )
            else ...[
              for (var slip in fieldData.concreteSlips.take(3))
                _buildActivityItem(
                  icon: Icons.local_shipping_rounded,
                  color: AppTheme.primarySky,
                  title: '${slip.slipNo} Fişli Beton Döküldü',
                  subtitle: '${slip.volumeM3} m³ ${slip.concreteClass} Beton • ${slip.castingLocation}',
                  time: slip.date,
                ),
              for (var hse in fieldData.hseInspections.take(3))
                _buildActivityItem(
                  icon: Icons.warning_amber_rounded,
                  color: AppTheme.warningAmber,
                  title: hse.title,
                  subtitle: '${hse.location} • ${hse.assignedSubcontractor}',
                  time: hse.date,
                ),
              for (var mat in fieldData.materialRequisitions.take(3))
                _buildActivityItem(
                  icon: Icons.inventory_2_rounded,
                  color: AppTheme.primaryIndigo,
                  title: '${mat.itemTitle} Talebi',
                  subtitle: '${mat.quantity} • ${mat.requestedBy}',
                  time: mat.date,
                ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildMetricCard({
    required String title,
    required String value,
    required String subtitle,
    required IconData icon,
    required Color color,
  }) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  title,
                  style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w900, color: Color(0xFF94A3B8)),
                ),
                Icon(icon, color: color, size: 20),
              ],
            ),
            Text(
              value,
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: color),
            ),
            Text(
              subtitle,
              style: const TextStyle(fontSize: 10, color: Color(0xFFCBD5E1), fontWeight: FontWeight.w600),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildActivityItem({
    required IconData icon,
    required Color color,
    required String title,
    required String subtitle,
    required String time,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppTheme.cardDark,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppTheme.cardDarkBorder),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Icon(icon, color: color, size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.white),
                ),
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8)),
                ),
              ],
            ),
          ),
          Text(
            time,
            style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF64748B)),
          ),
        ],
      ),
    );
  }
}
