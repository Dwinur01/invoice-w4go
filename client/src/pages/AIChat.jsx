import React, { useState, useRef, useEffect } from 'react';
import api from '../services/api';

const AIChat = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'model',
      text: 'Halo! Saya asisten virtual keuangan Web4Go. Saya siap membantu Anda menganalisis invoice, memantau piutang overdue, serta merekap keuangan bulanan secara real-time. Ada yang bisa saya bantu hari ini?'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const chatEndRef = useRef(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    
    // Add user message to local state
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setLoading(true);

    try {
      // Map local messages to API history format
      const history = messages.slice(1).map(m => ({
        sender: m.sender,
        text: m.text
      }));

      const res = await api.post('/ai/chat', {
        message: userMessage,
        conversationHistory: history
      });

      if (res.data.success) {
        setMessages(prev => [...prev, { sender: 'model', text: res.data.reply }]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { sender: 'model', text: 'Maaf, terjadi kesalahan koneksi ke server AI. Silakan coba lagi.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid p-4 d-flex flex-column" style={{ height: 'calc(100vh - 80px)' }}>
      <div className="mb-3">
        <h3 className="fw-bold m-0">AI Chat Assistant</h3>
        <p className="text-muted small m-0">Tanya apa saja tentang data keuangan, invoice jatuh tempo, atau status klien Anda.</p>
      </div>

      {/* Chat Container */}
      <div className="card border-0 shadow-sm rounded-4 flex-grow-1 d-flex flex-column overflow-hidden">
        {/* Messages Body */}
        <div className="card-body flex-grow-1 overflow-y-auto p-4 d-flex flex-column gap-3 bg-light-subtle">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`d-flex align-items-start gap-2.5 max-width-70 ${msg.sender === 'user' ? 'ms-auto flex-row-reverse' : ''}`}
            >
              <div className={`avatar-circle-sm ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-dark text-white'}`}>
                {msg.sender === 'user' ? '👤' : '✨'}
              </div>
              <div className={`p-3 rounded-4 ${msg.sender === 'user' ? 'bg-primary text-white rounded-tr-0' : 'bg-white border rounded-tl-0 shadow-xs'}`} style={{ whiteSpace: 'pre-line' }}>
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="d-flex align-items-start gap-2.5 max-width-70">
              <div className="avatar-circle-sm bg-dark text-white">✨</div>
              <div className="p-3 bg-white border rounded-4 rounded-tl-0 d-flex align-items-center gap-2">
                <span className="spinner-grow spinner-grow-sm text-primary" role="status"></span>
                <span className="small text-muted">AI sedang menganalisis database...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Footer */}
        <div className="card-footer bg-white border-top p-3">
          <form onSubmit={handleSend} className="d-flex gap-2">
            <input
              type="text"
              className="form-control rounded-pill px-4 py-2.5"
              placeholder="Ketik pertanyaan Anda di sini... (misal: invoice mana yang telat bayar?)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              required
            />
            <button type="submit" className="btn btn-primary active-gradient rounded-pill px-4" disabled={loading}>
              Kirim ➤
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
