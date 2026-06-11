import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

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

    try {
      const res = await api.get(`/blockchain/verify/${invoiceNumber.trim()}`);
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
    <div className="login-page d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', width: '100vw', padding: '20px' }}>
      {/* Aurora background */}
      <div className="login-aurora" />

      <div className="glass-card p-4 shadow-lg" style={{ width: '550px', position: 'relative', zIndex: 1, padding: '32px !important' }}>
        <div>
          <div className="mb-4">
            <Link to="/dashboard" style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none', fontSize: '0.85rem' }}>
              ← Kembali ke Dashboard
            </Link>
          </div>
          
          <div className="text-center mb-4">
            <span style={{ fontSize: '3rem' }}>⛓️</span>
            <h3 className="gradient-text-glow" style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, marginTop: '12px' }}>
              Verifikasi Invoice
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '6px' }}>
              Validasi keaslian dokumen invoice Anda secara real-time langsung terhadap database hash Somnia Network.
            </p>
          </div>

          <form onSubmit={handleVerify} className="mb-4">
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                className="input-dark"
                placeholder="Masukkan Nomor Invoice (misal: INV-2026-001)"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                required
                style={{ flex: 1, padding: '12px 16px' }}
              />
              <button 
                type="submit" 
                className="btn-premium btn-primary-grad" 
                disabled={loading}
                style={{ padding: '0 24px', flexShrink: 0 }}
              >
                {loading ? 'Memverifikasi...' : 'Verifikasi'}
              </button>
            </div>
          </form>

          {error && (
            <div className="error-alert" style={{ fontSize: '0.82rem', marginBottom: '20px' }}>
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Verification Results */}
          {result && (
            <div 
              style={{
                background: result.valid 
                  ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(16, 185, 129, 0.04) 100%)'
                  : 'linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(239, 68, 68, 0.04) 100%)',
                border: result.valid 
                  ? '1px solid rgba(16, 185, 129, 0.35)'
                  : '1px solid rgba(239, 68, 68, 0.35)',
                borderRadius: '12px',
                padding: '20px',
                marginTop: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <span style={{ fontSize: '24px' }}>{result.valid ? '✅' : '❌'}</span>
                <h5 style={{ 
                  margin: 0, 
                  fontWeight: 700, 
                  color: result.valid ? '#68d391' : '#ff8a8a',
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.05rem',
                }}>
                  {result.valid ? 'Invoice VALID & Terverifikasi' : 'Invoice TIDAK VALID / Palsu'}
                </h5>
              </div>

              <p style={{ fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.5, marginBottom: '16px' }}>
                {result.message}
              </p>

              {result.valid && (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
                    <span>Block Number:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{result.blockNumber}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
                    <span>Waktu Catat:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{new Date(result.recordedAt).toLocaleString('id-ID')}</strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span>Transaksi Hash (Somnia Network):</span>
                    <code style={{ 
                      color: 'var(--accent-glow)', 
                      background: 'rgba(0, 0, 0, 0.25)', 
                      padding: '10px', 
                      borderRadius: '8px', 
                      border: '1px solid var(--glass-border)', 
                      fontSize: '0.75rem',
                      wordBreak: 'break-all'
                    }}>{result.txHash}</code>
                  </div>
                  <div style={{ marginTop: '16px', textAlign: 'center' }}>
                    <a 
                      href={result.explorerUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="btn-premium btn-ghost"
                      style={{ textDecoration: 'none', display: 'inline-flex', padding: '6px 20px', fontSize: '0.8rem' }}
                    >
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
