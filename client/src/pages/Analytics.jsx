import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Analytics = () => {
  const [revenueData, setRevenueData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [summaryRes, revenueRes] = await Promise.all([
          api.get('/analytics/summary'),
          api.get('/analytics/revenue')
        ]);
        
        if (summaryRes.data.success) {
          setSummary(summaryRes.data.summary);
        }
        if (revenueRes.data.success) {
          setRevenueData(revenueRes.data.monthlyRevenue);
        }
      } catch (err) {
        console.error('Error fetching analytics data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const formatRupiah = (val) => {
    return 'Rp ' + parseFloat(val || 0).toLocaleString('id-ID');
  };

  // Chart configuration with dark mode palette
  const chartData = {
    labels: revenueData.map(d => d.month),
    datasets: [
      {
        label: 'Pendapatan Diterima (Lunas)',
        data: revenueData.map(d => d.total),
        backgroundColor: 'rgba(99, 102, 241, 0.75)', // Indigo
        borderColor: 'rgb(99, 102, 241)',
        borderWidth: 1,
        borderRadius: 8
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter, system-ui', size: 12 }
        }
      },
      title: {
        display: false
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
          borderColor: 'rgba(255, 255, 255, 0.08)'
        },
        ticks: {
          color: '#94a3b8'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
          borderColor: 'rgba(255, 255, 255, 0.08)'
        },
        ticks: {
          color: '#94a3b8',
          callback: function(value) {
            return 'Rp ' + (value / 1000000) + 'jt';
          }
        }
      }
    }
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

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
          Laporan Keuangan
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0, marginTop: '4px' }}>
          Visualisasi performa cash flow, pendapatan terkumpul, dan piutang usaha Web4Go.
        </p>
      </div>

      {/* Analytics Summaries */}
      <div className="row g-4 mb-4">
        <div className="col-md-4 d-flex">
          <div className="metric-card card-green w-100" style={{ padding: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>PENDAPATAN BERHASIL DICAIRKAN</span>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--success)', marginTop: '8px', marginBottom: '8px' }}>{formatRupiah(summary?.paidAmount)}</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Dari {summary?.paidInvoicesCount || 0} invoice lunas</span>
          </div>
        </div>
        <div className="col-md-4 d-flex">
          <div className="metric-card card-yellow w-100" style={{ padding: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>PIUTANG BERJALAN (PENDING)</span>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--warning)', marginTop: '8px', marginBottom: '8px' }}>{formatRupiah(summary?.pendingAmount)}</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Dari {summary?.sentInvoicesCount || 0} invoice terkirim</span>
          </div>
        </div>
        <div className="col-md-4 d-flex">
          <div className="metric-card card-red w-100" style={{ padding: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>PIUTANG TERLAMBAT (OVERDUE)</span>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--danger)', marginTop: '8px', marginBottom: '8px' }}>{formatRupiah(summary?.overdueAmount)}</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Dari {summary?.overdueInvoicesCount || 0} invoice jatuh tempo</span>
          </div>
        </div>
      </div>

      {/* Income chart */}
      <div 
        className="glass-card" 
        style={{ padding: '24px', animation: 'fadeInUp 0.5s ease both', animationDelay: '0.1s' }}
      >
        <h5 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px' }}>
          Tren Pendapatan Bulanan (6 Bulan Terakhir)
        </h5>
        {revenueData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            Belum ada data pendapatan lunas untuk ditampilkan.
          </div>
        ) : (
          <div style={{ height: '350px', position: 'relative' }}>
            <Bar data={chartData} options={chartOptions} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
