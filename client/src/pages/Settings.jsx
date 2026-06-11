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
        <span className="badge-premium badge-draft" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <span className="spinner-ring" style={{ width: '10px', height: '10px', borderWidth: '2px' }} />
          Cek...
        </span>
      );
    }
    if (!systemStatus) {
      return <span className="badge-premium badge-draft">Tidak diketahui</span>;
    }
    const data = systemStatus[svc];
    if (data?.configured) {
      return <span className="badge-premium badge-paid">{data.label}</span>;
    }
    return <span className="badge-premium badge-sent">{data?.label || 'Mock Mode'}</span>;
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
          Pengaturan
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0, marginTop: '4px' }}>
          Kelola informasi profil akun Anda dan pantau konfigurasi integrasi sistem.
        </p>
      </div>

      <div className="row g-4">
        {/* LEFT COLUMN */}
        <div className="col-lg-6 d-flex flex-column gap-4">

          {/* Card: Edit Nama */}
          <div className="glass-card" style={{ padding: '24px', animation: 'fadeInUp 0.5s ease both' }}>
            <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Profil Akun</h5>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px', marginBottom: '20px' }}>Perbarui nama tampilan akun Anda.</p>

            <form onSubmit={handleUpdateName}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '6px' }}>NAMA LENGKAP</label>
                <input
                  id="profile-name"
                  type="text"
                  className="input-dark"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Masukkan nama Anda"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '6px' }}>EMAIL (Tidak dapat diubah)</label>
                <input
                  type="email"
                  className="input-dark"
                  value={user?.email || ''}
                  readOnly
                  style={{ width: '100%', opacity: 0.6, cursor: 'not-allowed' }}
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '6px' }}>HAK AKSES / ROLE (Tidak dapat diubah)</label>
                <input
                  type="text"
                  className="input-dark"
                  value={user?.role || ''}
                  readOnly
                  style={{ width: '100%', opacity: 0.6, cursor: 'not-allowed', textTransform: 'capitalize' }}
                />
              </div>

              {profileMsg && (
                <div 
                  className="error-alert" 
                  style={{ 
                    fontSize: '0.8rem', 
                    marginBottom: '16px',
                    borderColor: profileMsg.type === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)',
                    background: profileMsg.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                    color: profileMsg.type === 'success' ? 'var(--success)' : 'var(--danger)'
                  }}
                >
                  {profileMsg.text}
                </div>
              )}

              <button
                id="btn-save-profile"
                type="submit"
                className="btn-premium btn-primary-grad"
                disabled={profileSaving}
                style={{ padding: '8px 24px', fontSize: '0.85rem' }}
              >
                {profileSaving ? (
                  <>
                    <span className="spinner-ring" style={{ width: '10px', height: '10px', marginRight: '6px' }} />
                    Menyimpan...
                  </>
                ) : 'Simpan Perubahan'}
              </button>
            </form>
          </div>

          {/* Card: Ubah Password */}
          <div className="glass-card" style={{ padding: '24px', animation: 'fadeInUp 0.5s ease both', animationDelay: '0.1s' }}>
            <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Ubah Password</h5>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px', marginBottom: '20px' }}>Gunakan password yang kuat (min. 8 karakter, kombinasi huruf & angka).</p>

            <form onSubmit={handleChangePassword}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '6px' }}>PASSWORD LAMA</label>
                <input
                  id="current-password"
                  type={showPasswords ? 'text' : 'password'}
                  className="input-dark"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan password saat ini"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '6px' }}>PASSWORD BARU</label>
                <input
                  id="new-password"
                  type={showPasswords ? 'text' : 'password'}
                  className="input-dark"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter, huruf & angka"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '6px' }}>KONFIRMASI PASSWORD BARU</label>
                <input
                  id="confirm-new-password"
                  type={showPasswords ? 'text' : 'password'}
                  className="input-dark"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
                <input
                  type="checkbox"
                  id="show-passwords"
                  checked={showPasswords}
                  onChange={(e) => setShowPasswords(e.target.checked)}
                  style={{ accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
                />
                <label htmlFor="show-passwords" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', cursor: 'pointer', userSelect: 'none' }}>
                  Tampilkan password
                </label>
              </div>

              {passwordMsg && (
                <div 
                  className="error-alert" 
                  style={{ 
                    fontSize: '0.8rem', 
                    marginBottom: '16px',
                    borderColor: passwordMsg.type === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)',
                    background: passwordMsg.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                    color: passwordMsg.type === 'success' ? 'var(--success)' : 'var(--danger)'
                  }}
                >
                  {passwordMsg.text}
                </div>
              )}

              <button
                id="btn-change-password"
                type="submit"
                className="btn-premium btn-ghost"
                disabled={passwordSaving}
                style={{ padding: '8px 24px', fontSize: '0.85rem', color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.3)' }}
              >
                {passwordSaving ? (
                  <>
                    <span className="spinner-ring" style={{ width: '10px', height: '10px', marginRight: '6px' }} />
                    Menyimpan...
                  </>
                ) : 'Ubah Password'}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="col-lg-6 d-flex flex-column gap-4">

          {/* Card: Integrasi Eksternal */}
          <div className="glass-card" style={{ padding: '24px', animation: 'fadeInUp 0.5s ease both' }}>
            <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Integrasi Eksternal</h5>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px', marginBottom: '20px' }}>
              Status real-time konfigurasi layanan eksternal.
              {systemStatus && Object.values(systemStatus).some(s => !s.configured) && (
                <span style={{ color: 'var(--warning)', marginLeft: '6px' }}>⚠️ Mock mode aktif.</span>
              )}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Gemini */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '14px' }}>
                <div>
                  <h6 style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', margin: 0 }}>Google Gemini API</h6>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginTop: '2px' }}>AI Invoice Generator & Chat Assistant</span>
                  {systemStatus?.gemini && !systemStatus.gemini.configured && (
                    <span style={{ color: 'var(--text-muted)', fontSize: '10px', display: 'block', marginTop: '4px' }}>
                      → Isi <code>GEMINI_API_KEY</code> di file <code>server/.env</code>
                    </span>
                  )}
                </div>
                {renderStatusBadge('gemini')}
              </div>

              {/* Blockchain */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '14px' }}>
                <div>
                  <h6 style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', margin: 0 }}>Somnia Testnet (Chain 50312)</h6>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginTop: '2px' }}>Pencatatan hash invoice on-chain</span>
                  {systemStatus?.blockchain && !systemStatus.blockchain.configured && (
                    <span style={{ color: 'var(--text-muted)', fontSize: '10px', display: 'block', marginTop: '4px' }}>
                      → Isi <code>SOMNIA_PRIVATE_KEY</code> & <code>CONTRACT_ADDRESS</code>
                    </span>
                  )}
                </div>
                {renderStatusBadge('blockchain')}
              </div>

              {/* SMTP */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h6 style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', margin: 0 }}>SMTP Email Service</h6>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginTop: '2px' }}>Pengiriman reminder otomatis H-3 & overdue</span>
                  {systemStatus?.smtp && !systemStatus.smtp.configured && (
                    <span style={{ color: 'var(--text-muted)', fontSize: '10px', display: 'block', marginTop: '4px' }}>
                      → Isi <code>SMTP_USER</code> & <code>SMTP_PASS</code> di <code>server/.env</code>
                    </span>
                  )}
                </div>
                {renderStatusBadge('smtp')}
              </div>
            </div>
          </div>

          {/* Card: Info Akun */}
          <div className="glass-card" style={{ padding: '24px', animation: 'fadeInUp 0.5s ease both', animationDelay: '0.1s' }}>
            <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', margin: 0 }}>Info Akun</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>ID Pengguna</span>
                <code style={{ fontSize: '0.75rem', color: 'var(--accent-glow)' }}>#{user?.id}</code>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Nama</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 700 }}>{user?.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Email</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>{user?.email}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Role</span>
                <span className="badge-premium badge-paid" style={{ textTransform: 'capitalize' }}>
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
