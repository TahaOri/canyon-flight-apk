const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'messenger.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      avatar TEXT,
      online INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL DEFAULT 'direct',
      title TEXT,
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS chat_members (
      chat_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      PRIMARY KEY (chat_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      chat_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
    );

    CREATE INDEX IF NOT EXISTS idx_chat_members_user ON chat_members(user_id);
    CREATE INDEX IF NOT EXISTS idx_messages_chat ON messages(chat_id, created_at);
  `);

  const seedUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (Number(seedUsers.count) === 0) {
    const seed = [
      {
        id: uuidv4(),
        name: 'علی رضایی',
        username: 'ali',
        phone: '09120000001',
        password: '123456',
        avatar: 'ع'
      },
      {
        id: uuidv4(),
        name: 'سارا احمدی',
        username: 'sara',
        phone: '09120000002',
        password: '123456',
        avatar: 'س'
      },
      {
        id: uuidv4(),
        name: 'محمد حسینی',
        username: 'mohammad',
        phone: '09120000003',
        password: '123456',
        avatar: 'م'
      }
    ];

    const insertUser = db.prepare(`
      INSERT INTO users (id, name, username, phone, password_hash, avatar, online)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);

    seed.forEach((user) => {
      insertUser.run(
        user.id,
        user.name,
        user.username,
        user.phone,
        bcrypt.hashSync(user.password, 10),
        user.avatar
      );
    });

    const [u1, u2, u3] = seed;
    const c1 = uuidv4();
    const c2 = uuidv4();

    db.prepare(`INSERT INTO chats (id, type, title, updated_at) VALUES (?, 'direct', '', ?)`).run(c1, Date.now() - 60000);
    db.prepare(`INSERT INTO chats (id, type, title, updated_at) VALUES (?, 'direct', '', ?)`).run(c2, Date.now() - 180000);
    db.prepare(`INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?)`).run(c1, u1.id);
    db.prepare(`INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?)`).run(c1, u2.id);
    db.prepare(`INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?)`).run(c2, u1.id);
    db.prepare(`INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?)`).run(c2, u3.id);
    db.prepare(`INSERT INTO messages (id, chat_id, sender_id, text, created_at) VALUES (?, ?, ?, ?, ?)`).run(uuidv4(), c1, u2.id, 'سلام، امروز پروژه را چک می‌کنیم؟', Date.now() - 60000);
    db.prepare(`INSERT INTO messages (id, chat_id, sender_id, text, created_at) VALUES (?, ?, ?, ?, ?)`).run(uuidv4(), c1, u1.id, 'بله، بعدازظهر آماده‌ام.', Date.now() - 55000);
    db.prepare(`INSERT INTO messages (id, chat_id, sender_id, text, created_at) VALUES (?, ?, ?, ?, ?)`).run(uuidv4(), c2, u3.id, 'لیست نهایی آماده است.', Date.now() - 180000);
  }
}

initDb();

function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, ...safe } = user;
  return safe;
}

function getToken(user) {
  return jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'User not found.' });
    }
    req.user = sanitizeUser(user);
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token.' });
  }
}

function getDisplayNameForChat(chat, currentUserId) {
  const members = db.prepare(`
    SELECT u.id, u.name, u.avatar, u.online
    FROM chat_members cm
    JOIN users u ON u.id = cm.user_id
    WHERE cm.chat_id = ? AND u.id != ?
  `).all(chat.id, currentUserId);

  if (chat.type === 'group' && chat.title) {
    return chat.title;
  }

  return members[0]?.name || 'مخاطب';
}

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Messenger API is healthy.' });
});

app.post('/api/register', (req, res) => {
  const { name, username, phone, password } = req.body || {};
  if (!name || !username || !phone || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  const duplicate = db.prepare('SELECT id FROM users WHERE username = ? OR phone = ?').get(username.trim(), phone.trim());
  if (duplicate) {
    return res.status(409).json({ error: 'Username or phone already exists.' });
  }

  const user = {
    id: uuidv4(),
    name: name.trim(),
    username: username.trim(),
    phone: phone.trim(),
    password_hash: bcrypt.hashSync(password.trim(), 10),
    avatar: name.trim().charAt(0).toUpperCase() || 'U',
    online: 1
  };

  db.prepare(`
    INSERT INTO users (id, name, username, phone, password_hash, avatar, online)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `).run(user.id, user.name, user.username, user.phone, user.password_hash, user.avatar);

  const safeUser = sanitizeUser({ ...user, password_hash: undefined });
  return res.status(201).json({ user: safeUser, token: getToken({ ...user, password_hash: undefined }) });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username.trim());
  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const passwordMatches = bcrypt.compareSync(password.trim(), user.password_hash);
  if (!passwordMatches) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  db.prepare('UPDATE users SET online = 1 WHERE id = ?').run(user.id);
  const safeUser = sanitizeUser(user);
  return res.json({ user: safeUser, token: getToken(safeUser) });
});

