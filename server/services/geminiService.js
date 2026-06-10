const axios = require('axios');
const pdfParse = require('pdf-parse');

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = 'gemini-1.5-flash';

// Helper: Make HTTP request to Google Gemini API
async function callGemini(contents, jsonMode = false) {
  if (!API_KEY) {
    throw new Error('Gemini API key is not configured.');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;
  
  const payload = {
    contents,
    generationConfig: jsonMode ? { responseMimeType: 'application/json' } : {}
  };

  const response = await axios.post(url, payload, {
    headers: { 'Content-Type': 'application/json' }
  });

  try {
    const textResult = response.data.candidates[0].content.parts[0].text;
    return textResult;
  } catch (err) {
    throw new Error('Invalid response structure from Gemini API');
  }
}

// 1. AI Generate Invoice
async function generateInvoice(projectName, clientInfo = '', description = '') {
  if (!API_KEY) {
    console.log('Gemini API Key missing. Returning mock invoice generation...');
    // Return high-quality mock invoice structure
    return {
      items: [
        { description: `Development of ${projectName || 'Digital Project'} - Core Modules`, quantity: 1, unitPrice: 7500000 },
        { description: `UI/UX Designing & Prototyping`, quantity: 1, unitPrice: 2500000 },
        { description: `Somnia Blockchain Smart Contract Integration`, quantity: 1, unitPrice: 4000000 }
      ],
      notes: "Terima kasih atas kerja sama Anda. Silakan bayar dalam waktu 14 hari.",
      paymentTerms: "Transfer Bank ke Rekening Web4Go"
    };
  }

  const prompt = `
    Anda adalah asisten finance digital cerdas. Buatkan draft invoice profesional untuk proyek "${projectName}".
    Informasi Klien: ${clientInfo || 'Tidak ditentukan'}
    Deskripsi Tambahan: ${description || 'Pembuatan website / aplikasi digital'}
    
    Format response harus valid JSON dengan struktur berikut:
    {
      "items": [
        { "description": "Deskripsi pekerjaan", "quantity": 1, "unitPrice": 5000000 }
      ],
      "notes": "Catatan tambahan invoice",
      "paymentTerms": "Ketentuan pembayaran"
    }
    Keluarkan harga dalam Rupiah (nominal realistis berkisar Rp 1.000.000 s.d Rp 20.000.000).
  `;

  const contents = [{ parts: [{ text: prompt }] }];
  const responseText = await callGemini(contents, true);
  return JSON.parse(responseText);
}

// 2. AI Extract Invoice from File
async function extractInvoice(fileBuffer, mimeType) {
  let textContent = '';
  
  if (!API_KEY) {
    console.log('Gemini API Key missing. Returning mock invoice extraction...');
    return {
      clientName: "PT Global Indo",
      clientEmail: "finance@globalindo.com",
      invoiceNumber: "INV-" + new Date().getFullYear() + "-999",
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14*24*60*60*1000).toISOString().split('T')[0],
      items: [
        { description: "Development Service MVP", quantity: 1, unitPrice: 12500000, amount: 12500000 }
      ],
      subtotal: 12500000,
      taxAmount: 1375000,
      total: 13875000,
      notes: "Ekstraksi dokumen mockup (Fallback mode)"
    };
  }

  if (mimeType === 'application/pdf') {
    try {
      const parsed = await pdfParse(fileBuffer);
      textContent = parsed.text;
    } catch (err) {
      console.warn('PDF parsing failed, sending buffer directly to Gemini if possible...', err.message);
    }
  }

  let contents;
  if (textContent) {
    const prompt = `
      Ekstrak data invoice dari teks dokumen berikut ini dan kembalikan dalam format JSON terstruktur.
      Teks Invoice:
      \"\"\"
      ${textContent}
      \"\"\"
      
      Struktur JSON output wajib:
      {
        "clientName": "Nama Perusahaan Klien",
        "clientEmail": "email@klien.com",
        "invoiceNumber": "Nomor Invoice",
        "issueDate": "YYYY-MM-DD",
        "dueDate": "YYYY-MM-DD",
        "items": [
          { "description": "Layanan/item", "quantity": 1, "unitPrice": 1000000 }
        ],
        "notes": "Catatan/Ketentuan jika ada"
      }
    `;
    contents = [{ parts: [{ text: prompt }] }];
  } else {
    // Multimodal input for images
    contents = [{
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: fileBuffer.toString('base64')
          }
        },
        {
          text: `Ekstrak data dari gambar invoice ini. Kembalikan data dalam format JSON terstruktur dengan format:
          {
            "clientName": "Nama Klien",
            "clientEmail": "email@klien.com",
            "invoiceNumber": "Nomor Invoice",
            "issueDate": "YYYY-MM-DD",
            "dueDate": "YYYY-MM-DD",
            "items": [
              { "description": "Item", "quantity": 1, "unitPrice": 1000000 }
            ],
            "notes": "Catatan"
          }`
        }
      ]
    }];
  }

  const responseText = await callGemini(contents, true);
  return JSON.parse(responseText);
}

