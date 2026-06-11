import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

// ─── Config for dark-mode premium glassmorphism ─────────────────────────────
const TYPE_CONFIG = {
  danger: {
    bg: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(239, 68, 68, 0.04) 100%)',
    border: 'rgba(239, 68, 68, 0.35)',
    titleColor: '#ff8a8a',
    messageColor: '#f1f5f9',
    btnBg: 'rgba(239, 68, 68, 0.18)',
    btnColor: '#ff8a8a',
    btnBorder: 'rgba(239, 68, 68, 0.3)',
  },
  warning: {
    bg: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(245, 158, 11, 0.04) 100%)',
    border: 'rgba(245, 158, 11, 0.35)',
    titleColor: '#ffe082',
    messageColor: '#f1f5f9',
    btnBg: 'rgba(245, 158, 11, 0.18)',
    btnColor: '#ffe082',
    btnBorder: 'rgba(245, 158, 11, 0.3)',
  },
  success: {
    bg: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.04) 100%)',
    border: 'rgba(16, 185, 129, 0.35)',
    titleColor: '#a7f3d0',
    messageColor: '#f1f5f9',
    btnBg: 'rgba(16, 185, 129, 0.18)',
    btnColor: '#a7f3d0',
    btnBorder: 'rgba(16, 185, 129, 0.3)',
  },
  info: {
    bg: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(6, 182, 212, 0.04) 100%)',
    border: 'rgba(6, 182, 212, 0.35)',
    titleColor: '#a5f3fc',
    messageColor: '#f1f5f9',
    btnBg: 'rgba(6, 182, 212, 0.18)',
    btnColor: '#a5f3fc',
    btnBorder: 'rgba(6, 182, 212, 0.3)',
  },
};

