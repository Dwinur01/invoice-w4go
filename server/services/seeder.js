const { User, Client, Invoice, InvoiceItem } = require('../models');

async function seedDemoData() {
  try {
    console.log('Checking if demo data needs to be seeded...');
    
    // 1. Check/Create Demo User
    let demoUser = await User.findOne({ where: { email: 'demo@web4go.id' } });
    if (!demoUser) {
      console.log('Seeding demo user...');
      demoUser = await User.create({
        name: 'Demo Admin',
        email: 'demo@web4go.id',
        password: 'password123', // hooks in User.js will hash this
        role: 'admin',
        isActive: true
      });
      console.log('Demo user seeded successfully.');
    } else {
      console.log('Demo user already exists.');
    }

    // 2. Check/Create Demo Clients
    let clientCount = await Client.count({ where: { userId: demoUser.id } });
    let client1, client2;
    if (clientCount === 0) {
      console.log('Seeding demo clients...');
      client1 = await Client.create({
        userId: demoUser.id,
        companyName: 'PT Tech Solusindo',
        picName: 'Budi Santoso',
        email: 'budi@techsolusindo.com',
        phone: '08123456789',
        address: 'Sudirman Central Business District, Jakarta Selatan, DKI Jakarta'
      });

      client2 = await Client.create({
        userId: demoUser.id,
        companyName: 'CV Creative Studio',
        picName: 'Siti Aminah',
        email: 'siti@creativestudio.com',
        phone: '08198765432',
        address: 'Jl. Dago No. 102, Bandung, Jawa Barat'
      });
      console.log('Demo clients seeded successfully.');
    } else {
      console.log('Demo clients already exist.');
      client1 = await Client.findOne({ where: { userId: demoUser.id, companyName: 'PT Tech Solusindo' } });
      client2 = await Client.findOne({ where: { userId: demoUser.id, companyName: 'CV Creative Studio' } });
    }

    // 3. Check/Create Demo Invoices
    let invoiceCount = await Invoice.count({ where: { userId: demoUser.id } });
    if (invoiceCount === 0 && client1 && client2) {
      console.log('Seeding demo invoices...');
      
      // Invoice 1: Paid Invoice
      const inv1 = await Invoice.create({
        invoiceNumber: 'INV-2026-001',
        userId: demoUser.id,
        clientId: client1.id,
        clientName: client1.companyName,
        clientEmail: client1.email,
        issueDate: '2026-05-01',
        dueDate: '2026-05-31',
        subtotal: 10000000.00,
        taxRate: 11.00,
        taxAmount: 1100000.00,
        total: 11100000.00,
        status: 'paid',
        notes: 'Terima kasih atas kerja samanya. Pembayaran telah diterima lunas.',
        paidAt: new Date('2026-05-25T10:00:00Z')
      });
      await InvoiceItem.create({
        invoiceId: inv1.id,
        description: 'Pengembangan Aplikasi Web E-Commerce',
        quantity: 1.00,
        unitPrice: 10000000.00,
        amount: 10000000.00
      });

      // Invoice 2: Sent Invoice (Pending payment)
      const inv2 = await Invoice.create({
        invoiceNumber: 'INV-2026-002',
        userId: demoUser.id,
        clientId: client2.id,
        clientName: client2.companyName,
        clientEmail: client2.email,
        issueDate: '2026-06-01',
        dueDate: '2026-06-15',
        subtotal: 5000000.00,
        taxRate: 11.00,
        taxAmount: 550000.00,
        total: 5550000.00,
        status: 'sent',
        notes: 'Tagihan untuk desain UI/UX dan pengerjaan landing page tahap pertama.'
      });
      await InvoiceItem.create({
        invoiceId: inv2.id,
        description: 'Desain UI/UX & Pembuatan Landing Page',
        quantity: 1.00,
        unitPrice: 5000000.00,
        amount: 5000000.00
      });

      // Invoice 3: Overdue Invoice
      const inv3 = await Invoice.create({
        invoiceNumber: 'INV-2026-003',
        userId: demoUser.id,
        clientId: client1.id,
        clientName: client1.companyName,
        clientEmail: client1.email,
        issueDate: '2026-05-10',
        dueDate: '2026-05-25',
        subtotal: 15000000.00,
        taxRate: 11.00,
        taxAmount: 1650000.00,
        total: 16650000.00,
        status: 'overdue',
        notes: 'Harap segera melakukan pelunasan tagihan audit keamanan.'
      });
      await InvoiceItem.create({
        invoiceId: inv3.id,
        description: 'Audit Keamanan Sistem Informasi',
        quantity: 1.00,
        unitPrice: 15000000.00,
        amount: 15000000.00
      });

      console.log('Demo invoices seeded successfully.');
    } else {
      console.log('Demo invoices already exist.');
    }

  } catch (error) {
    console.error('Error seeding demo data:', error);
  }
}

module.exports = { seedDemoData };
