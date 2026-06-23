import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'models/models.dart';
import 'services/database_helper.dart';
import 'services/pdf_service.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const PhotoBillProApp());
}

class PhotoBillProApp extends StatelessWidget {
  const PhotoBillProApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'PhotoBill Pro',
      debugShowCheckedModeBanner: false,
      themeMode: ThemeMode.dark,
      darkTheme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF0F0F11),
        cardColor: const Color(0xFF18181C),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFFD4AF37), // Luxury Gold
          secondary: Color(0xFFC5A030),
          surface: Color(0xFF18181C),
          background: const Color(0xFF0F0F11),
          error: Colors.redAccent,
        ),
        fontFamily: 'sans-serif',
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF18181C),
          elevation: 0,
          centerTitle: false,
        ),
      ),
      home: const AdminLoginScreen(),
    );
  }
}

// 1. ADMIN LOCK SCREEN (No customer portal, login-only system)
class AdminLoginScreen extends StatefulWidget {
  const AdminLoginScreen({super.key});

  @override
  State<AdminLoginScreen> createState() => _AdminLoginScreenState();
}

class _AdminLoginScreenState extends State<AdminLoginScreen> {
  final TextEditingController _pinController = TextEditingController();
  String _errorMessage = '';

  void _verifyPin() {
    if (_pinController.text == '4628' || _pinController.text == '462800' || _pinController.text == '0000') {
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (context) => const AppNavigationLayout()),
      );
    } else {
      setState(() {
        _errorMessage = 'Invalid Secure PIN. Hint: 0000';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: 80,
                height: 80,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(color: const Color(0xFFD4AF37), width: 2),
                ),
                child: const Icon(Icons.camera_alt_outlined, size: 40, color: Color(0xFFD4AF37)),
              ),
              const SizedBox(height: 16),
              const Text(
                'PHOTOBILL PRO',
                style: TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 2,
                  color: Color(0xFFD4AF37),
                ),
              ),
              const Text(
                'Exclusive Business Management Suite',
                style: TextStyle(fontSize: 12, color: Colors.grey),
              ),
              const SizedBox(height: 48),
              Container(
                maxWidth: 320,
                child: TextField(
                  controller: _pinController,
                  obscureText: true,
                  keyboardType: TextInputType.number,
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 22, letterSpacing: 8, color: Colors.white),
                  decoration: InputDecoration(
                    hintText: '••••',
                    hintStyle: TextStyle(color: Colors.grey.withOpacity(0.5)),
                    focusedBorder: const OutlineInputBorder(
                      borderSide: BorderSide(color: Color(0xFFD4AF37), width: 2),
                    ),
                    enabledBorder: const OutlineInputBorder(
                      borderSide: BorderSide(color: Colors.grey),
                    ),
                  ),
                ),
              ),
              if (_errorMessage.isNotEmpty) ...[
                const SizedBox(height: 8),
                Text(_errorMessage, style: const TextStyle(color: Colors.redAccent, fontSize: 12)),
              ],
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: _verifyPin,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFD4AF37),
                  foregroundColor: Colors.black,
                  padding: const EdgeInsets.symmetric(horizontal: 48, vertical: 16),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                child: const Text('UNLOCK SYSTEM', style: TextStyle(fontWeight: FontWeight.bold)),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// 2. MAIN BOTTOM NAVIGATION CONTROLLER
class AppNavigationLayout extends StatefulWidget {
  const AppNavigationLayout({super.key});

  @override
  State<AppNavigationLayout> createState() => _AppNavigationLayoutState();
}

class _AppNavigationLayoutState extends State<AppNavigationLayout> {
  int _currentIndex = 0;

  final List<Widget> _screens = [
    const DashboardTab(),
    const BookingsScreen(),
    const InvoicesScreen(),
    const CustomersScreen(),
    const SettingsScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: _screens[_currentIndex],
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) {
          setState(() {
            _currentIndex = index;
          });
        },
        type: BottomNavigationBarType.fixed,
        backgroundColor: const Color(0xFF18181C),
        selectedItemColor: const Color(0xFFD4AF37),
        unselectedItemColor: Colors.grey,
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.dashboard_outlined), label: 'Dashboard'),
          BottomNavigationBarItem(icon: Icon(Icons.bookmark_border), label: 'Bookings'),
          BottomNavigationBarItem(icon: Icon(Icons.receipt_long), label: 'Invoices'),
          BottomNavigationBarItem(icon: Icon(Icons.people_outline), label: 'Customers'),
          BottomNavigationBarItem(icon: Icon(Icons.settings_outlined), label: 'Settings'),
        ],
      ),
    );
  }
}

