import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import {
  FileText, Cpu, Globe, Shield, Download, ChevronRight,
  CheckCircle, Layout, TrendingUp, Trash2, Edit3, Plus, ArrowRight, Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Home = ({ setIsAuthOpen }) => {
  const { t, formatN } = useLanguage();
  const { user, savedCvs, deleteCv } = useAuth();
  const [stats, setStats] = useState({ users: 0, cvs: 0 });

  // Fetch real stats from Backend
  useEffect(() => {
    fetch('http://localhost:5005/api/stats')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStats(data.stats);
        }
      })
      .catch(err => console.log('Stats error:', err));
  }, []);

  const fadeIn = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
  };

  const stagger = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true }
  };

  const DashboardView = () => {
    return (
      <section className="dashboard-section container" style={{ paddingTop: 160, paddingBottom: 60, minHeight: '100vh' }}>
        <motion.div {...fadeIn}>
          <div className="flex-between" style={{ marginBottom: 40, flexWrap: 'wrap', gap: 20 }}>
            <div>
              <h2 style={{ fontSize: '2.2rem' }}>
                {t('nav_hello')}, <span className="text-gradient">{user.name}</span>!
              </h2>
              <p className="text-secondary">{t('dash_subtitle')}</p>
            </div>
            <button className="btn-primary" onClick={() => window.location.href='/builder'} style={{ padding: '12px 28px' }}>
              <Plus size={18} /> {t('dash_new_cv')}
            </button>
          </div>

          <div className="stats-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, marginBottom: 48 }}>
            <div className="stat-card glass-card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div className="stat-icon" style={{ background: 'var(--primary-glow)', color: 'var(--primary)', padding: 16, borderRadius: 16 }}>
                  <FileText size={28} />
                </div>
                <div>
                  <div style={{ fontSize: '2rem', fontWeight: 800 }}>{savedCvs.length}</div>
                  <div style={{ color: 'var(--text-muted)' }}>{t('dash_total_cvs')}</div>
                </div>
              </div>
            </div>
            <div className="stat-card glass-card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div className="stat-icon" style={{ background: 'var(--secondary-glow)', color: 'var(--secondary)', padding: 16, borderRadius: 16 }}>
                  <TrendingUp size={28} />
                </div>
                <div>
                  <div style={{ fontSize: '2rem', fontWeight: 800 }}>{savedCvs.length > 0 ? '85%' : '0%'}</div>
                  <div style={{ color: 'var(--text-muted)' }}>{t('dash_quality')}</div>
                </div>
              </div>
            </div>
            <div className="stat-card glass-card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div className="stat-icon" style={{ background: 'var(--accent-glow)', color: 'var(--accent)', padding: 16, borderRadius: 16 }}>
                  <Download size={28} />
                </div>
                <div>
                  <div style={{ fontSize: '2rem', fontWeight: 800 }}>{savedCvs.length * 2}</div>
                  <div style={{ color: 'var(--text-muted)' }}>{t('dash_downloads')}</div>
                </div>
              </div>
            </div>
          </div>

          <h3 style={{ fontSize: '1.4rem', marginBottom: 24 }}>{t('dash_my_cvs')}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
            {savedCvs.length > 0 ? savedCvs.map(cv => (
              <motion.div key={cv.id} className="glass-card" style={{ padding: 24, position: 'relative' }} {...stagger}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                  <div style={{ background: 'var(--secondary-glow)', color: 'var(--secondary)', width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={22} />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-ghost" style={{ padding: 8 }} onClick={() => toast.success("Tez orada tahrirlash oynasi ochiladi")}><Edit3 size={18} /></button>
                    <button className="btn-ghost" style={{ padding: 8, color: 'var(--danger)' }} onClick={() => deleteCv(cv.id)}><Trash2 size={18} /></button>
                  </div>
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>
                  {cv.personal?.title || cv.personal?.name || 'Professional CV'}
                </h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)' }}></div>
                  {new Date(cv.createdAt).toLocaleDateString()}
                </div>
                <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => window.print()}>
                  <Download size={16} /> {t('dash_download_pdf')}
                </button>
              </motion.div>
            )) : (
              <div style={{ padding: 60, textAlign: 'center', background: 'var(--bg-tertiary)', borderRadius: 20, gridColumn: '1 / -1', border: '1px dashed var(--primary)' }}>
                <FileText size={48} style={{ color: 'var(--primary)', margin: '0 auto 16px' }} />
                <h3 style={{ marginBottom: 8 }}>{t('dash_no_cv_title')}</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>{t('dash_no_cv_desc')}</p>
                <button className="btn-primary" onClick={() => window.location.href='/builder'} style={{ margin: '0 auto' }}>
                  <Plus size={18} /> {t('dash_new_cv')}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </section>
    );
  };

  return (
    <>
      {user ? <DashboardView /> : (
        <section className="hero-section">
          <div className="hero-content">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}>
              <div className="hero-badge">{t('hero_badge')}</div>
              <h1 className="hero-title">
                {t('hero_title_1')} <br />
                <span className="text-gradient">{t('hero_title_2')}</span>{' '}
                {t('hero_title_3')}
              </h1>
              <p className="hero-subtitle">{t('hero_subtitle')}</p>
              <div className="hero-actions" style={{ justifyContent: 'center' }}>
                <button className="btn-primary" onClick={() => setIsAuthOpen(true)} style={{ padding: '18px 44px', fontSize: '1.2rem', boxShadow: '0 8px 16px var(--primary-glow)' }}>
                  {t('hero_btn_start')} <ArrowRight size={20} />
                </button>
              </div>
            </motion.div>

            <motion.div className="hero-stats" {...fadeIn} transition={{ duration: 0.8, delay: 0.3 }}>
              {[
                { value: formatN(stats.users) || '...', label: t('hero_stats_users') },
                { value: formatN(stats.cvs) || '...', label: t('hero_stats_cvs') },
                { value: formatN(4), label: t('hero_stats_templates') },
                { value: formatN(4), label: t('hero_stats_languages') }
              ].map((stat, i) => (
                <div className="hero-stat" key={i}>
                  <div className="hero-stat-value text-gradient">{stat.value}</div>
                  <div className="hero-stat-label">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>
      )}

      <section id="features" className="section">
        <div className="container">
          <motion.div className="section-header" {...fadeIn}>
            <h2>{t('features_title')}</h2>
            <p>{t('features_subtitle')}</p>
          </motion.div>
          <div className="features-grid">
            {[
              { icon: <Cpu size={28} />, title: t('feat_ai_title'), desc: t('feat_ai_desc'), color: 'purple' },
              { icon: <Layout size={28} />, title: t('feat_templates_title'), desc: t('feat_templates_desc'), color: 'green' },
              { icon: <Globe size={28} />, title: t('feat_multilang_title'), desc: t('feat_multilang_desc'), color: 'gold' },
              { icon: <Zap size={28} />, title: t('feat_realtime_title'), desc: t('feat_realtime_desc'), color: 'purple' },
              { icon: <Download size={28} />, title: t('feat_pdf_title'), desc: t('feat_pdf_desc'), color: 'green' },
              { icon: <Shield size={28} />, title: t('feat_secure_title'), desc: t('feat_secure_desc'), color: 'blue' }
            ].map((feature, i) => (
              <motion.div key={i} className="feature-card glass-card" {...stagger} transition={{ duration: 0.4, delay: i * 0.1 }}>
                <div className={`feature-icon ${feature.color}`}>{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p style={{ color: 'var(--text-muted)' }}>{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="templates" className="section" style={{ background: 'var(--bg-tertiary)' }}>
        <div className="container">
          <motion.div className="section-header" {...fadeIn}>
            <h2>{t('templates_title')}</h2>
            <p>{t('templates_subtitle')}</p>
          </motion.div>
          <div className="templates-grid">
            {[
              { id: 'modern', borderColor: 'var(--primary)' },
              { id: 'classic', borderColor: 'var(--text-primary)' },
              { id: 'minimal', borderColor: 'var(--text-muted)' },
              { id: 'creative', borderColor: 'var(--accent)' }
            ].map((tpl, i) => (
              <motion.div key={tpl.id} className="template-card glass-card" {...stagger} transition={{ duration: 0.4, delay: i * 0.12 }} onClick={() => setIsAuthOpen(true)}>
                <div className={`template-preview template-preview-${tpl.id}`}>
                  <div className="template-mini-cv">
                    <div className="template-mini-header" style={{ borderColor: tpl.borderColor }}>
                      <div className="template-mini-avatar" style={{ background: tpl.borderColor }}></div>
                      <div>
                        <div className="template-mini-name" style={{ fontSize: '0.6rem', fontWeight: 'bold' }}>John Doe</div>
                        <div className="template-mini-title" style={{ fontSize: '0.4rem' }}>Developer</div>
                      </div>
                    </div>
                    <div className="template-mini-line medium" style={{ background: '#e2e8f0', height: 4, borderRadius: 2 }}></div>
                    <div className="template-mini-line short" style={{ background: '#cbd5e1', height: 4, borderRadius: 2, width: '60%' }}></div>
                    <div className="template-mini-line medium" style={{ background: '#e2e8f0', height: 4, borderRadius: 2, marginTop: 4 }}></div>
                    <div className="template-mini-line" style={{ background: '#cbd5e1', height: 4, borderRadius: 2, width: '90%' }}></div>
                    <div className="template-mini-line short" style={{ background: '#f1f5f9', height: 4, borderRadius: 2 }}></div>
                    <div className="template-mini-line medium" style={{ background: '#e2e8f0', height: 4, borderRadius: 2, marginTop: 4 }}></div>
                  </div>
                </div>
                <div className="template-info" style={{ padding: 24 }}>
                  <h3 style={{ marginBottom: 8 }}>{t(`template_${tpl.id}`)}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{t(`template_${tpl.id}_desc`)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="section">
        <div className="container">
          <motion.div className="section-header" {...fadeIn}>
            <h2>{t('pricing_title')}</h2>
            <p>{t('pricing_subtitle')}</p>
          </motion.div>
          <div className="pricing-grid">
            {[
              { name: t('pricing_free'), price: formatN("0"), features: t('pricing_free_features').map(f => typeof f === 'string' ? f : f), popular: false },
              { name: t('pricing_pro'), price: formatN("9.99"), features: t('pricing_pro_features'), popular: true },
              { name: t('pricing_enterprise'), price: formatN("29.99"), features: t('pricing_enterprise_features'), popular: false }
            ].map((plan, i) => (
              <motion.div key={i} className={`pricing-card glass-card ${plan.popular ? 'popular' : ''}`}
                {...stagger} transition={{ duration: 0.4, delay: i * 0.1 }} style={{ padding: 40, border: plan.popular ? '2px solid var(--primary)' : undefined }}>
                {plan.popular && <div className="pricing-badge">{t('pricing_popular')}</div>}
                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: 16 }}>{plan.name}</h3>
                <div className="pricing-price" style={{ display: 'flex', alignItems: 'flex-start', gap: 4, marginBottom: 32 }}>
                  <span style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>$</span>
                  <span style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1, color: 'var(--text-primary)' }}>{plan.price}</span>
                  <span style={{ fontSize: '1rem', color: 'var(--text-muted)', marginTop: 8 }}>{t('pricing_monthly')}</span>
                </div>
                <ul className="pricing-features" style={{ listStyle: 'none', padding: 0, margin: '0 0 32px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {plan.features.map((feature, j) => (
                    <li key={j} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <CheckCircle size={20} style={{ color: plan.popular ? 'var(--primary)' : 'var(--secondary)' }} />
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  className={plan.popular ? 'btn-primary' : 'btn-secondary'}
                  style={{ width: '100%', justifyContent: 'center', padding: '16px' }}
                  onClick={() => setIsAuthOpen(true)}
                >
                  {plan.popular ? t('pricing_btn_upgrade') : t('pricing_btn_start')}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
