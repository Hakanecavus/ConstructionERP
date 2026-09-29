import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../core/theme/app_theme.dart';
import 'dashboard_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _urlController = TextEditingController(text: 'http://127.0.0.1:3001/');
  final _emailController = TextEditingController(text: '');
  final _passwordController = TextEditingController(text: '');
  String? _localValidationError;

  String _extractSubdomain(String input) {
    String text = input.trim().toLowerCase();
    if (text.startsWith('http://')) text = text.substring(7);
    if (text.startsWith('https://')) text = text.substring(8);
    if (text.contains('/')) text = text.split('/')[0];
    if (text.contains(':')) text = text.split(':')[0];

    final parts = text.split('.');
    if (parts.length > 2 && parts[0] != 'www' && parts[0] != 'admin') {
      return parts[0];
    } else if (parts.isNotEmpty && !parts[0].contains('localhost') && !parts[0].contains('127.0.0.1')) {
      return parts[0];
    }
    return '';
  }

  void _handleLogin() async {
    setState(() => _localValidationError = null);
    final email = _emailController.text.trim();
    final password = _passwordController.text.trim();
    final rawInput = _urlController.text.trim();

    if (email.isEmpty || password.isEmpty) {
      setState(() {
        _localValidationError = 'Lütfen e-posta adresinizi ve şifrenizi girin.';
      });
      return;
    }

    final auth = Provider.of<AuthProvider>(context, listen: false);
    auth.clearError();
    final tenantSlug = _extractSubdomain(rawInput);

    final success = await auth.login(
      email,
      password,
      tenantSlug,
      serverUrl: rawInput.isEmpty ? 'http://127.0.0.1:3001' : rawInput,
    );

    if (success && mounted) {
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const DashboardScreen()),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    final displayedError = _localValidationError ?? auth.errorMessage;

    return Scaffold(
      backgroundColor: AppTheme.bgDark,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24.0),
            child: Container(
              constraints: const BoxConstraints(maxWidth: 440),
              child: Card(
                color: AppTheme.cardDark,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(28),
                  side: const BorderSide(color: AppTheme.cardDarkBorder, width: 1.5),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(28.0),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      // LOGO & HEADER
                      Center(
                        child: Container(
                          width: 64,
                          height: 64,
                          decoration: BoxDecoration(
                            gradient: const LinearGradient(
                              colors: [AppTheme.primaryRose, Color(0xFFE85442)],
                              begin: Alignment.topLeft,
                              end: Alignment.bottomRight,
                            ),
                            borderRadius: BorderRadius.circular(20),
                            boxShadow: [
                              BoxShadow(
                                color: AppTheme.primaryRose.withValues(alpha: 0.3),
                                blurRadius: 16,
                                offset: const Offset(0, 6),
                              ),
                            ],
                          ),
                          child: const Icon(
                            Icons.apartment_rounded,
                            color: Colors.white,
                            size: 34,
                          ),
                        ),
                      ),
                      const SizedBox(height: 16),
                      const Text(
                        'CONSTRUCTION ERP',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 1.2,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 4),
                      const Text(
                        'Şantiye & Saha Yönetim Mobil Uygulaması',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: 12,
                          color: Color(0xFF94A3B8),
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const SizedBox(height: 24),

                      // ERROR BANNER IF PRESENT
                      if (displayedError != null) ...[
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: Colors.redAccent.withValues(alpha: 0.15),
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(color: Colors.redAccent, width: 1.2),
                          ),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Icon(Icons.error_outline_rounded, color: Colors.redAccent, size: 20),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  displayedError,
                                  style: const TextStyle(color: Colors.redAccent, fontSize: 12, fontWeight: FontWeight.bold, height: 1.3),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 16),
                      ],

                      // SERVER URL / TENANT INPUT
                      const Text(
                        'Şirket Sunucu / Tenant URL Adresi',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFFCBD5E1),
                        ),
                      ),
                      const SizedBox(height: 6),
                      TextField(
                        controller: _urlController,
                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppTheme.primarySky),
                        decoration: const InputDecoration(
                          hintText: 'http://127.0.0.1:3001/',
                          prefixIcon: Icon(Icons.language_rounded, color: AppTheme.primarySky, size: 20),
                        ),
                      ),
                      const SizedBox(height: 16),

                      // EMAIL INPUT
                      const Text(
                        'Kullanıcı Adı / E-Posta Adresi',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFFCBD5E1),
                        ),
                      ),
                      const SizedBox(height: 6),
                      TextField(
                        controller: _emailController,
                        keyboardType: TextInputType.emailAddress,
                        style: const TextStyle(fontSize: 14),
                        decoration: const InputDecoration(
                          hintText: 'kullanici@sirket.com',
                          prefixIcon: Icon(Icons.person_outline_rounded, color: Color(0xFF94A3B8), size: 20),
                        ),
                      ),
                      const SizedBox(height: 16),

                      // PASSWORD INPUT
                      const Text(
                        'Şifre',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFFCBD5E1),
                        ),
                      ),
                      const SizedBox(height: 6),
                      TextField(
                        controller: _passwordController,
                        obscureText: true,
                        style: const TextStyle(fontSize: 14),
                        decoration: const InputDecoration(
                          hintText: '••••••••',
                          prefixIcon: Icon(Icons.lock_outline, color: Color(0xFF94A3B8), size: 20),
                        ),
                      ),
                      const SizedBox(height: 24),

                      // LOGIN BUTTON
                      SizedBox(
                        height: 52,
                        child: ElevatedButton(
                          onPressed: auth.isLoading ? null : _handleLogin,
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppTheme.primarySky,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(16),
                            ),
                          ),
                          child: auth.isLoading
                              ? const SizedBox(
                                  width: 22,
                                  height: 22,
                                  child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5),
                                )
                              : const Row(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    Text(
                                      'Sisteme Giriş Yap',
                                      style: TextStyle(fontSize: 15, fontWeight: FontWeight.w900),
                                    ),
                                    SizedBox(width: 8),
                                    Icon(Icons.arrow_forward_rounded, size: 20),
                                  ],
                                ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
