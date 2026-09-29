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

  static double getMaxContentWidth(BuildContext context) {
    double width = MediaQuery.of(context).size.width;
    if (width > 1200) return 1100;
    if (width > 800) return 750;
    return double.infinity;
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

class MasterDetailLayout extends StatelessWidget {
  final Widget listWidget;
  final Widget detailWidget;
  final double listFlex;
  final double detailFlex;

  const MasterDetailLayout({
    super.key,
    required this.listWidget,
    required this.detailWidget,
    this.listFlex = 2,
    this.detailFlex = 3,
  });

  @override
  Widget build(BuildContext context) {
    if (ResponsiveLayout.isTablet(context)) {
      return Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            flex: listFlex.toInt(),
            child: listWidget,
          ),
          const VerticalDivider(width: 1, thickness: 1, color: Color(0xFF334155)),
          Expanded(
            flex: detailFlex.toInt(),
            child: detailWidget,
          ),
        ],
      );
    }
    return listWidget;
  }
}

class AdaptiveDialog {
  static Future<T?> show<T>({
    required BuildContext context,
    required Widget child,
    double maxWidth = 560,
  }) {
    if (ResponsiveLayout.isTablet(context)) {
      return showDialog<T>(
        context: context,
        builder: (ctx) => Dialog(
          backgroundColor: Colors.transparent,
          insetPadding: const EdgeInsets.symmetric(horizontal: 40, vertical: 24),
          child: ConstrainedBox(
            constraints: BoxConstraints(maxWidth: maxWidth),
            child: child,
          ),
        ),
      );
    } else {
      return showModalBottomSheet<T>(
        context: context,
        isScrollControlled: true,
        backgroundColor: Colors.transparent,
        builder: (ctx) => Padding(
          padding: EdgeInsets.only(
            bottom: MediaQuery.of(ctx).viewInsets.bottom,
          ),
          child: child,
        ),
      );
    }
  }
}

