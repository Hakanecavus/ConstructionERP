import 'package:flutter/material.dart';

enum DeviceType { phone, tablet }

class ResponsiveLayout {
  static const double tabletBreakpoint = 600.0;

  static DeviceType getDeviceType(BuildContext context) {
    double width = MediaQuery.of(context).size.width;
    return width >= tabletBreakpoint ? DeviceType.tablet : DeviceType.phone;
  }

  static bool isTablet(BuildContext context) {
    return getDeviceType(context) == DeviceType.tablet;
  }

  static bool isPhone(BuildContext context) {
    return getDeviceType(context) == DeviceType.phone;
  }
}

class AdaptiveLayoutBuilder extends StatelessWidget {
  final Widget phone;
  final Widget? tablet;

  const AdaptiveLayoutBuilder({
    super.key,
    required this.phone,
    this.tablet,
  });

  @override
  Widget build(BuildContext context) {
    if (ResponsiveLayout.isTablet(context) && tablet != null) {
      return tablet!;
    }
    return phone;
  }
}
