import 'dart:io';
import 'package:flutter/services.dart';
import 'package:path_provider/path_provider.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';
import '../models/models.dart';

class PdfService {
  static Future<File> generateInvoicePdf(Invoice invoice, AppSettings settings) async {
    final pdf = pw.Document();

    pdf.addPage(
      pw.Page(
        pageFormat: PdfPageFormat.a4,
        margin: const pw.EdgeInsets.all(32),
        build: (pw.Context context) {
          return pw.Column(
            cross: pw.CrossAxisAlignment.start,
            children: [
              // Header
              pw.Row(
                main: pw.MainAxisAlignment.between,
                children: [
                  pw.Column(
                    cross: pw.CrossAxisAlignment.start,
                    children: [
                      pw.Text(
                        settings.businessName.toUpperCase(),
                        style: pw.TextStyle(
                          fontSize: 20,
                          fontWeight: pw.FontWeight.bold,
                          color: PdfColor.fromHex('#D4AF37'), // Gold
                        ),
                      ),
                      pw.SizedBox(height: 4),
                      pw.Text(
                        settings.address,
                        style: const pw.TextStyle(fontSize: 9, color: PdfColors.grey700),
                      ),
                      pw.Text(
                        'Contact: ${settings.mobileNumber}',
                        style: const pw.TextStyle(fontSize: 9, color: PdfColors.grey700),
                      ),
                    ],
                  ),
                  pw.Column(
                    cross: pw.CrossAxisAlignment.end,
                    children: [
                      pw.Text(
                        'INVOICE',
                        style: pw.TextStyle(
                          fontSize: 24,
                          fontWeight: pw.FontWeight.bold,
                          color: PdfColors.black,
                        ),
                      ),
                      pw.SizedBox(height: 4),
                      pw.Text(
                        'No: ${invoice.invoiceNumber}',
                        style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: 11),
                      ),
                      pw.Text(
                        'Date: ${invoice.date}',
                        style: const pw.TextStyle(fontSize: 10, color: PdfColors.grey800),
                      ),
                    ],
                  ),
                ],
              ),

              pw.Divider(thickness: 1, color: PdfColors.grey300, height: 24),

              // Customer Details
              pw.Text(
                'BILLED TO:',
                style: pw.TextStyle(fontSize: 10, fontWeight: pw.FontWeight.bold, color: PdfColors.grey900),
              ),
              pw.SizedBox(height: 4),
              pw.Text(
                invoice.customerName,
                style: pw.TextStyle(fontSize: 13, fontWeight: pw.FontWeight.bold),
              ),
              pw.Text(
                'Mobile: ${invoice.mobileNumber}',
                style: const pw.TextStyle(fontSize: 10, color: PdfColors.grey800),
              ),
              pw.Text(
                'Event details: ${invoice.eventDetails}',
                style: const pw.TextStyle(fontSize: 10, color: PdfColors.grey800),
              ),

              pw.SizedBox(height: 24),

              // Services Table
              pw.Table(
                border: const pw.TableBorder(
                  horizontalInside: pw.BorderSide(color: PdfColors.grey200, width: 0.5),
                  bottom: pw.BorderSide(color: PdfColors.black, width: 1),
                ),
                columnWidths: {
                  0: const pw.FractionColumnWidth(0.50),
                  1: const pw.FractionColumnWidth(0.12),
                  2: const pw.FractionColumnWidth(0.18),
                  3: const pw.FractionColumnWidth(0.20),
                },
                children: [
                  // Table Header
                  pw.TableRow(
                    decoration: const pw.BoxDecoration(color: PdfColors.grey100),
                    children: [
                      _cell('Service / Description', isHeader: true),
                      _cell('Qty', isHeader: true, alignRight: true),
                      _cell('Rate', isHeader: true, alignRight: true),
                      _cell('Subtotal', isHeader: true, alignRight: true),
                    ],
                  ),
                  // Table Rows
                  ...invoice.services.map((item) {
                    return pw.TableRow(
                      children: [
                        _cell(item.name),
                        _cell(item.quantity.toString(), alignRight: true),
                        _cell('Rs. ${item.price.toStringAsFixed(2)}', alignRight: true),
                        _cell('Rs. ${item.subtotal.toStringAsFixed(2)}', alignRight: true),
                      ],
                    );
                  }).toList(),
                ],
              ),

              pw.SizedBox(height: 16),

              // Totals Table
              pw.Row(
                main: pw.MainAxisAlignment.end,
                children: [
                  pw.Container(
                    width: 250,
                    child: pw.Column(
                      children: [
                        _totalRow('Total Amount:', 'Rs. ${invoice.totalAmount.toStringAsFixed(2)}'),
                        _totalRow('Advance Paid:', 'Rs. ${invoice.advancePaid.toStringAsFixed(2)}', isGold: true),
                        pw.Divider(thickness: 1, color: PdfColors.grey400),
                        _totalRow('Balance Due:', 'Rs. ${invoice.balanceDue.toStringAsFixed(2)}', isBold: true),
                      ],
                    ),
                  ),
                ],
              ),

              pw.Spacer(),

              // Footer / Terms and Conditions
              pw.Row(
                cross: pw.CrossAxisAlignment.end,
                main: pw.MainAxisAlignment.between,
                children: [
                  pw.Container(
                    width: 300,
                    child: pw.Column(
                      cross: pw.CrossAxisAlignment.start,
                      children: [
                        pw.Text(
                          'TERMS & CONDITIONS',
                          style: pw.TextStyle(fontSize: 8, fontWeight: pw.FontWeight.bold, color: PdfColors.grey900),
                        ),
                        pw.SizedBox(height: 2),
                        pw.Text(
                          settings.termsAndConditions,
                          style: const pw.TextStyle(fontSize: 7, color: PdfColors.grey600),
                        ),
                      ],
                    ),
                  ),
                  pw.Column(
                    cross: pw.CrossAxisAlignment.end,
                    children: [
                      pw.Container(
                        width: 100,
                        height: 40,
                        child: pw.Center(
                          child: pw.Text(
                            invoice.signatureName.isNotEmpty ? invoice.signatureName : 'Authorized Signatory',
                            style: pw.TextStyle(fontStyle: pw.FontStyle.italic, fontSize: 10),
                          ),
                        ),
                        border: const pw.Border(top: pw.BorderSide(color: PdfColors.grey400, width: 0.5)),
                      ),
                      pw.SizedBox(height: 4),
                      pw.Text(
                        'Thank you for your business!',
                        style: pw.TextStyle(fontSize: 8, fontWeight: pw.FontWeight.bold, color: PdfColors.grey600),
                      ),
                    ],
                  ),
                ],
              ),
            ],
          );
        },
      ),
    );

