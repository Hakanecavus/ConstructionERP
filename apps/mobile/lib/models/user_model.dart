class UserModel {
  final String id;
  final String fullName;
  final String email;
  final String phone;
  final String role;
  final String groupRole;
  final String tenantSlug;
  final String token;

  UserModel({
    required this.id,
    required this.fullName,
    required this.email,
    required this.phone,
    required this.role,
    required this.groupRole,
    required this.tenantSlug,
    required this.token,
  });

  factory UserModel.fromJson(Map<String, dynamic> json, {String tenantSlug = 'carpan-insaat', String token = ''}) {
    return UserModel(
      id: json['id'] ?? 'user-me',
      fullName: json['fullName'] ?? json['name'] ?? 'Hakan Emre Çavuş',
      email: json['email'] ?? 'hakanecavus@gmail.com',
      phone: json['phone'] ?? '0532 000 00 00',
      role: json['role'] ?? 'SUPER_ADMIN',
      groupRole: json['groupRole'] ?? json['roleTitle'] ?? 'Sistem Yöneticisi (IT Admin)',
      tenantSlug: tenantSlug,
      token: token,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'fullName': fullName,
      'email': email,
      'phone': phone,
      'role': role,
      'groupRole': groupRole,
      'tenantSlug': tenantSlug,
      'token': token,
    };
  }
}
