const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');
const PORT = process.env.PORT || 3000;

function safeJsonParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function ensureDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const seed = {
      users: [
        {
          id: 'u1',
          name: 'علی رضایی',
          username: 'ali',
          phone: '09120000001',
          password: '123456',
          avatar: 'ع',
          online: true
        },
        {
          id: 'u2',
          name: 'سارا احمدی',
          username: 'sara',
          phone: '09120000002',
          password: '123456',
          avatar: 'س',
          online: true
        },
        {
          id: 'u3',
          name: 'محمد حسینی',
          username: 'mohammad',
          phone: '09120000003',
          password: '123456',
          avatar: 'م',
          online: false
        }
      ],
      chats: [
        {
          id: 'c1',
          type: 'direct',
          participants: ['u1', 'u2'],
          lastMessage: 'سلام، امروز پروژه را چک می‌کنیم؟',
          updatedAt: Date.now() - 60000
        },
        {
          id: 'c2',
          type: 'direct',
          participants: ['u1', 'u3'],
          lastMessage: 'لیست نهایی آماده است.',
          updatedAt: Date.now() - 180000
        }
      ],
      messages: [
        {
          id: 'm1',
          chatId: 'c1',
          senderId: 'u2',
          text: 'سلام، امروز پروژه را چک می‌کنیم؟',
          createdAt: Date.now() - 60000
        },
        {
          id: 'm2',
          chatId: 'c1',
          senderId: 'u1',
          text: 'بله، بعدازظهر آماده‌ام.',
          createdAt: Date.now() - 55000
        },
        {
          id: 'm3',
          chatId: 'c2',
          senderId: 'u3',
          text: 'لیست نهایی آماده است.',
          createdAt: Date.now() - 180000
        }
      ]
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2));
  }
}

function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return safeJsonParse(raw, { users: [], chats: [], messages: [] });
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function findUserByUsername(db, username) {
  return db.users.find((user) => user.username.toLowerCase() === String(username).toLowerCase());
}

function getUserById(db, userId) {
  return db.users.find((user) => user.id === userId) || null;
}

function getChatById(db, chatId) {
  return db.chats.find((chat) => chat.id === chatId) || null;
}

