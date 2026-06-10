import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Settings = () => {
  const { user, updateProfile } = useAuth();

  // --- Profile Edit State ---
  const [profileName, setProfileName] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null); // { type: 'success'|'danger', text }

  // --- Password Change State ---
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [showPasswords, setShowPasswords] = useState(false);

  // --- System Status State ---
  const [systemStatus, setSystemStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);

  // Init name from user context
  useEffect(() => {
    if (user?.name) {
      setProfileName(user.name);
    }
  }, [user]);

  // Fetch real system status from backend
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await api.get('/auth/system-status');
        if (res.data.success) {
          setSystemStatus(res.data.status);
        }
      } catch (err) {
        console.error('Failed to fetch system status:', err.message);
      } finally {
        setStatusLoading(false);
      }
    };
    fetchStatus();
  }, []);

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!profileName.trim()) {
      setProfileMsg({ type: 'danger', text: 'Nama tidak boleh kosong.' });
      return;
    }
    if (profileName.trim() === user?.name) {
      setProfileMsg({ type: 'danger', text: 'Nama belum berubah.' });
      return;
    }
    setProfileSaving(true);
    setProfileMsg(null);
    const result = await updateProfile({ name: profileName.trim() });
    setProfileSaving(false);
    if (result?.success) {
      setProfileMsg({ type: 'success', text: '✅ Nama berhasil diperbarui!' });
    } else {
      setProfileMsg({ type: 'danger', text: result?.message || 'Gagal memperbarui nama.' });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setPasswordMsg({ type: 'danger', text: 'Semua field password wajib diisi.' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ type: 'danger', text: 'Konfirmasi password baru tidak cocok.' });
      return;
    }
    setPasswordSaving(true);
    setPasswordMsg(null);
    const result = await updateProfile({ currentPassword, newPassword, confirmNewPassword });
    setPasswordSaving(false);
    if (result?.success) {
      setPasswordMsg({ type: 'success', text: '✅ Password berhasil diubah!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } else {
      setPasswordMsg({ type: 'danger', text: result?.message || 'Gagal mengubah password.' });
    }
  };

  const renderStatusBadge = (svc) => {
    if (statusLoading) {
      return (
        <span className="badge bg-secondary-subtle text-secondary rounded-pill py-1 px-3">
          <span className="spinner-border spinner-border-sm me-1" style={{ width: '0.6rem', height: '0.6rem' }} />
          Cek...
        </span>
      );
    }
    if (!systemStatus) {
      return <span className="badge bg-secondary-subtle text-secondary rounded-pill py-1 px-3">Tidak diketahui</span>;
    }
    const data = systemStatus[svc];
    if (data?.configured) {
      return <span className="badge bg-success-subtle text-success rounded-pill py-1 px-3">{data.label}</span>;
    }
    return <span className="badge bg-warning-subtle text-warning rounded-pill py-1 px-3">{data?.label || 'Mock Mode'}</span>;
  };

  return (
    <div className="container-fluid p-4">
      <div className="mb-4">
        <h3 className="fw-bold">Pengaturan</h3>
        <p className="text-muted small">Kelola informasi profil akun Anda dan pantau konfigurasi integrasi sistem.</p>
      </div>

      <div className="row g-4">
        {/* LEFT COLUMN */}
        <div className="col-lg-6 d-flex flex-column gap-4">

          {/* Card: Edit Nama */}
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-1">Profil Akun</h5>
            <p className="text-muted small mb-4">Perbarui nama tampilan akun Anda.</p>

            <form onSubmit={handleUpdateName}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">NAMA LENGKAP</label>
                <input
                  id="profile-name"
                  type="text"
                  className="form-control"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Masukkan nama Anda"
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">EMAIL (Tidak dapat diubah)</label>
                <input
                  type="email"
                  className="form-control bg-light"
                  value={user?.email || ''}
                  readOnly
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-muted">HAK AKSES / ROLE (Tidak dapat diubah)</label>
                <input
                  type="text"
                  className="form-control bg-light text-capitalize"
                  value={user?.role || ''}
                  readOnly
                />
              </div>

              {profileMsg && (
                <div className={`alert alert-${profileMsg.type} py-2 small`} role="alert">
                  {profileMsg.text}
                </div>
              )}

              <button
                id="btn-save-profile"
                type="submit"
                className="btn btn-primary rounded-3 px-4"
                disabled={profileSaving}
              >
                {profileSaving ? (
                  <><span className="spinner-border spinner-border-sm me-2" />Menyimpan...</>
                ) : 'Simpan Perubahan'}
              </button>
            </form>
          </div>

          {/* Card: Ubah Password */}
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-1">Ubah Password</h5>
            <p className="text-muted small mb-4">Gunakan password yang kuat (min. 8 karakter, kombinasi huruf & angka).</p>

            <form onSubmit={handleChangePassword}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">PASSWORD LAMA</label>
                <input
                  id="current-password"
                  type={showPasswords ? 'text' : 'password'}
                  className="form-control"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan password saat ini"
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">PASSWORD BARU</label>
                <input
                  id="new-password"
                  type={showPasswords ? 'text' : 'password'}
                  className="form-control"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter, huruf & angka"
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">KONFIRMASI PASSWORD BARU</label>
                <input
                  id="confirm-new-password"
                  type={showPasswords ? 'text' : 'password'}
                  className="form-control"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                />
              </div>

              <div className="form-check mb-4">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="show-passwords"
                  checked={showPasswords}
                  onChange={(e) => setShowPasswords(e.target.checked)}
                />
                <label className="form-check-label small text-muted" htmlFor="show-passwords">
                  Tampilkan password
                </label>
              </div>

              {passwordMsg && (
                <div className={`alert alert-${passwordMsg.type} py-2 small`} role="alert">
                  {passwordMsg.text}
                </div>
              )}

              <button
                id="btn-change-password"
                type="submit"
                className="btn btn-outline-danger rounded-3 px-4"
                disabled={passwordSaving}
              >
                {passwordSaving ? (
                  <><span className="spinner-border spinner-border-sm me-2" />Menyimpan...</>
                ) : 'Ubah Password'}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="col-lg-6 d-flex flex-column gap-4">

          {/* Card: Integrasi Eksternal */}
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-1">Integrasi Eksternal</h5>
            <p className="text-muted small mb-4">
              Status real-time konfigurasi layanan eksternal.
              {systemStatus && Object.values(systemStatus).some(s => !s.configured) && (
                <span className="text-warning ms-1">⚠️ Beberapa layanan berjalan dalam mock mode.</span>
              )}
            </p>

            <div className="d-flex flex-column gap-3">
              {/* Gemini */}
              <div className="d-flex justify-content-between align-items-center border-bottom pb-3">
                <div>
                  <h6 className="fw-bold m-0 small">Google Gemini API</h6>
                  <span className="text-muted" style={{ fontSize: '12px' }}>AI Invoice Generator & Chat Assistant</span>
                  {systemStatus?.gemini && !systemStatus.gemini.configured && (
                    <div className="mt-1">
                      <span className="text-muted" style={{ fontSize: '11px' }}>
                        → Isi <code>GEMINI_API_KEY</code> di file <code>server/.env</code>
                      </span>
                    </div>
                  )}
                </div>
                {renderStatusBadge('gemini')}
              </div>

              {/* Blockchain */}
              <div className="d-flex justify-content-between align-items-center border-bottom pb-3">
                <div>
                  <h6 className="fw-bold m-0 small">Somnia Testnet (Chain 50312)</h6>
                  <span className="text-muted" style={{ fontSize: '12px' }}>Pencatatan hash invoice on-chain</span>
                  {systemStatus?.blockchain && !systemStatus.blockchain.configured && (
                    <div className="mt-1">
                      <span className="text-muted" style={{ fontSize: '11px' }}>
                        → Isi <code>SOMNIA_PRIVATE_KEY</code> & <code>CONTRACT_ADDRESS</code>
                      </span>
                    </div>
                  )}
                </div>
                {renderStatusBadge('blockchain')}
              </div>

              {/* SMTP */}
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="fw-bold m-0 small">SMTP Email Service</h6>
                  <span className="text-muted" style={{ fontSize: '12px' }}>Pengiriman reminder otomatis H-3 & overdue</span>
                  {systemStatus?.smtp && !systemStatus.smtp.configured && (
                    <div className="mt-1">
                      <span className="text-muted" style={{ fontSize: '11px' }}>
                        → Isi <code>SMTP_USER</code> & <code>SMTP_PASS</code> di <code>server/.env</code>
                      </span>
                    </div>
                  )}
                </div>
                {renderStatusBadge('smtp')}
              </div>
            </div>
          </div>

          {/* Card: Info Akun */}
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-3">Info Akun</h5>
            <div className="d-flex flex-column gap-2">
              <div className="d-flex justify-content-between align-items-center border-bottom pb-2">
                <span className="small text-muted fw-semibold">ID Pengguna</span>
                <code className="small">#{user?.id}</code>
              </div>
              <div className="d-flex justify-content-between align-items-center border-bottom pb-2">
                <span className="small text-muted fw-semibold">Nama</span>
                <span className="small fw-bold">{user?.name}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center border-bottom pb-2">
                <span className="small text-muted fw-semibold">Email</span>
                <span className="small">{user?.email}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="small text-muted fw-semibold">Role</span>
                <span className="badge bg-primary-subtle text-primary rounded-pill py-1 px-3 text-capitalize">
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Settings;
