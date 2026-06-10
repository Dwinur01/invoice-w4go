import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const BlockchainVerify = () => {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!invoiceNumber.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    try {
      // Direct call (no JWT auth header needed as verification is public)
      const res = await axios.get(`${apiUrl}/blockchain/verify/${invoiceNumber.trim()}`);
      if (res.data.success) {
        setResult(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invoice tidak ditemukan atau terjadi kesalahan server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-background d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', width: '100vw', padding: '20px' }}>
      <div className="card shadow-lg border-0 p-4 auth-card" style={{ width: '550px', borderRadius: '16px' }}>
        <div className="card-body">
          <div className="mb-3">
            <Link to="/login" className="text-decoration-none small">← Kembali ke Halaman Login</Link>
          </div>
          
          <div className="text-center mb-4">
            <span className="fs-1">⛓️</span>
            <h3 className="fw-bold mt-2 text-primary-gradient">Verifikasi Invoice Somnia</h3>
            <p className="text-muted small">Validasi keaslian dokumen invoice Anda secara real-time langsung terhadap database hash Somnia Network.</p>
          </div>

          <form onSubmit={handleVerify} className="mb-4">
            <div className="input-group input-group-lg">
              <input
                type="text"
                className="form-control"
                placeholder="Masukkan Nomor Invoice (misal: INV-2025-0045)"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-success text-white px-4" disabled={loading}>
                {loading ? 'Memverifikasi...' : 'Verifikasi'}
              </button>
            </div>
          </form>

          {error && <div className="alert alert-danger py-2 small" role="alert">{error}</div>}

          {/* Verification Results */}
          {result && (
            <div className={`card border-0 p-4 rounded-4 ${result.valid ? 'bg-success-subtle border border-success border-opacity-20' : 'bg-danger-subtle border border-danger border-opacity-20'}`}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <span className="fs-3">{result.valid ? '✅' : '❌'}</span>
                <h5 className={`fw-bold m-0 ${result.valid ? 'text-success' : 'text-danger'}`}>
                  {result.valid ? 'Invoice VALID & Terverifikasi' : 'Invoice TIDAK VALID / Palsu'}
                </h5>
              </div>

              <p className="small text-dark mb-4">
                {result.message}
              </p>

              {result.valid && (
                <div className="small text-muted d-flex flex-column gap-2" style={{ fontSize: '11px' }}>
                  <div className="d-flex justify-content-between border-bottom pb-1">
                    <span>Block Number:</span>
                    <strong className="text-dark">{result.blockNumber}</strong>
                  </div>
                  <div className="d-flex justify-content-between border-bottom pb-1">
                    <span>Waktu Catat:</span>
                    <strong className="text-dark">{new Date(result.recordedAt).toLocaleString('id-ID')}</strong>
                  </div>
                  <div className="d-flex flex-column gap-1">
                    <span>Transaksi Hash (Somnia Network):</span>
                    <code className="text-dark bg-white p-2 rounded border text-break">{result.txHash}</code>
                  </div>
                  <div className="mt-3 text-center">
                    <a href={result.explorerUrl} target="_blank" rel="noreferrer" className="btn btn-xs btn-outline-success px-4 rounded-pill">
                      Lihat di Explorer ↗
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlockchainVerify;
