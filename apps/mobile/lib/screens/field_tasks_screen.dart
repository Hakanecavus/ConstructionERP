import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/responsive/adaptive_layout.dart';
import '../core/theme/app_theme.dart';
import '../models/field_models.dart';
import '../providers/auth_provider.dart';
import '../providers/field_data_provider.dart';

class FieldTasksScreen extends StatefulWidget {
  const FieldTasksScreen({super.key});

  @override
  State<FieldTasksScreen> createState() => _FieldTasksScreenState();
}

class _FieldTasksScreenState extends State<FieldTasksScreen> {
  FieldTaskModel? _selectedTask;
  String _filterStatus = 'ALL';

  void _showNewTaskModal() {
    final titleController = TextEditingController();
    final blockController = TextEditingController();
    final floorController = TextEditingController();
    final notesController = TextEditingController();
    String priority = 'Normal';
    DateTime targetDate = DateTime.now().add(const Duration(days: 2));

    final fieldData = Provider.of<FieldDataProvider>(context, listen: false);
    final List<String> personnelOptions = fieldData.personnelList.isNotEmpty
        ? fieldData.personnelList.map((p) {
            final name = p['name'] ?? '';
            final role = p['role'] ?? '';
            return role.isNotEmpty ? '$name ($role)' : name;
          }).where((s) => s.isNotEmpty).toList()
        : <String>['Saha Ekibi', 'Ahmet Yılmaz (Kalıpçı Usta)', 'Mehmet Kaya (Demirci Usta)', 'Kaya İnşaat A.Ş.'];
    String selectedAssignedSub = personnelOptions.first;

    AdaptiveDialog.show(
      context: context,
      maxWidth: 600,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppTheme.cardDark,
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: AppTheme.cardDarkBorder),
        ),
        child: StatefulBuilder(
          builder: (ctx, setModalState) => SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Row(
                      children: [
                        Icon(Icons.checklist_rounded, color: AppTheme.primarySky, size: 22),
                        SizedBox(width: 8),
                        Text(
                          'Yeni Şantiye Görevi Tanımla',
                          style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Colors.white),
                        ),
                      ],
                    ),
                    IconButton(
                      icon: const Icon(Icons.close_rounded, color: Colors.white54, size: 20),
                      onPressed: () => Navigator.of(context).pop(),
                    ),
                  ],
                ),
                const Divider(color: AppTheme.cardDarkBorder),
                const SizedBox(height: 8),

                TextField(
                  controller: titleController,
                  style: const TextStyle(fontSize: 13),
                  decoration: const InputDecoration(
                    labelText: 'Görev Başlığı / İmalat Tanımı',
                    hintText: 'Örn: A Blok 4. Kat Kolon Kalıplarının Kapatılması',
                    contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  ),
                ),
                const SizedBox(height: 8),

                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: blockController,
                        style: const TextStyle(fontSize: 13),
                        decoration: const InputDecoration(
                          labelText: 'Blok / Bölge',
                          contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        controller: floorController,
                        style: const TextStyle(fontSize: 13),
                        decoration: const InputDecoration(
                          labelText: 'Kat / Mekan',
                          contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),

                Row(
                  children: [
                    Expanded(
                      child: InkWell(
                        onTap: () async {
                          final picked = await showDatePicker(
                            context: context,
                            initialDate: targetDate,
                            firstDate: DateTime.now(),
                            lastDate: DateTime.now().add(const Duration(days: 365)),
                          );
                          if (picked != null) {
                            setModalState(() => targetDate = picked);
                          }
                        },
                        child: InputDecorator(
                          decoration: const InputDecoration(
                            labelText: 'İş Planı Tarihi',
                            prefixIcon: Icon(Icons.event_rounded, color: Colors.orangeAccent, size: 18),
                            contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                          ),
                          child: Text(
                            targetDate.toString().split(' ')[0],
                            style: const TextStyle(fontSize: 13, color: Colors.white, fontWeight: FontWeight.bold),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: priority,
                        isExpanded: true,
                        dropdownColor: AppTheme.cardDark,
                        style: const TextStyle(color: Colors.white, fontSize: 13),
                        decoration: const InputDecoration(
                          labelText: 'Öncelik Seviyesi',
                          contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        ),
                        items: const [
                          DropdownMenuItem(value: 'Normal', child: Text('🟡 Normal', overflow: TextOverflow.ellipsis)),
                          DropdownMenuItem(value: 'Yüksek', child: Text('🔴 Yüksek', overflow: TextOverflow.ellipsis)),
                        ],
                        onChanged: (val) => setModalState(() => priority = val ?? 'Normal'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),

                DropdownButtonFormField<String>(
                  initialValue: personnelOptions.contains(selectedAssignedSub) ? selectedAssignedSub : personnelOptions.first,
                  isExpanded: true,
                  dropdownColor: AppTheme.cardDark,
                  style: const TextStyle(color: Colors.white, fontSize: 13),
                  decoration: const InputDecoration(
                    labelText: 'Sorumlu Kişi / Taşeron Firma',
                    prefixIcon: Icon(Icons.engineering_rounded, color: AppTheme.primaryIndigo, size: 18),
                    contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  ),
                  items: personnelOptions.map((person) {
                    return DropdownMenuItem<String>(
                      value: person,
                      child: Text(person, overflow: TextOverflow.ellipsis),
                    );
                  }).toList(),
                  onChanged: (val) {
                    if (val != null) {
                      setModalState(() => selectedAssignedSub = val);
                    }
                  },
                ),
                const SizedBox(height: 8),

                TextField(
                  controller: notesController,
                  maxLines: 2,
                  style: const TextStyle(fontSize: 13),
                  decoration: const InputDecoration(
                    labelText: 'Detaylı Açıklama & Notlar',
                    contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  ),
                ),
                const SizedBox(height: 14),

                ElevatedButton(
                  onPressed: () {
                    if (titleController.text.trim().isEmpty) return;

                    final auth = Provider.of<AuthProvider>(context, listen: false);
                    final provider = Provider.of<FieldDataProvider>(context, listen: false);
                    provider.addFieldTask(
                      FieldTaskModel(
                        id: 'task-${DateTime.now().millisecondsSinceEpoch}',
                        title: titleController.text.trim(),
                        blockLocation: blockController.text.trim().isEmpty ? 'A Blok' : blockController.text.trim(),
                        floorLocation: floorController.text.trim().isEmpty ? '1. Kat' : floorController.text.trim(),
                        assignedSubcontractor: selectedAssignedSub,
                        priority: priority,
                        dueDate: targetDate.toString().split(' ')[0],
                        status: 'PLANNED',
                        notes: notesController.text.trim(),
                      ),
                      auth.apiBaseUrl,
                      auth.currentUser?.token ?? '',
                      auth.selectedTenantSlug,
                    );

                    Navigator.of(context).pop();
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppTheme.primarySky,
                    padding: const EdgeInsets.symmetric(vertical: 12),
                  ),
                  child: const Text('Görevi Kaydet ve Yayınla', style: TextStyle(fontWeight: FontWeight.bold)),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  void _showCompleteTaskDialog(FieldTaskModel task) {
    final notesCtrl = TextEditingController();

    AdaptiveDialog.show(
      context: context,
      maxWidth: 550,
      child: Container(
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: AppTheme.cardDark,
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: AppTheme.cardDarkBorder),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                const Icon(Icons.check_circle_rounded, color: AppTheme.successGreen, size: 24),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Saha Görevini Tamamla',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white),
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close_rounded, color: Colors.white54),
                  onPressed: () => Navigator.of(context).pop(),
                ),
              ],
            ),
            const Divider(color: AppTheme.cardDarkBorder),
            const SizedBox(height: 10),

            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppTheme.successGreen.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppTheme.successGreen.withValues(alpha: 0.3)),
              ),
              child: Text(task.title, style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white, fontSize: 13)),
            ),
            const SizedBox(height: 14),

            TextField(
              controller: notesCtrl,
              maxLines: 3,
              style: const TextStyle(fontSize: 13),
              decoration: const InputDecoration(
                labelText: 'Tamamlama / İmalat Notu',
                hintText: 'Demir donatı ve kalıp kontrolleri tamamlandı, beton dökümü gerçekleşti.',
              ),
            ),
            const SizedBox(height: 20),

            ElevatedButton(
              onPressed: () {
                final auth = Provider.of<AuthProvider>(context, listen: false);
                final provider = Provider.of<FieldDataProvider>(context, listen: false);
                provider.updateTaskStatus(
                  task.id,
                  'COMPLETED',
                  auth.apiBaseUrl,
                  auth.currentUser?.token ?? '',
                  auth.selectedTenantSlug,
                  completionNotes: notesCtrl.text.trim(),
                );
                Navigator.of(context).pop();
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: AppTheme.successGreen,
                padding: const EdgeInsets.symmetric(vertical: 14),
              ),
              child: const Text('İşi Tamamlandı Olarak İşaretle', style: TextStyle(fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      ),
    );
  }

  void _showAddArchitectNoteDialog(FieldTaskModel task) {
    final noteCtrl = TextEditingController();

    AdaptiveDialog.show(
      context: context,
      maxWidth: 550,
      child: Container(
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: AppTheme.cardDark,
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: AppTheme.cardDarkBorder),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                const Icon(Icons.edit_note_rounded, color: Colors.amber, size: 24),
                const SizedBox(width: 8),
                const Expanded(
                  child: Text(
                    'Mimar / Mühendis Revizyon Notu Ekle',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Colors.white),
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close_rounded, color: Colors.white54),
                  onPressed: () => Navigator.of(context).pop(),
                ),
              ],
            ),
            const Divider(color: AppTheme.cardDarkBorder),
            const SizedBox(height: 10),

            TextField(
              controller: noteCtrl,
              maxLines: 3,
              style: const TextStyle(fontSize: 13),
              decoration: const InputDecoration(
                labelText: 'Revizyon / İmalat Notu',
                hintText: 'Paftaya uygun olarak aks ölçüleri tekrar kontrol edilmeli ve paspayı takozları yerleştirilmelidir.',
              ),
            ),
            const SizedBox(height: 20),

            ElevatedButton(
              onPressed: () {
                if (noteCtrl.text.trim().isEmpty) return;
                final auth = Provider.of<AuthProvider>(context, listen: false);
                final provider = Provider.of<FieldDataProvider>(context, listen: false);
                provider.addArchitectNote(
                  task.id,
                  noteCtrl.text.trim(),
                  auth.apiBaseUrl,
                  auth.currentUser?.token ?? '',
                  auth.selectedTenantSlug,
                );
                Navigator.of(context).pop();
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.amber[700],
                padding: const EdgeInsets.symmetric(vertical: 14),
              ),
              child: const Text('Revizyon Notunu Kaydet', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final fieldData = Provider.of<FieldDataProvider>(context);
    var tasks = fieldData.fieldTasks;

    if (_filterStatus != 'ALL') {
      tasks = tasks.where((t) => t.status == _filterStatus).toList();
    }

    final isTablet = ResponsiveLayout.isTablet(context);

    if (_selectedTask == null && tasks.isNotEmpty) {
      _selectedTask = tasks.first;
    }

    Widget listWidget = Scaffold(
      backgroundColor: AppTheme.bgDark,
      appBar: AppBar(
        title: const Text('📌 Şantiye Eksik & Görev Takibi', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_rounded, color: AppTheme.primarySky),
            onPressed: _showNewTaskModal,
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _showNewTaskModal,
        backgroundColor: AppTheme.primarySky,
        icon: const Icon(Icons.add_rounded),
        label: const Text('Yeni Görev', style: TextStyle(fontWeight: FontWeight.bold)),
      ),
      body: Column(
        children: [
          // FILTER CHIPS
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              children: [
                _buildFilterChip('ALL', 'Tümü (${fieldData.fieldTasks.length})'),
                _buildFilterChip('PLANNED', 'Planlandı / Bekleyen'),
                _buildFilterChip('IN_PROGRESS', 'Devam Eden'),
                _buildFilterChip('COMPLETED', 'Tamamlandı'),
              ],
            ),
          ),

          Expanded(
            child: tasks.isEmpty
                ? const Center(child: Text('Bu filtrede görev bulunamadı.', style: TextStyle(color: Color(0xFF94A3B8))))
                : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: tasks.length,
                    itemBuilder: (context, idx) {
                      final task = tasks[idx];
                      final isSelected = isTablet && _selectedTask?.id == task.id;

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
                            setState(() => _selectedTask = task);
                            if (!isTablet) {
                              _showTaskDetailBottomSheet(context, task);
                            }
                          },
                          leading: _buildPriorityIcon(task.priority),
                          title: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Expanded(
                                child: Text(
                                  task.title,
                                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Colors.white),
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                              _buildStatusBadge(task.status),
                            ],
                          ),
                          subtitle: Padding(
                            padding: const EdgeInsets.only(top: 6.0),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('📍 ${task.blockLocation} • ${task.floorLocation}', style: const TextStyle(fontSize: 11, color: Color(0xFFCBD5E1))),
                                Text('👷 Sorumlu: ${task.assignedSubcontractor}', style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8))),
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );

    Widget detailWidget = Container(
      color: AppTheme.bgDark,
      padding: const EdgeInsets.all(20),
      child: _selectedTask == null
          ? const Center(child: Text('Detay görmek için listeden bir görev seçin', style: TextStyle(color: Color(0xFF94A3B8))))
          : _buildDetailPanel(_selectedTask!),
    );

    return MasterDetailLayout(
      listWidget: listWidget,
      detailWidget: detailWidget,
      listFlex: 2,
      detailFlex: 3,
    );
  }

  Widget _buildFilterChip(String value, String label) {
    final isSelected = _filterStatus == value;
    return Padding(
      padding: const EdgeInsets.only(right: 8.0),
      child: FilterChip(
        selected: isSelected,
        label: Text(label, style: TextStyle(fontSize: 11, color: isSelected ? Colors.white : const Color(0xFFCBD5E1))),
        backgroundColor: AppTheme.cardDark,
        selectedColor: AppTheme.primarySky,
        onSelected: (_) => setState(() => _filterStatus = value),
      ),
    );
  }

  void _showTaskDetailBottomSheet(BuildContext context, FieldTaskModel task) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppTheme.bgDark,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(20.0),
        child: SingleChildScrollView(child: _buildDetailPanel(task)),
      ),
    );
  }

  Widget _buildDetailPanel(FieldTaskModel task) {
    final auth = Provider.of<AuthProvider>(context, listen: false);
    final provider = Provider.of<FieldDataProvider>(context, listen: false);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Text(task.title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white)),
            ),
            _buildStatusBadge(task.status),
          ],
        ),
        const Divider(height: 24, color: AppTheme.cardDarkBorder),

        Row(
          children: [
            _buildInfoCard('Konum', '${task.blockLocation} / ${task.floorLocation}', Icons.location_on_rounded, AppTheme.primarySky),
            const SizedBox(width: 10),
            _buildInfoCard('Sorumlu', task.assignedSubcontractor, Icons.engineering_rounded, AppTheme.primaryIndigo),
          ],
        ),
        const SizedBox(height: 12),

        Row(
          children: [
            _buildInfoCard('Öncelik', task.priority == 'Yüksek' || task.priority == 'HIGH' ? '🔴 Yüksek' : '🟡 Normal', Icons.flag_rounded, Colors.amber),
            const SizedBox(width: 10),
            _buildInfoCard('Hedef Tarih', task.dueDate, Icons.event_rounded, Colors.orangeAccent),
          ],
        ),
        const SizedBox(height: 20),

        const Text('📝 Görev Notları & Detay:', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.white)),
        const SizedBox(height: 6),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppTheme.cardDark,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: AppTheme.cardDarkBorder),
          ),
          child: Text(task.notes ?? 'Detay notu bulunmuyor', style: const TextStyle(color: Color(0xFFCBD5E1), fontSize: 13)),
        ),
        const SizedBox(height: 16),

        if (task.completionNotes != null && task.completionNotes!.isNotEmpty) ...[
          const Text('✅ Tamamlama / İmalat Notu:', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppTheme.successGreen)),
          const SizedBox(height: 6),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: AppTheme.successGreen.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: AppTheme.successGreen.withValues(alpha: 0.3)),
            ),
            child: Text(task.completionNotes!, style: const TextStyle(color: Colors.white, fontSize: 13)),
          ),
          const SizedBox(height: 16),
        ],

        if (task.architectNotes != null && task.architectNotes!.isNotEmpty) ...[
          const Text('💬 Mimar / Mühendis Revizyon Notları:', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.amber)),
          const SizedBox(height: 6),
          ...task.architectNotes!.map((n) => Container(
                margin: const EdgeInsets.only(bottom: 6),
                width: double.infinity,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.amber.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.amber.withValues(alpha: 0.3)),
                ),
                child: Text('• $n', style: const TextStyle(color: Colors.white, fontSize: 12)),
              )),
          const SizedBox(height: 16),
        ],

        // ACTION BUTTONS
        Row(
          children: [
            Expanded(
              child: ElevatedButton.icon(
                onPressed: () => _showAddArchitectNoteDialog(task),
                icon: const Icon(Icons.edit_note_rounded, size: 18),
                label: const Text('Revizyon Notu Ekle', style: TextStyle(fontSize: 11)),
                style: ElevatedButton.styleFrom(backgroundColor: Colors.amber[800]),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: ElevatedButton.icon(
                onPressed: () => provider.updateTaskStatus(
                  task.id,
                  'IN_PROGRESS',
                  auth.apiBaseUrl,
                  auth.currentUser?.token ?? '',
                  auth.selectedTenantSlug,
                ),
                icon: const Icon(Icons.play_arrow_rounded, size: 18),
                label: const Text('Devam Ediyor Yap', style: TextStyle(fontSize: 11)),
                style: ElevatedButton.styleFrom(backgroundColor: AppTheme.primarySky),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: ElevatedButton.icon(
                onPressed: () => _showCompleteTaskDialog(task),
                icon: const Icon(Icons.check_circle_rounded, size: 18),
                label: const Text('Tamamla', style: TextStyle(fontSize: 11)),
                style: ElevatedButton.styleFrom(backgroundColor: AppTheme.successGreen),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildInfoCard(String title, String val, IconData icon, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: AppTheme.cardDark,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: AppTheme.cardDarkBorder),
        ),
        child: Row(
          children: [
            Icon(icon, color: color, size: 20),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(fontSize: 10, color: Color(0xFF94A3B8))),
                  Text(val, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white), overflow: TextOverflow.ellipsis),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPriorityIcon(String priority) {
    Color color = Colors.green;
    if (priority == 'Yüksek' || priority == 'HIGH') color = Colors.redAccent;
    if (priority == 'Normal' || priority == 'MEDIUM') color = Colors.amber;

    return Container(
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.15),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Icon(Icons.flag_rounded, color: color, size: 20),
    );
  }

  Widget _buildStatusBadge(String status) {
    Color bg = Colors.grey;
    String label = status;
    if (status == 'COMPLETED' || status == 'APPROVED') {
      bg = AppTheme.successGreen;
      label = 'TAMAMLANDI';
    } else if (status == 'IN_PROGRESS') {
      bg = AppTheme.primarySky;
      label = 'DEVAM EDİYOR';
    } else if (status == 'PLANNED' || status == 'PENDING') {
      bg = AppTheme.warningAmber;
      label = 'PLANLANDI';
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