// ─── Individual Insight Card ──────────────────────────────────────────────────
const InsightCard = ({ insight, index, onRemind, onDiscuss }) => {
  const [visible, setVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const cfg = TYPE_CONFIG[insight.type] || TYPE_CONFIG.info;

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), index * 200);
    return () => clearTimeout(timer);
  }, [index]);

  const handleRemind = async () => {
    if (!insight.action?.invoiceIds?.length) return;
    setSending(true);
    await onRemind(insight.action.invoiceIds, insight.id);
    setSending(false);
  };

  return (
    <div
      style={{
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        borderRadius: '12px',
        padding: '14px 16px',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 0.4s ease, transform 0.4s ease',
        marginBottom: '12px',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
        <span style={{ fontSize: '18px', lineHeight: 1 }}>{insight.icon}</span>
        <div style={{ flex: 1 }}>
          <p style={{
            margin: 0,
            fontWeight: 700,
            fontSize: '13px',
            color: cfg.titleColor,
            lineHeight: 1.3,
          }}>
            {insight.title}
          </p>
        </div>
      </div>

      {/* Message */}
      <p style={{
        margin: '0 0 12px 0',
        fontSize: '12px',
        color: cfg.messageColor,
        lineHeight: 1.5,
      }}>
        {insight.message}
      </p>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {insight.action && (
          <button
            onClick={handleRemind}
            disabled={sending}
            style={{
              padding: '5px 12px',
              fontSize: '11px',
              fontWeight: 600,
              borderRadius: '20px',
              border: `1px solid ${cfg.btnBorder}`,
              background: cfg.btnBg,
              color: cfg.btnColor,
              cursor: sending ? 'not-allowed' : 'pointer',
              opacity: sending ? 0.7 : 1,
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {sending ? (
              <>
                <span style={{
                  display: 'inline-block',
                  width: '10px',
                  height: '10px',
                  border: `2px solid ${cfg.btnColor}`,
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }} />
                Mengirim...
              </>
            ) : (
              insight.action.label
            )}
          </button>
        )}

        {insight.chatPrompt && (
          <button
            onClick={() => onDiscuss(insight.chatPrompt)}
            style={{
              padding: '5px 12px',
              fontSize: '11px',
              fontWeight: 600,
              borderRadius: '20px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: 'rgba(255, 255, 255, 0.06)',
              color: '#e2e8f0',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
            }}
          >
            Diskusikan →
          </button>
        )}
      </div>
    </div>
  );
};

// ─── Dark Theme Skeleton Loader ───────────────────────────────────────────────
const SkeletonCard = ({ index }) => (
  <div
    style={{
      background: 'rgba(255, 255, 255, 0.02)',
      border: '1px solid var(--glass-border)',
      borderRadius: '12px',
      padding: '14px 16px',
      marginBottom: '10px',
      animation: `pulse 1.4s ease-in-out ${index * 0.2}s infinite`,
    }}
  >
    <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
      <div style={{ width: '18px', height: '18px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '50%' }} />
      <div style={{ flex: 1, height: '13px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '4px' }} />
    </div>
    <div style={{ height: '11px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '4px', marginBottom: '6px' }} />
    <div style={{ height: '11px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '4px', width: '75%' }} />
  </div>
);

// ─── Toast Notifications ──────────────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = {
    success: { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.3)', color: '#a7f3d0' },
    error:   { bg: 'rgba(239, 68, 68, 0.15)', border: 'rgba(239, 68, 68, 0.3)', color: '#ff8a8a' },
    info:    { bg: 'rgba(6, 182, 212, 0.15)', border: 'rgba(6, 182, 212, 0.3)', color: '#a5f3fc' },
  };
  const c = colors[type] || colors.info;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      background: c.bg,
      border: `1px solid ${c.border}`,
      color: c.color,
      padding: '12px 18px',
      borderRadius: '12px',
      fontSize: '13px',
      fontWeight: 600,
      boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      zIndex: 9999,
      maxWidth: '320px',
      animation: 'slideInRight 0.3s ease',
    }}>
      {message}
    </div>
  );
};

// ─── Main AI Agent Insight Panel ──────────────────────────────────────────────
const AgentInsightPanel = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [reminderSent, setReminderSent] = useState(new Set());
  const navigate = useNavigate();

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const res = await api.get('/agent/insights');
        if (res.data.success) {
          setInsights(res.data.insights || []);
        }
      } catch (err) {
        console.error('[AgentPanel] Failed to fetch insights:', err);
        setInsights([{
          id: 'error',
          type: 'info',
          icon: '⚠️',
          title: 'Agent Tidak Tersedia',
          message: 'Tidak dapat terhubung ke AI Agent. Pastikan server berjalan.',
          action: null,
          chatPrompt: null,
        }]);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, []);

  const handleRemind = useCallback(async (invoiceIds, insightId) => {
    try {
      const res = await api.post('/agent/remind', { invoiceIds });
      if (res.data.success) {
        const isMock = !res.data.smtpConfigured;
        showToast(
          isMock
            ? `✅ Reminder tercatat untuk ${invoiceIds.length} klien (mode demo)`
            : `✅ Reminder dikirim ke ${invoiceIds.length} klien via email`,
          'success'
        );
        setReminderSent(prev => new Set([...prev, insightId]));
      }
    } catch (err) {
      showToast('❌ Gagal mengirim reminder. Coba lagi.', 'error');
    }
  }, [showToast]);

  const handleDiscuss = useCallback((chatPrompt) => {
    navigate(`/ai-chat?prompt=${encodeURIComponent(chatPrompt)}`);
  }, [navigate]);

  return (
    <>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      <div style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'var(--glass-blur)',
        WebkitBackdropFilter: 'var(--glass-blur)',
        border: '1px solid var(--glass-border)',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.25)',
      }}>
        {/* Header Panel */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '28px',
              height: '28px',
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              boxShadow: '0 0 10px rgba(99, 102, 241, 0.4)',
            }}>
              🤖
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)' }}>
                AI Agent Insights
              </p>
              <p style={{ margin: 0, fontSize: '10px', color: 'var(--text-muted)' }}>
                {loading ? 'Sedang menganalisis...' : `${insights.length} insight ditemukan`}
              </p>
            </div>
          </div>

          {/* Live indicator */}
          {!loading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <div style={{
                width: '7px',
                height: '7px',
                background: '#10b981',
                borderRadius: '50%',
                animation: 'pulse 2s ease-in-out infinite',
                boxShadow: '0 0 8px #10b981',
              }} />
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Live</span>
            </div>
          )}
        </div>

        {/* Content list */}
        {loading ? (
          <>
            <SkeletonCard index={0} />
            <SkeletonCard index={1} />
          </>
        ) : (
          insights.map((insight, idx) => (
            <InsightCard
              key={insight.id}
              insight={insight}
              index={idx}
              onRemind={handleRemind}
              onDiscuss={handleDiscuss}
            />
          ))
        )}
      </div>

      {/* Toast */}
      {toast && (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
};

export default AgentInsightPanel;
