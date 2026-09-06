import 'package:flutter_test/flutter_test.dart';
import 'package:construction_erp_mobile/main.dart';

void main() {
  testWidgets('Construction ERP Mobile App initialization test', (WidgetTester tester) async {
    await tester.pumpWidget(const ConstructionErpApp());
    expect(find.text('CONSTRUCTION ERP'), findsNothing);
  });
}
