import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import BlockchainBadge from '../components/BlockchainBadge';

const InvoiceDetail = () => {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchInvoice = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/invoices/${id}`);
      if (res.data.success) {
        setInvoice(res.data.invoice);
      }
    } catch (err) {
      console.error('Error fetching invoice details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const handleUpdateStatus = async (newStatus) => {
    let confirmMsg = `Ubah status invoice ke ${newStatus.toUpperCase()}?`;
    if (newStatus === 'paid') {
      confirmMsg = 'Konfirmasi Pembayaran: Apakah dana sudah masuk ke rekening Anda? Setelah status diubah menjadi PAID, status tidak dapat diubah kembali.';
    }
    
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await api.put(`/invoices/${id}/status`, { status: newStatus });
      if (res.data.success) {
        alert('Status invoice berhasil diubah');
        fetchInvoice();
      }
    } catch (err) {
      alert('Gagal mengubah status: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const response = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `${invoice.invoiceNumber}.pdf`;
      link.click();
    } catch (err) {
      alert('Gagal men-download PDF: ' + err.message);
    }
  };

  const formatRupiah = (val) => {
    return 'Rp ' + parseFloat(val || 0).toLocaleString('id-ID');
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

  if (loading) {
    return (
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
    );
  }

  if (!invoice) {
    return (
      <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
        <div className="error-alert" style={{ marginBottom: '20px' }}>
          <span>⚠️</span>
          <span>Invoice tidak ditemukan atau Anda tidak memiliki akses.</span>
        </div>
        <Link to="/invoices" className="btn-premium btn-primary-grad" style={{ textDecoration: 'none', display: 'inline-flex', padding: '8px 24px' }}>
          Kembali ke Daftar Invoice
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Back navigation */}
      <div style={{ marginBottom: '18px' }}>
        <Link to="/invoices" style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none', fontSize: '0.85rem' }}>
          ← Kembali ke daftar invoice
        </Link>
      </div>

      {/* Main Details Card */}
      <div 
        className="glass-card" 
        style={{ padding: '28px', marginBottom: '24px', animation: 'fadeInUp 0.5s ease both' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Nomor Invoice</span>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--accent-glow)', margin: 0, marginTop: '4px' }}>
              {invoice.invoiceNumber}
            </h3>
          </div>
          
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button className="btn-premium btn-ghost" style={{ padding: '8px 20px', fontSize: '0.85rem' }} onClick={handleDownloadPDF}>
              📄 Download PDF
            </button>
            
            {invoice.status === 'draft' && (
              <>
                <Link to={`/invoices/${invoice.id}/edit`} className="btn-premium btn-ghost" style={{ textDecoration: 'none', padding: '8px 20px', fontSize: '0.85rem' }}>
                  ✏️ Edit Invoice
                </Link>
                <button className="btn-premium btn-primary-grad" style={{ padding: '8px 24px', fontSize: '0.85rem' }} onClick={() => handleUpdateStatus('sent')}>
                  📤 Kirim Invoice
                </button>
              </>
            )}
            
            {invoice.status === 'sent' && (
              <button className="btn-premium btn-primary-grad" style={{ padding: '8px 24px', fontSize: '0.85rem' }} onClick={() => handleUpdateStatus('paid')}>
                ✅ Tandai Lunas (Paid)
              </button>
            )}
          </div>
        </div>

        <hr style={{ borderColor: 'var(--glass-border)', margin: '20px 0' }} />

        <div className="row g-4 mb-4">
          <div className="col-md-6">
            <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '8px' }}>DITAGIHKAN KEPADA:</span>
            <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{invoice.clientName}</h5>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0, marginTop: '4px' }}>{invoice.clientEmail}</p>
          </div>
          
          <div className="col-md-6">
            <div className="row">
              <div className="col-6 mb-3">
                <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '4px' }}>TANGGAL TERBIT</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{invoice.issueDate}</span>
              </div>
              <div className="col-6 mb-3">
                <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '4px' }}>JATUH TEMPO</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--danger)' }}>{invoice.dueDate}</span>
              </div>
              <div className="col-6">
                <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '4px' }}>STATUS</span>
                {getStatusBadge(invoice.status)}
              </div>
              <div className="col-6">
                <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '4px' }}>KEAMANAN</span>
                <BlockchainBadge 
                  invoice={invoice} 
                  onSuccess={(data) => {
                    setInvoice({ ...invoice, onChain: true, txHash: data.txHash });
                  }} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', marginTop: '32px' }}>Detail Layanan</h5>
        <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
          <table className="table-premium" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Layanan</th>
                <th style={{ width: '100px', textAlign: 'center' }}>Kuantitas</th>
                <th style={{ width: '220px', textAlign: 'right' }}>Harga Satuan</th>
                <th style={{ width: '220px', textAlign: 'right' }}>Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items && invoice.items.map((item) => (
                <tr key={item.id}>
                  <td style={{ color: 'var(--text-primary)' }}>{item.description}</td>
                  <td style={{ textAlign: 'center' }}>{parseFloat(item.quantity)}</td>
                  <td style={{ textAlign: 'right' }}>{formatRupiah(item.unitPrice)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--text-primary)' }}>{formatRupiah(item.amount)}</td>
                </tr>
              ))}
              <tr>
                <td colSpan="3" style={{ textAlign: 'right', fontWeight: 600, borderBottom: 'none' }}>Subtotal:</td>
                <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--text-primary)', borderBottom: 'none' }}>{formatRupiah(invoice.subtotal)}</td>
              </tr>
              <tr>
                <td colSpan="3" style={{ textAlign: 'right', fontWeight: 600, borderBottom: 'none' }}>PPN 11%:</td>
                <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--text-primary)', borderBottom: 'none' }}>{formatRupiah(invoice.taxAmount)}</td>
              </tr>
              <tr style={{ background: 'rgba(99, 102, 241, 0.08)' }}>
                <td colSpan="3" style={{ textAlign: 'right', fontWeight: 800, color: 'var(--accent-glow)', borderBottom: 'none', borderRadius: '0 0 0 10px' }}>TOTAL HARGA:</td>
                <td style={{ textAlign: 'right', fontWeight: 800, color: 'var(--accent-glow)', borderBottom: 'none', borderRadius: '0 0 10px 0' }}>{formatRupiah(invoice.total)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {invoice.notes && (
          <div 
            style={{ 
              background: 'rgba(255, 255, 255, 0.02)', 
              border: '1px solid var(--glass-border)',
              padding: '16px', 
              borderRadius: '12px',
            }}
          >
            <h6 style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '6px', margin: 0 }}>CATATAN INVOICE:</h6>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{invoice.notes}</p>
          </div>
        )}
      </div>

      {/* Audit Logs */}
      <div 
        className="glass-card" 
        style={{ padding: '24px', animation: 'fadeInUp 0.5s ease both', animationDelay: '0.1s' }}
      >
        <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '18px' }}>Audit Log Histori</h5>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {(!invoice.logs || invoice.logs.length === 0) ? (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Belum ada riwayat aktivitas log.</span>
          ) : (
            invoice.logs.map((log) => (
              <div key={log.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '10px' }}>
                <div style={{ fontSize: '1.1rem', background: 'rgba(255, 255, 255, 0.04)', padding: '6px', borderRadius: '50%' }}>📋</div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Aksi: <span style={{ color: 'var(--accent-primary)', textTransform: 'uppercase' }}>{log.action}</span>
                    {log.oldValue && ` (${log.oldValue} → ${log.newValue})`}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Dicatat pada: {new Date(log.createdAt).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetail;
