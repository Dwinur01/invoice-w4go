# 🧾 Invoice Agent

### AI-Powered Invoice Management System with Blockchain Verification & Premium UI/UX

[![Node.js](https://img.shields.io/badge/Node.js-v20-green)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-v18-blue)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-orange)](https://www.mysql.com/)
[![Somnia](https://img.shields.io/badge/Somnia-Testnet-teal)](https://somnia.network/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](https://opensource.org/licenses/MIT)

> Built for Somnia Agentathon 2025 by Web4Go

**Invoice Agent** adalah platform manajemen invoice digital berbasis AI yang menggunakan Google Gemini untuk otomatisasi pembuatan invoice dan **Somnia Network Blockchain** untuk pencatatan audit trail yang immutable (anti-tamper). Proyek ini telah diredesain secara visual dengan tema **Premium Dark Mode Glassmorphism** yang modern dan interaktif, serta dilengkapi dengan fitur **Client-Side Mock Mode** untuk mempermudah pameran/demo UI secara instan di Vercel tanpa perlu mendeploy backend.

---

## ✨ Fitur Utama & Pembaruan

- 🎨 **Premium UI/UX Redesign** — Antarmuka modern bertema gelap (*deep navy aurora*), berbalut efek *glassmorphism*, transisi halus, serta *sidebar drawer* yang responsif.
- 🤖 **Proactive AI Agent Insights** — Panel asisten pintar yang otomatis menganalisis status piutang, keterlambatan bayar, dan cash flow untuk memberikan saran penagihan yang *actionable*.
- 📴 **Client-Side Mock Mode (Vercel-Ready)** — Secara otomatis mendeteksi jika dijalankan di Vercel atau environment sandbox lainnya, mengaktifkan simulasi backend penuh menggunakan `localStorage` browser sehingga aplikasi web 100% interaktif secara mandiri tanpa database fisik.
- 💬 **AI Chat Assistant** — Asisten keuangan virtual yang ramah untuk menanyakan ringkasan status tagihan, klien, dan prediksi arus kas.
- ⛓️ **Somnia Blockchain Verification** — Halaman publik verifikasi keaslian dokumen invoice berdasarkan pencatatan transaksi hash di Somnia Network.
- 📤 **Smart PDF/Image Extraction** — Ekstraksi dokumen invoice fisik secara otomatis menggunakan model Gemini Multimodal.
- 🧾 **AI Invoice Generator** — Membuat draf invoice lengkap (deskripsi, unit price, tax, notes) dalam hitungan detik berdasarkan perintah teks biasa.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 18 + custom CSS tokens (Glassmorphism & Auroras) |
| Backend | Node.js 20 + Express.js |
| Database | SQLite (Local Fallback) / MySQL 8.0 + Sequelize ORM |
| AI Engine | Google Gemini API (gemini-1.5-flash) |
| Blockchain | Somnia Shannon Testnet + Ethers.js v6 |
| Email | Nodemailer (dengan SMTP Mock Fallback untuk demo) |

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js v20+
- MySQL 8.0 (Opsional, backend otomatis dialihkan ke SQLite jika MySQL tidak aktif)
- Google Gemini API Key
- MetaMask wallet (STT Somnia Testnet)

### Langkah Instalasi
```bash
# 1. Clone repository
git clone https://github.com/Dwinur01/invoice-w4go.git
cd invoice-w4go

# 2. Install dependencies
cd server && npm install
cd ../client && npm install

# 3. Setup environment variables
cp server/.env.example server/.env
cp client/.env.example client/.env
# Isi variabel env (seperti GEMINI_API_KEY) di file .env masing-masing
```

### Menjalankan Aplikasi Secara Lokal
1. **Jalankan Backend Server:**
   ```bash
   cd server
   npm run dev
   ```
   *Backend secara otomatis akan mensinkronisasikan SQLite database dan menyematkan akun demo berikut:*
   * **Email:** `demo@web4go.id`
   * **Password:** `password123`

2. **Jalankan Frontend Client:**
   ```bash
   cd client
   npm run dev
   ```
   Aplikasi dapat diakses di browser melalui: [http://localhost:5173](http://localhost:5173)

---

## 🚀 Panduan Deploy Frontend ke Vercel

Anda dapat memamerkan atau mendemokan aplikasi UI ini secara instan di Vercel **hanya** dengan mendeploy folder `client`.

### Konfigurasi Deploy Vercel:
1. Hubungkan repositori GitHub Anda ke akun Vercel.
2. Tambahkan project baru dan pilih folder **`client`** sebagai root directory.
3. Gunakan preset **Vite**, dengan build command `npm run build` dan output directory `dist`.
4. Klik **Deploy**.
5. Sistem akan membaca berkas `vercel.json` dan secara otomatis mengaktifkan **Mock Mode**. Anda dapat langsung login menggunakan akun demo (`demo@web4go.id` / `password123`) untuk menguji seluruh fitur secara offline/localStorage.

---

## ⚙️ Environment Variables

### server/.env
```env
PORT=5000
DB_HOST=localhost
DB_NAME=invoice_agent_db
DB_USER=root
DB_PASS=your_password
JWT_SECRET=web4go_invoice_agent_super_secret_key_2025
GEMINI_API_KEY=your_gemini_api_key
SOMNIA_RPC_URL=https://dream-rpc.somnia.network
SOMNIA_PRIVATE_KEY=0xYOUR_WALLET_PRIVATE_KEY
CONTRACT_ADDRESS=0xDEPLOYED_CONTRACT_ADDRESS
```

### client/.env
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOMNIA_CHAIN_ID=50312
VITE_SOMNIA_RPC_URL=https://dream-rpc.somnia.network
```

---

## 🏗️ Project Structure

```
invoice-w4go/
├── client/          # React.js frontend (Vite)
│   ├── src/
│   │   ├── components/  # Navbars, Sidebar, Agent Insight Panel
│   │   ├── pages/       # Dashboard, Invoice CRUD, Chat AI, Verify
│   │   ├── services/    # api.js (dengan Local Mock Adapter)
│   │   └── context/     # AuthContext
│   └── vercel.json      # Routing rewrite Vercel
└── server/          # Node.js backend
    ├── controllers/
    ├── services/        # geminiService, emailService
    ├── models/          # Sequelize models (SQLite/MySQL)
    ├── routes/          # API Route definitions
    └── index.js         # Entry point server
```

---
Built with ❤️ by Web4Go | Somnia Agentathon 2025