function getChatForUser(db, userId, otherUserId) {
  return db.chats.find((chat) => {
    if (chat.type !== 'direct') return false;
    const participants = chat.participants || [];
    return participants.includes(userId) && participants.includes(otherUserId);
  }) || null;
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

function serveStaticFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml'
  };

  fs.readFile(path.join(ROOT, filePath), (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function handleApi(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const method = req.method.toUpperCase();

  if (url.pathname === '/api/health') {
    sendJson(res, 200, { ok: true, message: 'Messenger API is alive.' });
    return;
  }

  if (url.pathname === '/api/register' && method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = safeJsonParse(body, {});
      const db = readDb();
      const username = String(data.username || '').trim();
      const name = String(data.name || '').trim();
      const phone = String(data.phone || '').trim();
      const password = String(data.password || '').trim();

      if (!username || !name || !phone || !password) {
        sendJson(res, 400, { error: 'All fields are required.' });
        return;
      }

      if (findUserByUsername(db, username)) {
        sendJson(res, 409, { error: 'Username already exists.' });
        return;
      }

      const user = {
        id: crypto.randomUUID(),
        name,
        username,
        phone,
        password,
        avatar: name.charAt(0).toUpperCase() || 'U',
        online: true
      };
      db.users.push(user);
      writeDb(db);
      sendJson(res, 201, { user: sanitizeUser(user) });
    });
    return;
  }

  if (url.pathname === '/api/login' && method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = safeJsonParse(body, {});
      const db = readDb();
      const username = String(data.username || '').trim();
      const password = String(data.password || '').trim();
      const user = db.users.find((item) => item.username.toLowerCase() === username.toLowerCase() && item.password === password);

      if (!user) {
        sendJson(res, 401, { error: 'Invalid username or password.' });
        return;
      }

      user.online = true;
      writeDb(db);
      sendJson(res, 200, { user: sanitizeUser(user) });
    });
    return;
  }

  if (url.pathname === '/api/users' && method === 'GET') {
    const db = readDb();
    const currentUserId = url.searchParams.get('currentUserId');
    const users = db.users
      .filter((user) => user.id !== currentUserId)
      .map(sanitizeUser);
    sendJson(res, 200, { users });
    return;
  }

  if (url.pathname === '/api/chats' && method === 'GET') {
    const userId = url.searchParams.get('userId');
    if (!userId) {
      sendJson(res, 400, { error: 'userId is required.' });
      return;
    }

    const db = readDb();
    const chats = db.chats
      .filter((chat) => chat.participants.includes(userId))
      .map((chat) => {
        const participants = chat.participants
          .map((id) => getUserById(db, id))
          .filter(Boolean)
          .map(sanitizeUser);
        const lastMessage = db.messages
          .filter((msg) => msg.chatId === chat.id)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
        return {
          ...chat,
          participants,
          lastMessage: lastMessage ? lastMessage.text : '',
          updatedAt: chat.updatedAt || Date.now()
        };
      })
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    sendJson(res, 200, { chats });
    return;
  }

  if (url.pathname === '/api/chats' && method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = safeJsonParse(body, {});
      const db = readDb();
      const currentUserId = String(data.userId || '');
      const otherUserId = String(data.otherUserId || '');

      if (!currentUserId || !otherUserId || currentUserId === otherUserId) {
        sendJson(res, 400, { error: 'Invalid chat participants.' });
        return;
      }

      let existing = getChatForUser(db, currentUserId, otherUserId);
      if (existing) {
        sendJson(res, 200, { chat: existing });
        return;
      }

      const chat = {
        id: crypto.randomUUID(),
        type: 'direct',
        participants: [currentUserId, otherUserId],
        lastMessage: '',
        updatedAt: Date.now()
      };
      db.chats.push(chat);
      db.messages.push({
        id: crypto.randomUUID(),
        chatId: chat.id,
        senderId: otherUserId,
        text: 'سلام! خوش اومدی.',
        createdAt: Date.now()
      });
      chat.lastMessage = 'سلام! خوش اومدی.';
      writeDb(db);
      sendJson(res, 201, { chat });
    });
    return;
  }

  if (url.pathname.startsWith('/api/messages/') && method === 'GET') {
    const chatId = url.pathname.split('/').slice(-1)[0];
    const db = readDb();
    const messages = db.messages
      .filter((message) => message.chatId === chatId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    sendJson(res, 200, { messages });
    return;
  }

  if (url.pathname === '/api/messages' && method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = safeJsonParse(body, {});
      const db = readDb();
      const chatId = String(data.chatId || '');
      const senderId = String(data.senderId || '');
      const text = String(data.text || '').trim();

      if (!chatId || !senderId || !text) {
        sendJson(res, 400, { error: 'chatId, senderId and text are required.' });
        return;
      }

      const chat = getChatById(db, chatId);
      if (!chat) {
        sendJson(res, 404, { error: 'Chat not found.' });
        return;
      }

      const message = {
        id: crypto.randomUUID(),
        chatId,
        senderId,
        text,
        createdAt: Date.now()
      };
      db.messages.push(message);
      const targetChat = db.chats.find((item) => item.id === chatId);
      if (targetChat) {
        targetChat.lastMessage = text;
        targetChat.updatedAt = Date.now();
      }
      writeDb(db);
      sendJson(res, 201, { message });
    });
    return;
  }

  sendJson(res, 404, { error: 'Endpoint not found.' });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname.startsWith('/api/')) {
    handleApi(req, res);
    return;
  }

  let targetPath = url.pathname === '/' ? '/index.html' : url.pathname;
  if (targetPath.startsWith('/')) targetPath = targetPath.slice(1);

  serveStaticFile(res, targetPath);
});

server.listen(PORT, () => {
  console.log(`Messenger server is running on http://localhost:${PORT}`);
});
