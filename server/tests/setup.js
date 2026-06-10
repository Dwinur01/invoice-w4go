/**
 * Test Setup — Konfigurasi environment sebelum semua test berjalan.
 * Menggunakan SQLite in-memory agar tidak memodifikasi database development.
 */

// Set NODE_ENV ke 'test' agar database.js menggunakan SQLite in-memory
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_testing_only';
process.env.JWT_EXPIRES_IN = '1h';

// Matikan log yang tidak perlu selama testing
// (server tetap bisa dijalankan, tapi console log lebih bersih)
