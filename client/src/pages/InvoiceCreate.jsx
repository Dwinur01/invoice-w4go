import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

const InvoiceCreate = () => {
  const { id } = useParams();
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');

  // Invoice form fields
  const [dueDate, setDueDate] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([
    { description: '', quantity: 1, unitPrice: 0 }
  ]);

  // AI draft states
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [aiFile, setAiFile] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  // Notification state (ganti alert() dengan inline notifikasi)
  const [notification, setNotification] = useState(null); // { type, message }
  const fileInputRef = useRef(null);

  const navigate = useNavigate();

  // Auto-hide notification setelah 5 detik
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotif = (type, message) => {
    setNotification({ type, message });
    // Scroll ke atas agar notifikasi terlihat
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await api.get('/clients');
        if (res.data.success) {
          setClients(res.data.clients);
          if (res.data.clients.length > 0 && !id) {
            setSelectedClientId(res.data.clients[0].id.toString());
          }
        }
      } catch (err) {
        console.error('Error fetching clients:', err);
      }
    };
    fetchClients();
  }, [id]);

  const [invoiceLoading, setInvoiceLoading] = useState(false);

  useEffect(() => {
    if (id) {
      const fetchInvoice = async () => {
        setInvoiceLoading(true);
        try {
          const res = await api.get(`/invoices/${id}`);
          if (res.data.success) {
            const inv = res.data.invoice;
            if (inv.status !== 'draft') {
              showNotif('danger', '⚠️ Hanya invoice dengan status DRAFT yang dapat diedit.');
              setTimeout(() => navigate('/invoices'), 2500);
              return;
            }
            setSelectedClientId(inv.clientId ? inv.clientId.toString() : '');
            setDueDate(inv.dueDate);
            setIssueDate(inv.issueDate);
            setNotes(inv.notes || '');
            if (inv.items && inv.items.length > 0) {
              setItems(inv.items.map(item => ({
                description: item.description,
                quantity: parseFloat(item.quantity) || 1,
                unitPrice: parseFloat(item.unitPrice) || 0
              })));
            }
          }
        } catch (err) {
          showNotif('danger', '❌ Gagal memuat data invoice: ' + (err.response?.data?.message || err.message));
        } finally {
          setInvoiceLoading(false);
        }
      };
      fetchInvoice();
    }
  }, [id]);

  // Recalculate Totals
  const calculateSubtotal = () =>
    items.reduce((acc, item) => acc + (parseFloat(item.quantity || 0) * parseFloat(item.unitPrice || 0)), 0);

  const subtotal = calculateSubtotal();
  const taxAmount = subtotal * 0.11;
  const total = subtotal + taxAmount;

  // Form Row Actions
  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const addItemRow = () => setItems([...items, { description: '', quantity: 1, unitPrice: 0 }]);

  const removeItemRow = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  // ─── AI: Generate from prompt ───────────────────────────────────────────────
  const handleAIGenerate = async () => {
    if (!projectName.trim()) {
      showNotif('warning', '⚠️ Ketik nama proyek terlebih dahulu!');
      return;
    }

    setAiLoading(true);
    setNotification(null);

    try {
      const res = await api.post('/ai/generate-invoice', {
        projectName: projectName.trim(),
        clientInfo: '',
        description: projectDesc.trim()
      });

      if (res.data.success) {
        const newItems = (res.data.items || []).map(item => ({
          description: item.description || '',
          quantity: parseFloat(item.quantity) || 1,
          unitPrice: parseFloat(item.unitPrice) || 0
        }));

        if (newItems.length > 0) {
          setItems(newItems);
        }

        if (res.data.notes) {
          setNotes(res.data.notes);
        }

        showNotif('success', `✅ Berhasil! ${newItems.length} item invoice diisi otomatis oleh AI. Silakan verifikasi dan sesuaikan sebelum menyimpan.`);
      } else {
        showNotif('danger', '❌ AI tidak berhasil menghasilkan draft. Coba lagi.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Terjadi kesalahan koneksi ke server.';
      showNotif('danger', `❌ Gagal: ${msg}`);
      console.error('AI Generate error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  // ─── AI: Extract from file upload ───────────────────────────────────────────
  const handleAIExtract = async (e) => {
    e.preventDefault();

    if (!aiFile) {
      showNotif('warning', '⚠️ Pilih file PDF atau gambar invoice terlebih dahulu!');
      return;
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(aiFile.type)) {
      showNotif('danger', '❌ Format file tidak didukung. Gunakan PDF, JPG, atau PNG.');
      return;
    }

    if (aiFile.size > 10 * 1024 * 1024) {
      showNotif('danger', '❌ Ukuran file terlalu besar. Maksimal 10MB.');
      return;
    }

    const formData = new FormData();
    formData.append('file', aiFile);

    setAiLoading(true);
    setNotification(null);

    try {
      const res = await api.post('/ai/extract-invoice', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        const extracted = res.data.extractedData;

        const newItems = (extracted.items || []).map(item => ({
          description: item.description || '',
          quantity: parseFloat(item.quantity) || 1,
          unitPrice: parseFloat(item.unitPrice) || 0
        }));

        if (newItems.length > 0) setItems(newItems);
        if (extracted.notes) setNotes(extracted.notes);
        if (extracted.dueDate) setDueDate(extracted.dueDate);

        // Reset file input
        setAiFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';

        showNotif('success',
          `✅ Ekstraksi berhasil! Klien terdeteksi: ${extracted.clientName || 'Tidak diketahui'}. ` +
          `${newItems.length} item diisi. Silakan verifikasi data di bawah.`
        );
      } else {
        showNotif('danger', '❌ Ekstraksi tidak berhasil. Pastikan file berisi data invoice yang jelas.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Terjadi kesalahan koneksi ke server.';
      showNotif('danger', `❌ Gagal mengekstrak: ${msg}`);
      console.error('AI Extract error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  // ─── Submit Invoice ──────────────────────────────────────────────────────────
  const handleSave = async (status = 'draft') => {
    if (!selectedClientId) {
      showNotif('danger', '❌ Silakan daftarkan klien terlebih dahulu di menu Klien!');
      return;
    }
    if (!dueDate) {
      showNotif('danger', '❌ Pilih Tanggal Jatuh Tempo terlebih dahulu!');
      return;
    }
    const validItems = items.filter(i => i.description.trim() !== '');
    if (validItems.length === 0) {
      showNotif('danger', '❌ Tambahkan minimal satu item layanan dengan deskripsi.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        clientId: parseInt(selectedClientId),
        issueDate,
        dueDate,
        items: validItems,
        notes
      };

      let res;
      if (id) {
        res = await api.put(`/invoices/${id}`, payload);
      } else {
        res = await api.post('/invoices', payload);
      }

      if (res.data.success) {
        const invId = id || res.data.invoice.id;
        if (status === 'sent') {
          await api.put(`/invoices/${invId}/status`, { status: 'sent' });
        }
        navigate('/invoices');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      showNotif('danger', `❌ Gagal menyimpan invoice: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (val) =>
    'Rp ' + parseFloat(val || 0).toLocaleString('id-ID');

  if (invoiceLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
        <div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">

      {/* Notifikasi Inline */}
      {notification && (
        <div
          className={`alert alert-${notification.type} alert-dismissible d-flex align-items-start gap-2 shadow-sm rounded-4 mb-4`}
          role="alert"
          style={{ animation: 'fadeIn 0.3s ease' }}
        >
          <div className="flex-grow-1">{notification.message}</div>
          <button
            type="button"
            className="btn-close mt-1"
            onClick={() => setNotification(null)}
          />
        </div>
      )}

      {/* AI Assistant Card */}
      {!id && (
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)', border: '1px solid #c7d2fe' }}>
          <h5 className="fw-bold text-primary mb-1">✨ Bantu AI: Lengkapi Invoice Otomatis</h5>
          <p className="text-muted small mb-3">Gunakan AI untuk mengisi item invoice secara otomatis. Pilih salah satu metode di bawah.</p>

          {/* AI Loading Overlay */}
          {aiLoading && (
            <div className="d-flex align-items-center gap-3 mb-3 p-3 bg-white rounded-3 shadow-sm">
              <div className="spinner-border spinner-border-sm text-primary" role="status" />
              <span className="text-primary fw-semibold small">AI sedang memproses permintaan Anda, mohon tunggu...</span>
            </div>
          )}

          <div className="row g-4">
            {/* Method A: Generate from prompt */}
            <div className="col-md-6">
              <div className="bg-white rounded-3 p-3 h-100 shadow-sm">
                <h6 className="fw-bold mb-1">📝 Metode 1: Ketik Nama Proyek</h6>
                <p className="text-muted mb-2" style={{ fontSize: '12px' }}>AI akan otomatis membuat daftar item layanan & estimasi harga.</p>
                <input
                  type="text"
                  className="form-control form-control-sm mb-2"
                  placeholder="Nama Proyek (misal: Website Company Profile)"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  disabled={aiLoading}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAIGenerate(); }}
                />
                <textarea
                  className="form-control form-control-sm mb-3"
                  rows="2"
                  placeholder="Deskripsi singkat layanan (opsional)"
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  disabled={aiLoading}
                />
                <button
                  className="btn btn-sm btn-primary px-3 rounded-pill w-100"
                  onClick={handleAIGenerate}
                  disabled={aiLoading || !projectName.trim()}
                >
                  {aiLoading ? (
                    <><span className="spinner-border spinner-border-sm me-2" />Memproses AI...</>
                  ) : '🪄 Bantu AI Draft'}
                </button>
              </div>
            </div>

            {/* Method B: Extract from file */}
            <div className="col-md-6">
              <div className="bg-white rounded-3 p-3 h-100 shadow-sm">
                <h6 className="fw-bold mb-1">📤 Metode 2: Upload Invoice Lama</h6>
                <p className="text-muted mb-2" style={{ fontSize: '12px' }}>Upload file PDF atau gambar — AI akan mengekstrak data invoice secara otomatis.</p>
                <form onSubmit={handleAIExtract}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="form-control form-control-sm mb-2"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setAiFile(e.target.files[0] || null)}
                    disabled={aiLoading}
                  />
                  {aiFile && (
                    <div className="small text-muted mb-2">
                      📎 {aiFile.name} ({(aiFile.size / 1024).toFixed(0)} KB)
                    </div>
                  )}
                  <button
                    type="submit"
                    className="btn btn-sm btn-outline-primary px-3 rounded-pill w-100"
                    disabled={aiLoading || !aiFile}
                  >
                    {aiLoading ? (
                      <><span className="spinner-border spinner-border-sm me-2" />Mengekstrak...</>
                    ) : '🔍 Upload & Ekstrak Data'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Invoice Form */}
      <div className="card border-0 shadow-sm rounded-4 p-4">
        <h5 className="fw-bold mb-4">Informasi Tagihan</h5>

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Pilih Klien</label>
            <select
              className="form-select"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
            >
              {clients.length === 0 ? (
                <option value="">-- Daftarkan klien terlebih dahulu --</option>
              ) : (
                clients.map(c => (
                  <option key={c.id} value={c.id}>{c.companyName} (PIC: {c.picName})</option>
                ))
              )}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Tanggal Terbit</label>
            <input
              type="date"
              className="form-control"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Tanggal Jatuh Tempo <span className="text-danger">*</span></label>
            <input
              type="date"
              className={`form-control ${!dueDate ? 'border-warning' : ''}`}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
            {!dueDate && <div className="form-text text-warning">Wajib diisi sebelum menyimpan.</div>}
          </div>
        </div>

        <h5 className="fw-bold mb-3">Item Layanan</h5>
        <div className="table-responsive mb-3">
          <table className="table table-bordered align-middle">
            <thead className="table-light">
              <tr>
                <th>Deskripsi Layanan</th>
                <th style={{ width: '100px' }}>Kuantitas</th>
                <th style={{ width: '200px' }}>Harga Satuan</th>
                <th style={{ width: '200px' }}>Jumlah</th>
                <th style={{ width: '60px' }} className="text-center">✕</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Masukkan deskripsi item..."
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control"
                      value={item.quantity}
                      min="1"
                      onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                    />
                  </td>
                  <td>
                    <div className="input-group">
                      <span className="input-group-text">Rp</span>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="Harga"
                        value={item.unitPrice}
                        min="0"
                        onChange={(e) => handleItemChange(idx, 'unitPrice', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  </td>
                  <td className="fw-bold text-end pe-3">
                    {formatRupiah((item.quantity || 1) * (item.unitPrice || 0))}
                  </td>
                  <td className="text-center">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => removeItemRow(idx)}
                      disabled={items.length === 1}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" className="btn btn-sm btn-outline-primary mb-4" onClick={addItemRow}>
          + Tambah Baris Item
        </button>

        {/* Totals & Notes */}
        <div className="row g-4 mb-4">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Catatan Invoice (Notes)</label>
            <textarea
              className="form-control"
              rows="4"
              placeholder="Catatan transfer bank atau instruksi lainnya..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <div className="bg-light p-3 rounded-4 border">
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal:</span>
                <span className="fw-bold">{formatRupiah(subtotal)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>PPN 11%:</span>
                <span className="fw-bold">{formatRupiah(taxAmount)}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between">
                <strong className="text-primary fs-5">TOTAL TAGIHAN:</strong>
                <strong className="text-primary fs-5">{formatRupiah(total)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Action triggers */}
        <div className="d-flex justify-content-end gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-outline-secondary px-4 py-2"
            onClick={() => navigate('/invoices')}
            disabled={loading}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn btn-outline-primary px-4 py-2"
            onClick={() => handleSave('draft')}
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner-border spinner-border-sm me-2" />Menyimpan...</>
            ) : id ? (
              'Simpan Perubahan'
            ) : (
              'Simpan Draft'
            )}
          </button>
          <button
            type="button"
            className="btn btn-primary px-5 py-2"
            onClick={() => handleSave('sent')}
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner-border spinner-border-sm me-2" />Menyimpan...</>
            ) : id ? (
              'Simpan & Kirim Perubahan →'
            ) : (
              'Simpan & Kirim →'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceCreate;
