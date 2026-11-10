const API_BASE = '/api';

const state = {
  user: null,
  chats: [],
  selectedChatId: null,
  contacts: [],
  tab: 'all',
  modalOpen: false,
  search: ''
};

const authScreen = document.getElementById('authScreen');
const appShell = document.getElementById('appShell');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const chatList = document.getElementById('chatList');
const messageContainer = document.getElementById('messageContainer');
const composerInput = document.getElementById('composerInput');
const headerName = document.getElementById('headerName');
const headerStatus = document.getElementById('headerStatus');
const headerAvatar = document.getElementById('headerAvatar');
const detailName = document.getElementById('detailName');
const detailStatus = document.getElementById('detailStatus');
const detailAvatar = document.getElementById('detailAvatar');
const searchInput = document.getElementById('searchInput');
const contactModal = document.getElementById('contactModal');
const contactList = document.getElementById('contactList');

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Request failed.');
  }
  return data;
}

function saveUser(user) {
  state.user = user;
  localStorage.setItem('hamPayamUser', JSON.stringify(user));
}

function loadUser() {
  const raw = localStorage.getItem('hamPayamUser');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function refreshData() {
  if (!state.user) return;
  const chatsRes = await requestJson(`${API_BASE}/chats?userId=${state.user.id}`);
  state.chats = chatsRes.chats || [];
  const usersRes = await requestJson(`${API_BASE}/users?currentUserId=${state.user.id}`);
  state.contacts = usersRes.users || [];
  if (!state.selectedChatId && state.chats.length) {
    state.selectedChatId = state.chats[0].id;
  }
  renderChats();
  renderMessages();
}

async function login(username, password) {
  const res = await requestJson(`${API_BASE}/login`, {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  saveUser(res.user);
  authScreen.classList.add('hidden');
  appShell.classList.remove('hidden');
  await refreshData();
}

async function register(formData) {
  const res = await requestJson(`${API_BASE}/register`, {
    method: 'POST',
    body: JSON.stringify(formData)
  });
  saveUser(res.user);
  authScreen.classList.add('hidden');
  appShell.classList.remove('hidden');
  await refreshData();
}

function renderChats() {
  const query = state.search.trim();
  const filtered = state.chats.filter((chat) => {
    const otherUserId = chat.participants.find((id) => id !== state.user.id);
    const otherUser = state.contacts.find((user) => user.id === otherUserId) || { name: 'مخاطب' };
    const matchesTab =
      state.tab === 'all' ||
      (state.tab === 'direct' && chat.type === 'direct') ||
      (state.tab === 'groups' && chat.type === 'group');
    const matchesSearch = !query || otherUser.name.includes(query) || chat.lastMessage.includes(query);
    return matchesTab && matchesSearch;
  });

  chatList.innerHTML = '';
  filtered.forEach((chat) => {
    const otherUserId = chat.participants.find((id) => id !== state.user.id);
    const otherUser = state.contacts.find((user) => user.id === otherUserId) || {
      name: 'مخاطب جدید',
      avatar: 'N'
    };
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'chat-item' + (chat.id === state.selectedChatId ? ' active' : '');
    item.innerHTML = `
      <div class="avatar">${otherUser.avatar || otherUser.name.charAt(0)}</div>
      <div class="chat-meta">
        <div class="chat-title-row">
          <span class="chat-name">${otherUser.name}</span>
          <span class="chat-time">${new Date(chat.updatedAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div class="chat-snippet">${chat.lastMessage || 'هیچ پیامی وجود ندارد'}</div>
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

  const otherUserId = chat.participants.find((id) => id !== state.user.id);
  const otherUser = state.contacts.find((user) => user.id === otherUserId) || { name: 'مخاطب', avatar: 'M' };

  headerName.textContent = otherUser.name;
  headerStatus.textContent = otherUser.online ? 'آنلاین' : 'آفلاین';
  headerAvatar.textContent = otherUser.avatar || otherUser.name.charAt(0);
  detailName.textContent = otherUser.name;
  detailStatus.textContent = otherUser.online ? 'آنلاین' : 'آفلاین';
  detailAvatar.textContent = otherUser.avatar || otherUser.name.charAt(0);

  const response = await requestJson(`${API_BASE}/messages/${chat.id}`);
  const messages = response.messages || [];

  messageContainer.innerHTML = '';
  messages.forEach((msg) => {
    const row = document.createElement('div');
    row.className = `message-row ${msg.senderId === state.user.id ? 'outgoing' : 'incoming'}`;

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.innerHTML = `
      <div class="text">${msg.text}</div>
      <div class="message-meta">
        <span>${new Date(msg.createdAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}</span>
        <span>${msg.senderId === state.user.id ? '✓✓' : '•'}</span>
      </div>
    `;

    row.appendChild(bubble);
    messageContainer.appendChild(row);
  });

  messageContainer.scrollTop = messageContainer.scrollHeight;
}

async function sendMessage() {
  const text = composerInput.value.trim();
  if (!state.selectedChatId || !text) return;

  await requestJson(`${API_BASE}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      chatId: state.selectedChatId,
      senderId: state.user.id,
      text
    })
  });

  composerInput.value = '';
  await refreshData();
}

async function openNewChat() {
  const list = await requestJson(`${API_BASE}/users?currentUserId=${state.user.id}`);
  contactList.innerHTML = '';
  list.users.forEach((user) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'contact-item';
    row.innerHTML = `
      <div class="contact-meta">
        <div class="avatar">${user.avatar || user.name.charAt(0)}</div>
        <div>
          <div>${user.name}</div>
          <small>${user.username}</small>
        </div>
      </div>
      <span>ارسال پیام</span>
    `;
    row.addEventListener('click', async () => {
      const data = await requestJson(`${API_BASE}/chats`, {
        method: 'POST',
        body: JSON.stringify({ userId: state.user.id, otherUserId: user.id })
      });
      state.selectedChatId = data.chat.id;
      contactModal.classList.add('hidden');
      await refreshData();
    });
    contactList.appendChild(row);
  });
  contactModal.classList.remove('hidden');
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
  const formData = {
    name: document.getElementById('registerName').value.trim(),
    username: document.getElementById('registerUsername').value.trim(),
    phone: document.getElementById('registerPhone').value.trim(),
    password: document.getElementById('registerPassword').value.trim()
  };
  try {
    await register(formData);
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

searchInput.addEventListener('input', (event) => {
  state.search = event.target.value;
  renderChats();
});

document.querySelectorAll('.tab').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((tab) => tab.classList.remove('active'));
    button.classList.add('active');
    state.tab = button.dataset.tab;
    renderChats();
  });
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

const savedUser = loadUser();
if (savedUser) {
  state.user = savedUser;
  appShell.classList.remove('hidden');
  authScreen.classList.add('hidden');
  refreshData();
}
