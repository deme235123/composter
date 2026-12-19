import { useState } from 'react';

const MODELS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite'];

const box = {
  background: '#0E1B22',
  border: '1px solid #38BDF8',
  borderRadius: '16px',
  color: '#FFFFFF'
};
const field = {
  background: '#081014',
  border: '1px solid #19323E',
  borderRadius: '8px',
  color: '#FFFFFF',
  padding: '8px 10px',
  fontSize: '13px'
};
const button = {
  background: '#2EE59D',
  color: '#081014',
  border: 'none',
  borderRadius: '10px',
  padding: '10px 16px',
  fontWeight: 800,
  cursor: 'pointer'
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [model, setModel] = useState(MODELS[0]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const send = async (e) => {
    e.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    const history = messages;
    setMessages([...history, { role: 'user', text: message }]);
    setText('');
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history, model })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'ასისტენტი ვერ პასუხობს');
      setMessages((list) => [...list, { role: 'model', text: data.reply }]);
    } catch (err) {
      // Drop the unanswered question and give it back to the input
      setMessages(history);
      setText(message);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ position: 'fixed', right: '20px', bottom: '20px', zIndex: 45, textAlign: 'right' }}>
      {open && (
        <div style={{ ...box, width: 'min(340px, calc(100vw - 40px))', padding: '14px', marginBottom: '10px', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
            <strong>EcoPulse AI</strong>
            <select aria-label="მოდელი" value={model} onChange={(e) => setModel(e.target.value)} style={field}>
              {MODELS.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>
          <div aria-live="polite" style={{ height: '260px', overflowY: 'auto', margin: '12px 0', fontSize: '13px' }}>
            {messages.map((m, i) => (
              <p key={i} style={{ whiteSpace: 'pre-wrap', margin: '0 0 10px', color: m.role === 'user' ? '#38BDF8' : '#FFFFFF' }}>
                {m.text}
              </p>
            ))}
            {busy && <p style={{ color: '#2EE59D', margin: 0 }}>...</p>}
            {error && <p role="alert" style={{ color: '#FF7B7B', margin: 0 }}>{error}</p>}
          </div>
          <form onSubmit={send} style={{ display: 'flex', gap: '8px' }}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={2000}
              placeholder="დასვი კითხვა..."
              style={{ ...field, flex: 1, minWidth: 0 }}
            />
            <button type="submit" disabled={busy} style={button}>➤</button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen(!open)} style={button}>{open ? '✕ დახურვა' : '💬 AI ჩატი'}</button>
    </div>
  );
}
