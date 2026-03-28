import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const CVPreview = ({ cvData, template }) => {
  const { t } = useLanguage();

  const personal = cvData.personal || {};
  const hasContent = (arr) => arr && arr.length > 0;

  if (template === 'creative') {
    return (
      <div className="cv-document cv-template-creative">
        {/* Sidebar */}
        <div className="cv-doc-sidebar">
          <h1>{personal.name || 'Ism Familiya'}</h1>
          <div className="cv-doc-title">{personal.title || 'Lavozim'}</div>
          <div className="cv-doc-contact">
            {personal.email && <span>📧 {personal.email}</span>}
            {personal.phone && <span>📱 {personal.phone}</span>}
            {personal.location && <span>📍 {personal.location}</span>}
            {personal.website && <span>🌐 {personal.website}</span>}
          </div>

          {/* Skills in sidebar */}
          {hasContent(cvData.skills) && (
            <>
              <div className="cv-doc-section-title-sidebar">{t('cv_skills_label')}</div>
              {cvData.skills.map((skill, i) => (
                <div key={i} style={{ marginBottom: 8 }}>
                  <div className="cv-doc-skill-tag-sidebar">{skill.name}</div>
                  <div className="cv-doc-skill-bar">
                    <div className="cv-doc-skill-bar-fill" style={{ 
                      width: skill.level === 'expert' ? '100%' : skill.level === 'advanced' ? '80%' : skill.level === 'intermediate' ? '60%' : '40%' 
                    }}></div>
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Languages in sidebar */}
          {hasContent(cvData.languages) && (
            <>
              <div className="cv-doc-section-title-sidebar">{t('cv_languages_label')}</div>
              {cvData.languages.map((lang, i) => (
                <div key={i} className="cv-doc-skill-tag-sidebar">
                  {lang.name} — {lang.level}
                </div>
              ))}
            </>
          )}
        </div>

        {/* Main content */}
        <div className="cv-doc-main">
          {cvData.summary && (
            <div className="cv-doc-section">
              <div className="cv-doc-section-title">{t('cv_summary_label')}</div>
              <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.6 }}>{cvData.summary}</p>
            </div>
          )}

          {hasContent(cvData.experience) && (
            <div className="cv-doc-section">
              <div className="cv-doc-section-title">{t('cv_experience_label')}</div>
              {cvData.experience.map((exp, i) => (
                <div key={i} className="cv-doc-item">
                  <div className="cv-doc-item-header">
                    <strong>{exp.position}</strong>
                    <span className="cv-doc-date">{exp.startDate} — {exp.endDate || t('cv_present')}</span>
                  </div>
                  <div className="cv-doc-item-sub">{exp.company}</div>
                  {exp.description && <p>{exp.description}</p>}
                </div>
              ))}
            </div>
          )}

          {hasContent(cvData.education) && (
            <div className="cv-doc-section">
              <div className="cv-doc-section-title">{t('cv_education_label')}</div>
              {cvData.education.map((edu, i) => (
                <div key={i} className="cv-doc-item">
                  <div className="cv-doc-item-header">
                    <strong>{edu.degree}</strong>
                    <span className="cv-doc-date">{edu.startDate} — {edu.endDate}</span>
                  </div>
                  <div className="cv-doc-item-sub">{edu.institution} — {edu.field}</div>
                </div>
              ))}
            </div>
          )}

          {hasContent(cvData.projects) && (
            <div className="cv-doc-section">
              <div className="cv-doc-section-title">{t('cv_projects_label')}</div>
              {cvData.projects.map((proj, i) => (
                <div key={i} className="cv-doc-item">
                  <strong style={{ fontSize: '0.88rem' }}>{proj.name}</strong>
                  {proj.description && <p>{proj.description}</p>}
                  {proj.technologies && <p style={{ color: '#6366f1', fontSize: '0.78rem' }}>{proj.technologies}</p>}
                </div>
              ))}
            </div>
          )}

          {hasContent(cvData.certificates) && (
            <div className="cv-doc-section">
              <div className="cv-doc-section-title">{t('cv_certificates_label')}</div>
              {cvData.certificates.map((cert, i) => (
                <div key={i} className="cv-doc-item">
                  <div className="cv-doc-item-header">
                    <strong>{cert.name}</strong>
                    <span className="cv-doc-date">{cert.date}</span>
                  </div>
                  <div className="cv-doc-item-sub">{cert.issuer}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Modern, Classic, Minimal layouts
  const templateClass = `cv-template-${template}`;
  
  return (
    <div className={`cv-document ${templateClass}`}>
      <div className="cv-doc-header">
        <h1>{personal.name || 'Ism Familiya'}</h1>
        <div className="cv-doc-title">{personal.title || 'Lavozim'}</div>
        <div className="cv-doc-contact">
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>{personal.phone}</span>}
          {personal.location && <span>{personal.location}</span>}
          {personal.website && <span>{personal.website}</span>}
        </div>
      </div>

      <div className="cv-doc-body">
        {cvData.summary && (
          <div className="cv-doc-section">
            <div className="cv-doc-section-title">{t('cv_summary_label')}</div>
            <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.6 }}>{cvData.summary}</p>
          </div>
        )}

        {hasContent(cvData.experience) && (
          <div className="cv-doc-section">
            <div className="cv-doc-section-title">{t('cv_experience_label')}</div>
            {cvData.experience.map((exp, i) => (
              <div key={i} className="cv-doc-item">
                <div className="cv-doc-item-header">
                  <strong>{exp.position}</strong>
                  <span className="cv-doc-date">{exp.startDate} — {exp.endDate || t('cv_present')}</span>
                </div>
                <div className="cv-doc-item-sub">{exp.company}</div>
                {exp.description && <p>{exp.description}</p>}
              </div>
            ))}
          </div>
        )}

        {hasContent(cvData.education) && (
          <div className="cv-doc-section">
            <div className="cv-doc-section-title">{t('cv_education_label')}</div>
            {cvData.education.map((edu, i) => (
              <div key={i} className="cv-doc-item">
                <div className="cv-doc-item-header">
                  <strong>{edu.degree} — {edu.field}</strong>
                  <span className="cv-doc-date">{edu.startDate} — {edu.endDate}</span>
                </div>
                <div className="cv-doc-item-sub">{edu.institution}</div>
              </div>
            ))}
          </div>
        )}

        {hasContent(cvData.skills) && (
          <div className="cv-doc-section">
            <div className="cv-doc-section-title">{t('cv_skills_label')}</div>
            <div className="cv-doc-skill-grid">
              {cvData.skills.map((skill, i) => (
                <span key={i} className="cv-doc-skill-tag">{skill.name}</span>
              ))}
            </div>
          </div>
        )}

        {hasContent(cvData.languages) && (
          <div className="cv-doc-section">
            <div className="cv-doc-section-title">{t('cv_languages_label')}</div>
            <div className="cv-doc-skill-grid">
              {cvData.languages.map((lang, i) => (
                <span key={i} className="cv-doc-skill-tag">{lang.name} ({lang.level})</span>
              ))}
            </div>
          </div>
        )}

        {hasContent(cvData.projects) && (
          <div className="cv-doc-section">
            <div className="cv-doc-section-title">{t('cv_projects_label')}</div>
            {cvData.projects.map((proj, i) => (
              <div key={i} className="cv-doc-item">
                <strong style={{ fontSize: '0.88rem' }}>{proj.name}</strong>
                {proj.description && <p>{proj.description}</p>}
                {proj.technologies && <p style={{ color: '#6366f1', fontSize: '0.78rem' }}>{proj.technologies}</p>}
              </div>
            ))}
          </div>
        )}

        {hasContent(cvData.certificates) && (
          <div className="cv-doc-section">
            <div className="cv-doc-section-title">{t('cv_certificates_label')}</div>
            {cvData.certificates.map((cert, i) => (
              <div key={i} className="cv-doc-item">
                <div className="cv-doc-item-header">
                  <strong>{cert.name}</strong>
                  <span className="cv-doc-date">{cert.date}</span>
                </div>
                <div className="cv-doc-item-sub">{cert.issuer}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CVPreview;
