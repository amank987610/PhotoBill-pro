import 'dart:async';
import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';

class DatabaseHelper {
  static final DatabaseHelper instance = DatabaseHelper._init();
  static Database? _database;

  DatabaseHelper._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('photobill_pro.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final pathOriginal = join(dbPath, filePath);

    return await openDatabase(
      pathOriginal,
      version: 1,
      onCreate: _createDB,
    );
  }

  Future _createDB(Database db, int version) async {
    const idType = 'INTEGER PRIMARY KEY AUTOINCREMENT';
    const textType = 'TEXT NOT NULL';
    const textNullable = 'TEXT';
    const integerType = 'INTEGER NOT NULL';
    const realType = 'REAL NOT NULL';

    // 1. Settings Table
    await db.execute('''
      CREATE TABLE settings (
        id $idType,
        businessName $textType,
        businessLogo $textNullable,
        address $textType,
        mobileNumber $textType,
        invoicePrefix $textType,
        darkMode INTEGER NOT NULL DEFAULT 1,
        termsAndConditions $textNullable,
        qrCodeUrl $textNullable
      )
    ''');

    // Seed default settings
    await db.rawInsert('''
      INSERT INTO settings (businessName, address, mobileNumber, invoicePrefix, darkMode, termsAndConditions)
      VALUES (
        'Vivid Memories Photography',
        'Suite 404, Golden Plaza, MG Road, Bangalore, KA - 560001',
        '+91 98765 43210',
        'INV-',
        1,
        '1. 50% non-refundable advance required to book. 2. Remaining balance due on the day of the shoot. 3. RAW pictures remain exclusive intellectual assets of Vivid Memories.'
      )
    ''');

    // 2. Customers Table
    await db.execute('''
      CREATE TABLE customers (
        id $idType,
        name $textType,
        mobile $textType,
        whatsapp $textType,
        address $textNullable,
        notes $textNullable
      )
    ''');

    // Seed some initial customers
    await db.rawInsert("INSERT INTO customers (name, mobile, whatsapp, address, notes) VALUES ('Aarav Sharma', '+91 91122 33445', '+91 91122 33445', 'Indiranagar, Bangalore', 'Premium client for destination pre-wedding shoot.')");
    await db.rawInsert("INSERT INTO customers (name, mobile, whatsapp, address, notes) VALUES ('Diya Iyer', '+91 92233 44556', '+91 92233 44556', 'Jayanagar, Bangalore', 'Wedding shoot in November.')");

    // 3. Bookings Table
    await db.execute('''
      CREATE TABLE bookings (
        id $idType,
        customerName $textType,
        mobileNumber $textType,
        whatsappNumber $textType,
        eventType $textType,
        eventDate $textType,
        eventLocation $textType,
        packageSelection $textType,
        totalAmount $realType,
        advancePayment $realType,
        notes $textNullable,
        status $textType DEFAULT 'Pending'
      )
    ''');

    // 4. Invoices Table
    await db.execute('''
      CREATE TABLE invoices (
        id $idType,
        invoiceNumber $textType UNIQUE,
        customerName $textType,
        mobileNumber $textType,
        whatsappNumber $textType,
        eventDetails $textType,
        servicesJson $textType,
        totalAmount $realType,
        advancePaid $realType,
        balanceDue $realType,
        notes $textNullable,
        date $textType,
        signatureName $textNullable
      )
    ''');

    // 5. Quotations Table
    await db.execute('''
      CREATE TABLE quotations (
        id $idType,
        quotationNumber $textType UNIQUE,
        customerName $textType,
        mobileNumber $textType,
        whatsappNumber $textType,
        eventDetails $textType,
        servicesJson $textType,
        totalAmount $realType,
        notes $textNullable,
        date $textType
      )
    ''');
  }

  // Generic helper for raw queries or custom transactions
  Future<List<Map<String, dynamic>>> queryAll(String table) async {
    final db = await instance.database;
    return await db.query(table);
  }

  Future<int> insert(String table, Map<String, dynamic> row) async {
    final db = await instance.database;
    return await db.insert(table, row, conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<int> update(String table, Map<String, dynamic> row, String idColumn, dynamic idVal) async {
    final db = await instance.database;
    return await db.update(
      table,
      row,
      where: '$idColumn = ?',
      whereArgs: [idVal],
    );
  }

  Future<int> delete(String table, String idColumn, dynamic idVal) async {
    final db = await instance.database;
    return await db.delete(
      table,
      where: '$idColumn = ?',
      whereArgs: [idVal],
    );
  }

  Future<void> clearDatabase() async {
    final dbPath = await getDatabasesPath();
    final pathOriginal = join(dbPath, 'photobill_pro.db');
    await deleteDatabase(pathOriginal);
    _database = null;
  }
}
