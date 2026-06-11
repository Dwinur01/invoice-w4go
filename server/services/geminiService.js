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
    headers: { 'Content-Type': 'application/json' },
    timeout: 8000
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
}// Helper to generate mock/basic insights locally from database data
function getLocalInsights(invoiceData, summaryData) {
  const overdue = invoiceData.filter(inv => inv.status === 'overdue');
  const dueSoon = invoiceData.filter(inv => {
    if (inv.status !== 'sent') return false;
    const due = new Date(inv.dueDate);
    const diff = Math.ceil((due - new Date()) / (1000 * 60 * 60 * 24));
    return diff >= 0 && diff <= 3;
  });

  const insights = [];

  if (overdue.length > 0) {
    const totalOverdue = overdue.reduce((sum, inv) => sum + parseFloat(inv.total), 0);
    const oldest = overdue.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
    const daysLate = Math.ceil((new Date() - new Date(oldest.dueDate)) / (1000 * 60 * 60 * 24));
    insights.push({
      id: 'overdue-alert',
      type: 'danger',
      icon: '🔴',
      title: `${overdue.length} Invoice Sudah Overdue`,
      message: `${oldest.clientName} (Rp ${parseFloat(oldest.total).toLocaleString('id-ID')}) sudah ${daysLate} hari terlambat. Total piutang tertahan: Rp ${totalOverdue.toLocaleString('id-ID')}.`,
      action: { label: 'Kirim Reminder Sekarang', type: 'send_reminder', invoiceIds: overdue.map(i => i.id) },
      chatPrompt: `Ada ${overdue.length} invoice overdue dengan total Rp ${totalOverdue.toLocaleString('id-ID')}. Bantu saya buat strategi penagihan yang efektif.`
    });
  }

  if (dueSoon.length > 0) {
    const totalDueSoon = dueSoon.reduce((sum, inv) => sum + parseFloat(inv.total), 0);
    insights.push({
      id: 'due-soon-warning',
      type: 'warning',
      icon: '⏳',
      title: `${dueSoon.length} Invoice Jatuh Tempo dalam 3 Hari`,
      message: `${dueSoon.map(i => i.clientName).join(', ')} — total Rp ${totalDueSoon.toLocaleString('id-ID')} akan jatuh tempo segera. Kirim pengingat preventif sekarang.`,
      action: { label: 'Kirim Reminder Preventif', type: 'send_reminder', invoiceIds: dueSoon.map(i => i.id) },
      chatPrompt: `Ada ${dueSoon.length} invoice jatuh tempo dalam 3 hari. Apa yang sebaiknya saya lakukan?`
    });
  }

  if (insights.length === 0 && summaryData && summaryData.totalInvoices > 0) {
    insights.push({
      id: 'all-clear',
      type: 'success',
      icon: '✅',
      title: 'Keuangan Anda Sehat!',
      message: `Semua ${summaryData.totalInvoices} invoice terpantau aman. Tidak ada yang overdue atau mendekati jatuh tempo. Cash flow terjaga dengan baik.`,
      action: null,
      chatPrompt: 'Berikan saya ringkasan keuangan bulan ini.'
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: 'no-data',
      type: 'info',
      icon: '💡',
      title: 'Mulai Buat Invoice Pertama Anda',
      message: 'Belum ada data invoice untuk dianalisis. Buat invoice pertama Anda dan Agent AI akan mulai memantau keuangan Anda secara otomatis.',
      action: null,
      chatPrompt: 'Bagaimana cara membuat invoice yang baik untuk klien pertama saya?'
    });
  }

  return insights;
}

// 4. AI Proactive Agent Analysis
async function analyzeProactive(invoiceData, summaryData) {
  const today = new Date().toISOString().split('T')[0];

  // --- MOCK MODE (no API key) ---
  if (!API_KEY) {
    console.log('[Agent] Gemini API Key missing. Returning smart mock insights...');
    return getLocalInsights(invoiceData, summaryData);
  }

  // --- LIVE MODE (with Gemini API) ---
  const prompt = `
Anda adalah Finance AI Agent untuk sistem Invoice Web4Go.
Tugas Anda adalah SECARA PROAKTIF menganalisis data keuangan dan menghasilkan insight yang actionable.
Tanggal hari ini: ${today}

Data invoice yang perlu Anda analisis:
${JSON.stringify({ summary: summaryData, invoices: invoiceData }, null, 2)}

Hasilkan MAKSIMAL 3 insight PALING PENTING yang perlu diketahui user HARI INI.

Prioritas analisis (urutan kepentingan):
1. Invoice OVERDUE → siapa, berapa nominal, sudah berapa hari terlambat, rekomendasi tindakan
2. Invoice jatuh tempo dalam 3 hari ke depan → alert preventif dengan nama klien spesifik
3. Pola atau observasi menarik dari data (klien terbesar, cash flow prediction, dll.)
4. Jika tidak ada masalah → berikan insight positif atau saran optimisasi

PENTING:
- Sebutkan nama klien dan nominal SPESIFIK dari data — jangan generik
- Gunakan Bahasa Indonesia yang profesional namun mudah dipahami
- Setiap insight HARUS berbasis data nyata yang diberikan
- Jika tidak ada data sama sekali, buat 1 insight berupa panduan memulai

Kembalikan HANYA JSON array dengan format berikut (tanpa markdown, tanpa keterangan tambahan):
[
  {
    "id": "unique-id-string",
    "type": "danger|warning|info|success",
    "icon": "emoji",
    "title": "Judul singkat (maks 50 karakter)",
    "message": "Penjelasan detail dengan data spesifik (maks 150 karakter)",
    "action": {
      "label": "Teks tombol aksi",
      "type": "send_reminder",
      "invoiceIds": [array of invoice IDs]
    },
    "chatPrompt": "Pertanyaan yang langsung dikirim ke AI Chat jika user klik Diskusikan"
  }
]
Catatan: "action" boleh null jika tidak ada aksi yang relevan.
  `;

  try {
    const contents = [{ parts: [{ text: prompt }] }];
    const responseText = await callGemini(contents, true);
    const parsed = JSON.parse(responseText);
    return Array.isArray(parsed) ? parsed : parsed.insights || [];
  } catch (err) {
    console.error('[Agent] Gemini proactive analysis failed, falling back to mock:', err.message);
    return getLocalInsights(invoiceData, summaryData);
  }
}

module.exports = {
  generateInvoice,
  extractInvoice,
  chat,
  analyzeProactive
};
