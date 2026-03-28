import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Sparkles, User, FileText, Briefcase, GraduationCap,
  Code, Globe, FolderOpen, Award, Layout, Plus, Trash2, Zap, Menu, X, Download
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import CVPreview from './CVPreview';

const emptyCv = {
  personal: { name: '', email: '', phone: '', title: '', location: '', website: '' },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  languages: [],
  projects: [],
  certificates: []
};

const CVBuilder = () => {
  const { t } = useLanguage();
  const { saveCv, generateAI } = useAuth();
  const [activeTab, setActiveTab] = useState('personal');
  const [template, setTemplate] = useState('modern');
  const [cvData, setCvData] = useState({ ...emptyCv });
  const [magicQuery, setMagicQuery] = useState({ title: '', keywords: '' });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [cvScore, setCvScore] = useState(0);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    let score = 0;
    if (cvData.personal.name) score += 15;
    if (cvData.personal.email) score += 5;
    if (cvData.personal.title) score += 5;
    if (cvData.summary) score += 15;
    if (cvData.experience.length > 0) score += 20;
    if (cvData.education.length > 0) score += 15;
    if (cvData.skills.length > 0) score += 10;
    if (cvData.skills.length > 2) score += 5;
    if (cvData.languages.length > 0) score += 5;
    if (cvData.projects.length > 0) score += 5;
    setCvScore(Math.min(score, 100));
  }, [cvData]);

  const updatePersonal = (field, value) => {
    setCvData(prev => ({ ...prev, personal: { ...prev.personal, [field]: value } }));
  };

  const addItem = (section) => {
    const templates = {
      experience: { id: Date.now(), company: '', position: '', startDate: '', endDate: '', description: '' },
      education: { id: Date.now(), institution: '', degree: '', field: '', startDate: '', endDate: '' },
      skills: { id: Date.now(), name: '', level: 'intermediate' },
      languages: { id: Date.now(), name: '', level: 'professional' },
      projects: { id: Date.now(), name: '', description: '', technologies: '', link: '' },
      certificates: { id: Date.now(), name: '', issuer: '', date: '' }
    };
    setCvData(prev => ({ ...prev, [section]: [...prev[section], templates[section]] }));
  };

  const updateItem = (section, id, field, value) => {
    setCvData(prev => ({
      ...prev,
      [section]: prev[section].map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const removeItem = (section, id) => {
    setCvData(prev => ({ ...prev, [section]: prev[section].filter(item => item.id !== id) }));
  };

  const handleMagicGenerate = async () => {
    if (!magicQuery.title) return;
    setIsGenerating(true);
    try {
      const data = await generateAI(magicQuery.title, magicQuery.keywords);
      if (data.success) {
        setCvData(prev => ({
          ...prev,
          summary: data.data.summary || prev.summary,
          experience: data.data.experience || prev.experience,
          skills: data.data.skills || prev.skills,
          languages: data.data.languages || prev.languages
        }));
        setActiveTab('summary');
      }
    } catch (err) {
      console.error('AI generation error:', err);
    }
    setIsGenerating(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveCv({ ...cvData, template });
      window.location.href = '/';
    } catch (err) {
      console.error('Save error:', err);
    }
    setIsSaving(false);
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  const tabs = [
    { id: 'magic', label: t('tab_magic'), icon: <Sparkles size={18} /> },
    { id: 'personal', label: t('tab_personal'), icon: <User size={18} /> },
    { id: 'summary', label: t('tab_summary'), icon: <FileText size={18} /> },
    { id: 'experience', label: t('tab_experience'), icon: <Briefcase size={18} /> },
    { id: 'education', label: t('tab_education'), icon: <GraduationCap size={18} /> },
    { id: 'skills', label: t('tab_skills'), icon: <Code size={18} /> },
    { id: 'languages', label: t('tab_languages'), icon: <Globe size={18} /> },
    { id: 'projects', label: t('tab_projects'), icon: <FolderOpen size={18} /> },
    { id: 'certificates', label: t('tab_certificates'), icon: <Award size={18} /> },
    { id: 'templates', label: t('tab_design'), icon: <Layout size={18} /> }
  ];

  const scoreColor = cvScore > 70 ? '#34d399' : cvScore > 40 ? '#f59e0b' : '#f87171';

  return (
    <div className="cv-builder-page">
      {/* Top Bar */}
      <div className="builder-topbar">
        <div className="builder-topbar-left">
          <button className="btn-secondary" onClick={() => window.location.href='/'} style={{ padding: '10px 18px' }}>
            <ChevronLeft size={18} /> <span className="desktop-text">{t('builder_back')}</span>
          </button>
          <button className="btn-ghost mobile-menu-btn" onClick={() => setMobileNav(!mobileNav)} style={{ display: 'none' }}>
            {mobileNav ? <X size={22} /> : <Menu size={22} />}
          </button>
          <span className="desktop-text" style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.1rem' }}>
            CV<span className="text-gradient">PRO</span> Builder
          </span>
        </div>
        <div className="builder-topbar-right">
          <div className="score-badge desktop-text">
            <div className="score-ring" style={{ borderColor: scoreColor, color: scoreColor }}>
              {cvScore}%
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{t('builder_completeness')}</span>
          </div>
          <button className="btn-ghost" onClick={handleDownloadPDF}>
            <Download size={18} /> <span className="desktop-text">PDF</span>
          </button>
          <button className="btn-primary" onClick={handleSave} disabled={isSaving} style={{ padding: '10px 24px' }}>
            {isSaving ? t('builder_saving') : t('builder_save')}
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="builder-layout">
        {/* Sidebar Nav */}
        <nav className={`builder-nav ${mobileNav ? 'mobile-show' : ''}`}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`builder-nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => { setActiveTab(tab.id); setMobileNav(false); }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Form Area */}
        <div className="builder-form-area">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              
              {/* AI Magic Tab */}
              {activeTab === 'magic' && (
                <div className="form-section">
                  <div style={{ textAlign: 'center', padding: '32px 0' }}>
                    <div style={{ width: 72, height: 72, margin: '0 auto 20px', borderRadius: 20, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Zap size={36} color="#fff" />
                    </div>
                    <h2>{t('magic_title')}</h2>
                    <p className="form-desc">{t('magic_desc')}</p>
                  </div>
                  <div className="form-group">
                    <label>{t('magic_field_label')}</label>
                    <input className="form-input" type="text" placeholder={t('magic_field_placeholder')}
                      value={magicQuery.title} onChange={(e) => setMagicQuery({...magicQuery, title: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>{t('magic_keywords_label')}</label>
                    <input className="form-input" type="text" placeholder={t('magic_keywords_placeholder')}
                      value={magicQuery.keywords} onChange={(e) => setMagicQuery({...magicQuery, keywords: e.target.value})} />
                  </div>
                  <button className="btn-primary" onClick={handleMagicGenerate} disabled={isGenerating}
                    style={{ width: '100%', justifyContent: 'center', padding: '18px' }}>
                    {isGenerating ? t('magic_generating') : t('magic_generate')}
                  </button>
                </div>
              )}

              {/* Personal Tab */}
              {activeTab === 'personal' && (
                <div className="form-section">
                  <h2>{t('personal_title')}</h2>
                  <p className="form-desc"></p>
                  <div className="input-grid">
                    <div className="form-group">
                      <label>{t('personal_fullname')}</label>
                      <input className="form-input" type="text" value={cvData.personal.name}
                        onChange={(e) => updatePersonal('name', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>{t('personal_job_title')}</label>
                      <input className="form-input" type="text" value={cvData.personal.title}
                        onChange={(e) => updatePersonal('title', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>{t('personal_email')}</label>
                      <input className="form-input" type="email" value={cvData.personal.email}
                        onChange={(e) => updatePersonal('email', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>{t('personal_phone')}</label>
                      <input className="form-input" type="tel" value={cvData.personal.phone}
                        onChange={(e) => updatePersonal('phone', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>{t('personal_location')}</label>
                      <input className="form-input" type="text" value={cvData.personal.location}
                        onChange={(e) => updatePersonal('location', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>{t('personal_website')}</label>
                      <input className="form-input" type="url" value={cvData.personal.website}
                        onChange={(e) => updatePersonal('website', e.target.value)} />
                    </div>
                  </div>
                </div>
              )}

              {/* Summary Tab */}
              {activeTab === 'summary' && (
                <div className="form-section">
                  <h2>{t('summary_title')}</h2>
                  <p className="form-desc"></p>
                  <textarea className="form-input" rows="8" placeholder={t('summary_placeholder')}
                    value={cvData.summary} onChange={(e) => setCvData({ ...cvData, summary: e.target.value })} />
                </div>
              )}

              {/* Experience Tab */}
              {activeTab === 'experience' && (
                <div className="form-section">
                  <div className="flex-between" style={{ marginBottom: 24 }}>
                    <h2>{t('exp_title')}</h2>
                    <button className="btn-secondary" onClick={() => addItem('experience')} style={{ padding: '10px 20px' }}>
                      <Plus size={16} /> {t('exp_add')}
                    </button>
                  </div>
                  {cvData.experience.map(exp => (
                    <div key={exp.id} className="builder-list-item">
                      <button className="btn-ghost item-delete" onClick={() => removeItem('experience', exp.id)}>
                        <Trash2 size={16} />
                      </button>
                      <div className="input-grid">
                        <div className="form-group">
                          <label>{t('exp_company')}</label>
                          <input className="form-input" value={exp.company} onChange={(e) => updateItem('experience', exp.id, 'company', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>{t('exp_position')}</label>
                          <input className="form-input" value={exp.position} onChange={(e) => updateItem('experience', exp.id, 'position', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>{t('exp_start_date')}</label>
                          <input className="form-input" type="text" placeholder="2020" value={exp.startDate} onChange={(e) => updateItem('experience', exp.id, 'startDate', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>{t('exp_end_date')}</label>
                          <input className="form-input" type="text" placeholder={t('exp_present')} value={exp.endDate} onChange={(e) => updateItem('experience', exp.id, 'endDate', e.target.value)} />
                        </div>
                      </div>
                      <div className="form-group">
                        <label>{t('exp_description')}</label>
                        <textarea className="form-input" rows="3" value={exp.description} onChange={(e) => updateItem('experience', exp.id, 'description', e.target.value)} />
                      </div>
                    </div>
                  ))}
                  {cvData.experience.length === 0 && (
                    <div className="empty-state" style={{ padding: 40 }}>
                      <Briefcase size={40} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
                      <p className="text-muted">{t('exp_add')}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Education Tab */}
              {activeTab === 'education' && (
                <div className="form-section">
                  <div className="flex-between" style={{ marginBottom: 24 }}>
                    <h2>{t('edu_title')}</h2>
                    <button className="btn-secondary" onClick={() => addItem('education')} style={{ padding: '10px 20px' }}>
                      <Plus size={16} /> {t('edu_add')}
                    </button>
                  </div>
                  {cvData.education.map(edu => (
                    <div key={edu.id} className="builder-list-item">
                      <button className="btn-ghost item-delete" onClick={() => removeItem('education', edu.id)}>
                        <Trash2 size={16} />
                      </button>
                      <div className="input-grid">
                        <div className="form-group">
                          <label>{t('edu_institution')}</label>
                          <input className="form-input" value={edu.institution} onChange={(e) => updateItem('education', edu.id, 'institution', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>{t('edu_degree')}</label>
                          <input className="form-input" value={edu.degree} onChange={(e) => updateItem('education', edu.id, 'degree', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>{t('edu_field')}</label>
                          <input className="form-input" value={edu.field} onChange={(e) => updateItem('education', edu.id, 'field', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>{t('edu_start_date')}</label>
                          <input className="form-input" type="text" placeholder="2018" value={edu.startDate} onChange={(e) => updateItem('education', edu.id, 'startDate', e.target.value)} />
                        </div>
                      </div>
                      <div className="form-group" style={{ maxWidth: '50%' }}>
                        <label>{t('edu_end_date')}</label>
                        <input className="form-input" type="text" placeholder="2022" value={edu.endDate} onChange={(e) => updateItem('education', edu.id, 'endDate', e.target.value)} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Skills Tab */}
              {activeTab === 'skills' && (
                <div className="form-section">
                  <div className="flex-between" style={{ marginBottom: 24 }}>
                    <h2>{t('skills_title')}</h2>
                    <button className="btn-secondary" onClick={() => addItem('skills')} style={{ padding: '10px 20px' }}>
                      <Plus size={16} /> {t('skills_add')}
                    </button>
                  </div>
                  {cvData.skills.map(skill => (
                    <div key={skill.id} className="builder-list-item" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 16 }}>
                      <input className="form-input" placeholder={t('skills_name')} value={skill.name}
                        onChange={(e) => updateItem('skills', skill.id, 'name', e.target.value)} style={{ flex: 1/*, marginBottom: 0*/ }} />
                      <select className="form-input" value={skill.level}
                        onChange={(e) => updateItem('skills', skill.id, 'level', e.target.value)} style={{ width: 160 }}>
                        <option value="beginner">{t('skills_beginner')}</option>
                        <option value="intermediate">{t('skills_intermediate')}</option>
                        <option value="advanced">{t('skills_advanced')}</option>
                        <option value="expert">{t('skills_expert')}</option>
                      </select>
                      <button className="btn-ghost" onClick={() => removeItem('skills', skill.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Languages Tab */}
              {activeTab === 'languages' && (
                <div className="form-section">
                  <div className="flex-between" style={{ marginBottom: 24 }}>
                    <h2>{t('lang_title')}</h2>
                    <button className="btn-secondary" onClick={() => addItem('languages')} style={{ padding: '10px 20px' }}>
                      <Plus size={16} /> {t('lang_add')}
                    </button>
                  </div>
                  {cvData.languages.map(lang => (
                    <div key={lang.id} className="builder-list-item" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 16 }}>
                      <input className="form-input" placeholder={t('lang_name')} value={lang.name}
                        onChange={(e) => updateItem('languages', lang.id, 'name', e.target.value)} style={{ flex: 1 }} />
                      <select className="form-input" value={lang.level}
                        onChange={(e) => updateItem('languages', lang.id, 'level', e.target.value)} style={{ width: 180 }}>
                        <option value="elementary">{t('lang_elementary')}</option>
                        <option value="limited">{t('lang_limited')}</option>
                        <option value="professional">{t('lang_professional')}</option>
                        <option value="native">{t('lang_native')}</option>
                      </select>
                      <button className="btn-ghost" onClick={() => removeItem('languages', lang.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Projects Tab */}
              {activeTab === 'projects' && (
                <div className="form-section">
                  <div className="flex-between" style={{ marginBottom: 24 }}>
                    <h2>{t('proj_title')}</h2>
                    <button className="btn-secondary" onClick={() => addItem('projects')} style={{ padding: '10px 20px' }}>
                      <Plus size={16} /> {t('proj_add')}
                    </button>
                  </div>
                  {cvData.projects.map(proj => (
                    <div key={proj.id} className="builder-list-item">
                      <button className="btn-ghost item-delete" onClick={() => removeItem('projects', proj.id)}>
                        <Trash2 size={16} />
                      </button>
                      <div className="input-grid">
                        <div className="form-group">
                          <label>{t('proj_name')}</label>
                          <input className="form-input" value={proj.name} onChange={(e) => updateItem('projects', proj.id, 'name', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>{t('proj_technologies')}</label>
                          <input className="form-input" value={proj.technologies} onChange={(e) => updateItem('projects', proj.id, 'technologies', e.target.value)} />
                        </div>
                      </div>
                      <div className="form-group">
                        <label>{t('proj_description')}</label>
                        <textarea className="form-input" rows="2" value={proj.description} onChange={(e) => updateItem('projects', proj.id, 'description', e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label>{t('proj_link')}</label>
                        <input className="form-input" type="url" value={proj.link} onChange={(e) => updateItem('projects', proj.id, 'link', e.target.value)} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Certificates Tab */}
              {activeTab === 'certificates' && (
                <div className="form-section">
                  <div className="flex-between" style={{ marginBottom: 24 }}>
                    <h2>{t('cert_title')}</h2>
                    <button className="btn-secondary" onClick={() => addItem('certificates')} style={{ padding: '10px 20px' }}>
                      <Plus size={16} /> {t('cert_add')}
                    </button>
                  </div>
                  {cvData.certificates.map(cert => (
                    <div key={cert.id} className="builder-list-item">
                      <button className="btn-ghost item-delete" onClick={() => removeItem('certificates', cert.id)}>
                        <Trash2 size={16} />
                      </button>
                      <div className="input-grid">
                        <div className="form-group">
                          <label>{t('cert_name')}</label>
                          <input className="form-input" value={cert.name} onChange={(e) => updateItem('certificates', cert.id, 'name', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>{t('cert_issuer')}</label>
                          <input className="form-input" value={cert.issuer} onChange={(e) => updateItem('certificates', cert.id, 'issuer', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>{t('cert_date')}</label>
                          <input className="form-input" type="text" placeholder="2024" value={cert.date} onChange={(e) => updateItem('certificates', cert.id, 'date', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Templates Tab */}
              {activeTab === 'templates' && (
                <div className="form-section">
                  <h2>{t('tab_design')}</h2>
                  <p className="form-desc"></p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                    {['modern', 'classic', 'minimal', 'creative'].map(tpl => (
                      <div key={tpl}
                        onClick={() => setTemplate(tpl)}
                        className="glass-card"
                        style={{
                          cursor: 'pointer',
                          padding: 0,
                          overflow: 'hidden',
                          border: template === tpl ? '2px solid var(--primary)' : undefined,
                          boxShadow: template === tpl ? 'var(--shadow-glow)' : undefined
                        }}
                      >
                        <div className={`template-preview template-preview-${tpl}`}>
                          <div className="template-mini-cv">
                            <div className="template-mini-header" style={{ borderColor: tpl === 'modern' ? '#4338ca' : tpl === 'creative' ? '#7c3aed' : tpl === 'classic' ? '#1e293b' : '#6366f1' }}>
                              <div className="template-mini-avatar" style={{ background: tpl === 'modern' ? '#4338ca' : tpl === 'creative' ? '#7c3aed' : tpl === 'classic' ? '#1e293b' : '#e2e8f0' }}></div>
                              <div>
                                <div className="template-mini-name">John Doe</div>
                                <div className="template-mini-title">Developer</div>
                              </div>
                            </div>
                            <div className="template-mini-line medium"></div>
                            <div className="template-mini-line short"></div>
                            <div className="template-mini-line medium"></div>
                            <div className="template-mini-line" style={{ width: '90%' }}></div>
                            <div className="template-mini-line short"></div>
                          </div>
                        </div>
                        <div className="template-info">
                          <h3>{t(`template_${tpl}`)}</h3>
                          <p>{t(`template_${tpl}_desc`)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Preview Area */}
        <div className="builder-preview-area">
          <CVPreview cvData={cvData} template={template} />
        </div>
      </div>
    </div>
  );
};

export default CVBuilder;
