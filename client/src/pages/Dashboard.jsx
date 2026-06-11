import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AgentInsightPanel from '../components/AgentInsightPanel';

/* ── Animated Counter Hook ── */
const useCounter = (target, duration = 1200) => {
  const [value, setValue] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    if (!target) { setValue(0); return; }
    const start = performance.now();
    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return value;
};

/* ── Helpers ── */
const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 11) return '🌅 Selamat Pagi';
  if (h < 15) return '☀️ Selamat Siang';
  if (h < 18) return '🌤️ Selamat Sore';
  return '🌙 Selamat Malam';
};

const formatRupiah = (val) =>
  'Rp ' + parseFloat(val || 0).toLocaleString('id-ID');

const formatDateID = () =>
  new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const getStatusBadge = (status) => {
  const map = {
    paid:    { cls: 'badge-paid',    label: '✓ Paid' },
    sent:    { cls: 'badge-sent',    label: '⏳ Sent' },
    overdue: { cls: 'badge-overdue', label: '⚠ Overdue' },
  };
  const s = map[status] || { cls: 'badge-draft', label: '✦ Draft' };
  return <span className={`badge-premium ${s.cls}`}>{s.label}</span>;
};

/* ── Metric Card ── */
const MetricCard = ({ label, value, sub, icon, colorKey, delay }) => {
  const count = useCounter(value);
  return (
    <div
      className={`metric-card card-${colorKey} w-100`}
      style={{
        animationDelay: `${delay}s`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%', flex: 1 }}>
        <div style={{ flex: 1 }}>
          <div className="metric-label">{label}</div>
          <div className="metric-value">{count.toLocaleString('id-ID')}</div>
        </div>
        <div className={`metric-icon-wrap ${colorKey}`}>{icon}</div>
      </div>
      <div className="metric-sub" style={{ minHeight: '1.2em', marginTop: '8px' }}>
        {sub || '\u00a0'}
      </div>
    </div>
  );
};

/* ── Main Dashboard ── */
const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sumRes, invRes] = await Promise.all([
          api.get('/analytics/summary'),
          api.get('/invoices?limit=5'),
        ]);
        if (sumRes.data.success)  setSummary(sumRes.data.summary);
        if (invRes.data.success)  setRecentInvoices(invRes.data.invoices);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '70vh',
        gap: '16px',
      }}>
        <div style={{
          width: '48px',
          height: '48px',
          border: '3px solid var(--glass-border)',
          borderTop: '3px solid var(--accent-primary)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Memuat data dashboard…
        </span>
      </div>
    );
  }

  const metrics = [
    {
      label:    'TOTAL INVOICE',
      value:    summary?.totalInvoices || 0,
      icon:     '🧾',
      colorKey: 'blue',
      delay:    0.05,
    },
    {
      label:    'SUDAH DIBAYAR',
      value:    summary?.paidInvoicesCount || 0,
      sub:      formatRupiah(summary?.paidAmount),
      icon:     '✅',
      colorKey: 'green',
      delay:    0.12,
    },
    {
      label:    'MENUNGGU BAYAR',
      value:    summary?.sentInvoicesCount || 0,
      sub:      formatRupiah(summary?.pendingAmount),
      icon:     '⏳',
      colorKey: 'yellow',
      delay:    0.19,
    },
    {
      label:    'TERLAMBAT',
      value:    summary?.overdueInvoicesCount || 0,
      sub:      formatRupiah(summary?.overdueAmount),
      icon:     '🔴',
      colorKey: 'red',
      delay:    0.26,
    },
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>

      {/* ── Welcome Section ── */}
      <div className="welcome-section" style={{ marginBottom: '28px' }}>
        <div className="welcome-greeting">{getGreeting()}, {' '}
          <span className="gradient-text">Selamat Datang 👋</span>
        </div>
        <div className="welcome-date">{formatDateID()}</div>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.875rem',
          marginTop: '6px',
          maxWidth: '500px',
        }}>
          Kelola invoice digital perusahaan Anda dengan aman dan cepat menggunakan kecerdasan AI.
        </p>
      </div>

      {/* ── Metric Cards ── */}
      <div className="row g-3 mb-4">
        {metrics.map((m) => (
          <div key={m.label} className="col-6 col-md-3 d-flex">
            <MetricCard {...m} />
          </div>
        ))}
      </div>

      {/* ── Main Content ── */}
      <div className="row g-4">
        {/* Left: Recent Invoices Table */}
        <div className="col-lg-8">
          <div
            className="glass-card"
            style={{ padding: '24px', animation: 'fadeInUp 0.5s ease both', animationDelay: '0.3s' }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
            }}>
              <div>
                <h6 style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  margin: 0,
                }}>
                  Invoice Terbaru
                </h6>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  5 transaksi terakhir
                </span>
              </div>
              <Link
                to="/invoices"
                className="btn-detail"
                style={{ textDecoration: 'none' }}
              >
                Lihat Semua →
              </Link>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="table-premium" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>No. Invoice</th>
                    <th>Klien</th>
                    <th>Total</th>
                    <th>Jatuh Tempo</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        style={{
                          textAlign: 'center',
                          padding: '40px 16px',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📋</div>
                        Belum ada invoice. Buat yang pertama!
                      </td>
                    </tr>
                  ) : (
                    recentInvoices.map((inv, idx) => (
                      <tr key={inv.id} style={{ animationDelay: `${0.35 + idx * 0.07}s` }}>
                        <td className="table-invoice-num">{inv.invoiceNumber}</td>
                        <td style={{ color: 'var(--text-primary)' }}>{inv.clientName}</td>
                        <td className="table-amount">{formatRupiah(inv.total)}</td>
                        <td>{inv.dueDate}</td>
                        <td>{getStatusBadge(inv.status)}</td>
                        <td style={{ textAlign: 'right' }}>
                          <Link
                            to={`/invoices/${inv.id}`}
                            className="btn-detail"
                            style={{ textDecoration: 'none' }}
                          >
                            Detail
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Quick Actions + AI Panel */}
        <div className="col-lg-4">
          {/* Quick Actions */}
          <div
            className="quick-action-card"
            style={{ marginBottom: '20px', animation: 'fadeInUp 0.5s ease both', animationDelay: '0.35s' }}
          >
            <h6 style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 700,
              fontSize: '0.95rem',
              color: 'var(--text-primary)',
              marginBottom: '14px',
            }}>
              ⚡ Quick Actions
            </h6>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link
                to="/invoices/create"
                className="btn-premium btn-primary-grad"
                style={{ textDecoration: 'none', justifyContent: 'center' }}
              >
                ✨ Buat Invoice Baru (AI)
              </Link>
              <Link
                to="/clients"
                className="btn-premium btn-ghost"
                style={{ textDecoration: 'none', justifyContent: 'center' }}
              >
                👥 Kelola Klien
              </Link>
              <Link
                to="/ai-chat"
                className="btn-premium btn-ghost"
                style={{ textDecoration: 'none', justifyContent: 'center' }}
              >
                💬 Tanya AI Assistant
              </Link>
            </div>
          </div>

          {/* AI Insight Panel */}
          <div style={{ animation: 'fadeInUp 0.5s ease both', animationDelay: '0.45s' }}>
            <AgentInsightPanel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
