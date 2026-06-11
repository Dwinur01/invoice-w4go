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

  // Notification state
  const [notification, setNotification] = useState(null); // { type, message }
  const fileInputRef = useRef(null);

  const navigate = useNavigate();

  // Auto-hide notification
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotif = (type, message) => {
    setNotification({ type, message });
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

  // AI: Generate from prompt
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

  // AI: Extract from file upload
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

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* Inline Notification */}
      {notification && (
        <div
          className="error-alert"
          style={{
            marginBottom: '24px',
            animation: 'fadeIn 0.3s ease',
            background: notification.type === 'success' ? 'rgba(16,185,129,0.1)' : notification.type === 'warning' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
            borderColor: notification.type === 'success' ? 'rgba(16,185,129,0.35)' : notification.type === 'warning' ? 'rgba(245,158,11,0.35)' : 'rgba(239,68,68,0.35)',
            color: notification.type === 'success' ? 'var(--success)' : notification.type === 'warning' ? 'var(--warning)' : 'var(--danger)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ flex: 1 }}>{notification.message}</div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', marginLeft: '12px' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* AI Assistant Card */}
      {!id && (
        <div 
          className="glass-card" 
          style={{ 
            padding: '24px', 
            marginBottom: '24px', 
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.08) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
          }}
        >
          <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--accent-glow)', marginBottom: '4px', margin: 0 }}>✨ Bantu AI: Lengkapi Invoice Otomatis</h5>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '18px', marginTop: '4px' }}>Gunakan AI untuk mengisi item invoice secara otomatis. Pilih salah satu metode di bawah.</p>

          {/* AI Loading Indicator */}
          {aiLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', padding: '12px 16px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
              <span className="spinner-ring" style={{ width: '12px', height: '12px', borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }} />
              <span style={{ color: 'var(--accent-glow)', fontWeight: 600, fontSize: '0.8rem' }}>AI sedang memproses permintaan Anda, mohon tunggu...</span>
            </div>
          )}

          <div className="row g-4">
            {/* Method 1: Generate from name */}
            <div className="col-md-6 d-flex">
              <div className="glass-card w-100" style={{ padding: '16px', background: 'rgba(0,0,0,0.2)' }}>
                <h6 style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: '4px', margin: 0 }}>📝 Metode 1: Ketik Nama Proyek</h6>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '12px', marginTop: '2px' }}>AI akan otomatis membuat daftar item layanan & estimasi harga.</p>
                <input
                  type="text"
                  className="input-dark"
                  placeholder="Nama Proyek (misal: Website Company Profile)"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  disabled={aiLoading}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAIGenerate(); }}
                  style={{ width: '100%', height: '36px', fontSize: '0.8rem', padding: '6px 12px', marginBottom: '10px' }}
                />
                <textarea
                  className="input-dark"
                  rows="2"
                  placeholder="Deskripsi singkat layanan (opsional)"
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  disabled={aiLoading}
                  style={{ width: '100%', fontSize: '0.8rem', padding: '8px 12px', marginBottom: '12px' }}
                />
                <button
                  className="btn-premium btn-primary-grad"
                  onClick={handleAIGenerate}
                  disabled={aiLoading || !projectName.trim()}
                  style={{ width: '100%', height: '36px', fontSize: '0.8rem' }}
                >
                  {aiLoading ? 'Memproses AI...' : '🪄 Bantu AI Draft'}
                </button>
              </div>
            </div>

            {/* Method 2: Upload invoice */}
            <div className="col-md-6 d-flex">
              <div className="glass-card w-100" style={{ padding: '16px', background: 'rgba(0,0,0,0.2)' }}>
                <h6 style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: '4px', margin: 0 }}>📤 Metode 2: Upload Invoice Lama</h6>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '12px', marginTop: '2px' }}>Upload file PDF atau gambar — AI akan mengekstrak data invoice secara otomatis.</p>
                <form onSubmit={handleAIExtract}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="input-dark"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setAiFile(e.target.files[0] || null)}
                    disabled={aiLoading}
                    style={{ width: '100%', fontSize: '0.8rem', height: 'auto', padding: '8px 12px', marginBottom: '10px' }}
                  />
                  {aiFile && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                      📎 {aiFile.name} ({(aiFile.size / 1024).toFixed(0)} KB)
                    </div>
                  )}
                  <button
                    type="submit"
                    className="btn-premium btn-ghost"
                    disabled={aiLoading || !aiFile}
                    style={{ width: '100%', height: '36px', fontSize: '0.8rem', borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}
                  >
                    {aiLoading ? 'Mengekstrak...' : '🔍 Upload & Ekstrak Data'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Invoice Form */}
      <div 
        className="glass-card" 
        style={{ padding: '24px', animation: 'fadeInUp 0.5s ease both' }}
      >
        <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px', margin: 0 }}>Informasi Tagihan</h5>

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>Pilih Klien</label>
            <select
              className="input-dark"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              style={{ width: '100%', height: '42px', padding: '0 12px', cursor: 'pointer' }}
            >
              {clients.length === 0 ? (
                <option value="" style={{ background: '#0a0f1e' }}>-- Daftarkan klien terlebih dahulu --</option>
              ) : (
                clients.map(c => (
                  <option key={c.id} value={c.id} style={{ background: '#0a0f1e', color: 'var(--text-primary)' }}>{c.companyName} (PIC: {c.picName})</option>
                ))
              )}
            </select>
          </div>
          <div className="col-md-4">
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>Tanggal Terbit</label>
            <input
              type="date"
              className="input-dark"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              style={{ width: '100%', height: '42px' }}
            />
          </div>
          <div className="col-md-4">
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>Tanggal Jatuh Tempo <span style={{ color: 'var(--danger)' }}>*</span></label>
            <input
              type="date"
              className="input-dark"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              style={{ width: '100%', height: '42px', borderColor: !dueDate ? 'rgba(245,158,11,0.4)' : '' }}
            />
            {!dueDate && <div style={{ fontSize: '0.7rem', color: 'var(--warning)', marginTop: '4px' }}>Wajib diisi sebelum menyimpan.</div>}
          </div>
        </div>

        <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', marginTop: '32px' }}>Item Layanan</h5>
        <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
          <table className="table-premium" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Deskripsi Layanan</th>
                <th style={{ width: '110px', textAlign: 'center' }}>Kuantitas</th>
                <th style={{ width: '220px', textAlign: 'right' }}>Harga Satuan</th>
                <th style={{ width: '220px', textAlign: 'right' }}>Jumlah</th>
                <th style={{ width: '60px', textAlign: 'center' }}>✕</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td>
                    <input
                      type="text"
                      className="input-dark"
                      placeholder="Masukkan deskripsi layanan..."
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                      style={{ width: '100%', height: '36px', fontSize: '0.85rem' }}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="input-dark text-center"
                      value={item.quantity}
                      min="1"
                      onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                      style={{ width: '100%', height: '36px', fontSize: '0.85rem' }}
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '12px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Rp</span>
                      <input
                        type="number"
                        className="input-dark"
                        placeholder="Harga"
                        value={item.unitPrice}
                        min="0"
                        onChange={(e) => handleItemChange(idx, 'unitPrice', parseFloat(e.target.value) || 0)}
                        style={{ width: '100%', height: '36px', paddingLeft: '32px', fontSize: '0.85rem' }}
                      />
                    </div>
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--text-primary)', paddingRight: '16px' }}>
                    {formatRupiah((item.quantity || 1) * (item.unitPrice || 0))}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      className="btn-detail"
                      style={{ color: 'var(--danger)', cursor: 'pointer', opacity: items.length === 1 ? 0.4 : 1 }}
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

        <button 
          type="button" 
          className="btn-premium btn-ghost" 
          onClick={addItemRow}
          style={{ padding: '6px 16px', fontSize: '0.8rem', marginBottom: '24px' }}
        >
          + Tambah Baris Item
        </button>

        {/* Totals & Notes */}
        <div className="row g-4 mb-4">
          <div className="col-md-6">
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>Catatan Invoice (Notes)</label>
            <textarea
              className="input-dark"
              rows="4"
              placeholder="Catatan transfer bank atau instruksi lainnya..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{ width: '100%', padding: '12px' }}
            />
          </div>
          <div className="col-md-6">
            <div 
              style={{ 
                background: 'rgba(255, 255, 255, 0.02)', 
                border: '1px solid var(--glass-border)',
                padding: '20px', 
                borderRadius: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal:</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatRupiah(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>PPN 11%:</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatRupiah(taxAmount)}</span>
              </div>
              <hr style={{ borderColor: 'var(--glass-border)', margin: '12px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ color: 'var(--accent-glow)', fontSize: '0.95rem', fontFamily: 'var(--font-heading)' }}>TOTAL TAGIHAN:</strong>
                <strong style={{ color: 'var(--accent-glow)', fontSize: '1.2rem', fontFamily: 'var(--font-heading)' }}>{formatRupiah(total)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap', marginTop: '24px' }}>
          <button
            type="button"
            className="btn-premium btn-ghost"
            onClick={() => navigate('/invoices')}
            disabled={loading}
            style={{ padding: '8px 24px', fontSize: '0.85rem' }}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn-premium btn-ghost"
            onClick={() => handleSave('draft')}
            disabled={loading}
            style={{ padding: '8px 24px', fontSize: '0.85rem', color: 'var(--accent-primary)', borderColor: 'rgba(99,102,241,0.3)' }}
          >
            {loading ? 'Menyimpan...' : id ? 'Simpan Perubahan' : 'Simpan Draft'}
          </button>
          <button
            type="button"
            className="btn-premium btn-primary-grad"
            onClick={() => handleSave('sent')}
            disabled={loading}
            style={{ padding: '8px 28px', fontSize: '0.85rem' }}
          >
            {loading ? 'Menyimpan...' : id ? 'Simpan & Kirim Perubahan →' : 'Simpan & Kirim →'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceCreate;
