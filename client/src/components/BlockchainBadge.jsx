import React, { useState } from 'react';
import api from '../services/api';

const BlockchainBadge = ({ invoice, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const handleRecord = async () => {
    if (!window.confirm('Apakah Anda yakin ingin mendaftarkan tanda tangan (hash) invoice ini secara permanen di Somnia Blockchain?')) {
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/blockchain/record', { invoiceId: invoice.id });
      if (res.data.success) {
        alert('Sukses! Invoice telah diarsipkan secara permanen on-chain di Somnia Network.\n\nHash Transaksi:\n' + res.data.txHash);
        if (onSuccess) {
          onSuccess(res.data);
        }
      }
    } catch (err) {
      alert('Gagal merecord ke blockchain: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const explorerBaseUrl = import.meta.env.VITE_SOMNIA_EXPLORER || 'https://shannon-explorer.somnia.network';

  if (invoice.onChain) {
    return (
      <div className="d-inline-flex align-items-center gap-2">
        <span className="badge bg-success d-flex align-items-center gap-1 py-2 px-3 fs-7">
          <span>⛓️</span> On-Chain ✓
        </span>
        <a
          href={`${explorerBaseUrl}/tx/${invoice.txHash}`}
          target="_blank"
          rel="noreferrer"
          className="btn btn-xs btn-outline-success"
          style={{ fontSize: '11px', padding: '2px 8px' }}
        >
          Lihat di Explorer ↗
        </a>
      </div>
    );
  }

  // Only paid invoices can be archived on blockchain
  if (invoice.status !== 'paid') {
    return (
      <div className="text-muted small">
        * Status harus "Paid" untuk mencatat ke Blockchain.
      </div>
    );
  }

  return (
    <button
      className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
      onClick={handleRecord}
      disabled={loading}
    >
      {loading ? (
        <>
          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          Merecord...
        </>
      ) : (
        <>
          <span>⛓️</span> Record to Blockchain
        </>
      )}
    </button>
  );
};

export default BlockchainBadge;
