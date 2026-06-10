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
    switch (status) {
      case 'paid':
        return <span className="badge bg-success py-2 px-3 rounded-pill fs-7">Paid</span>;
      case 'sent':
        return <span className="badge bg-warning py-2 px-3 rounded-pill fs-7">Sent</span>;
      case 'overdue':
        return <span className="badge bg-danger py-2 px-3 rounded-pill fs-7">Overdue</span>;
      default:
        return <span className="badge bg-secondary py-2 px-3 rounded-pill fs-7">Draft</span>;
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="container p-4">
        <div className="alert alert-danger">Invoice tidak ditemukan atau Anda tidak memiliki akses.</div>
        <Link to="/invoices" className="btn btn-primary">Kembali ke Daftar Invoice</Link>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      {/* Back navigation */}
      <div className="mb-3">
        <Link to="/invoices" className="text-decoration-none">← Kembali ke daftar invoice</Link>
      </div>

      {/* Main Details Card */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
          <div>
            <span className="text-muted small">Nomor Invoice</span>
            <h3 className="fw-bold text-primary m-0">{invoice.invoiceNumber}</h3>
          </div>
          
          <div className="d-flex gap-2">
            <button className="btn btn-outline-primary rounded-pill px-4" onClick={handleDownloadPDF}>
              📄 Download PDF
            </button>
            
            {invoice.status === 'draft' && (
              <>
                <Link to={`/invoices/${invoice.id}/edit`} className="btn btn-outline-secondary rounded-pill px-4">
                  ✏️ Edit Invoice
                </Link>
                <button className="btn btn-warning text-white rounded-pill px-4" onClick={() => handleUpdateStatus('sent')}>
                  📤 Kirim Invoice
                </button>
              </>
            )}
            
            {invoice.status === 'sent' && (
              <button className="btn btn-success rounded-pill px-4" onClick={() => handleUpdateStatus('paid')}>
                ✅ Tandai Lunas (Paid)
              </button>
            )}
          </div>
        </div>

        <hr />

        <div className="row g-4 mb-4 mt-1">
          <div className="col-md-6">
            <h6 className="text-muted small fw-bold">DITAGIHKAN KEPADA:</h6>
            <h5 className="fw-bold mb-1">{invoice.clientName}</h5>
            <p className="text-muted m-0">{invoice.clientEmail}</p>
          </div>
          
          <div className="col-md-6">
            <div className="row">
              <div className="col-6 mb-2">
                <span className="text-muted small fw-bold d-block">TANGGAL TERBIT</span>
                <span className="fw-semibold">{invoice.issueDate}</span>
              </div>
              <div className="col-6 mb-2">
                <span className="text-muted small fw-bold d-block">JATUH TEMPO</span>
                <span className="fw-semibold text-danger">{invoice.dueDate}</span>
              </div>
              <div className="col-6">
                <span className="text-muted small fw-bold d-block">STATUS</span>
                {getStatusBadge(invoice.status)}
              </div>
              <div className="col-6">
                <span className="text-muted small fw-bold d-block">KEAMANAN</span>
                <BlockchainBadge 
                  invoice={invoice} 
                  onSuccess={(data) => {
                    // Update local state with blockchain txHash
                    setInvoice({ ...invoice, onChain: true, txHash: data.txHash });
                  }} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <h5 className="fw-bold mb-3 mt-2">Detail Layanan</h5>
        <div className="table-responsive mb-4">
          <table className="table table-bordered align-middle">
            <thead className="table-light">
              <tr>
                <th>Layanan</th>
                <th style={{ width: '100px' }} className="text-center">Kuantitas</th>
                <th style={{ width: '220px' }} className="text-end">Harga Satuan</th>
                <th style={{ width: '220px' }} className="text-end">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items && invoice.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.description}</td>
                  <td className="text-center">{parseFloat(item.quantity)}</td>
                  <td className="text-end">{formatRupiah(item.unitPrice)}</td>
                  <td className="text-end fw-semibold">{formatRupiah(item.amount)}</td>
                </tr>
              ))}
              <tr>
                <td colSpan="3" className="text-end fw-semibold">Subtotal:</td>
                <td className="text-end fw-semibold">{formatRupiah(invoice.subtotal)}</td>
              </tr>
              <tr>
                <td colSpan="3" className="text-end fw-semibold">PPN 11%:</td>
                <td className="text-end fw-semibold">{formatRupiah(invoice.taxAmount)}</td>
              </tr>
              <tr className="table-primary">
                <td colSpan="3" className="text-end fw-bold">TOTAL HARGA:</td>
                <td className="text-end fw-bold text-primary">{formatRupiah(invoice.total)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {invoice.notes && (
          <div className="bg-light p-3 rounded-4 border mb-4">
            <h6 className="fw-bold text-muted small mb-1">CATATAN INVOICE:</h6>
            <p className="m-0 small">{invoice.notes}</p>
          </div>
        )}
      </div>

      {/* Audit Logs */}
      <div className="card border-0 shadow-sm rounded-4 p-4">
        <h5 className="fw-bold mb-3">Audit Log Histori</h5>
        <div className="d-flex flex-column gap-3">
          {(!invoice.logs || invoice.logs.length === 0) ? (
            <span className="text-muted small">Belum ada riwayat aktivitas log.</span>
          ) : (
            invoice.logs.map((log) => (
              <div key={log.id} className="d-flex align-items-center gap-3 border-bottom pb-2">
                <div className="small bg-secondary-subtle p-2 rounded-circle">📋</div>
                <div className="d-flex flex-column">
                  <span className="small fw-semibold">
                    Aksi: <span className="text-primary text-uppercase">{log.action}</span>
                    {log.oldValue && ` (${log.oldValue} → ${log.newValue})`}
                  </span>
                  <span className="text-muted small" style={{ fontSize: '11px' }}>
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
