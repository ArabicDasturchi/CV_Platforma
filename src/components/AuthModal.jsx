import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Mail, Lock, User } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';

const AuthModal = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { login, register, googleLogin } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLogin && !formData.name) return setError(t('auth_name') + " kiriting");
    if (!formData.email || !formData.password) return setError("Barcha maydonlarni to'ldiring");
    
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        const data = await login(formData.email, formData.password);
        if (data.success) {
          onClose();
          resetForm();
        } else {
          setError(data.message);
        }
      } else {
        const data = await register(formData.name, formData.email, formData.password);
        if (data.success) {
          setIsLogin(true);
          setFormData({ ...formData, password: '' });
          setError('');
        } else {
          setError(data.message);
        }
      }
    } catch (err) {
      setError('Server xatosi');
    } finally {
      setLoading(false);
    }
  };

  const handleRealGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        const userInfo = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        }).then(res => res.json());

        const res = await fetch('http://localhost:5005/api/google-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            email: userInfo.email, 
            name: userInfo.name, 
            picture: userInfo.picture 
          })
        });
        const data = await res.json();
        if(data.success) {
          localStorage.setItem('cvpro_token', data.token);
          localStorage.setItem('cvpro_user', JSON.stringify(data.user));
          toast.success("Muvaffaqiyatli kirdingiz!");
          window.location.reload(); 
        } else {
          setError(data.message || "Google ulanishda xatolik.");
        }
      } catch(e) {
        setError("Google profil ma'lumotlarini olishda xatolik.");
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setError("Google orqali kirish bekor qilindi yoki xatolik yuz berdi.");
    }
  });

  const resetForm = () => {
    setFormData({ name: '', email: '', password: '' });
    setError('');
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setFormData({ name: '', email: '', password: '' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="auth-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ zIndex: 1000 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          {true && (
            <motion.div
              className="auth-modal"
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: 'spring', damping: 25 }}
            >
              <button className="auth-modal-close" onClick={onClose} style={{ position: 'absolute', top: 20, right: 20, background: 'var(--bg-tertiary)', borderRadius: '50%', padding: 6, display: 'flex', color: 'var(--text-primary)' }}>
                <X size={22} />
              </button>

              <div className="auth-header">
                <div className="auth-header-icon" style={{ display: 'inline-flex', background: 'var(--primary-glow)', color: 'var(--primary)', padding: 16, borderRadius: '50%', marginBottom: 16 }}>
                  <Sparkles size={28} />
                </div>
                <h2>{isLogin ? t('auth_welcome') : t('auth_register')}</h2>
                <p>{isLogin ? t('auth_login_desc') : t('auth_register_desc')}</p>
              </div>

              {error && <div className="auth-error" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px', borderRadius: 8, marginBottom: 16, fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {!isLogin && (
                  <div className="form-group" style={{ textAlign: document.documentElement.dir === 'rtl' ? 'right' : 'left' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>{t('auth_name')}</label>
                    <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                      <User size={18} className="icon" style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: document.documentElement.dir === 'rtl' ? 'auto' : 16, right: document.documentElement.dir === 'rtl' ? 16 : 'auto', color: 'var(--text-muted)' }} />
                      <input
                        className="form-input"
                        type="text"
                        placeholder="Ali Valiyev"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        style={{ paddingLeft: document.documentElement.dir === 'rtl' ? 16 : 44, paddingRight: document.documentElement.dir === 'rtl' ? 44 : 16 }}
                      />
                    </div>
                  </div>
                )}

                <div className="form-group" style={{ textAlign: document.documentElement.dir === 'rtl' ? 'right' : 'left' }}>
                  <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>{t('auth_email')}</label>
                  <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                    <Mail size={18} className="icon" style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: document.documentElement.dir === 'rtl' ? 'auto' : 16, right: document.documentElement.dir === 'rtl' ? 16 : 'auto', color: 'var(--text-muted)' }} />
                    <input
                      className="form-input"
                      type="email"
                      placeholder="example@mail.com"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      style={{ paddingLeft: document.documentElement.dir === 'rtl' ? 16 : 44, paddingRight: document.documentElement.dir === 'rtl' ? 44 : 16 }}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ textAlign: document.documentElement.dir === 'rtl' ? 'right' : 'left' }}>
                  <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>{t('auth_password')}</label>
                  <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                    <Lock size={18} className="icon" style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: document.documentElement.dir === 'rtl' ? 'auto' : 16, right: document.documentElement.dir === 'rtl' ? 16 : 'auto', color: 'var(--text-muted)' }} />
                    <input
                      className="form-input"
                      type="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      style={{ paddingLeft: document.documentElement.dir === 'rtl' ? 16 : 44, paddingRight: document.documentElement.dir === 'rtl' ? 44 : 16 }}
                    />
                  </div>
                </div>

                <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}>
                  {loading ? t('auth_loading') : (isLogin ? t('auth_login_btn') : t('auth_register_btn'))}
                </button>
              </form>

              <div className="auth-divider" style={{ display: 'flex', alignItems: 'center', margin: '24px 0' }}>
                <div style={{ flex: 1, borderBottom: '1px solid var(--border-color)' }}></div>
                <span style={{ padding: '0 16px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('auth_or')}</span>
                <div style={{ flex: 1, borderBottom: '1px solid var(--border-color)' }}></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button 
                  onClick={() => handleRealGoogle()}
                  disabled={loading}
                  style={{ width: '100%', padding: '12px', background: '#fff', border: '1px solid #dadce0', borderRadius: '4px', cursor: loading ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', color: '#3c4043', fontWeight: 500 }}
                >
                  <svg width="20" height="20" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                  </svg>
                  {t('auth_google')}
                </button>
              </div>

              <div className="auth-switch" style={{ textAlign: 'center', marginTop: 24, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                {isLogin ? t('auth_no_account') : t('auth_has_account')}{' '}
                <span onClick={switchMode} style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 500 }}>
                  {isLogin ? t('auth_switch_register') : t('auth_switch_login')}
                </span>
              </div>
            </motion.div>
          )}

        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
