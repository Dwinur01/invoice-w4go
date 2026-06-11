import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(''); // Empty means 'All'
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/invoices?status=${status}&search=${search}&page=${page}&limit=10`);
      if (res.data.success) {
        setInvoices(res.data.invoices);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      console.error('Error fetching invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [status, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchInvoices();
  };

  const handleDelete = async (id, number) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus invoice draft ${number}?`)) return;
    try {
      const res = await api.delete(`/invoices/${id}`);
      if (res.data.success) {
        alert('Invoice berhasil dihapus');
        fetchInvoices();
      }
    } catch (err) {
      alert('Gagal menghapus: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDownloadPDF = async (id, number) => {
    try {
      const response = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `${number}.pdf`;
      link.click();
    } catch (err) {
      alert('Gagal men-download PDF invoice: ' + err.message);
    }
  };

  const formatRupiah = (val) => {
    return 'Rp ' + parseFloat(val).toLocaleString('id-ID');
  };

  const getStatusBadge = (status) => {
    const map = {
      paid:    { cls: 'badge-paid',    label: '✓ Paid' },
      sent:    { cls: 'badge-sent',    label: '⏳ Sent' },
      overdue: { cls: 'badge-overdue', label: '⚠ Overdue' },
    };
    const s = map[status] || { cls: 'badge-draft', label: '✦ Draft' };
    return <span className={`badge-premium ${s.cls}`}>{s.label}</span>;
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            Daftar Invoice
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0, marginTop: '4px' }}>
            Kelola dan pantau seluruh tagihan pembayaran Web4Go di sini.
          </p>
        </div>
        <Link 
          to="/invoices/create" 
          className="btn-premium btn-primary-grad" 
          style={{ textDecoration: 'none', display: 'inline-flex', padding: '10px 24px', fontSize: '0.875rem' }}
        >
          ✨ Buat Invoice Baru
        </Link>
      </div>

      {/* Filter & Search Panel */}
      <div 
        className="glass-card" 
        style={{ padding: '20px', marginBottom: '24px', animation: 'fadeInUp 0.5s ease both' }}
      >
        {/* Status filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px' }}>
          {[
            { value: '', label: 'Semua' },
            { value: 'draft', label: 'Draft' },
            { value: 'sent', label: 'Sent' },
            { value: 'paid', label: 'Paid' },
            { value: 'overdue', label: 'Overdue' }
          ].map(opt => (
            <button
              key={opt.value}
              className={`btn-premium ${status === opt.value ? 'btn-primary-grad' : 'btn-ghost'}`}
              style={{ padding: '6px 18px', fontSize: '0.8rem' }}
              onClick={() => { setStatus(opt.value); setPage(1); }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', width: '100%' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
            <input
              type="text"
              className="input-dark"
              placeholder="Cari nomor invoice atau nama klien..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: '44px', paddingRight: '16px', height: '42px' }}
            />
          </div>
          <button 
            type="submit" 
            className="btn-premium btn-primary-grad"
            style={{ height: '42px', padding: '0 24px' }}
          >
            Cari Invoice
          </button>
        </form>
      </div>

      {/* Table Panel */}
      <div 
        className="glass-card" 
        style={{ padding: '24px', animation: 'fadeInUp 0.5s ease both', animationDelay: '0.1s' }}
      >
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '3px solid var(--glass-border)',
              borderTop: '3px solid var(--accent-primary)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }} />
          </div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table className="table-premium" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>No. Invoice</th>
                    <th>Nama Klien</th>
                    <th>Tanggal Terbit</th>
                    <th>Jatuh Tempo</th>
                    <th>Total Tagihan</th>
                    <th>Status</th>
                    <th>Blockchain</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📋</div>
                        Tidak ada data invoice ditemukan.
                      </td>
                    </tr>
                  ) : (
                    invoices.map((inv, idx) => (
                      <tr key={inv.id} style={{ animationDelay: `${0.15 + idx * 0.05}s` }}>
                        <td className="table-invoice-num">{inv.invoiceNumber}</td>
                        <td style={{ color: 'var(--text-primary)' }}>{inv.clientName}</td>
                        <td>{inv.issueDate}</td>
                        <td className={inv.status === 'overdue' ? 'text-danger fw-bold' : ''}>{inv.dueDate}</td>
                        <td className="table-amount">{formatRupiah(inv.total)}</td>
                        <td>{getStatusBadge(inv.status)}</td>
                        <td>
                          {inv.onChain ? (
                            <span className="badge-premium badge-paid">⛓️ On-Chain</span>
                          ) : (
                            <span className="badge-premium badge-draft">Off-Chain</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            <Link 
                              to={`/invoices/${inv.id}`} 
                              className="btn-detail"
                              style={{ textDecoration: 'none' }}
                            >
                              Detail
                            </Link>
                            
                            {inv.status === 'draft' && (
                              <>
                                <Link 
                                  to={`/invoices/${inv.id}/edit`} 
                                  className="btn-detail"
                                  style={{ textDecoration: 'none', color: 'var(--accent-glow)' }}
                                >
                                  Edit
                                </Link>
                                <button
                                  className="btn-detail"
                                  style={{ color: 'var(--danger)', cursor: 'pointer', background: 'none', border: 'none' }}
                                  onClick={() => handleDelete(inv.id, inv.invoiceNumber)}
                                >
                                  Hapus
                                </button>
                              </>
                            )}
                            
                            {inv.status !== 'draft' && (
                              <button
                                className="btn-detail"
                                style={{ color: 'var(--accent-primary)', cursor: 'pointer', background: 'none', border: 'none' }}
                                onClick={() => handleDownloadPDF(inv.id, inv.invoiceNumber)}
                              >
                                PDF
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '24px', gap: '6px' }}>
                <button 
                  className="btn-premium btn-ghost" 
                  disabled={page === 1}
                  style={{ padding: '6px 14px', fontSize: '0.75rem' }}
                  onClick={() => setPage(page - 1)}
                >
                  Sebelumnya
                </button>
                
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    className={`btn-premium ${page === i + 1 ? 'btn-primary-grad' : 'btn-ghost'}`}
                    style={{ padding: '6px 12px', fontSize: '0.75rem', minWidth: '32px' }}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                
                <button 
                  className="btn-premium btn-ghost" 
                  disabled={page === totalPages}
                  style={{ padding: '6px 14px', fontSize: '0.75rem' }}
                  onClick={() => setPage(page + 1)}
                >
                  Selanjutnya
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default InvoiceList;
