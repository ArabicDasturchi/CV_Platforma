import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { OAuth2Client } from 'google-auth-library';
import { initDB, run, get, all } from './db.js';

const app = express();
const PORT = process.env.PORT || 5005;
const SECRET_KEY = process.env.JWT_SECRET || 'cvpro-ai-platform-secret-2026';
const GOOGLE_CLIENT_ID = process.env.VITE_GOOGLE_CLIENT_ID || '1069279589945-h7okj7nklscl9es97n5h1v4k9eshl008.apps.googleusercontent.com'; // Using the ID from frontend

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

app.use(cors());
app.use(express.json());

// Initialize Database structure
await initDB().catch(console.error);

// Base stats
const BASE_STATS = { users: 1542, cvs: 4890 };

// ====== Middleware: Auth Verify ======
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'Token topilmadi' });
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.userId = decoded.id;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token yaroqsiz' });
  }
};

// ====== AUTH ENDPOINTS ======
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ success: false, message: "Barcha maydonlarni to'ldiring." });
  if (password.length < 6) return res.status(400).json({ success: false, message: "Parol qisqa." });

  try {
    const existing = await get("SELECT * FROM users WHERE email = ?", [email]);
    if (existing) return res.status(400).json({ success: false, message: "Bu email band." });

    const hashedPassword = await bcrypt.hash(password, 10);
    const id = uuidv4();
    const picture = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=10b981&color=fff`;
    await run("INSERT INTO users (id, name, email, password, picture, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
      [id, name, email, hashedPassword, picture, new Date().toISOString()]
    );

    res.json({ success: true, message: "Muvaffaqiyatli ro'yxatdan o'tdingiz!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await get("SELECT * FROM users WHERE email = ?", [email]);
  if (!user || user.password === '') {
    return res.status(401).json({ success: false, message: "Email yoki parol noto'g'ri." });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) return res.status(401).json({ success: false, message: "Email yoki parol noto'g'ri." });

  const token = jwt.sign({ id: user.id }, SECRET_KEY, { expiresIn: '7d' });
  res.json({ success: true, token, user: { name: user.name, email: user.email, picture: user.picture } });
});

// Real Google OAuth Verification
app.post('/api/google-login', async (req, res) => {
  try {
    const { credential, email, name, picture } = req.body; // accept mock or real
    let decodedEmail = email;
    let decodedName = name;
    let decodedPicture = picture;

    // Use credential if sent by authentic Google SDK
    if (credential) {
       const ticket = await googleClient.verifyIdToken({
         idToken: credential,
         audience: GOOGLE_CLIENT_ID
       });
       const payload = ticket.getPayload();
       decodedEmail = payload.email;
       decodedName = payload.name;
       decodedPicture = payload.picture;
    }

    if (!decodedEmail) return res.status(400).json({ success: false, message: 'Google akkauntida xatolik.' });

    let user = await get("SELECT * FROM users WHERE email = ?", [decodedEmail]);
    if (!user) {
      const id = uuidv4();
      const pic = decodedPicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(decodedName || 'User')}&background=10b981&color=fff`;
      await run("INSERT INTO users (id, name, email, password, picture, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
        [id, decodedName || 'Google User', decodedEmail, '', pic, new Date().toISOString()]
      );
      user = await get("SELECT * FROM users WHERE id = ?", [id]);
    }

    const token = jwt.sign({ id: user.id }, SECRET_KEY, { expiresIn: '7d' });
    res.json({ success: true, token, user: { name: user.name, email: user.email, picture: user.picture } });
  } catch (error) {
    console.error("Google verify error:", error);
    res.status(500).json({ success: false, message: "Serverda muammo. Yana urinib ko'ring." });
  }
});

// ====== CV ENDPOINTS ======
app.get('/api/cvs', authMiddleware, async (req, res) => {
  const cvs = await all("SELECT * FROM cvs WHERE userId = ? ORDER BY updatedAt DESC", [req.userId]);
  // Parse data strings back to JSON
  res.json({ success: true, cvs: cvs.map(c => ({ ...c, data: JSON.parse(c.data) })) });
});

app.post('/api/cvs', authMiddleware, async (req, res) => {
  const id = uuidv4();
  const title = req.body.title || 'Mening CV';
  const template = req.body.template || 'modern';
  const data = JSON.stringify(req.body.data || {});
  const now = new Date().toISOString();

  await run("INSERT INTO cvs (id, userId, title, template, data, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [id, req.userId, title, template, data, now, now]
  );
  
  const created = await get("SELECT * FROM cvs WHERE id = ?", [id]);
  res.json({ success: true, cv: { ...created, data: JSON.parse(created.data) } });
});

