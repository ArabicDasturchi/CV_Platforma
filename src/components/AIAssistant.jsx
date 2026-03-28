import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, Download, Edit2, Trash2, Check, Save } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AIAssistant = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const messagesEndRef = useRef(null);

  // Load chats on mount / user change
  useEffect(() => {
    if (user) {
      fetchChats();
    } else {
      const local = localStorage.getItem('guest_chats');
      if (local) setMessages(JSON.parse(local));
      else setMessages([{ id: 'welcome', role: 'bot', content: t('ai_assistant_welcome') || 'Salom! Sizga nima yordam bera olaman?' }]);
    }
  }, [user, t]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (!user) {
      localStorage.setItem('guest_chats', JSON.stringify(messages));
    }
  }, [messages, isOpen, user]);

  const fetchChats = async () => {
    try {
      const res = await fetch('http://localhost:5005/api/chats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('cvpro_token')}` }
      });
      const data = await res.json();
      if (data.success && data.chats.length > 0) {
        setMessages(data.chats);
      } else {
        setMessages([{ id: 'welcome', role: 'bot', content: t('ai_assistant_welcome') || 'Salom! Sizga nima yordam bera olaman?' }]);
      }
    } catch(e) {}
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    
    const userMsg = { id: Date.now().toString(), role: 'user', content: message };
    setMessages(prev => [...prev, userMsg]);
    setMessage('');

    if (user) {
      try {
        const res = await fetch('http://localhost:5005/api/chats', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('cvpro_token')}` 
          },
          body: JSON.stringify({ role: 'user', content: userMsg.content })
        });
        const data = await res.json();
        if (data.success) {
          setMessages(data.chats.length > 0 ? data.chats : [...messages, userMsg]);
        }
      } catch(e) {}
    } else {
      setTimeout(() => {
        const botMsg = { id: Date.now().toString(), role: 'bot', content: "Menda AI imkoniyatlarini to'liq ishlatish uchun ro'yxatdan o'ting!" };
        setMessages(prev => [...prev, botMsg]);
      }, 1000);
    }
  };

  const handleEdit = async (id, oldContent) => {
    setEditingId(id);
    setEditContent(oldContent);
  };

  const saveEdit = async (id) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, content: editContent } : m));
    setEditingId(null);
    if (user && id !== 'welcome') {
      try {
        await fetch(`http://localhost:5005/api/chats/${id}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('cvpro_token')}` 
          },
          body: JSON.stringify({ content: editContent })
        });
        toast.success("O'zgartirildi");
      } catch(e) {}
    }
  };

  const handleDelete = async (id) => {
    setMessages(prev => prev.filter(m => m.id !== id));
    if (user && id !== 'welcome') {
      try {
        await fetch(`http://localhost:5005/api/chats/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${localStorage.getItem('cvpro_token')}` }
        });
        toast.success("O'chirildi");
      } catch(e) {}
    }
  };

  const exportToFile = () => {
    const textContext = messages.map(m => `[${m.role === 'bot' ? 'CVPRO AI' : 'Siz'}]: ${m.content}`).join("\\n\\n");
    const blob = new Blob([textContext], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CVPRO_Chat_${new Date().toLocaleDateString()}.txt`;
    a.click();
    toast.success("Chat fayl bo'lib yuklandi!");
  };

  return (
    <div className="ai-fab" style={{ position: 'fixed', bottom: 30, right: 30, zIndex: 9999 }}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="ai-chat-panel"
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            transition={{ type: 'spring', damping: 25 }}
            style={{ 
              position: 'absolute', bottom: 80, right: 0, width: 350, height: 500, 
              background: 'var(--bg-secondary)', borderRadius: 20, 
              boxShadow: 'var(--shadow-lg), 0 0 40px var(--primary-shadow)', border: '1px solid var(--border-color)',
              display: 'flex', flexDirection: 'column', overflow: 'hidden'
            }}
          >
            <div className="ai-chat-header" style={{ padding: '16px 20px', background: 'var(--glass-bg)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.1rem' }}>
                <Sparkles size={18} style={{ color: 'var(--primary)' }} />
                AI Assistant
              </h4>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={exportToFile} title="Yuklab olish" style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><Download size={18} /></button>
                <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={18} /></button>
              </div>
            </div>

            <div className="ai-chat-body" style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {messages.map(msg => (
                <div key={msg.id} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                  <div style={{
                    background: msg.role === 'user' ? 'var(--gradient-primary)' : 'var(--bg-tertiary)',
                    color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                    padding: '12px 16px', borderRadius: '16px',
                    borderBottomRightRadius: msg.role === 'user' ? 4 : 16,
                    borderBottomLeftRadius: msg.role === 'bot' ? 4 : 16,
                    fontSize: '0.95rem',
                    position: 'relative',
                    group: 'chat-msg'
                  }}>
                    {editingId === msg.id ? (
                      <div>
                        <textarea 
                          value={editContent} 
                          onChange={e => setEditContent(e.target.value)}
                          style={{ width: '100%', minHeight: 60, background: 'rgba(255,255,255,0.1)', color: 'inherit', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 8, padding: 8, marginBottom: 8 }}
                        />
                        <button onClick={() => saveEdit(msg.id)} style={{ background: 'var(--bg-primary)', color: 'var(--primary)', border: 'none', padding: '4px 12px', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}><Save size={14}/> Saqlash</button>
                      </div>
                    ) : msg.content}
                  </div>
                  
                  {msg.role === 'user' && editingId !== msg.id && (
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                      <button onClick={() => handleEdit(msg.id, msg.content)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}><Edit2 size={12} /></button>
                      <button onClick={() => handleDelete(msg.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 2 }}><Trash2 size={12} /></button>
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="ai-chat-input" style={{ padding: 16, borderTop: '1px solid var(--border-color)', display: 'flex', gap: 12, background: 'var(--bg-tertiary)' }}>
              <input
                type="text"
                placeholder={t('ai_assistant_placeholder') || 'Savolingizni yozing...'}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                style={{ flex: 1, background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '10px 16px', borderRadius: 20, color: 'var(--text-primary)', outline: 'none' }}
              />
              <button onClick={handleSend} style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--primary)', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Send size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        className="btn-primary"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: 60, height: 60, borderRadius: '50%', padding: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 32px var(--primary-shadow)', zIndex: 10000
        }}
      >
        {isOpen ? <X size={26} /> : <Sparkles size={26} />}
      </motion.button>
    </div>
  );
};

export default AIAssistant;
