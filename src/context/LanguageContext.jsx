import React, { createContext, useContext, useState, useEffect } from 'react';
import translations from '../i18n/translations';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
  const [currentLang, setCurrentLang] = useState(() => {
    return localStorage.getItem('language') || 'uz';
  });

  const languages = [
    { code: 'uz', name: 'O\'zbek', flag: '🇺🇿' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' }
  ];

  // Apply RTL styling automatically if Arabic
  useEffect(() => {
    document.documentElement.lang = currentLang;
    if (currentLang === 'ar') {
      document.documentElement.dir = 'rtl';
      document.body.classList.add('rtl-layout');
    } else {
      document.documentElement.dir = 'ltr';
      document.body.classList.remove('rtl-layout');
    }
  }, [currentLang]);

  const switchLanguage = (langCode) => {
    setCurrentLang(langCode);
    localStorage.setItem('language', langCode);
  };

  const t = (key) => {
    return translations[currentLang][key] || key;
  };

  // Convert numbers to Arabic Numerals if currentLang === 'ar'
  const formatN = (num) => {
    if (currentLang === 'ar' && typeof num === 'number') {
      return new Intl.NumberFormat('ar-EG').format(num);
    }
    // Handle string inputs like "9.99" or "29.99"
    if (currentLang === 'ar' && typeof num === 'string') {
        const numeric = parseFloat(num);
        if(!isNaN(numeric)) {
            return new Intl.NumberFormat('ar-EG').format(numeric);
        }
    }
    return num;
  };

  return (
    <LanguageContext.Provider value={{ currentLang, switchLanguage, languages, t, formatN }}>
      {children}
    </LanguageContext.Provider>
  );
};