app.get('/api/users', authMiddleware, (req, res) => {
  const search = String(req.query.search || '').trim();
  const rows = db.prepare(`
    SELECT * FROM users WHERE id != ?
    ${search ? 'AND (name LIKE ? OR username LIKE ?)' : ''}
    ORDER BY name ASC
  `).all(req.user.id, ...(search ? [`%${search}%`, `%${search}%`] : []));

  res.json({ users: rows.map(sanitizeUser) });
});

app.get('/api/chats', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const rows = db.prepare(`
    SELECT c.*
    FROM chats c
    JOIN chat_members cm ON cm.chat_id = c.id
    WHERE cm.user_id = ?
    ORDER BY c.updated_at DESC
  `).all(userId);

  const chats = rows.map((chat) => {
    const members = db.prepare(`
      SELECT u.id, u.name, u.avatar, u.online
      FROM chat_members cm
      JOIN users u ON u.id = cm.user_id
      WHERE cm.chat_id = ?
    `).all(chat.id);

    const lastMessage = db.prepare(`
      SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at DESC LIMIT 1
    `).get(chat.id);

    return {
      id: chat.id,
      type: chat.type,
      title: chat.title || getDisplayNameForChat(chat, userId),
      updated_at: chat.updated_at,
      members: members.map((member) => sanitizeUser({ ...member, password_hash: undefined })),
      last_message: lastMessage ? lastMessage.text : '',
      last_message_time: lastMessage ? lastMessage.created_at : 0
    };
  });

  res.json({ chats });
});

app.post('/api/chats', authMiddleware, (req, res) => {
  const { otherUserId } = req.body || {};
  if (!otherUserId) {
    return res.status(400).json({ error: 'otherUserId is required.' });
  }

  const existing = db.prepare(`
    SELECT c.id
    FROM chats c
    JOIN chat_members cm1 ON cm1.chat_id = c.id AND cm1.user_id = ?
    JOIN chat_members cm2 ON cm2.chat_id = c.id AND cm2.user_id = ?
    WHERE c.type = 'direct'
    LIMIT 1
  `).get(req.user.id, otherUserId);

  if (existing) {
    const chat = db.prepare('SELECT * FROM chats WHERE id = ?').get(existing.id);
    return res.status(200).json({ chat });
  }

  const chatId = uuidv4();
  const now = Date.now();
  db.prepare(`INSERT INTO chats (id, type, title, updated_at) VALUES (?, 'direct', '', ?)`).run(chatId, now);
  db.prepare(`INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?)`).run(chatId, req.user.id);
  db.prepare(`INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?)`).run(chatId, otherUserId);

  const introMessage = 'سلام! خوش اومدی.';
  db.prepare(`INSERT INTO messages (id, chat_id, sender_id, text, created_at) VALUES (?, ?, ?, ?, ?)`).run(uuidv4(), chatId, otherUserId, introMessage, now);

  const chat = db.prepare('SELECT * FROM chats WHERE id = ?').get(chatId);
  return res.status(201).json({ chat });
});

app.get('/api/messages/:chatId', authMiddleware, (req, res) => {
  const { chatId } = req.params;
  const isMember = db.prepare('SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ? LIMIT 1').get(chatId, req.user.id);
  if (!isMember) {
    return res.status(403).json({ error: 'You do not have access to this chat.' });
  }

  const rows = db.prepare(`
    SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at ASC
  `).all(chatId);

  res.json({ messages: rows });
});

app.post('/api/messages', authMiddleware, (req, res) => {
  const { chatId, text } = req.body || {};
  if (!chatId || !text || !String(text).trim()) {
    return res.status(400).json({ error: 'chatId and text are required.' });
  }

  const isMember = db.prepare('SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ? LIMIT 1').get(chatId, req.user.id);
  if (!isMember) {
    return res.status(403).json({ error: 'You are not a member of this chat.' });
  }

  const id = uuidv4();
  const createdAt = Date.now();
  db.prepare(`INSERT INTO messages (id, chat_id, sender_id, text, created_at) VALUES (?, ?, ?, ?, ?)`).run(id, chatId, req.user.id, String(text).trim(), createdAt);
  db.prepare(`UPDATE chats SET updated_at = ? WHERE id = ?`).run(createdAt, chatId);

  const message = db.prepare('SELECT * FROM messages WHERE id = ?').get(id);
  return res.status(201).json({ message });
});

app.use(express.static(__dirname));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Endpoint not found.' });
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Messenger server running on http://localhost:${PORT}`);
});
