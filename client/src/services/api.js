import axios from 'axios';

// ─── Mock Database Helper (Stored in LocalStorage) ───

const getMockDB = () => {
  if (typeof window === 'undefined') return { user: {}, clients: [], invoices: [] };
  
  let db = localStorage.getItem('web4go_mock_db');
  if (!db) {
    // Seed default data
    const initialDB = {
      user: {
        name: 'Demo Admin',
        email: 'demo@web4go.id',
        role: 'admin',
        isActive: true
      },
      clients: [
        {
          id: 1,
          companyName: 'PT Tech Solusindo',
          picName: 'Budi Santoso',
          email: 'budi@techsolusindo.com',
          phone: '08123456789',
          address: 'Sudirman Central Business District, Jakarta Selatan, DKI Jakarta'
        },
        {
          id: 2,
          companyName: 'CV Creative Studio',
          picName: 'Siti Aminah',
          email: 'siti@creativestudio.com',
          phone: '08198765432',
          address: 'Jl. Dago No. 102, Bandung, Jawa Barat'
        }
      ],
      invoices: [
        {
          id: 1,
          invoiceNumber: 'INV-2026-001',
          clientId: 1,
          clientName: 'PT Tech Solusindo',
          clientEmail: 'budi@techsolusindo.com',
          issueDate: '2026-05-01',
          dueDate: '2026-05-31',
          subtotal: 10000000.00,
          taxRate: 11.00,
          taxAmount: 1100000.00,
          total: 11100000.00,
          status: 'paid',
          notes: 'Terima kasih atas kerja samanya. Pembayaran telah diterima lunas.',
          paidAt: '2026-05-25T10:00:00Z',
          onChain: true,
          items: [
            {
              description: 'Pengembangan Aplikasi Web E-Commerce',
              quantity: 1,
              unitPrice: 10000000.00,
              amount: 10000000.00
            }
          ]
        },
        {
          id: 2,
          invoiceNumber: 'INV-2026-002',
          clientId: 2,
          clientName: 'CV Creative Studio',
          clientEmail: 'siti@creativestudio.com',
          issueDate: '2026-06-01',
          dueDate: '2026-06-15',
          subtotal: 5000000.00,
          taxRate: 11.00,
          taxAmount: 550000.00,
          total: 5550000.00,
          status: 'sent',
          notes: 'Tagihan untuk desain UI/UX dan pengerjaan landing page tahap pertama.',
          onChain: false,
          items: [
            {
              description: 'Desain UI/UX & Pembuatan Landing Page',
              quantity: 1,
              unitPrice: 5000000.00,
              amount: 5000000.00
            }
          ]
        },
        {
          id: 3,
          invoiceNumber: 'INV-2026-003',
          clientId: 1,
          clientName: 'PT Tech Solusindo',
          clientEmail: 'budi@techsolusindo.com',
          issueDate: '2026-05-10',
          dueDate: '2026-05-25',
          subtotal: 15000000.00,
          taxRate: 11.00,
          taxAmount: 1650000.00,
          total: 16650000.00,
          status: 'overdue',
          notes: 'Harap segera melakukan pelunasan tagihan audit keamanan.',
          onChain: true,
          items: [
            {
              description: 'Audit Keamanan Sistem Informasi',
              quantity: 1,
              unitPrice: 15000000.00,
              amount: 15000000.00
            }
          ]
        }
      ]
    };
    localStorage.setItem('web4go_mock_db', JSON.stringify(initialDB));
    return initialDB;
  }
  return JSON.parse(db);
};

const saveMockDB = (data) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('web4go_mock_db', JSON.stringify(data));
  }
};

// ─── Environment Mock Check ───

const isMockMode = () => {
  if (typeof window === 'undefined') return false;
  const isVercelHost = window.location && window.location.hostname && (
    window.location.hostname.includes('vercel') ||
    window.location.hostname.includes('github.io') ||
    window.location.hostname.includes('stackblitz') ||
    window.location.hostname.includes('sandbox') ||
    window.location.hostname.includes('localhost') && import.meta.env.VITE_MOCK_MODE === 'true'
  );
  const envMock = import.meta.env.VITE_MOCK_MODE === 'true';
  return isVercelHost || envMock;
};