    final output = await getTemporaryDirectory();
    final file = File("${output.path}/${invoice.invoiceNumber}.pdf");
    await file.writeAsBytes(await pdf.save());
    return file;
  }

  static pw.Widget _cell(String text, {bool isHeader = false, bool alignRight = false}) {
    return pw.Padding(
      padding: const pw.EdgeInsets.symmetric(vertical: 6, horizontal: 4),
      child: pw.Text(
        text,
        textAlign: alignRight ? pw.TextAlign.right : pw.TextAlign.left,
        style: pw.TextStyle(
          fontWeight: isHeader ? pw.FontWeight.bold : pw.FontWeight.normal,
          fontSize: isHeader ? 9 : 9,
          color: isHeader ? PdfColors.black : PdfColors.grey900,
        ),
      ),
    );
  }

  static pw.Widget _totalRow(String label, String value, {bool isBold = false, bool isGold = false}) {
    return pw.Padding(
      padding: const pw.EdgeInsets.symmetric(vertical: 3),
      child: pw.Row(
        main: pw.MainAxisAlignment.between,
        children: [
          pw.Text(
            label,
            style: pw.TextStyle(
              fontSize: 10,
              fontWeight: isBold ? pw.FontWeight.bold : pw.FontWeight.normal,
              color: isGold ? PdfColor.fromHex('#D4AF37') : PdfColors.black,
            ),
          ),
          pw.Text(
            value,
            style: pw.TextStyle(
              fontSize: 10,
              fontWeight: (isBold || isGold) ? pw.FontWeight.bold : pw.FontWeight.normal,
              color: isGold ? PdfColor.fromHex('#D4AF37') : PdfColors.black,
            ),
          ),
        ],
      ),
    );
  }

  static Future<void> printPdf(File file) async {
    await Printing.layoutPdf(onLayout: (PdfPageFormat format) async => file.readAsBytesSync());
  }
}
