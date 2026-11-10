const API_BASE = '/api';

const state = {
  user: null,
  token: localStorage.getItem('hamPayamToken') || '',
  chats: [],
  contacts: [],
  selectedChatId: null,
  activeTab: 'all',
  search: ''
};

const authScreen = document.getElementById('authScreen');
const appShell = document.getElementById('appShell');
const chatList = document.getElementById('chatList');
const messageContainer = document.getElementById('messageContainer');
const composerInput = document.getElementById('composerInput');
const searchInput = document.getElementById('searchInput');
const contactModal = document.getElementById('contactModal');
const contactList = document.getElementById('contactList');
const headerName = document.getElementById('headerName');
const headerStatus = document.getElementById('headerStatus');
const headerAvatar = document.getElementById('headerAvatar');
const detailName = document.getElementById('detailName');
const detailStatus = document.getElementById('detailStatus');
const detailAvatar = document.getElementById('detailAvatar');

function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
    ...(options.headers || {})
  };

  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  }).then(async (response) => {
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }
    return data;
  });
}

function persistSession() {
  localStorage.setItem('hamPayamToken', state.token || '');
  if (state.user) {
    localStorage.setItem('hamPayamUser', JSON.stringify(state.user));
  }
}

function loadSession() {
  const savedToken = localStorage.getItem('hamPayamToken') || '';
  const savedUser = localStorage.getItem('hamPayamUser');
  state.token = savedToken;
  if (savedUser) {
    try {
      state.user = JSON.parse(savedUser);
    } catch {
      state.user = null;
    }
  }
}

function saveUser(user) {
  state.user = user;
  persistSession();
}

function logout() {
  state.user = null;
  state.token = '';
  localStorage.removeItem('hamPayamToken');
  localStorage.removeItem('hamPayamUser');
  appShell.classList.add('hidden');
  authScreen.classList.remove('hidden');
}

async function refreshData() {
  if (!state.user || !state.token) return;

  try {
    const [chatsData, usersData] = await Promise.all([
      api('/chats'),
      api('/users')
    ]);

    state.chats = chatsData.chats || [];
    state.contacts = usersData.users || [];

    if (!state.selectedChatId && state.chats.length) {
      state.selectedChatId = state.chats[0].id;
    }

    renderChats();
    await renderMessages();
  } catch (error) {
    console.error(error);
    logout();
  }
}

