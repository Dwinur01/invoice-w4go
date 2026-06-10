import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [summaryRes, invoicesRes] = await Promise.all([
          api.get('/analytics/summary'),
          api.get('/invoices?limit=5')
        ]);
        
        if (summaryRes.data.success) {
          setSummary(summaryRes.data.summary);
        }
        if (invoicesRes.data.success) {
          setRecentInvoices(invoicesRes.data.invoices);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatRupiah = (val) => {
    return 'Rp ' + parseFloat(val || 0).toLocaleString('id-ID');
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'paid':
        return <span className="badge bg-success-subtle text-success py-1.5 px-3 rounded-pill">Paid</span>;
      case 'sent':
        return <span className="badge bg-warning-subtle text-warning py-1.5 px-3 rounded-pill">Sent</span>;
      case 'overdue':
        return <span className="badge bg-danger-subtle text-danger py-1.5 px-3 rounded-pill">Overdue</span>;
      default:
        return <span className="badge bg-secondary-subtle text-secondary py-1.5 px-3 rounded-pill">Draft</span>;
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      {/* Welcome banner */}
      <div className="mb-4">
        <h3 className="fw-bold">Selamat Datang 👋</h3>
        <p className="text-muted">Kelola invoice digital perusahaan Anda dengan aman dan cepat menggunakan kecerdasan AI.</p>
      </div>

      {/* Metrics Row */}
      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm metric-card p-3 rounded-4 bg-light-blue h-100">
            <div className="d-flex justify-content-between align-items-center h-100">
              <div>
                <span className="text-muted small fw-bold">TOTAL INVOICE</span>
                <h2 className="fw-bold mt-1 text-primary">{summary?.totalInvoices || 0}</h2>
              </div>
              <span className="fs-1">🧾</span>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm metric-card p-3 rounded-4 bg-light-green h-100">
            <div className="d-flex justify-content-between align-items-center h-100">
              <div>
                <span className="text-muted small fw-bold">SUDAH DIBAYAR</span>
                <h2 className="fw-bold mt-1 text-success">{summary?.paidInvoicesCount || 0}</h2>
                <span className="small text-muted">{formatRupiah(summary?.paidAmount)}</span>
              </div>
              <span className="fs-1">✅</span>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm metric-card p-3 rounded-4 bg-light-yellow h-100">
            <div className="d-flex justify-content-between align-items-center h-100">
              <div>
                <span className="text-muted small fw-bold">MENUNGGU PEMBAYARAN</span>
                <h2 className="fw-bold mt-1 text-warning">{summary?.sentInvoicesCount || 0}</h2>
                <span className="small text-muted">{formatRupiah(summary?.pendingAmount)}</span>
              </div>
              <span className="fs-1">⏳</span>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm metric-card p-3 rounded-4 bg-light-red h-100">
            <div className="d-flex justify-content-between align-items-center h-100">
              <div>
                <span className="text-muted small fw-bold">TERLAMBAT (OVERDUE)</span>
                <h2 className="fw-bold mt-1 text-danger">{summary?.overdueInvoicesCount || 0}</h2>
                <span className="small text-muted">{formatRupiah(summary?.overdueAmount)}</span>
              </div>
              <span className="fs-1">🔴</span>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Left Side: Recent Invoices */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold m-0">Invoicing Terbaru</h5>
              <Link to="/invoices" className="btn btn-sm btn-outline-primary rounded-pill px-3">Lihat Semua →</Link>
            </div>
            
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>No. Invoice</th>
                    <th>Nama Klien</th>
                    <th>Total Tagihan</th>
                    <th>Jatuh Tempo</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">Belum ada invoice. Buat yang pertama!</td>
                    </tr>
                  ) : (
                    recentInvoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="fw-bold text-primary">{inv.invoiceNumber}</td>
                        <td>{inv.clientName}</td>
                        <td className="fw-bold">{formatRupiah(inv.total)}</td>
                        <td>{inv.dueDate}</td>
                        <td>{getStatusBadge(inv.status)}</td>
                        <td>
                          <Link to={`/invoices/${inv.id}`} className="btn btn-sm btn-light border rounded-pill px-3">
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

        {/* Right Side: Quick Action & Blockchain Status */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-dark text-white active-gradient">
            <h5 className="fw-bold mb-3">Quick Actions</h5>
            <div className="d-grid gap-2">
              <Link to="/invoices/create" className="btn btn-light fw-bold py-2.5 rounded-3 d-flex align-items-center justify-content-center gap-2">
                <span>✨</span> Buat Invoice Baru (AI)
              </Link>
              <Link to="/clients" className="btn btn-outline-light py-2.5 rounded-3 d-flex align-items-center justify-content-center gap-2">
                <span>👥</span> Kelola Klien
              </Link>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-3">Keamanan Blockchain</h5>
            <p className="text-muted small">Semua invoice berstatus lunas dapat diarsipkan di jaringan **Somnia Network** secara permanen sehingga tidak dapat dipalsukan dan diubah nilainya.</p>
            <hr />
            <div className="d-flex justify-content-between align-items-center">
              <span className="small fw-semibold">Jaringan Blockchain</span>
              <span className="badge bg-success-subtle text-success rounded-pill py-1 px-3">EVM Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
