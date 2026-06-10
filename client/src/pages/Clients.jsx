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
    <div className="container-fluid p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold m-0">Database Klien</h3>
          <p className="text-muted small m-0">Daftar klien Web4Go untuk penagihan invoice otomatis.</p>
        </div>
        <button 
          className="btn btn-primary active-gradient border-0 text-white rounded-pill px-4 py-2"
          onClick={() => {
            if (editingClient) {
              handleCancelEdit();
            } else {
              setShowForm(!showForm);
            }
          }}
        >
          {showForm ? 'Tutup Form' : '+ Tambah Klien Baru'}
        </button>
      </div>

      {/* New/Edit Client Form */}
      {showForm && (
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
          <h5 className="fw-bold mb-3">{editingClient ? `Edit Klien: ${editingClient.companyName}` : 'Registrasi Klien Baru'}</h5>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Nama Perusahaan / Klien</label>
              <input
                type="text"
                className="form-control"
                placeholder="PT Digital Maju"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Nama PIC Hubungan Klien</label>
              <input
                type="text"
                className="form-control"
                placeholder="Budi Susanto"
                value={picName}
                onChange={(e) => setPicName(e.target.value)}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Email Klien (Untuk Notifikasi)</label>
              <input
                type="email"
                className="form-control"
                placeholder="pic@klien.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Nomor Telepon</label>
              <input
                type="text"
                className="form-control"
                placeholder="0812XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="col-md-8">
              <label className="form-label small fw-semibold">Alamat Kantor</label>
              <input
                type="text"
                className="form-control"
                placeholder="Jl. Perkantoran No. 10, Jakarta"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2">
              {editingClient && (
                <button type="button" className="btn btn-outline-secondary px-4" onClick={handleCancelEdit}>
                  Batal
                </button>
              )}
              <button type="submit" className="btn btn-primary active-gradient text-white px-4" disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : (editingClient ? 'Simpan Perubahan' : 'Daftarkan Klien')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Clients list table */}
      <div className="card border-0 shadow-sm rounded-4 p-4">
        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Nama Perusahaan</th>
                  <th>PIC Hubungan</th>
                  <th>Email</th>
                  <th>Telepon</th>
                  <th>Alamat Kantor</th>
                  <th className="text-end" style={{ width: '120px' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {clients.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-5 text-muted">Belum ada klien terdaftar.</td>
                  </tr>
                ) : (
                  clients.map(c => (
                    <tr key={c.id}>
                      <td className="fw-bold text-dark">{c.companyName}</td>
                      <td>{c.picName}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || '-'}</td>
                      <td>{c.address || '-'}</td>
                      <td className="text-end">
                        <div className="d-flex justify-content-end gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary p-2 d-flex align-items-center justify-content-center rounded-circle"
                            onClick={() => handleStartEdit(c)}
                            title="Edit Klien"
                            style={{ width: '36px', height: '36px' }}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-pencil" viewBox="0 0 16 16">
                              <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586-1.053L10.5 3.75 3 11.25l-.485 2.425 2.425-.485 7.5-7.5-1.586-1.586z"/>
                            </svg>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger p-2 d-flex align-items-center justify-content-center rounded-circle"
                            onClick={() => handleDelete(c.id, c.companyName)}
                            title="Hapus Klien"
                            style={{ width: '36px', height: '36px' }}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-trash" viewBox="0 0 16 16">
                              <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                              <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                            </svg>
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
