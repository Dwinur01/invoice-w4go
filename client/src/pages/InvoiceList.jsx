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
      // Fetch as blob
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

  return (
    <div className="container-fluid p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold m-0">Daftar Invoice</h3>
          <p className="text-muted small m-0">Kelola dan pantau seluruh tagihan pembayaran Web4Go di sini.</p>
        </div>
        <Link to="/invoices/create" className="btn btn-primary active-gradient border-0 text-white rounded-pill px-4 py-2">
          + Buat Invoice Baru
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4">
        <div className="d-flex flex-wrap gap-2 mb-3 border-bottom pb-3">
          <button className={`btn rounded-pill px-3 py-1.5 ${status === '' ? 'btn-primary active-gradient text-white' : 'btn-light border'}`} onClick={() => { setStatus(''); setPage(1); }}> Semua </button>
          <button className={`btn rounded-pill px-3 py-1.5 ${status === 'draft' ? 'btn-primary active-gradient text-white' : 'btn-light border'}`} onClick={() => { setStatus('draft'); setPage(1); }}> Draft </button>
          <button className={`btn rounded-pill px-3 py-1.5 ${status === 'sent' ? 'btn-primary active-gradient text-white' : 'btn-light border'}`} onClick={() => { setStatus('sent'); setPage(1); }}> Sent </button>
          <button className={`btn rounded-pill px-3 py-1.5 ${status === 'paid' ? 'btn-primary active-gradient text-white' : 'btn-light border'}`} onClick={() => { setStatus('paid'); setPage(1); }}> Paid </button>
          <button className={`btn rounded-pill px-3 py-1.5 ${status === 'overdue' ? 'btn-primary active-gradient text-white' : 'btn-light border'}`} onClick={() => { setStatus('overdue'); setPage(1); }}> Overdue </button>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
          <div className="col-md-9 col-12">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0">🔍</span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Cari nomor invoice atau nama klien..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-3 col-12 d-grid">
            <button type="submit" className="btn btn-primary active-gradient text-white">Cari Invoice</button>
          </div>
        </form>
      </div>

      {/* Invoice Table Card */}
      <div className="card border-0 shadow-sm rounded-4 p-4">
        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>No. Invoice</th>
                    <th>Nama Klien</th>
                    <th>Tanggal Terbit</th>
                    <th>Jatuh Tempo</th>
                    <th>Total Tagihan</th>
                    <th>Status</th>
                    <th>Blockchain</th>
                    <th className="text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-5 text-muted">Tidak ada data invoice ditemukan.</td>
                    </tr>
                  ) : (
                    invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="fw-bold text-primary">{inv.invoiceNumber}</td>
                        <td>{inv.clientName}</td>
                        <td>{inv.issueDate}</td>
                        <td className={inv.status === 'overdue' ? 'text-danger fw-bold' : ''}>{inv.dueDate}</td>
                        <td className="fw-bold">{formatRupiah(inv.total)}</td>
                        <td>{getStatusBadge(inv.status)}</td>
                        <td>
                          {inv.onChain ? (
                            <span className="badge bg-success-subtle text-success py-1 px-2.5 rounded-pill">⛓️ On-Chain</span>
                          ) : (
                            <span className="badge bg-light text-muted py-1 px-2.5 rounded-pill border">Off-Chain</span>
                          )}
                        </td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-2">
                            <Link to={`/invoices/${inv.id}`} className="btn btn-sm btn-light border py-1.5 px-2.5" title="Detail">
                              👁 Detail
                            </Link>
                            {inv.status === 'draft' && (
                              <>
                                <Link to={`/invoices/${inv.id}/edit`} className="btn btn-sm btn-outline-primary py-1.5 px-2.5" title="Edit">
                                  ✏️ Edit
                                </Link>
                                <button
                                  className="btn btn-sm btn-outline-danger py-1.5 px-2.5"
                                  onClick={() => handleDelete(inv.id, inv.invoiceNumber)}
                                  title="Hapus"
                                >
                                  🗑 Hapus
                                </button>
                              </>
                            )}
                            {inv.status !== 'draft' && (
                              <button
                                className="btn btn-sm btn-outline-primary py-1.5 px-2.5"
                                onClick={() => handleDownloadPDF(inv.id, inv.invoiceNumber)}
                                title="Download PDF"
                              >
                                📄 PDF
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
              <div className="d-flex justify-content-center mt-4">
                <nav aria-label="Page navigation">
                  <ul className="pagination pagination-sm m-0">
                    <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage(page - 1)}>Sebelumnya</button>
                    </li>
                    {[...Array(totalPages)].map((_, i) => (
                      <li key={i} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => setPage(i + 1)}>{i + 1}</button>
                      </li>
                    ))}
                    <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage(page + 1)}>Selanjutnya</button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default InvoiceList;
