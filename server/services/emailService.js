const nodemailer = require('nodemailer');

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT || 587;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;

let transporter = null;

if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: parseInt(SMTP_PORT),
    secure: parseInt(SMTP_PORT) === 465, // True for 465, false for other ports
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });
  console.log('Nodemailer SMTP transporter configured.');
} else {
  console.log('SMTP credentials not configured. Nodemailer running in mock console mode.');
}

const formatRupiah = (val) => {
  return 'Rp ' + parseFloat(val).toLocaleString('id-ID');
};

async function sendInvoiceEmail(to, invoiceNumber, dueDate, total, pdfBuffer = null) {
  const subject = `Invoice Tagihan ${invoiceNumber} dari Web4Go`;
  const formattedTotal = formatRupiah(total);
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #1e3a8a; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px;">WEB4GO</h2>
      <p>Halo,</p>
      <p>Terima kasih atas kerja samanya. Kami telah menerbitkan invoice baru dengan rincian berikut:</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7; font-weight: bold; width: 150px;">Nomor Invoice</td>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7;">${invoiceNumber}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7; font-weight: bold;">Jatuh Tempo</td>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7; color: #b7791f; font-weight: bold;">${dueDate}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7; font-weight: bold;">Total Tagihan</td>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7; font-weight: bold; color: #1e3a8a;">${formattedTotal}</td>
        </tr>
      </table>
      <p>Tautan verifikasi keaslian dokumen Somnia Blockchain dapat diakses di portal kami.</p>
      <p>Detail selengkapnya telah kami lampirkan dalam format PDF pada email ini.</p>
      <br>
      <p style="color: #718096; font-size: 12px; border-top: 1px solid #e2e8f0; padding-top: 10px;">
        Web4Go Finance Team<br>
        Jl. Kemang Raya No. 45, Jakarta Selatan<br>
        finance@web4go.id
      </p>
    </div>
  `;

  if (transporter) {
    const mailOptions = {
      from: `"Web4Go Finance" <${SMTP_USER}>`,
      to,
      subject,
      html: htmlContent
    };

    if (pdfBuffer) {
      mailOptions.attachments = [
        {
          filename: `${invoiceNumber}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf'
        }
      ];
    }

    return await transporter.sendMail(mailOptions);
  } else {
    console.log('--- [MOCK EMAIL SENT] ---');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Total: ${formattedTotal}`);
    console.log(`Due Date: ${dueDate}`);
    console.log('-------------------------');
    return { mockSent: true, messageId: 'mock-id-' + Date.now() };
  }
}

async function sendReminderEmail(to, invoiceNumber, dueDate, total, type = 'due_soon') {
  const isOverdue = type === 'overdue';
  const subject = isOverdue 
    ? `⚠️ PERINGATAN: Invoice ${invoiceNumber} Telah Melewati Jatuh Tempo`
    : `Reminder: Tagihan Invoice ${invoiceNumber} Jatuh Tempo 3 Hari Lagi`;
    
  const formattedTotal = formatRupiah(total);
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: ${isOverdue ? '#dc2626' : '#92400e'}; border-bottom: 2px solid ${isOverdue ? '#dc2626' : '#92400e'}; padding-bottom: 10px;">
        ${isOverdue ? '⚠️ INVOICE OVERDUE' : '⏳ REMINDER PEMBAYARAN'}
      </h2>
      <p>Halo,</p>
      <p>
        ${isOverdue 
          ? `Kami menginformasikan bahwa pembayaran tagihan invoice <strong>${invoiceNumber}</strong> telah melewati tanggal jatuh tempo.`
          : `Kami mengingatkan Anda bahwa tanggal jatuh tempo untuk invoice <strong>${invoiceNumber}</strong> mendekati batas waktu.`}
      </p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7; font-weight: bold; width: 150px;">Nomor Invoice</td>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7;">${invoiceNumber}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7; font-weight: bold;">Jatuh Tempo</td>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7; color: ${isOverdue ? '#dc2626' : '#b7791f'}; font-weight: bold;">${dueDate}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7; font-weight: bold;">Total Tagihan</td>
          <td style="padding: 8px; border-bottom: 1px solid #edf2f7; font-weight: bold; color: #1e3a8a;">${formattedTotal}</td>
        </tr>
      </table>
      <p>Mohon segera lakukan transfer pembayaran untuk menjaga kelancaran kerja sama bisnis kita.</p>
      <br>
      <p style="color: #718096; font-size: 12px; border-top: 1px solid #e2e8f0; padding-top: 10px;">
        Web4Go Finance Team<br>
        finance@web4go.id
      </p>
    </div>
  `;

  if (transporter) {
    const mailOptions = {
      from: `"Web4Go Finance" <${SMTP_USER}>`,
      to,
      subject,
      html: htmlContent
    };
    return await transporter.sendMail(mailOptions);
  } else {
    console.log(`--- [MOCK REMINDER EMAIL SENT (${type})] ---`);
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Total: ${formattedTotal}`);
    console.log(`Due Date: ${dueDate}`);
    console.log('-------------------------------------------');
    return { mockSent: true, messageId: 'mock-reminder-id-' + Date.now() };
  }
}

module.exports = {
  sendInvoiceEmail,
  sendReminderEmail
};
