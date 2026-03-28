import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { Sparkles, ShieldCheck, Mail, Users } from 'lucide-react';

const StaticPage = ({ page }) => {
  const { t } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const getPageIcon = () => {
    switch (page) {
      case 'about': return <Users size={40} />;
      case 'privacy': return <ShieldCheck size={40} />;
      case 'contact': return <Mail size={40} />;
      default: return <Sparkles size={40} />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
      <header className="static-page-header" style={{ paddingTop: '160px', paddingBottom: '60px', background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-color)', textAlign: 'center' }}>
        <div className="container">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ display: 'inline-flex', background: 'var(--primary-glow)', color: 'var(--primary)', padding: '20px', borderRadius: '50%', marginBottom: 24 }}>
            {getPageIcon()}
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} 
            style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', marginBottom: 16, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
          >
            {t(`page_${page}_title`)}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}
          >
            {t(`page_${page}_content`)}
          </motion.p>
        </div>
      </header>

      <div className="container static-page-content" style={{ flex: 1, padding: '80px 24px', maxWidth: '800px', margin: '0 auto' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          {page === 'about' && (
            <div className="content-pro">
              <h2>Bizning Missiyamiz</h2>
              <p>CVPRO AI kompaniyasi dunyodagi eng rivojlangan va innovatsion sun'iy intellekt texnologiyalarini o'z ichiga olgan mukammal rezyume (CV) platformasidir. Missiyamiz iste'dodli insonlarga o'zlarining orzusidagi ishni topishlari uchun zamonaviy, tezkor va professional vositalarni taqdim etish.</p>
              <h3>Nima uchun biz?</h3>
              <ul>
                <li>Avtomatlashtirilgan sun'iy intellekt algoritmlari yordamida daqiqalar ichida kuchli matnlar.</li>
                <li>Haqiqiy korporativ dizaynerlar tomonidan chizilgan 4 ta yirik shablonlar tizimi.</li>
                <li>Xalqaro jamoalar uchun moslashtirilgan 4 dagi faol til va RTL (O'ngdan chapga) qamrovi.</li>
              </ul>
            </div>
          )}

          {page === 'privacy' && (
            <div className="content-pro">
              <h2>Ma'lumotlar Maxfiyligi va Xavfsizligi</h2>
              <p>Foydalanuvchilarimizning xavfsizligi — bizning ustuvor vazifamizdir. Biz sizning shaxsiy ma'lumotlaringizni, jumladan email, ism va kiritilgan rezyume ma'lumotlarini to'liq shifrlangan AES-256 cloud tizimlarida saqlaymiz.</p>
              <h3>Qonuniy himoya</h3>
              <p>Siz kiritgan har bir ma'lumot, rasmlar va aloqa vositalari uchinchi tomon yuridik hamda jismoniy shaxslarga mutlaqo berilmaydi. Platformamiz to'liq Xalqaro GDPR standartlariga mos tarzda ish faoliyatini olib boradi.</p>
            </div>
          )}

          {page === 'careers' && (
            <div className="content-pro">
              <h2>Karyerangizni Biz Bilan Quring</h2>
              <p>CVPRO orqali siz shunchaki rezyume yaratmaysiz, balki eng yirik xalqaro kompaniyalar va korporatsiyalarga ishga kirish uchun mustahkam poydevor hozirlaysiz.</p>
              <h3>Qanday qilib biz sizga yordam beramiz?</h3>
              <ul>
                <li><strong>ATS Tizimidan O'tish kafolati:</strong> Bizning premium shablonlar 100% Xalqaro Applicant Tracking System (ATS) botlari tomonidan to'siqsiz o'qilishiga moslangan.</li>
                <li><strong>AI bilan Mukammallik:</strong> O'z sohangizga mos eng kuchli va ta'sirchan so'zlarni sun'iy intellektdan avtomatik oling va o'zingizni eng yaxshi kadr sifatida soting.</li>
                <li><strong>Kompaniyalarga Xatosiz Topshirish:</strong> Rezyumeni PDF yoki DOCX formatida yuklab olib, to'g'ridan to'g'ri LinkedIn, Indeed yoki kompaniya saytlariga dadil yuboring.</li>
              </ul>
              <p>Muvaffaqiyatli karyera – to'g'ri yozilgan CV dan boshlanadi. Biz sizga maqsadlaringizga yetishishda eng yaxshi texnik ko'makchi va ustoz bo'lamiz!</p>
            </div>
          )}

          {page === 'blog' && (
            <div className="content-pro">
              <h2>So'nggi Yangiliklar (Blog)</h2>
              <p>Sun'iy intellekt dunyosi va rezyumelarning tahlili bo'yicha CVPRO sifatli maqolalar taqdim etib boradi. Karyerani qanday tez o'stirish sirlari har hafta shu yerda yangilanadi.</p>
              <h3>Top Maqolalar:</h3>
              <ul>
                <li><strong>2026-Yilda Qanday CV yozgan ma'qul?</strong> - AI orqali yozilgan ma'lumotlarning afzalliklari.</li>
                <li><strong>RTL va Ko'p Tilli Interfeyslar xususida</strong> - Dasturlashda arab tilining qiyinchiliklari va yechimlar.</li>
                <li><strong>Platformaning yangi "Fintech Yashil" Interfeysi</strong> - Muvaffaqiyatli ranglar psixologiyasi.</li>
              </ul>
            </div>
          )}

          {page === 'help' && (
            <div className="content-pro">
              <h2>Yordam Markazi (FAQ)</h2>
              <p>Platformada ishlash jarayonida qiyinchiliklarga duch keldingizmi? Quyida eng ko'p beriladigan savollarga javob topasiz:</p>
              <h3>CVni yozgandan so'ng qanday yuklab olaman?</h3>
              <p>Siz "Dashboard" (Shaxsiy panel)dan yaratgan CV ustiga bosib, ro'yxatning pastki o'ng burchagida turgan "PDF Yuklash" degan olovrang tugmani bosishingiz yetarli. Tizim uni sifatli PDF generatsiya qilib beradi.</p>
              <h3>Parolni unutdim qanday tiklash mumkin?</h3>
              <p>Bizning admin panelimiz hozirda kuchli shifrlash usulidan foydalanadi, qo'shimcha tasdiq orqali emailga tasdiq linki yuboriladi. Agarda admin orqali bog'lansangiz pochtangizni yangilab beramiz.</p>
            </div>
          )}

          {page === 'contact' && (
            <div className="content-pro">
              <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', padding: '50px', borderRadius: '24px', textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
                <div style={{ display: 'inline-flex', background: 'var(--primary-glow)', padding: '20px', borderRadius: '50%', marginBottom: 24 }}>
                  <Mail size={40} style={{ color: 'var(--primary)' }} />
                </div>
                <h3 style={{ fontSize: '1.8rem', marginBottom: 16 }}>Biz siz bilan aloqadamiz!</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: 32 }}>Har qanday texnik nosozlik yoki takliflar bo'yicha markaziy mutaxassislarimiz bilan bog'laning:</p>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)', letterSpacing: '0.05em', marginBottom: 8 }}>
                  humoyunanvarjonov52@gmail.com
                </div>
                <div style={{ fontSize: '1.4rem', color: 'var(--text-primary)', fontWeight: '600', marginTop: 16 }}>
                  Telefon: +998 50 571-63-98
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .content-pro h2 { font-size: 2rem; margin-bottom: 24px; color: var(--text-primary); font-weight: 800; letter-spacing: -0.02em; }
        .content-pro h3 { font-size: 1.4rem; margin: 32px 0 16px; color: var(--text-secondary); font-weight: 700; }
        .content-pro p { font-size: 1.1rem; line-height: 1.7; color: var(--text-secondary); margin-bottom: 20px; }
        .content-pro ul { margin-bottom: 24px; padding-left: 20px; }
        .content-pro li { margin-bottom: 12px; font-size: 1.1rem; color: var(--text-secondary); line-height: 1.5; }
      `}} />
    </div>
  );
};

export default StaticPage;
