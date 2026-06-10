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

  // Chart configuration
  const chartData = {
    labels: revenueData.map(d => d.month),
    datasets: [
      {
        label: 'Pendapatan Diterima (Lunas)',
        data: revenueData.map(d => d.total),
        backgroundColor: 'rgba(59, 130, 246, 0.85)', // Accent Blue
        borderColor: 'rgb(37, 99, 235)',
        borderWidth: 1,
        borderRadius: 8
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { family: 'Inter, system-ui', size: 12 }
        }
      },
      title: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return 'Rp ' + (value / 1000000) + 'jt';
          }
        }
      }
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

  return (
    <div className="container-fluid p-4">
      <div className="mb-4">
        <h3 className="fw-bold">Laporan Keuangan</h3>
        <p className="text-muted small">Visualisasi performa cash flow, pendapatan terkumpul, dan piutang usaha Web4Go.</p>
      </div>

      {/* Analytics Summaries */}
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
            <span className="text-muted small fw-bold">PENDAPATAN BERHASIL DICAIRKAN</span>
            <h3 className="fw-bold text-success mt-2">{formatRupiah(summary?.paidAmount)}</h3>
            <span className="text-muted small">Dari {summary?.paidInvoicesCount || 0} invoice lunas</span>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
            <span className="text-muted small fw-bold">PIUTANG BERJALAN (PENDING)</span>
            <h3 className="fw-bold text-warning mt-2">{formatRupiah(summary?.pendingAmount)}</h3>
            <span className="text-muted small">Dari {summary?.sentInvoicesCount || 0} invoice terkirim</span>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
            <span className="text-muted small fw-bold">PIUTANG TERLAMBAT (OVERDUE)</span>
            <h3 className="fw-bold text-danger mt-2">{formatRupiah(summary?.overdueAmount)}</h3>
            <span className="text-muted small">Dari {summary?.overdueInvoicesCount || 0} invoice jatuh tempo</span>
          </div>
        </div>
      </div>

      {/* Income chart */}
      <div className="card border-0 shadow-sm rounded-4 p-4">
        <h5 className="fw-bold mb-4">Tren Pendapatan Bulanan (6 Bulan Terakhir)</h5>
        {revenueData.length === 0 ? (
          <div className="text-center py-5 text-muted">Belum ada data pendapatan lunas untuk ditampilkan.</div>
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
