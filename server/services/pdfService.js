const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

async function createInvoicePDF(invoice, items = []) {
  // Create a new PDFDocument
  const pdfDoc = await PDFDocument.create();
  
  // Add a blank page (A4 dimensions in points: 595.27 x 841.89)
  const page = pdfDoc.addPage([595, 842]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  const drawText = (text, x, y, size = 10, isBold = false, color = rgb(0.1, 0.1, 0.1)) => {
    page.drawText(text, {
      x,
      y,
      size,
      font: isBold ? boldFont : font,
      color
    });
  };

  const drawLine = (x1, y1, x2, y2, thickness = 1, color = rgb(0.8, 0.8, 0.8)) => {
    page.drawLine({
      start: { x: x1, y: y1 },
      end: { x: x2, y: y2 },
      thickness,
      color
    });
  };

  // 1. Header (Web4Go Company details)
  drawText('WEB4GO DIGITAL AGENCY', 40, 780, 18, true, rgb(0.12, 0.23, 0.54)); // Primary Color #1E3A8A
  drawText('Jasa Pembuatan Website & Produk Digital', 40, 765, 10, false, rgb(0.4, 0.4, 0.4));
  drawText('Jl. Kemang Raya No. 45, Jakarta Selatan', 40, 750, 9, false, rgb(0.4, 0.4, 0.4));
  drawText('Email: finance@web4go.id | Telp: 021-5551234', 40, 738, 9, false, rgb(0.4, 0.4, 0.4));

  // Invoice Title Right Aligned
  drawText('INVOICE', 450, 780, 24, true, rgb(0.12, 0.23, 0.54));
  drawText(`No: ${invoice.invoiceNumber}`, 450, 765, 11, true, rgb(0.2, 0.2, 0.2));
  
  drawLine(40, 720, 555, 720, 1.5, rgb(0.12, 0.23, 0.54));

  // 2. Billing details (Client Info & Meta Info)
  drawText('Ditagihkan Kepada:', 40, 695, 10, true, rgb(0.3, 0.3, 0.3));
  drawText(invoice.clientName, 40, 680, 12, true, rgb(0.1, 0.1, 0.1));
  drawText(invoice.clientEmail, 40, 665, 10, false, rgb(0.4, 0.4, 0.4));
  
  drawText('Detail Pembayaran:', 380, 695, 10, true, rgb(0.3, 0.3, 0.3));
  drawText(`Tanggal Dibuat: ${invoice.issueDate}`, 380, 680, 10, false, rgb(0.2, 0.2, 0.2));
  drawText(`Jatuh Tempo: ${invoice.dueDate}`, 380, 665, 10, true, rgb(0.57, 0.25, 0.06)); // Warning / Orange color for dates
  drawText(`Status: ${invoice.status.toUpperCase()}`, 380, 650, 10, true, 
    invoice.status === 'paid' ? rgb(0.09, 0.4, 0.2) : (invoice.status === 'overdue' ? rgb(0.86, 0.15, 0.15) : rgb(0.5, 0.5, 0.5))
  );

  // 3. Table Header
  const tableTop = 600;
  drawLine(40, tableTop, 555, tableTop, 1, rgb(0.7, 0.7, 0.7));
  page.drawRectangle({
    x: 40,
    y: tableTop - 25,
    width: 515,
    height: 25,
    color: rgb(0.94, 0.96, 0.99)
  });
  
  drawText('Deskripsi Layanan', 48, tableTop - 16, 10, true, rgb(0.12, 0.23, 0.54));
  drawText('Qty', 350, tableTop - 16, 10, true, rgb(0.12, 0.23, 0.54));
  drawText('Harga Satuan', 400, tableTop - 16, 10, true, rgb(0.12, 0.23, 0.54));
  drawText('Jumlah', 500, tableTop - 16, 10, true, rgb(0.12, 0.23, 0.54));
  
  drawLine(40, tableTop - 25, 555, tableTop - 25, 1, rgb(0.7, 0.7, 0.7));

  // 4. Table Items
  let currentY = tableTop - 25;
  const rowHeight = 22;
  
  const formatRupiah = (val) => {
    return 'Rp ' + parseFloat(val).toLocaleString('id-ID');
  };

  items.forEach((item) => {
    currentY -= rowHeight;
    drawText(item.description, 48, currentY + 6, 9);
    drawText(parseFloat(item.quantity).toString(), 356, currentY + 6, 9);
    drawText(formatRupiah(item.unitPrice), 400, currentY + 6, 9);
    drawText(formatRupiah(item.amount), 500, currentY + 6, 9);
    drawLine(40, currentY, 555, currentY, 0.5, rgb(0.9, 0.9, 0.9));
  });

  // 5. Totals
  let totalsY = currentY - 20;
  drawText('Subtotal:', 380, totalsY, 10, false, rgb(0.3, 0.3, 0.3));
  drawText(formatRupiah(invoice.subtotal), 480, totalsY, 10, false, rgb(0.1, 0.1, 0.1));

  totalsY -= 15;
  drawText(`PPN (11%):`, 380, totalsY, 10, false, rgb(0.3, 0.3, 0.3));
  drawText(formatRupiah(invoice.taxAmount), 480, totalsY, 10, false, rgb(0.1, 0.1, 0.1));

  totalsY -= 20;
  drawLine(380, totalsY + 12, 555, totalsY + 12, 1, rgb(0.8, 0.8, 0.8));
  drawText('GRAND TOTAL:', 380, totalsY, 11, true, rgb(0.12, 0.23, 0.54));
  drawText(formatRupiah(invoice.total), 480, totalsY, 12, true, rgb(0.12, 0.23, 0.54));

  // 6. Notes section
  if (invoice.notes) {
    let notesY = currentY - 50;
    drawText('Catatan Tambahan:', 40, notesY, 10, true, rgb(0.3, 0.3, 0.3));
    drawText(invoice.notes, 40, notesY - 15, 9, false, rgb(0.4, 0.4, 0.4));
  }

  // 7. Blockchain / Trust Seal
  let footerY = 80;
  if (invoice.onChain && invoice.txHash) {
    page.drawRectangle({
      x: 40,
      y: footerY,
      width: 515,
      height: 40,
      color: rgb(0.94, 0.99, 0.96), // Success green bg
      borderColor: rgb(0.09, 0.4, 0.2),
      borderWidth: 0.5
    });
    
    drawText('⛓️ VERIFIKASI SOMNIA BLOCKCHAIN TERKASIH', 48, footerY + 26, 9, true, rgb(0.09, 0.4, 0.2));
    drawText(`Dokumen ini diarsipkan secara permanen on-chain di Somnia Network untuk audit trail.`, 48, footerY + 14, 8, false, rgb(0.2, 0.3, 0.25));
    drawText(`TX HASH: ${invoice.txHash}`, 48, footerY + 4, 7, false, rgb(0.4, 0.4, 0.4));
  } else {
    // Normal footer
    drawLine(40, footerY + 10, 555, footerY + 10, 1, rgb(0.9, 0.9, 0.9));
    drawText('Terima kasih atas kepercayaan Anda menggunakan jasa Web4Go.', 40, footerY - 5, 9, false, rgb(0.5, 0.5, 0.5));
  }

  // Serialize the PDFDocument to bytes (a Uint8Array)
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

module.exports = {
  createInvoicePDF
};
