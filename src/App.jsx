import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Sun, Moon, LogOut, Plus, ChevronDown, Menu, X } from 'lucide-react';

import { useLanguage } from './context/LanguageContext';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';

import Home from './pages/Home';
import StaticPage from './pages/StaticPage';
import AdminDashboard from './pages/AdminDashboard';
import CVBuilder from './components/CVBuilder';
import AIAssistant from './components/AIAssistant';
import AuthModal from './components/AuthModal';

const App = () => {
  const { t, currentLang, switchLanguage, languages } = useLanguage();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [showBuilder, setShowBuilder] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    if (location.hash) {
      setTimeout(() => {
        const el = document.getElementById(location.hash.slice(1));
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  const currentLangData = languages.find(l => l.code === currentLang);

  return (
    <div className="app">
      {/* Auth Modal with "Google Account" flow */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />


      {/* AI Assistant FAB */}
      <AIAssistant />

      {/* Premium Navbar */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <div className="nav-logo" onClick={() => window.location.href='/'} style={{ cursor: 'pointer' }}>
            <div className="logo-icon"><Sparkles size={22} /></div>
            <span style={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em' }}>{t('logo_text')}</span>
          </div>

          <div className="nav-links">
            <a href="/#features">{t('nav_features')}</a>
            <a href="/#templates">{t('nav_templates')}</a>
            <a href="/#pricing">{t('nav_pricing')}</a>
            <a href="/admin" style={{ color: 'var(--primary)', fontWeight: 'bold', borderBottom: '2px solid var(--primary)' }}>{t('nav_admin')}</a>
          </div>

          <div className="nav-actions">
            <div className="lang-switcher">
              <button className="lang-btn" onClick={() => setLangDropdownOpen(!langDropdownOpen)}>
                <span>{currentLangData?.flag}</span>
                <span>{currentLangData?.code.toUpperCase()}</span>
                <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {langDropdownOpen && (
                  <motion.div
                    className="lang-dropdown"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    {languages.map(lang => (
                      <button
                        key={lang.code}
                        className={`lang-option ${currentLang === lang.code ? 'active' : ''}`}
                        onClick={() => { switchLanguage(lang.code); setLangDropdownOpen(false); }}
                      >
                        <span>{lang.flag}</span>
                        <span>{lang.name}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button className="btn-icon" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user ? (
              <>
                <button className="btn-primary" onClick={() => window.location.href='/builder'} style={{ padding: '8px 18px', fontSize: '0.9rem' }}>
                  <Plus size={16} /> {t('nav_create_cv')}
                </button>
                <button className="btn-ghost" onClick={logout} title={t('nav_logout')}>
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <button className="btn-ghost" onClick={() => setIsAuthOpen(true)}>{t('nav_login')}</button>
                <button className="btn-primary" onClick={() => setIsAuthOpen(true)}>
                  {t('nav_start')}
                </button>
              </>
            )}
          </div>

          <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </nav>

      {/* Pages Container with Routing */}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home setIsAuthOpen={setIsAuthOpen} />} />
          <Route path="/builder" element={<CVBuilder />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/about" element={<StaticPage page="about" />} />
          <Route path="/careers" element={<StaticPage page="careers" />} />
          <Route path="/blog" element={<StaticPage page="blog" />} />
          <Route path="/help" element={<StaticPage page="help" />} />
          <Route path="/contact" element={<StaticPage page="contact" />} />
          <Route path="/privacy" element={<StaticPage page="privacy" />} />
        </Routes>
      </AnimatePresence>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="nav-logo" style={{ marginBottom: 16, cursor: 'pointer' }} onClick={() => window.location.href='/'}>
                <div className="logo-icon"><Sparkles size={20} /></div>
                <span style={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em' }}>{t('logo_text')}</span>
              </div>
              <p style={{ color: 'var(--text-muted)' }}>{t('hero_subtitle').substring(0, 60)}...</p>
            </div>
            <div className="footer-col">
              <h4>{t('footer_product')}</h4>
              <a href="/#features">{t('nav_features')}</a>
              <a href="/#templates">{t('nav_templates')}</a>
              <a href="/#pricing">{t('nav_pricing')}</a>
            </div>
            <div className="footer-col">
              <h4>{t('footer_company')}</h4>
              <a href="/about">{t('footer_about')}</a>
              <a href="/careers">{t('footer_careers')}</a>
              <a href="/blog">{t('footer_blog')}</a>
            </div>
            <div className="footer-col">
              <h4>{t('footer_support')}</h4>
              <a href="/help">{t('footer_help')}</a>
              <a href="/contact">{t('footer_contact')}</a>
              <a href="/privacy">{t('footer_privacy')}</a>
            </div>
          </div>
          <div className="footer-bottom">
            {t('footer_rights')}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
