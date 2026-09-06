import 'package:flutter/material.dart';
import 'concrete_slip_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF020617),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0F172A),
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'ConstructERP Mobil',
              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: Colors.white),
            ),
            Text(
              'Maslak Towers Şantiyesi',
              style: TextStyle(fontSize: 12, color: Color(0xFF38BDF8)),
            ),
          ],
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Saha Operasyonları',
              style: TextStyle(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            _buildActionCard(
              context: context,
              title: 'Beton Döküm Fişleri',
              subtitle: 'İrsaliye gir, santral, pompa & metraj m³ kaydet',
              icon: Icons.local_shipping,
              color: const Color(0xFF0284C7),
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const ConcreteSlipScreen()),
                );
              },
            ),
            const SizedBox(height: 12),
            _buildActionCard(
              context: context,
              title: 'Şantiye Günlük Raporu',
              subtitle: 'Hava durumu, usta puantajı ve imalat fotoğrafı ekle',
              icon: Icons.assignment,
              color: Colors.amber,
              onTap: () {},
            ),
            const SizedBox(height: 12),
            _buildActionCard(
              context: context,
              title: 'Malzeme Talebi Oluştur',
              subtitle: 'Demir, çimento, yalıtım merkeze talep et',
              icon: Icons.inventory_2,
              color: Colors.emerald,
              onTap: () {},
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildActionCard({
    required BuildContext context,
    required String title,
    required String subtitle,
    required IconData icon,
    required Color color,
    required VoidCallback onTap,
  }) {
    return Card(
      color: const Color(0xFF0F172A),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: const BorderSide(color: Color(0xFF1E293B)),
      ),
      child: ListTile(
        contentPadding: const EdgeInsets.all(16),
        leading: Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: color.withOpacity(0.15),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Icon(icon, color: color, size: 28),
        ),
        title: Text(
          title,
          style: const TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.bold,
            fontSize: 16,
          ),
        ),
        subtitle: Padding(
          padding: const EdgeInsets.top: 4,
          child: Text(
            subtitle,
            style: const TextStyle(color: Colors.grey, fontSize: 13),
          ),
        ),
        trailing: const Icon(Icons.arrow_forward_ios, color: Colors.grey, size: 16),
        onTap: onTap,
      ),
    );
  }
}
