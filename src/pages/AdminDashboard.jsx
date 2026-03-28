import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Users, FileText, Database, Settings, Plus, Mail, Lock, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [data, setData] = useState({ users: [], cvs: [], stats: { users: 0, cvs: 0 } });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '' });
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    fetch('http://localhost:5005/api/admin/data')
      .then(res => res.json())
      .then(d => {
        if(d.success) setData(d.data);
      })
      .catch(() => {
        setErrorMsg("Server bilan ulanib bo'lmadi! Tarmoqni tekshiring (Port 5005).");
      })
      .finally(() => setLoading(false));
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setIsAdding(true);
    try {
      const res = await fetch('http://localhost:5005/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      const resData = await res.json();
      if(resData.success) {
        toast.success("Foydalanuvchi tizimga qo'shildi!");
        setNewUser({ name: '', email: '', password: '' });
        setShowAddUser(false);
        fetchData(); 
      } else {
        toast.error(resData.message);
      }
    } catch {
      toast.error("Tarmoqda xatolik!");
    } finally {
      setIsAdding(false);
    }
  };

  if (!user) {
    return <div className="container" style={{ paddingTop: 160, textAlign: 'center' }}>{t('nav_login')} tasdiqlanmadi. Admin Paneliga kirish uchun ro'yxatdan o'ting!</div>;
  }

  return (
    <div className="container" style={{ paddingTop: 160, paddingBottom: 60, minHeight: '100vh' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 16 }}>
          <h1 style={{ fontSize: '2.5rem', color: 'var(--text-primary)', margin: 0 }}>{t('nav_admin')}</h1>
          <button className="btn-primary" onClick={() => setShowAddUser(!showAddUser)}>
            {showAddUser ? 'Qo\'shishni Bekor Qilish' : <><Plus size={18} /> Yangi Foydalanuvchi Qo'shish</>}
          </button>
        </div>
        <p style={{ color: 'var(--text-muted)', marginBottom: 40 }}>Tizimning umumiy xavfsizlik va ro'yxatdan o'tganlar nazorati markazi.</p>

        {showAddUser && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ background: 'var(--glass-bg)', padding: '30px', borderRadius: '16px', border: '1px solid var(--border-color)', marginBottom: 40 }}>
            <h3 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>Qo'lda Foydalanuvchi Yaratish</h3>
            <form onSubmit={handleCreateUser} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', alignItems: 'end' }}>
              <div>
                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Foydalanuvchi Ismi</label>
                <div style={{ position: 'relative' }}>
                  <UserIcon size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="text" className="form-input" style={{ paddingLeft: 44 }} required value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} placeholder="Ism Familiya" />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Email Manzili</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="email" className="form-input" style={{ paddingLeft: 44 }} required value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} placeholder="email@xizmat.com" />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Maxfiy Parol (min 6ta)</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="password" className="form-input" style={{ paddingLeft: 44 }} required minLength="6" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} placeholder="••••••••" />
                </div>
              </div>
              <button type="submit" className="btn-primary" disabled={isAdding} style={{ height: '46px' }}>
                {isAdding ? 'Saqlanmoqda...' : 'Tasdiqlash va Qo\'shish'}
              </button>
            </form>
          </motion.div>
        )}

        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', background: 'var(--bg-tertiary)', borderRadius: '24px' }}>Serverdan malumot tortib olinmoqda...</div>
        ) : errorMsg ? (
          <div style={{ padding: 40, textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '24px', border: '1px solid #ef4444' }}>
            {errorMsg}
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 24, marginBottom: 40 }}>
              <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ padding: 16, background: 'var(--primary-glow)', color: 'var(--primary)', borderRadius: '16px' }}>
                  <Users size={32} />
                </div>
                <div>
                  <div style={{ fontSize: '2.2rem', fontWeight: 'bold' }}>{data.stats.users}</div>
                  <div style={{ color: 'var(--text-muted)' }}>{t('hero_stats_users')}</div>
                </div>
              </div>
              <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ padding: 16, background: 'var(--secondary-glow)', color: 'var(--secondary)', borderRadius: '16px' }}>
                  <FileText size={32} />
                </div>
                <div>
                  <div style={{ fontSize: '2.2rem', fontWeight: 'bold' }}>{data.stats.cvs}</div>
                  <div style={{ color: 'var(--text-muted)' }}>{t('hero_stats_cvs')}</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1fr)', gap: 32 }}>
              <div className="glass-card" style={{ padding: 24 }}>
                <h3 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Users size={20} /> {t('admin_users')}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {data.users.slice(0, 10).map((u, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: 16, background: 'var(--bg-primary)', borderRadius: 12 }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <strong>{u.name}</strong>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{u.email}</span>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card" style={{ padding: 24 }}>
                <h3 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={20} /> Barcha CV lar logi
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {data.cvs.slice(0, 10).map((cv, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: 16, background: 'var(--bg-primary)', borderRadius: 12 }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <strong>{cv.personal?.title || 'CV'}</strong>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>User ID: {cv.userId}</span>
                      </div>
                      <span style={{ fontSize: '0.85rem', padding: '4px 12px', background: 'var(--primary-glow)', color: 'var(--primary)', borderRadius: 20, alignSelf: 'center' }}>
                        {cv.template}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