// ─── Client-side Mock Router Adapter ───

const mockAdapter = async (config) => {
  const method = config.method.toLowerCase();
  let path = config.url || '';
  
  // Extract path relative to /api
  if (path.startsWith('http://') || path.startsWith('https://')) {
    const match = path.match(/\/api(\/.*)/);
    if (match) {
      path = match[1];
    }
  } else if (path.startsWith('/api')) {
    path = path.slice(4);
  }
  
  // Strip query parameters
  const [cleanPath, queryString] = path.split('?');
  const params = new URLSearchParams(queryString || '');
  
  // Helper to construct success response
  const successResponse = (data, status = 200) => {
    return {
      data,
      status,
      statusText: 'OK',
      headers: {},
      config,
      request: {}
    };
  };
  
  // Helper to construct error response
  const errorResponse = (message, status = 400) => {
    const errorObj = {
      config,
      request: {},
      response: {
        data: { success: false, message },
        status,
        statusText: status === 401 ? 'Unauthorized' : 'Bad Request',
        headers: {}
      }
    };
    return Promise.reject(errorObj);
  };
  
  // Authentication header check helper
  const isAuthenticated = () => {
    const authHeader = config.headers?.Authorization || config.headers?.authorization;
    return authHeader === 'Bearer mock_token_123';
  };
  
  // Initialize and get Mock DB
  const db = getMockDB();
  
  // Delay wrapper to simulate server latency (300ms)
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // ─── Route Handlers ───
  
  // 1. POST /auth/login
  if (cleanPath === '/auth/login' && method === 'post') {
    const { email, password } = JSON.parse(config.data || '{}');
    if (email === 'demo@web4go.id' && password === 'password123') {
      // Set local storage token for simulated persistence
      localStorage.setItem('token', 'mock_token_123');
      return successResponse({
        success: true,
        token: 'mock_token_123',
        user: { ...db.user, email }
      });
    } else {
      return errorResponse('Email atau password salah', 401);
    }
  }
  
  // 2. GET /auth/profile
  if (cleanPath === '/auth/profile' && method === 'get') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    return successResponse({
      success: true,
      user: db.user
    });
  }
  
  // 3. PUT /auth/profile
  if (cleanPath === '/auth/profile' && method === 'put') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    const updates = JSON.parse(config.data || '{}');
    db.user = { ...db.user, ...updates };
    saveMockDB(db);
    return successResponse({
      success: true,
      message: 'Profil berhasil diperbarui',
      user: db.user
    });
  }
  
  // 4. GET /analytics/summary
  if (cleanPath === '/analytics/summary' && method === 'get') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    
    const totalInvoices = db.invoices.length;
    const paidInvoices = db.invoices.filter(i => i.status === 'paid');
    const sentInvoices = db.invoices.filter(i => i.status === 'sent');
    const overdueInvoices = db.invoices.filter(i => i.status === 'overdue');
    
    const paidAmount = paidInvoices.reduce((sum, i) => sum + parseFloat(i.total || 0), 0);
    const pendingAmount = sentInvoices.reduce((sum, i) => sum + parseFloat(i.total || 0), 0);
    const overdueAmount = overdueInvoices.reduce((sum, i) => sum + parseFloat(i.total || 0), 0);
    
    return successResponse({
      success: true,
      summary: {
        totalInvoices,
        paidInvoicesCount: paidInvoices.length,
        paidAmount,
        sentInvoicesCount: sentInvoices.length,
        pendingAmount,
        overdueInvoicesCount: overdueInvoices.length,
        overdueAmount
      }
    });
  }
  
  // 5. GET /invoices
  if (cleanPath === '/invoices' && method === 'get') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    const limit = parseInt(params.get('limit') || '0', 10);
    let invoicesList = [...db.invoices];
    
    // Sort by due date (ascending)
    invoicesList.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    
    if (limit > 0) {
      invoicesList = invoicesList.slice(0, limit);
    }
    
    return successResponse({
      success: true,
      invoices: invoicesList
    });
  }
  
  // 6. POST /invoices
  if (cleanPath === '/invoices' && method === 'post') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    const body = JSON.parse(config.data || '{}');
    
    // Calculate values
    const items = body.items || [];
    const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.quantity || 0) * parseFloat(item.unitPrice || 0)), 0);
    const taxRate = parseFloat(body.taxRate || 0);
    const taxAmount = parseFloat(((subtotal * taxRate) / 100).toFixed(2));
    const total = subtotal + taxAmount;
    
    const newInvoice = {
      id: db.invoices.length > 0 ? Math.max(...db.invoices.map(i => i.id)) + 1 : 1,
      invoiceNumber: body.invoiceNumber || `INV-${new Date().getFullYear()}-${String(db.invoices.length + 1).padStart(3, '0')}`,
      clientId: parseInt(body.clientId, 10),
      clientName: body.clientName || db.clients.find(c => c.id === parseInt(body.clientId, 10))?.companyName || 'Klien Tidak Dikenal',
      clientEmail: body.clientEmail || db.clients.find(c => c.id === parseInt(body.clientId, 10))?.email || '',
      issueDate: body.issueDate || new Date().toISOString().split('T')[0],
      dueDate: body.dueDate || new Date().toISOString().split('T')[0],
      subtotal,
      taxRate,
      taxAmount,
      total,
      status: body.status || 'draft',
      notes: body.notes || '',
      onChain: body.onChain || false,
      items
    };
    
    db.invoices.push(newInvoice);
    saveMockDB(db);
    
    return successResponse({
      success: true,
      message: 'Invoice berhasil dibuat',
      invoice: newInvoice
    });
  }
  
  // 7. GET /invoices/:id
  if (cleanPath.startsWith('/invoices/') && !cleanPath.endsWith('/edit') && method === 'get') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    const id = parseInt(cleanPath.split('/')[2], 10);
    const invoice = db.invoices.find(i => i.id === id);
    if (!invoice) return errorResponse('Invoice tidak ditemukan', 404);
    
    return successResponse({
      success: true,
      invoice
    });
  }
  
  // 8. PUT /invoices/:id
  if (cleanPath.startsWith('/invoices/') && method === 'put') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    const id = parseInt(cleanPath.split('/')[2], 10);
    const index = db.invoices.findIndex(i => i.id === id);
    if (index === -1) return errorResponse('Invoice tidak ditemukan', 404);
    
    const body = JSON.parse(config.data || '{}');
    const updatedInvoice = { ...db.invoices[index], ...body };
    
    // Recalculate if items changed
    if (body.items) {
      const items = body.items;
      const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.quantity || 0) * parseFloat(item.unitPrice || 0)), 0);
      const taxRate = parseFloat(body.taxRate || updatedInvoice.taxRate || 0);
      const taxAmount = parseFloat(((subtotal * taxRate) / 100).toFixed(2));
      updatedInvoice.subtotal = subtotal;
      updatedInvoice.taxAmount = taxAmount;
      updatedInvoice.total = subtotal + taxAmount;
    }
    
    db.invoices[index] = updatedInvoice;
    saveMockDB(db);
    
    return successResponse({
      success: true,
      message: 'Invoice berhasil diperbarui',
      invoice: updatedInvoice
    });
  }
  
  // 9. DELETE /invoices/:id
  if (cleanPath.startsWith('/invoices/') && method === 'delete') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    const id = parseInt(cleanPath.split('/')[2], 10);
    const index = db.invoices.findIndex(i => i.id === id);
    if (index === -1) return errorResponse('Invoice tidak ditemukan', 404);
    
    db.invoices.splice(index, 1);
    saveMockDB(db);
    
    return successResponse({
      success: true,
      message: 'Invoice berhasil dihapus'
    });
  }
  
  // 10. GET /clients
  if (cleanPath === '/clients' && method === 'get') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    return successResponse({
      success: true,
      clients: db.clients
    });
  }
  
  // 11. POST /clients
  if (cleanPath === '/clients' && method === 'post') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    const body = JSON.parse(config.data || '{}');
    
    const newClient = {
      id: db.clients.length > 0 ? Math.max(...db.clients.map(c => c.id)) + 1 : 1,
      companyName: body.companyName,
      picName: body.picName || '',
      email: body.email,
      phone: body.phone || '',
      address: body.address || ''
    };
    
    db.clients.push(newClient);
    saveMockDB(db);
    
    return successResponse({
      success: true,
      message: 'Klien berhasil ditambahkan',
      client: newClient
    });
  }
  
  // 12. GET /agent/insights
  if (cleanPath === '/agent/insights' && method === 'get') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    
    const overdue = db.invoices.filter(inv => inv.status === 'overdue');
    const dueSoon = db.invoices.filter(inv => {
      if (inv.status !== 'sent') return false;
      const due = new Date(inv.dueDate);
      const diff = Math.ceil((due - new Date()) / (1000 * 60 * 60 * 24));
      return diff >= 0 && diff <= 3;
    });

    const insights = [];

    if (overdue.length > 0) {
      const totalOverdue = overdue.reduce((sum, inv) => sum + parseFloat(inv.total), 0);
      const oldest = overdue.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
      const daysLate = Math.ceil((new Date() - new Date(oldest.dueDate)) / (1000 * 60 * 60 * 24)) || 5;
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

    if (insights.length === 0 && db.invoices.length > 0) {
      insights.push({
        id: 'all-clear',
        type: 'success',
        icon: '✅',
        title: 'Keuangan Anda Sehat!',
        message: `Semua ${db.invoices.length} invoice terpantau aman. Tidak ada yang overdue atau mendekati jatuh tempo. Cash flow terjaga dengan baik.`,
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
    
    return successResponse({
      success: true,
      insights
    });
  }
  
  // 13. POST /agent/remind
  if (cleanPath === '/agent/remind' && method === 'post') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    const { invoiceIds } = JSON.parse(config.data || '{}');
    return successResponse({
      success: true,
      message: `Reminder tercatat untuk ${invoiceIds?.length || 0} klien (mode demo)`,
      smtpConfigured: false
    });
  }
  
  // 14. POST /ai/chat
  if (cleanPath === '/ai/chat' && method === 'post') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    const { message } = JSON.parse(config.data || '{}');
    const msg = message.toLowerCase();
    
    let reply = 'Halo! Saya asisten virtual keuangan Web4Go. Saya dapat membantu Anda menelusuri data invoice, melacak tagihan tertunda (overdue), dan menganalisis ringkasan finansial perusahaan Anda.';
    
    if (msg.includes('overdue') || msg.includes('telat') || msg.includes('jatuh tempo')) {
      const overdue = db.invoices.filter(i => i.status === 'overdue');
      if (overdue.length === 0) {
        reply = 'Bagus sekali! Saat ini tidak ada invoice yang berstatus **Overdue (Terlambat)** di database Anda. Semua tagihan Anda terpantau aman.';
      } else {
        reply = `Saat ini ada **${overdue.length} invoice yang berstatus Overdue (Terlambat)**:\n\n`;
        overdue.forEach((inv, i) => {
          reply += `${i + 1}. **${inv.invoiceNumber}** — ${inv.clientName} (Rp ${parseFloat(inv.total).toLocaleString('id-ID')}, jatuh tempo ${inv.dueDate})\n`;
        });
        const totalOverdue = overdue.reduce((sum, inv) => sum + parseFloat(inv.total), 0);
        reply += `\nTotal piutang tertunda: **Rp ${totalOverdue.toLocaleString('id-ID')}**. Anda dapat mengirimkan email reminder untuk menagih klien ini secara proaktif.`;
      }
    } else if (msg.includes('pendapatan') || msg.includes('keuangan') || msg.includes('total') || msg.includes('rekap') || msg.includes('ringkasan') || msg.includes('laporan')) {
      const totalAmount = db.invoices.reduce((sum, inv) => sum + parseFloat(inv.total), 0);
      const paidAmount = db.invoices.filter(i => i.status === 'paid').reduce((sum, inv) => sum + parseFloat(inv.total), 0);
      const pendingAmount = db.invoices.filter(i => i.status === 'sent').reduce((sum, inv) => sum + parseFloat(inv.total), 0);
      
      reply = `Berikut adalah ringkasan keuangan berdasarkan database simulasi Anda:\n\n` +
              `- **Total Invoice:** ${db.invoices.length} unit (akumulasi: Rp ${totalAmount.toLocaleString('id-ID')})\n` +
              `- **Sudah Lunas (Paid):** ${db.invoices.filter(i => i.status === 'paid').length} unit (Rp ${paidAmount.toLocaleString('id-ID')})\n` +
              `- **Menunggu Bayar (Sent):** ${db.invoices.filter(i => i.status === 'sent').length} unit (Rp ${pendingAmount.toLocaleString('id-ID')})\n` +
              `- **Terlambat (Overdue):** ${db.invoices.filter(i => i.status === 'overdue').length} unit\n` +
              `- **Total Klien Aktif:** ${db.clients.length} perusahaan\n\n` +
              `Cash flow saat ini terkendali dengan baik, namun pastikan untuk menindaklanjuti invoice yang terlambat agar modal kerja tetap lancar.`;
    }
    
    return successResponse({
      success: true,
      reply
    });
  }
  
  // 15. POST /ai/generate-invoice
  if (cleanPath === '/ai/generate-invoice' && method === 'post') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    const { projectName } = JSON.parse(config.data || '{}');
    
    return successResponse({
      success: true,
      items: [
        { description: `Development of ${projectName || 'Digital Project'} - Core Modules`, quantity: 1, unitPrice: 7500000 },
        { description: `UI/UX Designing & Prototyping`, quantity: 1, unitPrice: 2500000 },
        { description: `Smart Contract Integration (Somnia Network)`, quantity: 1, unitPrice: 4000000 }
      ],
      notes: "Terima kasih atas kerja sama Anda. Silakan bayar dalam waktu 14 hari.",
      paymentTerms: "Transfer Bank ke Rekening Web4Go"
    });
  }
  
  // 16. POST /ai/extract-invoice
  if (cleanPath === '/ai/extract-invoice' && method === 'post') {
    if (!isAuthenticated()) return errorResponse('Otorisasi ditolak, token tidak ada', 401);
    
    return successResponse({
      success: true,
      extractedData: {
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
        notes: "Ekstraksi dokumen mockup (Client-Side Fallback Mode)"
      }
    });
  }
  
  // 17. GET /blockchain/verify/:invoiceNumber
  if (cleanPath.startsWith('/blockchain/verify/') && method === 'get') {
    const invNum = decodeURIComponent(cleanPath.split('/')[3] || '');
    const invoice = db.invoices.find(i => i.invoiceNumber.toLowerCase() === invNum.toLowerCase());
    
    if (invoice) {
      return successResponse({
        success: true,
        valid: true,
        message: `Invoice ${invNum} VALID & Terverifikasi di Somnia Blockchain.`,
        txHash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join(''),
        blockNumber: Math.floor(Math.random() * 100000) + 700000,
        recordedAt: invoice.paidAt || new Date().toISOString(),
        explorerUrl: 'https://shannon-explorer.somnia.network/tx/mock'
      });
    } else {
      return errorResponse('Invoice tidak ditemukan di database hash Somnia Network.', 404);
    }
  }
  
  // Default fallback for unhandled mocked route
  return errorResponse(`Endpoint ${cleanPath} (${method}) tidak disupport di Mock Mode`, 404);
};

// ─── Setup API client with conditional Mock Adapter ───

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Configure Adapter interceptor dynamically
api.defaults.adapter = (config) => {
  if (isMockMode()) {
    console.log(`[API MOCK] Intercepted request: ${config.method.toUpperCase()} ${config.url}`);
    return mockAdapter(config);
  }
  // Otherwise fall back to Axios default adapter
  const adapter = axios.defaults.adapter;
  return adapter(config);
};

// Request interceptor: attach auth token if it exists
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
