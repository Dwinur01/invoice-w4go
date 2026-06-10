import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Email dan password wajib diisi');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      alert('Login Berhasil! Selamat datang kembali.');
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-background d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', width: '100vw' }}>
      <div className="card shadow-lg border-0 p-4 auth-card" style={{ width: '400px', borderRadius: '16px' }}>
        <div className="card-body">
          <div className="text-center mb-4">
            <span className="fs-1">💼</span>
            <h2 className="fw-bold mt-2 text-primary-gradient">Invoice Agent</h2>
            <p className="text-muted">Web4Go Finance Portal</p>
          </div>
          
          {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Email Perusahaan</label>
              <input
                type="email"
                className="form-control form-control-lg"
                placeholder="nama@web4go.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="mb-4">
              <label className="form-label small fw-semibold">Password</label>
              <div className="input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control form-control-lg"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary d-flex align-items-center justify-content-center px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a8.09 8.09 0 0 0-2.812.49L3.5 1.5A.5.5 0 0 0 3 1.5v13a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 0-1H4.359l.79-.79a8.1 8.1 0 0 0 8.21.028zm-2.274-2.274c-.454.454-1.096.762-1.785.762a2.5 2.5 0 0 1-2.5-2.5c0-.689.308-1.331.762-1.785l3.523 3.523z"/>
                      <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z"/>
                      <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-100 active-gradient border-0 text-white rounded-3 py-2.5"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Masuk...
                </>
              ) : (
                'Masuk ke Dashboard →'
              )}
            </button>
          </form>

          <div className="alert alert-info py-2 px-3 mt-3 text-start small border-0" style={{ borderRadius: '12px', background: 'rgba(13, 202, 240, 0.1)' }}>
            <div className="fw-bold text-info mb-1">🔑 Akun Demo Testing:</div>
            <div className="d-flex justify-content-between">
              <span>Email:</span>
              <code className="text-dark fw-semibold">demo@web4go.id</code>
            </div>
            <div className="d-flex justify-content-between">
              <span>Password:</span>
              <code className="text-dark fw-semibold">password123</code>
            </div>
          </div>

          <div className="text-center mt-3">
            <p className="small text-muted mb-1">
              Belum punya akun? <Link to="/register" className="text-decoration-none fw-semibold">Daftar sekarang</Link>
            </p>
            <p className="small m-0">
              <Link to="/blockchain/verify" className="text-success text-decoration-none fw-semibold">
                ⛓️ Verifikasi Keaslian Invoice
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
