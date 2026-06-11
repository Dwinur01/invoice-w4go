import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';

/* ── Parse simple markdown-like syntax ── */
const parseText = (text) => {
  if (!text) return null;

  // Split by newlines, then handle **bold**
  const lines = text.split('\n');
  return lines.map((line, li) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    const rendered = parts.map((part, pi) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={pi}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
    return (
      <React.Fragment key={li}>
        {rendered}
        {li < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
};

/* ── Timestamp helper ── */
const getTimestamp = () =>
  new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

/* ── Send Icon ── */
const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);

/* ── Spinner Icon ── */
const SpinnerIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation: 'spin 0.9s linear infinite', display: 'inline-block' }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);

/* ── Initial message ── */
const INITIAL_MESSAGE = {
  sender: 'model',
  text: 'Halo! Saya asisten virtual keuangan Web4Go. Saya siap membantu Anda menganalisis invoice, memantau piutang overdue, serta merekap keuangan bulanan secara real-time. Ada yang bisa saya bantu hari ini?',
  time: getTimestamp(),
};

const AIChat = () => {
  const [messages, setMessages]   = useState([INITIAL_MESSAGE]);
  const [input, setInput]         = useState('');
  const [loading, setLoading]     = useState(false);

  const chatEndRef       = useRef(null);
  const inputRef         = useRef(null);
  const autoSubmittedRef = useRef(false);
  const location         = useLocation();

  /* Auto-scroll */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  /* ── Send to AI API ── */
  const sendMessage = useCallback(async (userMessage, currentMessages) => {
    setLoading(true);
    try {
      const history = currentMessages.slice(1).map((m) => ({
        sender: m.sender,
        text:   m.text,
      }));

      const res = await api.post('/ai/chat', {
        message: userMessage,
        conversationHistory: history,
      });

      if (res.data.success) {
        setMessages((prev) => [
          ...prev,
          { sender: 'model', text: res.data.reply, time: getTimestamp() },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'model',
          text: 'Maaf, terjadi kesalahan koneksi ke server AI. Silakan coba lagi.',
          time: getTimestamp(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ── Auto-submit from ?prompt= URL ── */
  useEffect(() => {
    if (autoSubmittedRef.current) return;
    const params        = new URLSearchParams(location.search);
    const promptFromUrl = params.get('prompt');
    if (promptFromUrl?.trim()) {
      autoSubmittedRef.current = true;
      const userMessage = promptFromUrl.trim();
      setMessages((prev) => {
        const updated = [...prev, { sender: 'user', text: userMessage, time: getTimestamp() }];
        sendMessage(userMessage, updated);
        return updated;
      });
      window.history.replaceState({}, '', '/ai-chat');
    }
  }, [location.search, sendMessage]);

  /* ── Handle send ── */
  const handleSend = async (e) => {
    e?.preventDefault();
    const msg = input.trim();
    if (!msg || loading) return;

    setInput('');
    setMessages((prev) => {
      const updated = [...prev, { sender: 'user', text: msg, time: getTimestamp() }];
      sendMessage(msg, updated);
      return updated;
    });
    inputRef.current?.focus();
  };

  /* ── Keyboard: Enter send, Shift+Enter newline ── */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  /* ── User initial for avatar ── */
  const userInitial = 'U';

  return (
    <div style={{ padding: '20px', height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>

      {/* ── Chat Wrapper ── */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--glass-bg)',
        backdropFilter: 'var(--glass-blur)',
        WebkitBackdropFilter: 'var(--glass-blur)',
        border: '1px solid var(--glass-border)',
        borderRadius: '20px',
        overflow: 'hidden',
        animation: 'fadeInUp 0.5s ease both',
      }}>

        {/* ── Header ── */}
        <div className="chat-header">
          <div className="chat-ai-avatar">✨</div>

          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 700,
              fontSize: '0.95rem',
              color: 'var(--text-primary)',
            }}>
              Web4Go AI Assistant
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <div className="network-dot" />
                <span style={{ fontSize: '0.72rem', color: 'var(--success)' }}>Online</span>
              </div>
              <span style={{ color: 'var(--glass-border)' }}>·</span>
              <div className="gemini-badge">✨ Powered by Gemini</div>
            </div>
          </div>

          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'right' }}>
            <div>Tanya apa saja</div>
            <div>tentang keuangan Anda</div>
          </div>
        </div>

        {/* ── Messages Body ── */}
        <div
          className="chat-body"
          style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`message-wrap ${msg.sender === 'user' ? 'user' : ''}`}
              style={{ maxWidth: '75%', animationDelay: `${idx * 0.05}s` }}
            >
              {/* Avatar */}
              <div className={`message-avatar ${msg.sender === 'user' ? 'user' : 'ai'}`}>
                {msg.sender === 'user' ? userInitial : '✨'}
              </div>

              {/* Bubble + timestamp */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <div className={`message-bubble ${msg.sender === 'user' ? 'user' : 'ai'}`}>
                  {parseText(msg.text)}
                </div>
                <div
                  className="message-time"
                  style={{ textAlign: msg.sender === 'user' ? 'right' : 'left' }}
                >
                  {msg.time}
                </div>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <div className="message-wrap" style={{ maxWidth: '75%' }}>
              <div className="message-avatar ai">✨</div>
              <div>
                <div className="typing-indicator">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
                <div className="message-time">AI sedang menganalisis…</div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* ── Input Footer ── */}
        <div className="chat-footer">
          <form onSubmit={handleSend} className="chat-input-area">
            <textarea
              ref={inputRef}
              className="chat-input"
              placeholder="Ketik pertanyaan Anda… (Enter kirim, Shift+Enter baris baru)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              rows={1}
              style={{ resize: 'none', overflowY: 'auto', maxHeight: '100px' }}
            />
            <button
              type="submit"
              className={`chat-send-btn ${loading ? 'spinning' : ''}`}
              disabled={loading || !input.trim()}
              title="Kirim pesan"
            >
              {loading ? <SpinnerIcon /> : <SendIcon />}
            </button>
          </form>

          <div style={{
            textAlign: 'center',
            marginTop: '8px',
            fontSize: '0.65rem',
            color: 'var(--text-muted)',
          }}>
            AI dapat membuat kesalahan. Selalu verifikasi informasi keuangan penting.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