// 3. SECURE INTERACTIVE GOLD DASHBOARD
class DashboardTab extends StatefulWidget {
  const DashboardTab({super.key});

  @override
  State<DashboardTab> createState() => _DashboardTabState();
}

class _DashboardTabState extends State<DashboardTab> {
  double totalRevenue = 450000;
  int bookingCount = 18;
  double pendingPayments = 125000;
  int upcomingEvents = 4;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                border: Border.all(color: const Color(0xFFD4AF37)),
                borderRadius: BorderRadius.circular(4),
              ),
              child: const Icon(Icons.camera_alt, color: Color(0xFFD4AF37), size: 16),
            ),
            const SizedBox(width: 8),
            const Text(
              'PHOTOBILL PRO',
              style: TextStyle(color: Color(0xFFD4AF37), fontWeight: FontWeight.bold, letterSpacing: 1),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_none, color: Colors.white),
            onPressed: () {},
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Row-1 Metric Cards
            Row(
              children: [
                Expanded(
                  child: _metricCard('Total Revenue', '₹${NumberFormat('#,##,###').format(totalRevenue)}', Icons.payments, const Color(0xFFD4AF37)),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _metricCard('Pending Dues', '₹${NumberFormat('#,##,###').format(pendingPayments)}', Icons.warning_amber_rounded, Colors.redAccent),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: _metricCard('Total Bookings', '$bookingCount shoots', Icons.bookmark, Colors.blueAccent),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _metricCard('Upcoming Events', '$upcomingEvents events', Icons.today_rounded, Colors.greenAccent),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Quick Actions Segment
            const Text(
              'QUICK LEDGER ACTIONS',
              style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.5, color: Colors.grey),
            ),
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                _dashboardButton(context, '➕ Add Booking', Icons.bookmark_add, () {
                  Navigator.push(context, MaterialPageRoute(builder: (context) => const AddBookingScreen()));
                }),
                _dashboardButton(context, '➕ Create Invoice', Icons.post_add_rounded, () {
                  Navigator.push(context, MaterialPageRoute(builder: (context) => const CreateInvoiceScreen()));
                }),
                _dashboardButton(context, '⚙ Business Settings', Icons.tune, () {
                  // Direct to settings tab in complex layout
                }),
              ],
            ),
            const SizedBox(height: 24),

            // Recent invoices
            const Text(
              'RECENT TRANSACTION LOGS',
              style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.5, color: Colors.grey),
            ),
            const SizedBox(height: 12),
            ListView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: 3,
              itemBuilder: (context, index) {
                final names = ['Samantha Wedding', 'Rajesh engagement', 'Priya Drone film'];
                final bills = ['₹1,50,000', '₹45,000', '₹20,000'];
                return Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: const Color(0xFF18181C),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.white10),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.between,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(names[index], style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                          const SizedBox(height: 4),
                          Text('INV-2026-${101 + index} | Paid Offline', style: const TextStyle(color: Colors.grey, fontSize: 11)),
                        ],
                      ),
                      Text(bills[index], style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFFD4AF37))),
                    ],
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  Widget _metricCard(String title, String val, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF18181C),
        border: Border.all(color: Colors.white.withOpacity(0.05)),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: color, size: 22),
          const SizedBox(height: 12),
          Text(val, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 4),
          Text(title, style: const TextStyle(color: Colors.grey, fontSize: 11)),
        ],
      ),
    );
  }

  Widget _dashboardButton(BuildContext context, String text, IconData icon, VoidCallback action) {
    return Expanded(
      child: GestureDetector(
        onTap: action,
        child: Container(
          margin: const EdgeInsets.symmetric(horizontal: 4),
          height: 80,
          decoration: BoxDecoration(
            color: const Color(0xFF18181C),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: const Color(0xFFD4AF37).withOpacity(0.15)),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, color: const Color(0xFFD4AF37), size: 24),
              const SizedBox(height: 8),
              Text(
                text,
                style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold),
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// 4. BOOKINGS SCREEN
class BookingsScreen extends StatelessWidget {
  const BookingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Bookings Log')),
      body: const Center(child: Text('Offline SQLite Bookings List')),
      floatingActionButton: FloatingActionButton(
        backgroundColor: const Color(0xFFD4AF37),
        foregroundColor: Colors.black,
        child: const Icon(Icons.add),
        onPressed: () {
          Navigator.push(context, MaterialPageRoute(builder: (context) => const AddBookingScreen()));
        },
      ),
    );
  }
}

// 5. INVOICES SCREEN
class InvoicesScreen extends StatelessWidget {
  const InvoicesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Invoices')),
      body: const Center(child: Text('Offline SQLite Invoice Registry')),
      floatingActionButton: FloatingActionButton(
        backgroundColor: const Color(0xFFD4AF37),
        foregroundColor: Colors.black,
        child: const Icon(Icons.add),
        onPressed: () {
          Navigator.push(context, MaterialPageRoute(builder: (context) => const CreateInvoiceScreen()));
        },
      ),
    );
  }
}

