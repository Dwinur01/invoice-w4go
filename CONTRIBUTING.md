# Panduan Kontribusi (Contributing Guidelines)

Terima kasih telah tertarik untuk berkontribusi pada proyek **Invoice Agent**! Dokumen ini menjelaskan panduan dan proses kontribusi agar berjalan lancar dan teratur.

## Cara Berkontribusi

### 1. Melaporkan Bug atau Masalah (Issues)
Jika Anda menemukan bug, kendala keamanan, atau memiliki saran fitur baru:
- Periksa halaman **Issues** di GitHub terlebih dahulu untuk memastikan masalah tersebut belum dilaporkan sebelumnya.
- Jika belum ada, buat Issue baru dengan format yang jelas:
  - Deskripsi masalah secara mendetail.
  - Langkah-langkah untuk mereproduksi bug.
  - Tangkapan layar (jika ada).
  - Lingkungan pengembangan yang digunakan (versi Node.js, sistem operasi, browser).

### 2. Mengirimkan Pull Request (PR)
Jika Anda ingin memperbaiki kode atau menambahkan fitur baru, silakan ikuti alur kerja berikut:

1. **Fork** repositori ini ke akun GitHub Anda.
2. Buat branch baru untuk fitur atau perbaikan Anda:
   ```bash
   git checkout -b feature/NamaFitur
   # atau untuk perbaikan bug
   git checkout -b bugfix/NamaPerbaikan
   ```
3. Lakukan perubahan kode Anda. Pastikan:
   - Kode bersih dan mudah dibaca.
   - Menghindari modifikasi yang tidak diperlukan pada berkas konfigurasi bawaan.
   - Jalankan pengujian backend menggunakan `npm test` di folder `server` sebelum melakukan commit.
4. Lakukan commit pada perubahan Anda dengan pesan commit yang deskriptif (mengikuti standar [Conventional Commits](https://www.conventionalcommits.org/)):
   ```bash
   git commit -m "feat: tambah integrasi pembayaran otomatis"
   ```
5. Push branch tersebut ke repositori fork Anda:
   ```bash
   git push origin feature/NamaFitur
   ```
6. Buka repositori asli di GitHub dan buat **Pull Request** ke branch `main`.

## Alur Kerja Pengembangan (Workflow)

Aplikasi terdiri dari backend dan frontend terpisah:
- **Backend**: Node.js & Express.js di folder `/server`
- **Frontend**: React & Vite di folder `/client`

Ikuti petunjuk di `README.md` untuk menjalankan environment pengembangan secara lokal.

## Lisensi
Dengan berkontribusi pada proyek ini, Anda menyetujui bahwa kontribusi Anda akan dilisensikan di bawah Lisensi MIT proyek ini.
