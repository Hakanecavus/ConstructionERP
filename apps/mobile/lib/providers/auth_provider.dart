import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/user_model.dart';

class AuthProvider extends ChangeNotifier {
  UserModel? _currentUser;
  String _selectedTenantSlug = '';
  String _apiBaseUrl = 'http://127.0.0.1:3001/api/v1';
  bool _isLoading = false;
  String? _errorMessage;

  UserModel? get currentUser => _currentUser;
  String get selectedTenantSlug => _selectedTenantSlug;
  String get apiBaseUrl => _apiBaseUrl;
  bool get isAuthenticated => _currentUser != null;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }

  void setSelectedTenant(String slug) {
    _selectedTenantSlug = slug.trim();
    notifyListeners();
  }

  Future<bool> login(String email, String password, String tenantSlug, {String serverUrl = 'http://127.0.0.1:3001'}) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    _selectedTenantSlug = tenantSlug.trim();

    // Normalize target URL to API base
    String inputUrl = serverUrl.trim();
    if (!inputUrl.startsWith('http://') && !inputUrl.startsWith('https://')) {
      inputUrl = 'http://$inputUrl';
    }

    Uri parsed = Uri.parse(inputUrl);
    String host = parsed.host;
    if (host.isEmpty) host = '127.0.0.1';

    // If port 3000 (web frontend) is passed in dev, route to 3001 (NestJS backend API)
    int port = parsed.hasPort ? parsed.port : (parsed.scheme == 'https' ? 443 : 80);
    if (port == 3000) {
      port = 3001;
    }

    String scheme = parsed.scheme;
    _apiBaseUrl = '$scheme://$host:$port/api/v1';

    try {
      final dio = Dio(BaseOptions(
        baseUrl: _apiBaseUrl,
        connectTimeout: const Duration(seconds: 6),
        receiveTimeout: const Duration(seconds: 6),
        headers: {
          'Content-Type': 'application/json',
          if (_selectedTenantSlug.isNotEmpty) 'X-Tenant-Subdomain': _selectedTenantSlug,
        },
      ));

      final response = await dio.post('/auth/login', data: {
        'email': email,
        'password': password,
      });

      if (response.statusCode == 200 || response.statusCode == 201) {
        final data = response.data;
        final userObj = data['user'] ?? {};
        final token = data['accessToken'] ?? '';

        _currentUser = UserModel(
          id: userObj['id'] ?? '',
          fullName: userObj['fullName'] ?? 'Saha Kullanıcısı',
          email: userObj['email'] ?? email,
          phone: userObj['phone'] ?? '',
          role: userObj['role'] ?? 'SITE_ENGINEER',
          groupRole: userObj['role'] == 'SUPER_ADMIN' || userObj['role'] == 'TENANT_ADMIN'
              ? 'Şirket Yöneticisi (Admin)'
              : 'Saha Yetkilisi',
          tenantSlug: userObj['tenantSlug'] ?? _selectedTenantSlug,
          token: token,
        );

        return true;
      } else {
        _errorMessage = 'Giriş başarısız. E-posta ve şifrenizi kontrol edin.';
      }
    } on DioException catch (e) {
      if (e.response != null && e.response?.data != null) {
        final resData = e.response?.data;
        if (resData is Map && resData.containsKey('message')) {
          final msg = resData['message'];
          _errorMessage = msg is List ? msg.join(', ') : msg.toString();
        } else {
          _errorMessage = 'Geçersiz e-posta veya şifre.';
        }
      } else if (e.type == DioExceptionType.connectionTimeout || e.type == DioExceptionType.receiveTimeout) {
        _errorMessage = 'Sunucuya ulaşılamadı (Zaman Aşımı). Lütfen sunucu adresini ($_apiBaseUrl) ve ağınızı kontrol edin.';
      } else {
        _errorMessage = 'Sunucu bağlantı hatası ($_apiBaseUrl). Lütfen backend servisinin çalıştığından emin olun.';
      }
    } catch (e) {
      _errorMessage = 'Beklenmeyen hata: $e';
    } finally {
      _isLoading = false;
      notifyListeners();
    }

    return false;
  }

  void logout() {
    _currentUser = null;
    _errorMessage = null;
    notifyListeners();
  }
}