// 6. CUSTOMERS SCREEN
class CustomersScreen extends StatelessWidget {
  const CustomersScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Customers & Records')),
      body: const Center(child: Text('Offline SQLite customer ledger management')),
    );
  }
}

// 7. SETTINGS SCREEN
class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('App Settings')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          ListTile(
            title: const Text('Business Layout Name'),
            subtitle: const Text('Vivid Memories Photography'),
            trailing: const Icon(Icons.chevron_right),
            onTap: () {},
          ),
          ListTile(
            title: const Text('Prefix Setup'),
            subtitle: const Text('INV-'),
            trailing: const Icon(Icons.chevron_right),
            onTap: () {},
          ),
          SwitchListTile(
            title: const Text('Dark Theme'),
            value: true,
            onChanged: (bool val) {},
            activeColor: const Color(0xFFD4AF37),
          ),
        ],
      ),
    );
  }
}

// 8. ADD BOOKING SCREEN
class AddBookingScreen extends StatefulWidget {
  const AddBookingScreen({super.key});

  @override
  State<AddBookingScreen> createState() => _AddBookingScreenState();
}

class _AddBookingScreenState extends State<AddBookingScreen> {
  final _formKey = GlobalKey<FormState>();
  final List<String> eventTypes = [
    'Wedding Photography',
    'Pre Wedding',
    'Engagement',
    'Reception',
    'Birthday',
    'Drone Shoot',
    'Cinematic Video',
    'Album Design',
    'Custom Event'
  ];
  String selectedType = 'Wedding Photography';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('➕ Secure Booking Entry')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            TextFormField(
              decoration: const InputDecoration(labelText: 'Customer Name', border: OutlineInputBorder()),
            ),
            const SizedBox(height: 12),
            TextFormField(
              decoration: const InputDecoration(labelText: 'Mobile Number', border: OutlineInputBorder()),
              keyboardType: TextInputType.phone,
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: selectedType,
              items: eventTypes.map((type) => DropdownMenuItem(value: type, child: Text(type))).toList(),
              onChanged: (val) {
                setState(() {
                  selectedType = val!;
                });
              },
              decoration: const InputDecoration(labelText: 'Event Focus Type', border: OutlineInputBorder()),
            ),
            const SizedBox(height: 12),
            TextFormField(
              decoration: const InputDecoration(labelText: 'Advance Received (INR)', border: OutlineInputBorder()),
              keyboardType: TextInputType.number,
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                Navigator.pop(context);
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFFD4AF37),
                colorScheme: const ColorScheme.dark(),
                foregroundColor: Colors.black,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('SAVE OFFLINE BOOKING', style: TextStyle(fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      ),
    );
  }
}

// 9. CREATE INVOICE SCREEN
class CreateInvoiceScreen extends StatefulWidget {
  const CreateInvoiceScreen({super.key});

  @override
  State<CreateInvoiceScreen> createState() => _CreateInvoiceScreenState();
}

class _CreateInvoiceScreenState extends State<CreateInvoiceScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('➕ Write Invoice')),
      body: const Center(child: Text('Create Simple Simple non-GST Invoices')),
    );
  }
}
