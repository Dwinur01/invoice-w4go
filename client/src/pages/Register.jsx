import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: '🧾',
    title: 'Invoice Cerdas dengan AI',
    desc: 'Generate invoice profesional hanya dengan input minimal.',
  },
  {
    icon: '⛓️',
    title: 'Verifikasi Blockchain',
    desc: 'Setiap invoice tercatat di Somnia Testnet, anti-tamper.',
  },
  {
    icon: '📊',
    title: 'Analitik Real-time',
    desc: 'Pantau cashflow, piutang, dan tren keuangan secara langsung.',
  },
];

const EyeOpen = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z"/>
    <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
  </svg>
);

const EyeOff = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7.029 7.029 0 0 0 2.79-.588zM5.21 3.088A7.028 7.028 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474z"/>
    <path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12z"/>
  </svg>
);

const Register = () => {
  const [name, setName]                       = useState('');
  const [email, setEmail]                     = useState('');
  const [password, setPassword]               = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword]       = useState(false);
  const [showConfirmPassword, setShowConfirm] = useState(false);
  const [error, setError]                     = useState('');
  const [loading, setLoading]                 = useState(false);

  const { register } = useAuth();
  const navigate     = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('Semua kolom wajib diisi');
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok');
      return;
    }

    if (!window.confirm('Apakah Anda yakin data pendaftaran sudah benar?')) {
      return;
    }

    setLoading(true);
    const result = await register(name, email, password, confirmPassword);
    setLoading(false);

    if (result.success) {
      alert('Registrasi Berhasil! Selamat datang di Invoice Agent.');
      navigate('/dashboard');
    } else {
      setError(result.message || 'Pendaftaran gagal. Silakan coba lagi.');
    }
  };

  return (
    <div className="login-page">
      {/* Aurora animated background */}
      <div className="login-aurora" />

      {/* ── Brand Panel (desktop only) ── */}
      <div className="login-brand-panel d-none d-lg-flex">
        <div>
          <span className="login-brand-logo">🧾</span>

          <h1 className="login-brand-title">
            <span className="gradient-text-glow">Daftar Akun</span>
            <br />
            <span style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '1.6rem' }}>
              Invoice Agent
            </span>
          </h1>

          <p className="login-brand-sub">
            Buat akun staf baru untuk mengelola keuangan perusahaan Anda secara cerdas, otomatis, dan transparan menggunakan teknologi blockchain Somnia.
          </p>

          {/* Feature list */}
          <div>
            {FEATURES.map((f, idx) => (
              <div
                key={f.title}
                className="login-feature-item"
                style={{ animationDelay: `${0.2 + idx * 0.15}s` }}
              >
                <div className="login-feature-icon">{f.icon}</div>
                <div>
                  <div style={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '2px',
                  }}>
                    {f.title}
                  </div>
                  <div className="login-feature-text">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Decorative bottom badge */}
          <div style={{ marginTop: '40px', display: 'flex', gap: '10px' }}>
            <div className="network-indicator">
              <div className="network-dot" />
              <span>Somnia Testnet Live</span>
            </div>
            <div className="gemini-badge">✨ Powered by Gemini</div>
          </div>
        </div>
      </div>

      {/* ── Form Panel ── */}
      <div className="login-form-panel">
        {/* Mobile logo */}
        <div className="d-lg-none" style={{ textAlign: 'center', marginBottom: '28px' }}>
          <span style={{ fontSize: '2.5rem' }}>🧾</span>
          <h2 className="gradient-text-glow" style={{
            fontFamily: 'var(--font-heading)',
            fontWeight: 800,
            fontSize: '1.6rem',
            marginTop: '6px',
          }}>
            Invoice Agent
          </h2>
        </div>

        <div className="login-form-title gradient-text">Pendaftaran Staf</div>
        <div className="login-form-sub">Buat akun staf baru Web4Go untuk memulai.</div>

        {/* Error message */}
        {error && (
          <div className="error-alert">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Name */}
          <div className="login-form-group">
            <label className="input-label" htmlFor="name">Nama Lengkap</label>
            <input
              id="name"
              type="text"
              className="input-dark"
              placeholder="Reza Finance"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Email */}
          <div className="login-form-group">
            <label className="input-label" htmlFor="email">Email Perusahaan</label>
            <input
              id="email"
              type="email"
              className="input-dark"
              placeholder="nama@web4go.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className="login-form-group">
            <label className="input-label" htmlFor="password">Password</label>
            <div className="input-group-dark">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="input-dark"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                className="input-addon"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? <EyeOff /> : <EyeOpen />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="login-form-group">
            <label className="input-label" htmlFor="confirmPassword">Konfirmasi Password</label>
            <div className="input-group-dark">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                className="input-dark"
                placeholder="Ulangi password Anda"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                className="input-addon"
                onClick={() => setShowConfirm(!showConfirmPassword)}
                aria-label={showConfirmPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showConfirmPassword ? <EyeOff /> : <EyeOpen />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn-premium btn-primary-grad"
            disabled={loading}
            style={{ width: '100%', marginTop: '16px', padding: '13px 20px', fontSize: '0.95rem' }}
          >
            {loading ? (
              <>
                <div className="spinner-ring" />
                <span>Mendaftar...</span>
              </>
            ) : (
              'Daftar & Masuk ke Dashboard →'
            )}
          </button>
        </form>

        {/* Footer links */}
        <div style={{ textAlign: 'center', marginTop: '28px' }}>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
            Sudah memiliki akun staf?{' '}
            <Link
              to="/login"
              style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none' }}
            >
              Masuk di sini
            </Link>
          </p>
          <Link
            to="/blockchain/verify"
            style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600, textDecoration: 'none' }}
          >
            ⛓️ Verifikasi Keaslian Invoice
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
