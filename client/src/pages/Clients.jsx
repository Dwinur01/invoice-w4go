import React, { useState, useEffect } from 'react';
import api from '../services/api';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form fields
  const [companyName, setCompanyName] = useState('');
  const [picName, setPicName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  const [editingClient, setEditingClient] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/clients');
      if (res.data.success) {
        setClients(res.data.clients);
      }
    } catch (err) {
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyName || !picName || !email) {
      alert('Nama perusahaan, PIC, dan email wajib diisi!');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingClient) {
        // Edit mode
        const res = await api.put(`/clients/${editingClient.id}`, {
          companyName,
          picName,
          email,
          phone,
          address
        });
        if (res.data.success) {
          alert('Data klien berhasil diperbarui');
          handleCancelEdit();
          fetchClients();
        }
      } else {
        // Create mode
        const res = await api.post('/clients', {
          companyName,
          picName,
          email,
          phone,
          address
        });
        if (res.data.success) {
          alert('Klien baru berhasil didaftarkan');
          // Reset form
          setCompanyName('');
          setPicName('');
          setEmail('');
          setPhone('');
          setAddress('');
          setShowForm(false);
          fetchClients();
        }
      }
    } catch (err) {
      alert('Gagal menyimpan klien: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (client) => {
    setEditingClient(client);
    setCompanyName(client.companyName);
    setPicName(client.picName);
    setEmail(client.email);
    setPhone(client.phone || '');
    setAddress(client.address || '');
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingClient(null);
    setCompanyName('');
    setPicName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setShowForm(false);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Hapus klien ${name} dari database?`)) return;
    try {
      const res = await api.delete(`/clients/${id}`);
      if (res.data.success) {
        alert('Klien berhasil dihapus');
        fetchClients();
      }
    } catch (err) {
      alert('Gagal menghapus: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            Database Klien
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0, marginTop: '4px' }}>
            Daftar klien Web4Go untuk penagihan invoice otomatis.
          </p>
        </div>
        <button 
          className="btn-premium btn-primary-grad"
          style={{ padding: '10px 24px', fontSize: '0.875rem' }}
          onClick={() => {
            if (editingClient) {
              handleCancelEdit();
            } else {
              setShowForm(!showForm);
            }
          }}
        >
          {showForm ? 'Tutup Form' : '✨ Tambah Klien Baru'}
        </button>
      </div>

      {/* New/Edit Client Form */}
      {showForm && (
        <div 
          className="glass-card" 
          style={{ padding: '24px', marginBottom: '24px', animation: 'fadeInUp 0.5s ease both' }}
        >
          <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '18px' }}>
            {editingClient ? `Edit Klien: ${editingClient.companyName}` : 'Registrasi Klien Baru'}
          </h5>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-4">
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>Nama Perusahaan / Klien</label>
              <input
                type="text"
                className="input-dark"
                placeholder="PT Digital Maju"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                style={{ width: '100%' }}
              />
            </div>
            <div className="col-md-4">
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>Nama PIC Hubungan Klien</label>
              <input
                type="text"
                className="input-dark"
                placeholder="Budi Susanto"
                value={picName}
                onChange={(e) => setPicName(e.target.value)}
                required
                style={{ width: '100%' }}
              />
            </div>
            <div className="col-md-4">
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>Email Klien (Untuk Notifikasi)</label>
              <input
                type="email"
                className="input-dark"
                placeholder="pic@klien.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ width: '100%' }}
              />
            </div>
            <div className="col-md-4">
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>Nomor Telepon</label>
              <input
                type="text"
                className="input-dark"
                placeholder="0812XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div className="col-md-8">
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>Alamat Kantor</label>
              <input
                type="text"
                className="input-dark"
                placeholder="Jl. Perkantoran No. 10, Jakarta"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2" style={{ marginTop: '20px' }}>
              {editingClient && (
                <button 
                  type="button" 
                  className="btn-premium btn-ghost" 
                  style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                  onClick={handleCancelEdit}
                >
                  Batal
                </button>
              )}
              <button 
                type="submit" 
                className="btn-premium btn-primary-grad" 
                disabled={isSubmitting}
                style={{ padding: '8px 24px', fontSize: '0.85rem' }}
              >
                {isSubmitting ? 'Menyimpan...' : (editingClient ? 'Simpan Perubahan' : 'Daftarkan Klien')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Clients list table */}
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
          <div style={{ overflowX: 'auto' }}>
            <table className="table-premium" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Nama Perusahaan</th>
                  <th>PIC Hubungan</th>
                  <th>Email</th>
                  <th>Telepon</th>
                  <th>Alamat Kantor</th>
                  <th style={{ textAlign: 'right', width: '120px' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {clients.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                      <div style={{ fontSize: '2rem', marginBottom: '10px' }}>👥</div>
                      Belum ada klien terdaftar.
                    </td>
                  </tr>
                ) : (
                  clients.map((c, idx) => (
                    <tr key={c.id} style={{ animationDelay: `${0.15 + idx * 0.05}s` }}>
                      <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{c.companyName}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{c.picName}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || '-'}</td>
                      <td>{c.address || '-'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            className="btn-detail"
                            style={{ color: 'var(--accent-glow)', cursor: 'pointer', background: 'none', border: 'none' }}
                            onClick={() => handleStartEdit(c)}
                            title="Edit Klien"
                          >
                            Edit
                          </button>
                          <button
                            className="btn-detail"
                            style={{ color: 'var(--danger)', cursor: 'pointer', background: 'none', border: 'none' }}
                            onClick={() => handleDelete(c.id, c.companyName)}
                            title="Hapus Klien"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Clients;