async function login(username, password) {
  const data = await api('/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });

  state.token = data.token;
  saveUser(data.user);
  authScreen.classList.add('hidden');
  appShell.classList.remove('hidden');
  await refreshData();
}

async function register(formData) {
  const data = await api('/register', {
    method: 'POST',
    body: JSON.stringify(formData)
  });

  state.token = data.token;
  saveUser(data.user);
  authScreen.classList.add('hidden');
  appShell.classList.remove('hidden');
  await refreshData();
}

function getPeerForChat(chat) {
  if (!chat) return null;
  const otherUserId = chat.members?.find((m) => m.id !== state.user?.id)?.id;
  return state.contacts.find((user) => user.id === otherUserId) || null;
}

function renderChats() {
  const query = (state.search || '').trim().toLowerCase();
  const visible = state.chats.filter((chat) => {
    const peer = getPeerForChat(chat);
    const title = peer ? peer.name : (chat.title || 'گفتگو');
    const msg = chat.last_message || '';
    const matchesTab = state.activeTab === 'all' || chat.type === state.activeTab;
    const matchesSearch = !query || title.toLowerCase().includes(query) || msg.toLowerCase().includes(query);
    return matchesTab && matchesSearch;
  });

  chatList.innerHTML = '';
  visible.forEach((chat) => {
    const peer = getPeerForChat(chat);
    const title = peer ? peer.name : (chat.title || 'گفتگو');
    const avatar = peer ? (peer.avatar || title.charAt(0)) : 'گ';
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'chat-item' + (chat.id === state.selectedChatId ? ' active' : '');
    item.innerHTML = `
      <div class="avatar">${avatar}</div>
      <div class="chat-meta">
        <div class="chat-title-row">
          <span class="chat-name">${title}</span>
          <span class="chat-time">${chat.last_message_time ? new Date(chat.last_message_time).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }) : ''}</span>
        </div>
        <div class="chat-snippet">${chat.last_message || 'هیچ پیامی وجود ندارد'}</div>
      </div>
      <span class="chat-badge">${chat.unread || ''}</span>
    `;
    item.addEventListener('click', () => {
      state.selectedChatId = chat.id;
      renderChats();
      renderMessages();
    });
    chatList.appendChild(item);
  });
}

async function renderMessages() {
  const chat = state.chats.find((item) => item.id === state.selectedChatId);
  if (!chat) {
    messageContainer.innerHTML = '<div class="empty-box">هیچ چتی انتخاب نشده است.</div>';
    return;
  }

  const peer = getPeerForChat(chat);
  const title = peer ? peer.name : (chat.title || 'گفتگو');
  const avatar = peer ? (peer.avatar || title.charAt(0)) : 'گ';

  headerName.textContent = title;
  headerStatus.textContent = peer?.online ? 'آنلاین' : 'آفلاین';
  headerAvatar.textContent = avatar;
  detailName.textContent = title;
  detailStatus.textContent = peer?.online ? 'آنلاین' : 'آفلاین';
  detailAvatar.textContent = avatar;

  try {
    const data = await api(`/messages/${chat.id}`);
    const messages = data.messages || [];
    messageContainer.innerHTML = '';

    messages.forEach((msg) => {
      const row = document.createElement('div');
      row.className = 'message-row ' + (msg.sender_id === state.user.id ? 'outgoing' : 'incoming');
      const bubble = document.createElement('div');
      bubble.className = 'message-bubble';
      bubble.innerHTML = `
        <div class="text">${msg.text}</div>
        <div class="message-meta">
          <span>${new Date(msg.created_at).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}</span>
          <span>${msg.sender_id === state.user.id ? '✓✓' : '•'}</span>
        </div>
      `;
      row.appendChild(bubble);
      messageContainer.appendChild(row);
    });

    messageContainer.scrollTop = messageContainer.scrollHeight;
  } catch (error) {
    console.error(error);
  }
}

async function sendMessage() {
  const text = composerInput.value.trim();
  if (!state.selectedChatId || !text) return;

  await api('/messages', {
    method: 'POST',
    body: JSON.stringify({ chatId: state.selectedChatId, text })
  });

  composerInput.value = '';
  await refreshData();
}

async function openNewChat() {
  try {
    const data = await api('/users');
    contactList.innerHTML = '';

    data.users.forEach((user) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'contact-item';
      row.innerHTML = `
        <div class="contact-meta">
          <div class="avatar">${user.avatar || user.name.charAt(0)}</div>
          <div>
            <div>${user.name}</div>
            <small>@${user.username}</small>
          </div>
        </div>
        <span>ارسال پیام</span>
      `;
      row.addEventListener('click', async () => {
        try {
          const result = await api('/chats', {
            method: 'POST',
            body: JSON.stringify({ otherUserId: user.id })
          });
          state.selectedChatId = result.chat.id;
          contactModal.classList.add('hidden');
          await refreshData();
        } catch (error) {
          alert(error.message);
        }
      });
      contactList.appendChild(row);
    });

    contactModal.classList.remove('hidden');
  } catch (error) {
    alert(error.message);
  }
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  try {
    await login(username, password);
  } catch (error) {
    alert(error.message);
  }
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = {
    name: document.getElementById('registerName').value.trim(),
    username: document.getElementById('registerUsername').value.trim(),
    phone: document.getElementById('registerPhone').value.trim(),
    password: document.getElementById('registerPassword').value.trim()
  };
  try {
    await register(payload);
  } catch (error) {
    alert(error.message);
  }
});

document.querySelectorAll('.auth-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.auth-tab').forEach((item) => item.classList.remove('active'));
    tab.classList.add('active');
    const mode = tab.dataset.mode;
    document.getElementById('loginForm').classList.toggle('active', mode === 'login');
    document.getElementById('registerForm').classList.toggle('active', mode === 'register');
  });
});

document.querySelectorAll('.tab').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((tab) => tab.classList.remove('active'));
    button.classList.add('active');
    state.activeTab = button.dataset.tab;
    renderChats();
  });
});

searchInput.addEventListener('input', (event) => {
  state.search = event.target.value;
  renderChats();
});

composerInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

document.getElementById('sendBtn').addEventListener('click', sendMessage);
document.getElementById('emojiBtn').addEventListener('click', () => {
  composerInput.value += ' 😊';
  composerInput.focus();
});

document.getElementById('attachBtn').addEventListener('click', () => {
  composerInput.value += ' 📎';
  composerInput.focus();
});

document.getElementById('newChatBtn').addEventListener('click', openNewChat);
document.getElementById('closeModalBtn').addEventListener('click', () => {
  contactModal.classList.add('hidden');
});

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

loadSession();
if (state.user && state.token) {
  appShell.classList.remove('hidden');
  authScreen.classList.add('hidden');
  refreshData();
} else {
  authScreen.classList.remove('hidden');
  appShell.classList.add('hidden');
}
