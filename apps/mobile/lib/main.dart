import 'package:flutter/material.dart';
import 'screens/home_screen.dart';

void main() {
  runApp(const ConstructionErpApp());
}

class ConstructionErpApp extends StatelessWidget {
  const ConstructionErpApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Construction ERP Mobile',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        primarySwatch: Colors.sky,
        useMaterial3: true,
      ),
      home: const HomeScreen(),
    );
  }
}
