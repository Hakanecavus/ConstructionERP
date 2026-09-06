import 'package:flutter/material.dart';
import '../models/user_model.dart';

class AuthProvider extends ChangeNotifier {
  UserModel? _currentUser;
  String _selectedTenantSlug = 'carpan-insaat';
  bool _isLoading = false;

  UserModel? get currentUser => _currentUser;
  String get selectedTenantSlug => _selectedTenantSlug;
  bool get isAuthenticated => _currentUser != null;
  bool get isLoading => _isLoading;

  void setSelectedTenant(String slug) {
    _selectedTenantSlug = slug;
    notifyListeners();
  }

  Future<bool> login(String email, String password, String tenantSlug) async {
    _isLoading = true;
    notifyListeners();

    await Future.delayed(const Duration(milliseconds: 600));

    _selectedTenantSlug = tenantSlug.isNotEmpty ? tenantSlug : 'carpan-insaat';
    _currentUser = UserModel(
      id: 'user-me',
      fullName: 'Hakan Emre Çavuş',
      email: email.isNotEmpty ? email : 'hakanecavus@gmail.com',
      phone: '0532 000 00 00',
      role: 'SUPER_ADMIN',
      groupRole: 'Sistem Yöneticisi (IT Admin)',
      tenantSlug: _selectedTenantSlug,
      token: 'jwt-mock-token-${DateTime.now().millisecondsSinceEpoch}',
    );

    _isLoading = false;
    notifyListeners();
    return true;
  }

  void logout() {
    _currentUser = null;
    notifyListeners();
  }
}
