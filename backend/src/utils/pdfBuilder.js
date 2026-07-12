import PDFDocument from 'pdfkit';

const buildPdf = (title, columns, rows) => new Promise((resolve, reject) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  const chunks = [];

  doc.on('data', (chunk) => chunks.push(chunk));
  doc.on('end', () => resolve(Buffer.concat(chunks)));
  doc.on('error', reject);

  doc.fontSize(20).font('Helvetica-Bold').text(title, { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica').fillColor('#64748b')
    .text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
  doc.moveDown(1.5);
  doc.fillColor('#0f172a');

  const tableTop = doc.y;
  const colWidth = (doc.page.width - 80) / columns.length;

  doc.font('Helvetica-Bold').fontSize(9);
  columns.forEach((col, i) => {
    doc.text(String(col.header), 40 + i * colWidth, tableTop, { width: colWidth - 4 });
  });

  doc.moveTo(40, tableTop + 14).lineTo(doc.page.width - 40, tableTop + 14).stroke('#e2e8f0');

  let y = tableTop + 22;
  doc.font('Helvetica').fontSize(8);

  rows.forEach((row) => {
    if (y > doc.page.height - 60) {
      doc.addPage();
      y = 40;
    }
    columns.forEach((col, i) => {
      const val = row[col.key] ?? '';
      doc.text(String(val), 40 + i * colWidth, y, { width: colWidth - 4 });
    });
    y += 16;
  });

  doc.end();
});

export { buildPdf };