// 3. AI Chat Assistant
async function chat(message, history = [], contextData = {}) {
  if (!API_KEY) {
    console.log('Gemini API Key missing. Returning mock chat reply...');
    const lower = message.toLowerCase();
    
    const summary = contextData.summary || {
      totalInvoices: 0,
      overdueInvoices: 0,
      paidInvoices: 0,
      sentInvoices: 0,
      draftInvoices: 0,
      totalClientsCount: 0
    };
    const unpaidList = contextData.unpaidInvoicesList || [];
    
    if (summary.totalInvoices === 0) {
      return "Halo! Saat ini tidak ada invoice yang terdaftar di database Anda. Silakan buat invoice baru terlebih dahulu agar saya dapat membantu Anda menganalisis data keuangan.";
    }
    
    if (lower.includes('overdue') || lower.includes('telat') || lower.includes('jatuh tempo')) {
      if (summary.overdueInvoices === 0) {
        return "Bagus sekali! Saat ini tidak ada invoice yang berstatus **Overdue (Terlambat)** di database Anda. Semua tagihan Anda terpantau aman.";
      }
      
      const overdueList = unpaidList.filter(inv => inv.status === 'overdue');
      let response = `Saat ini ada **${summary.overdueInvoices} invoice yang berstatus Overdue (Terlambat)**:\n`;
      if (overdueList.length > 0) {
        overdueList.forEach((inv, i) => {
          response += `${i + 1}. **${inv.invoiceNumber}** — ${inv.clientName} (Rp ${inv.total.toLocaleString('id-ID')}, jatuh tempo ${inv.dueDate})\n`;
        });
      } else {
        response += `(Detail list tidak tersedia, tapi tercatat ada ${summary.overdueInvoices} invoice di ringkasan database).\n`;
      }
      const totalOverdueAmount = overdueList.reduce((acc, inv) => acc + inv.total, 0);
      if (totalOverdueAmount > 0) {
        response += `Total piutang tertunda: **Rp ${totalOverdueAmount.toLocaleString('id-ID')}**. `;
      }
      response += `Anda dapat menggunakan fitur email reminder untuk menagih klien.`;
      return response;
      
    } else if (lower.includes('pendapatan') || lower.includes('keuangan') || lower.includes('total') || lower.includes('rekap') || lower.includes('ringkasan')) {
      let response = `Berdasarkan data keuangan Anda saat ini:\n`;
      response += `- Total Invoice: **${summary.totalInvoices}**\n`;
      response += `- Invoice Lunas (**Paid**): **${summary.paidInvoices}**\n`;
      response += `- Invoice Terkirim (**Sent**): **${summary.sentInvoices}**\n`;
      response += `- Invoice Terlambat (**Overdue**): **${summary.overdueInvoices}**\n`;
      response += `- Total Klien Terdaftar: **${summary.totalClientsCount}**`;
      return response;
    }
    
    return "Halo! Saya asisten pintar keuangan Web4Go. Saya dapat membantu Anda menelusuri data invoice, melacak tagihan tertunda (overdue), dan menganalisis ringkasan finansial perusahaan Anda. Ketik pertanyaan Anda!";
  }

  const systemContext = `
    Anda adalah Asisten Finance Cerdas untuk Web4Go (perusahaan pembuat website dan produk digital).
    Jawab pertanyaan user dalam Bahasa Indonesia yang profesional dan ramah.
    
    Berikut adalah data ringkasan real-time dari database sistem saat ini sebagai konteks Anda:
    ${JSON.stringify(contextData)}
    
    PENTING: Hanya jawab pertanyaan berdasarkan konteks di atas. Jangan mengarang data.
  `;

  // Map history to Gemini format
  const contents = [];
  contents.push({ role: 'user', parts: [{ text: systemContext }] });
  
  history.forEach(item => {
    contents.push({
      role: item.sender === 'user' ? 'user' : 'model',
      parts: [{ text: item.text }]
    });
  });
  
  contents.push({ role: 'user', parts: [{ text: message }] });

  return await callGemini(contents, false);
}

module.exports = {
  generateInvoice,
  extractInvoice,
  chat
};
