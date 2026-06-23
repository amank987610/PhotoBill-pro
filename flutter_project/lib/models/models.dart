import 'dart:convert';

class AppSettings {
  final int? id;
  final String businessName;
  final String? businessLogo;
  final String address;
  final String mobileNumber;
  final String invoicePrefix;
  final bool darkMode;
  final String termsAndConditions;
  final String? qrCodeUrl;

  AppSettings({
    this.id,
    required this.businessName,
    this.businessLogo,
    required this.address,
    required this.mobileNumber,
    required this.invoicePrefix,
    required this.darkMode,
    required this.termsAndConditions,
    this.qrCodeUrl,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'businessName': businessName,
      'businessLogo': businessLogo,
      'address': address,
      'mobileNumber': mobileNumber,
      'invoicePrefix': invoicePrefix,
      'darkMode': darkMode ? 1 : 0,
      'termsAndConditions': termsAndConditions,
      'qrCodeUrl': qrCodeUrl,
    };
  }

  factory AppSettings.fromMap(Map<String, dynamic> map) {
    return AppSettings(
      id: map['id'],
      businessName: map['businessName'] ?? '',
      businessLogo: map['businessLogo'],
      address: map['address'] ?? '',
      mobileNumber: map['mobileNumber'] ?? '',
      invoicePrefix: map['invoicePrefix'] ?? 'INV-',
      darkMode: (map['darkMode'] ?? 1) == 1,
      termsAndConditions: map['termsAndConditions'] ?? '',
      qrCodeUrl: map['qrCodeUrl'],
    );
  }
}

class Customer {
  final int? id;
  final String name;
  final String mobile;
  final String whatsapp;
  final String address;
  final String notes;

  Customer({
    this.id,
    required this.name,
    required this.mobile,
    required this.whatsapp,
    required this.address,
    required this.notes,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'mobile': mobile,
      'whatsapp': whatsapp,
      'address': address,
      'notes': notes,
    };
  }

  factory Customer.fromMap(Map<String, dynamic> map) {
    return Customer(
      id: map['id'],
      name: map['name'] ?? '',
      mobile: map['mobile'] ?? '',
      whatsapp: map['whatsapp'] ?? '',
      address: map['address'] ?? '',
      notes: map['notes'] ?? '',
    );
  }
}

class Booking {
  final int? id;
  final String customerName;
  final String mobileNumber;
  final String whatsappNumber;
  final String eventType;
  final String eventDate;
  final String eventLocation;
  final String packageSelection;
  final double totalAmount;
  final double advancePayment;
  final String notes;
  final String status;

  Booking({
    this.id,
    required this.customerName,
    required this.mobileNumber,
    required this.whatsappNumber,
    required this.eventType,
    required this.eventDate,
    required this.eventLocation,
    required this.packageSelection,
    required this.totalAmount,
    required this.advancePayment,
    required this.notes,
    this.status = 'Pending',
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'customerName': customerName,
      'mobileNumber': mobileNumber,
      'whatsappNumber': whatsappNumber,
      'eventType': eventType,
      'eventDate': eventDate,
      'eventLocation': eventLocation,
      'packageSelection': packageSelection,
      'totalAmount': totalAmount,
      'advancePayment': advancePayment,
      'notes': notes,
      'status': status,
    };
  }

  factory Booking.fromMap(Map<String, dynamic> map) {
    return Booking(
      id: map['id'],
      customerName: map['customerName'] ?? '',
      mobileNumber: map['mobileNumber'] ?? '',
      whatsappNumber: map['whatsappNumber'] ?? '',
      eventType: map['eventType'] ?? '',
      eventDate: map['eventDate'] ?? '',
      eventLocation: map['eventLocation'] ?? '',
      packageSelection: map['packageSelection'] ?? '',
      totalAmount: (map['totalAmount'] as num?)?.toDouble() ?? 0.0,
      advancePayment: (map['advancePayment'] as num?)?.toDouble() ?? 0.0,
      notes: map['notes'] ?? '',
      status: map['status'] ?? 'Pending',
    );
  }
}

class ServiceItem {
  final String name;
  final int quantity;
  final double price;
  final double discount;

  ServiceItem({
    required this.name,
    this.quantity = 1,
    required this.price,
    this.discount = 0.0,
  });

