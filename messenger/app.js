const STORAGE_KEY = 'ham-payam-demo-state';

const seedContacts = [
  { id: 1, name: 'مهسا', avatar: 'م', status: 'آنلاین', tab: 'chats', unread: 2, lastSeen: '1 دقیقه پیش' },
  { id: 2, name: 'امیر', avatar: 'ا', status: 'در حال تایپ...', tab: 'chats', unread: 0, lastSeen: 'همین حالا' },
  { id: 3, name: 'گروه طراحی', avatar: 'G', status: '۳ نفر آنلاین', tab: 'groups', unread: 5, lastSeen: '۹ دقیقه پیش' },
  { id: 4, name: 'دانا', avatar: 'د', status: 'آفلاین', tab: 'contacts', unread: 0, lastSeen: '۱ ساعت پیش' },
  { id: 5, name: 'حامد', avatar: 'ح', status: 'آنلاین', tab: 'calls', unread: 0, lastSeen: 'همین حالا' },
  { id: 6, name: 'گروه پروژه', avatar: 'P', status: 'افراد: 18', tab: 'groups', unread: 1, lastSeen: '۳ دقیقه پیش' }
];

const seedMessages = {
  1: [
    { id: 1, sender: 'them', text: 'سلام، فایل نهایی را برات فرستادم؟', time: '۹:۱۴' },
    { id: 2, sender: 'me', text: 'بله، هم‌اکنون بررسی می‌کنم.', time: '۹:15' },
    { id: 3, sender: 'them', text: 'مرسی، اگر مشکلی بود بگو.', time: '۹:16' },
    { id: 4, sender: 'me', text: 'حتماً، امروز آخرین تغییر را اعمال می‌کنم.', time: '۹:18' }
  ],
  2: [
    { id: 1, sender: 'them', text: 'آیا جلسه‌ی بعدی را می‌گیری؟', time: '۱۳:۴۲' },
    { id: 2, sender: 'me', text: 'بله، کمی بعد تماس می‌گیرم.', time: '۱۳:۴۴' }
  ],
  3: [
    { id: 1, sender: 'them', text: 'کد رنگ جدید برای پوستر را چک کردید؟', time: 'دیشب' },
    { id: 2, sender: 'me', text: 'بله، امروز بازبینی می‌کنیم.', time: 'دیشب' }
  ],
  4: [
    { id: 1, sender: 'them', text: 'پیام کوتاه برات دارم.', time: 'Yesterday' }
  ],
  5: [
    { id: 1, sender: 'them', text: 'هوش مصنوعی را بررسی کن.', time: '۳ دقیقه پیش' }
  ],
  6: [
    { id: 1, sender: 'me', text: 'بررسی شد، به زودی گزارش می‌دهم.', time: 'همین حالا' }
  ]
};

const defaultState = {
  activeTab: 'chats',
  activeChatId: 1,
  contacts: seedContacts,
  messages: seedMessages,
  search: ''
};

let state = loadState();

const chatListEl = document.getElementById('chatList');
const searchInput = document.getElementById('searchInput');
const messageContainer = document.getElementById('messageContainer');
const composerInput = document.getElementById('composerInput');
const headerName = document.getElementById('headerName');
const headerStatus = document.getElementById('headerStatus');
const headerAvatar = document.getElementById('headerAvatar');
const detailName = document.getElementById('detailName');
const detailStatus = document.getElementById('detailStatus');
const detailAvatar = document.getElementById('detailAvatar');
const emptyState = document.getElementById('emptyState');
const chatView = document.getElementById('chatView');
const statMessages = document.getElementById('statMessages');
const statPhotos = document.getElementById('statPhotos');
const statCalls = document.getElementById('statCalls');

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    return { ...structuredClone(defaultState), ...JSON.parse(raw) };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getActiveContact() {
  return state.contacts.find((item) => item.id === state.activeChatId) || null;
}

function getVisibleContacts() {
  return state.contacts.filter((contact) => {
    const matchesTab = contact.tab === state.activeTab;
    const matchesQuery = !state.search || contact.name.includes(state.search);
    return matchesTab && matchesQuery;
  });
}

function formatTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function renderChats() {
  const contacts = getVisibleContacts();
  chatListEl.innerHTML = '';

  contacts.forEach((contact) => {
    const button = document.createElement('button');
    button.className = 'chat-item' + (state.activeChatId === contact.id ? ' active' : '');
    button.type = 'button';
    button.innerHTML = `
      <div class="avatar">${contact.avatar}</div>
      <div class="chat-meta">
        <div class="chat-title-row">
          <span class="chat-name">${contact.name}</span>
          <span class="chat-time">${contact.lastSeen}</span>
        </div>
        <div class="chat-snippet">${contact.status}</div>
      </div>
      ${contact.unread ? `<span class="chat-badge">${contact.unread}</span>` : ''}
    `;
    button.addEventListener('click', () => {
      state.activeChatId = contact.id;
      saveState();
      renderAll();
    });
    chatListEl.appendChild(button);
  });
}

function renderMessages() {
  const contact = getActiveContact();
  const messages = state.messages[state.activeChatId] || [];

  if (!contact) {
    emptyState.classList.remove('hidden');
    chatView.classList.add('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  chatView.classList.remove('hidden');

  headerName.textContent = contact.name;
  headerStatus.textContent = contact.status;
  headerAvatar.textContent = contact.avatar;
  detailName.textContent = contact.name;
  detailStatus.textContent = contact.status;
  detailAvatar.textContent = contact.avatar;

  statMessages.textContent = String(messages.length * 2 + 16);
  statPhotos.textContent = String(Math.max(3, messages.length));
  statCalls.textContent = String(Math.max(2, Math.ceil(messages.length / 2)));

  messageContainer.innerHTML = '';
  messages.forEach((message) => {
    const row = document.createElement('div');
    row.className = `message-row ${message.sender === 'me' ? 'outgoing' : 'incoming'}`;

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.innerHTML = `
      <div>${message.text}</div>
      <div class="message-meta">
        <span>${message.time}</span>
        <span>${message.sender === 'me' ? '✓✓' : '•'}</span>
      </div>
    `;

    row.appendChild(bubble);
    messageContainer.appendChild(row);
  });

  messageContainer.scrollTop = messageContainer.scrollHeight;
}

function renderAll() {
  renderChats();
  renderMessages();
}

function sendMessage() {
  const contact = getActiveContact();
  const text = composerInput.value.trim();
  if (!contact || !text) return;

  const newMessage = {
    id: Date.now(),
    sender: 'me',
    text,
    time: formatTime()
  };

  if (!state.messages[contact.id]) {
    state.messages[contact.id] = [];
  }

  state.messages[contact.id].push(newMessage);
  contact.lastSeen = 'همین حالا';
  contact.status = 'در حال چت';
  contact.unread = 0;
  composerInput.value = '';
  saveState();
  renderAll();
  setTimeout(() => {
    const reply = {
      id: Date.now() + 1,
      sender: 'them',
      text: 'پیام شما ثبت شد. در حالت نمونه، پاسخ به‌صورت محلی نمایش داده می‌شود.',
      time: formatTime()
    };
    state.messages[contact.id].push(reply);
    contact.status = 'آنلاین';
    saveState();
    renderAll();
  }, 900);
}

searchInput.addEventListener('input', (event) => {
  state.search = event.target.value.trim();
  saveState();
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

document.getElementById('fileBtn').addEventListener('click', () => {
  const contact = getActiveContact();
  if (!contact) return;
  const attachment = {
    id: Date.now(),
    sender: 'me',
    text: '📎 فایل ضمیمه شد',
    time: formatTime()
  };
  if (!state.messages[contact.id]) state.messages[contact.id] = [];
  state.messages[contact.id].push(attachment);
  saveState();
  renderAll();
});

document.getElementById('newChatBtn').addEventListener('click', () => {
  const nextId = Date.now();
  const newContact = {
    id: nextId,
    name: 'مخاطب جدید',
    avatar: 'N',
    status: 'آنلاین',
    tab: 'contacts',
    unread: 0,
    lastSeen: 'همین حالا'
  };
  state.contacts.unshift(newContact);
  state.activeChatId = nextId;
  state.messages[nextId] = [{ id: Date.now(), sender: 'them', text: 'سلام، خوش آمدید!', time: formatTime() }];
  state.activeTab = 'chats';
  saveState();
  renderAll();
});

document.querySelectorAll('.tab').forEach((button) => {
  button.addEventListener('click', () => {
    state.activeTab = button.dataset.tab;
    const firstVisible = getVisibleContacts()[0];
    if (firstVisible) state.activeChatId = firstVisible.id;
    saveState();
    renderAll();
  });
});

renderAll();
