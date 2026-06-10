# 🧾 Invoice Agent

### AI-Powered Invoice Management System with Blockchain Verification

[![Node.js](https://img.shields.io/badge/Node.js-v20-green)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-v18-blue)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-orange)](https://www.mysql.com/)
[![Somnia](https://img.shields.io/badge/Somnia-Testnet-teal)](https://somnia.network/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](https://opensource.org/licenses/MIT)

> Built for Somnia Agentathon 2025 by Web4Go

Invoice Agent adalah platform manajemen invoice berbasis AI yang menggunakan Google Gemini untuk otomatisasi pembuatan invoice dan Somnia Blockchain untuk audit trail yang immutable dan transparan.

## ✨ Fitur Utama

- 🤖 **AI Invoice Generator** — Generate invoice dalam < 2 menit dengan Gemini AI
- 📤 **Smart Extraction** — Upload PDF/gambar invoice, AI ekstrak datanya otomatis
- 💬 **AI Chat Assistant** — Tanya data invoice dalam Bahasa Indonesia
- 📊 **Real-time Dashboard** — Monitor semua invoice dan status pembayaran
- 🔔 **Auto Reminder** — Email reminder otomatis H-3 sebelum jatuh tempo
- ⛓️ **Blockchain Verified** — Hash invoice tersimpan di Somnia Network
- 📄 **PDF Export** — Download invoice PDF profesional kapan saja
- 📈 **Analytics** — Laporan keuangan visual real-time

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 18 + Bootstrap 5 |
| Backend | Node.js 20 + Express.js |
| Database | MySQL 8.0 + Sequelize ORM |
| AI Engine | Google Gemini API (gemini-1.5-pro) |
| Blockchain | Somnia Network + Ethers.js v6 |
| PDF | PDF-lib |
| Email | Nodemailer + Node-cron |

## 🚀 Quick Start

### Prerequisites
- Node.js v20+
- MySQL 8.0
- Google Gemini API Key
- MetaMask wallet dengan STT (Somnia Testnet)

### Installation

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
# Edit kedua file .env dengan konfigurasi kamu

# 4. Setup database
cd server
npx sequelize-cli db:create
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all

# 5. Deploy smart contract (opsional untuk blockchain feature)
npx hardhat compile
npx hardhat run scripts/deploy.js --network somnia

# 6. Jalankan development server
# Terminal 1 (backend):
cd server && npm run dev
# Terminal 2 (frontend):
cd client && npm run dev
# Buka browser: http://localhost:5173
```

## ⚙️ Environment Variables

### server/.env
```env
PORT=5000
DB_HOST=localhost
DB_NAME=invoice_agent_db
DB_USER=root
DB_PASS=your_password
JWT_SECRET=your_super_secret_key_min_32_chars
GEMINI_API_KEY=your_gemini_api_key
SOMNIA_RPC_URL=https://dream-rpc.somnia.network
SOMNIA_PRIVATE_KEY=0xYOUR_WALLET_PRIVATE_KEY
CONTRACT_ADDRESS=0xDEPLOYED_CONTRACT_ADDRESS
SMTP_HOST=smtp.gmail.com
SMTP_USER=your@gmail.com
SMTP_PASS=your_app_password
```

### client/.env
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOMNIA_CHAIN_ID=50312
VITE_SOMNIA_RPC_URL=https://dream-rpc.somnia.network
```

## 📡 API Documentation

Import Postman collection: `A_invoice-agent.postman_collection.json` yang ada di root direktori untuk menguji endpoint API secara langsung.

## 🏗️ Project Structure

```
invoice-w4go/
├── client/          # React.js frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── context/
└── server/          # Node.js backend
    ├── contracts/   # Solidity smart contracts (Hardhat)
    ├── controllers/
    ├── services/
    ├── models/
    ├── routes/
    ├── migrations/
    └── jobs/
```

## 🤝 Contributing

1. Fork repository ini
2. Buat feature branch: `git checkout -b feature/NamaFitur`
3. Commit: `git commit -m 'feat: tambah fitur X'`
4. Push: `git push origin feature/NamaFitur`
5. Buat Pull Request

## 📄 License

MIT License — lihat file LICENSE untuk detail.

## 🙏 Acknowledgments

- Google Gemini AI untuk kemampuan AI yang luar biasa
- Somnia Network untuk blockchain infrastructure
- Web4Go team untuk visi dan eksekusi

---
Built with ❤️ by Web4Go | Somnia Agentathon 2025