  double get subtotal => (price * quantity) - discount;

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'quantity': quantity,
      'price': price,
      'discount': discount,
    };
  }

  factory ServiceItem.fromMap(Map<String, dynamic> map) {
    return ServiceItem(
      name: map['name'] ?? '',
      quantity: map['quantity'] ?? 1,
      price: (map['price'] as num?)?.toDouble() ?? 0.0,
      discount: (map['discount'] as num?)?.toDouble() ?? 0.0,
    );
  }
}

class Invoice {
  final int? id;
  final String invoiceNumber;
  final String customerName;
  final String mobileNumber;
  final String whatsappNumber;
  final String eventDetails;
  final List<ServiceItem> services;
  final double totalAmount;
  final double advancePaid;
  final double balanceDue;
  final String notes;
  final String date;
  final String signatureName;

  Invoice({
    this.id,
    required this.invoiceNumber,
    required this.customerName,
    required this.mobileNumber,
    required this.whatsappNumber,
    required this.eventDetails,
    required this.services,
    required this.totalAmount,
    required this.advancePaid,
    required this.balanceDue,
    required this.notes,
    required this.date,
    required this.signatureName,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'invoiceNumber': invoiceNumber,
      'customerName': customerName,
      'mobileNumber': mobileNumber,
      'whatsappNumber': whatsappNumber,
      'eventDetails': eventDetails,
      'servicesJson': jsonEncode(services.map((item) => item.toMap()).toList()),
      'totalAmount': totalAmount,
      'advancePaid': advancePaid,
      'balanceDue': balanceDue,
      'notes': notes,
      'date': date,
      'signatureName': signatureName,
    };
  }

  factory Invoice.fromMap(Map<String, dynamic> map) {
    var list = jsonDecode(map['servicesJson'] ?? '[]') as List;
    List<ServiceItem> parsedServices = list.map((item) => ServiceItem.fromMap(item)).toList();

    return Invoice(
      id: map['id'],
      invoiceNumber: map['invoiceNumber'] ?? '',
      customerName: map['customerName'] ?? '',
      mobileNumber: map['mobileNumber'] ?? '',
      whatsappNumber: map['whatsappNumber'] ?? '',
      eventDetails: map['eventDetails'] ?? '',
      services: parsedServices,
      totalAmount: (map['totalAmount'] as num?)?.toDouble() ?? 0.0,
      advancePaid: (map['advancePaid'] as num?)?.toDouble() ?? 0.0,
      balanceDue: (map['balanceDue'] as num?)?.toDouble() ?? 0.0,
      notes: map['notes'] ?? '',
      date: map['date'] ?? '',
      signatureName: map['signatureName'] ?? '',
    );
  }
}

class Quotation {
  final int? id;
  final String quotationNumber;
  final String customerName;
  final String mobileNumber;
  final String whatsappNumber;
  final String eventDetails;
  final List<ServiceItem> services;
  final double totalAmount;
  final String notes;
  final String date;

  Quotation({
    this.id,
    required this.quotationNumber,
    required this.customerName,
    required this.mobileNumber,
    required this.whatsappNumber,
    required this.eventDetails,
    required this.services,
    required this.totalAmount,
    required this.notes,
    required this.date,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'quotationNumber': quotationNumber,
      'customerName': customerName,
      'mobileNumber': mobileNumber,
      'whatsappNumber': whatsappNumber,
      'eventDetails': eventDetails,
      'servicesJson': jsonEncode(services.map((item) => item.toMap()).toList()),
      'totalAmount': totalAmount,
      'notes': notes,
      'date': date,
    };
  }

  factory Quotation.fromMap(Map<String, dynamic> map) {
    var list = jsonDecode(map['servicesJson'] ?? '[]') as List;
    List<ServiceItem> parsedServices = list.map((item) => ServiceItem.fromMap(item)).toList();

    return Quotation(
      id: map['id'],
      quotationNumber: map['quotationNumber'] ?? '',
      customerName: map['customerName'] ?? '',
      mobileNumber: map['mobileNumber'] ?? '',
      whatsappNumber: map['whatsappNumber'] ?? '',
      eventDetails: map['eventDetails'] ?? '',
      services: parsedServices,
      totalAmount: (map['totalAmount'] as num?)?.toDouble() ?? 0.0,
      notes: map['notes'] ?? '',
      date: map['date'] ?? '',
    );
  }
}