app.put('/api/cvs/:id', authMiddleware, async (req, res) => {
  const cv = await get("SELECT * FROM cvs WHERE id = ? AND userId = ?", [req.params.id, req.userId]);
  if (!cv) return res.status(404).json({ success: false, message: 'CV topilmadi.' });

  const title = req.body.title || cv.title;
  const template = req.body.template || cv.template;
  const data = req.body.data ? JSON.stringify(req.body.data) : cv.data;
  const now = new Date().toISOString();

  await run("UPDATE cvs SET title = ?, template = ?, data = ?, updatedAt = ? WHERE id = ?",
    [title, template, data, now, req.params.id]
  );
  
  const updated = await get("SELECT * FROM cvs WHERE id = ?", [req.params.id]);
  res.json({ success: true, cv: { ...updated, data: JSON.parse(updated.data) } });
});

app.delete('/api/cvs/:id', authMiddleware, async (req, res) => {
  await run("DELETE FROM cvs WHERE id = ? AND userId = ?", [req.params.id, req.userId]);
  res.json({ success: true, message: "O'chirildi" });
});

// ====== AI CHAT ENDPOINTS ======
app.get('/api/chats', authMiddleware, async (req, res) => {
  const chats = await all("SELECT * FROM chats WHERE userId = ? ORDER BY createdAt ASC", [req.userId]);
  res.json({ success: true, chats });
});

app.post('/api/chats', authMiddleware, async (req, res) => {
  const { role, content } = req.body;
  if (!content) return res.status(400).json({ success: false, message: 'Content required' });

  const id = uuidv4();
  await run("INSERT INTO chats (id, userId, role, content, createdAt) VALUES (?, ?, ?, ?, ?)",
    [id, req.userId, role || 'user', content, new Date().toISOString()]
  );
  
  // Create mock bot answer
  const botId = uuidv4();
  const botAnswer = `Yaxshi, men eshityapman! Sizga: "${content.substring(0, 30)}..." haqida nima yordam bera olaman? CV bo'limlarini to'ldirish yoki texnik tahrir kerakmi?`;
  await run("INSERT INTO chats (id, userId, role, content, createdAt) VALUES (?, ?, ?, ?, ?)",
    [botId, req.userId, 'bot', botAnswer, new Date().toISOString()]
  );

  const updatedChats = await all("SELECT * FROM chats WHERE userId = ? ORDER BY createdAt ASC", [req.userId]);
  res.json({ success: true, chats: updatedChats });
});

app.put('/api/chats/:id', authMiddleware, async (req, res) => {
  const { content } = req.body;
  await run("UPDATE chats SET content = ? WHERE id = ? AND userId = ?", [content, req.params.id, req.userId]);
  res.json({ success: true });
});

app.delete('/api/chats/:id', authMiddleware, async (req, res) => {
  await run("DELETE FROM chats WHERE id = ? AND userId = ?", [req.params.id, req.userId]);
  res.json({ success: true });
});

app.delete('/api/chats', authMiddleware, async (req, res) => {
  await run("DELETE FROM chats WHERE userId = ?", [req.userId]);
  res.json({ success: true });
});

// Simulated AI Magic
app.post('/api/ai-magic', (req, res) => {
  const { title, keywords } = req.body;
  setTimeout(() => {
    res.json({
      success: true,
      data: {
        summary: `${title} sohasida 5+ yillik tajribaga ega AI orqali yozilgan professional.`,
        experience: [],
        skills: [{ id: Date.now(), name: "Yaxshi ko'nikma", level: "advanced" }]
      }
    });
  }, 1000);
});

// User profile & stats
app.get('/api/profile', authMiddleware, async (req, res) => {
  const user = await get("SELECT * FROM users WHERE id = ?", [req.userId]);
  if (!user) return res.status(404).json({ success: false });
  const row = await get("SELECT COUNT(*) as count FROM cvs WHERE userId = ?", [req.userId]);
  res.json({
    success: true,
    user: { name: user.name, email: user.email, picture: user.picture, createdAt: user.createdAt, totalCvs: row.count }
  });
});

app.get('/api/stats', async (req, res) => {
  const counts = await get("SELECT (SELECT COUNT(*) FROM users) as u, (SELECT COUNT(*) FROM cvs) as c");
  res.json({ success: true, stats: { users: BASE_STATS.users + counts.u, cvs: BASE_STATS.cvs + counts.c } });
});

app.listen(PORT, () => console.log(`🚀 CV Builder Pro API Server Running on http://localhost:${PORT}`));
