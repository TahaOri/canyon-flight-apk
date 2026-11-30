(() => {
  'use strict';

  const SAVE_KEY = 'canyon-flight-progress-v1';
  const MODES = {
    calm: { label: 'آرام', speed: 0.78, score: 0.85 },
    balanced: { label: 'متعادل', speed: 1, score: 1 },
    boost: { label: 'شتاب', speed: 1.22, score: 1.35 }
  };
  const SKINS = {
    classic: { label: 'Classic', cost: 0, speed: 1, score: 1, color: 0xf0eee6 },
    sunset: { label: 'Sunset', cost: 100, speed: 1.08, score: 1.1, color: 0xff8758 },
    ice: { label: 'Ice', cost: 150, speed: 0.96, score: 1.2, color: 0x82ddff },
    emerald: { label: 'Emerald', cost: 200, speed: 1.04, score: 1.15, color: 0x42c98e }
  };

  const fa = (n) => Math.floor(n).toLocaleString('fa-IR');
  const today = () => new Date().toLocaleDateString('en-CA');
  const defaultSave = () => ({ coins: 0, best: 0, mode: 'balanced', skin: 'classic', owned: ['classic'], missionDay: today(), missionClaimed: false });

  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
      const save = { ...defaultSave(), ...raw };
      save.coins = Number.isFinite(save.coins) ? Math.max(0, Math.floor(save.coins)) : 0;
      save.best = Math.max(0, Number(save.best) || 0);
      save.mode = MODES[save.mode] ? save.mode : 'balanced';
      save.skin = SKINS[save.skin] ? save.skin : 'classic';
      save.owned = Array.isArray(save.owned) ? [...new Set(['classic', ...save.owned.filter((id) => SKINS[id])])] : ['classic'];
      return save;
    } catch {
      return defaultSave();
    }
  }

  let save = loadSave();
  let flightRewarded = false;

  function saveProgress() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (error) { console.warn(error); }
    if (typeof renderUI === 'function') renderUI();
  }

  function applySkin() {
    if (typeof plane === 'undefined' || !plane?.traverse) return;
    const color = SKINS[save.skin].color;
    plane.traverse((part) => {
      if (!part.isMesh || !part.material) return;
      const materials = Array.isArray(part.material) ? part.material : [part.material];
      for (const material of materials) {
        if (!material.color) continue;
        if (material.userData.canyonOriginalColor === undefined) {
          material.userData.canyonOriginalColor = material.color.getHex();
        }
        if ([0xf0eee6, 0xffffff].includes(material.userData.canyonOriginalColor)) {
          material.color.setHex(color);
        }
      }
    });
  }

  const style = document.createElement('style');
  style.textContent = `
    #progressHud{position:fixed;z-index:20;top:calc(66px + env(safe-area-inset-top));right:10px;display:flex;gap:6px;align-items:center;font:700 12px Tahoma,sans-serif;color:#fff8eb}
    #progressHud>*{height:34px;border:1px solid #ffffff38;border-radius:11px;background:#0c131dda;color:inherit;padding:0 9px;backdrop-filter:blur(8px)}
    #shopPanel{position:fixed;inset:0;z-index:70;display:none;place-items:center;padding:16px;background:#020710dc;color:#fff8eb;font:14px Tahoma,sans-serif}
    #shopPanel.open{display:grid}#shopPanel .card{width:min(520px,94vw);max-height:88vh;overflow:auto;padding:18px;border:1px solid #ffffff30;border-radius:22px;background:#111e2cf5}
    #shopPanel h2{margin:0 0 10px}#shopPanel .mission{margin:10px 0 14px;padding:12px;border-radius:13px;background:#1a2c3e;line-height:1.9}
    #shopPanel .row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-top:1px solid #ffffff20}
    #shopPanel .note{margin-top:4px;color:#bdcbd8;font-size:12px}#shopPanel button{border:0;border-radius:10px;padding:9px 11px;background:#7ed0ff;color:#081823;font:700 12px Tahoma,sans-serif;cursor:pointer}
    #shopPanel button:disabled{opacity:.55}#shopPanel .close{float:left;background:#293b4d;color:white}
  `;
  document.head.appendChild(style);

  const hud = document.createElement('div');
  hud.id = 'progressHud';
  hud.innerHTML = '<div>🪙 <span id="coinCount">۰</span></div><select id="flightMode" aria-label="حالت پرواز"><option value="calm">آرام</option><option value="balanced">متعادل</option><option value="boost">شتاب</option></select><button id="shopOpen" type="button">فروشگاه</button>';
  document.body.appendChild(hud);

  const shop = document.createElement('div');
  shop.id = 'shopPanel';
  shop.innerHTML = '<section class="card" role="dialog" aria-modal="true"><button class="close" id="shopClose" type="button">بستن</button><h2>فروشگاه طرح</h2><div class="mission" id="dailyMission"></div><div id="skinRows"></div></section>';
  document.body.appendChild(shop);

  function resetMission() {
    if (save.missionDay !== today()) {
      save.missionDay = today();
      save.missionClaimed = false;
      saveProgress();
    }
  }

  function renderUI() {
    const coinCount = document.getElementById('coinCount');
    if (coinCount) coinCount.textContent = fa(save.coins);
    const modeSelect = document.getElementById('flightMode');
    if (modeSelect) modeSelect.value = save.mode;

    resetMission();
    const mission = document.getElementById('dailyMission');
    if (mission) mission.innerHTML = save.missionClaimed
      ? '✅ مأموریت امروز دریافت شد'
      : `مأموریت روزانه: امتیاز ۳۰۰۰ — پاداش ۳۰ سکه<br>پیشرفت: ${typeof score === 'number' ? fa(score) : '۰'} / ۳۰۰۰`;

    const rows = document.getElementById('skinRows');
    if (!rows) return;
    rows.replaceChildren();
    for (const [id, skin] of Object.entries(SKINS)) {
      const owned = save.owned.includes(id);
      const row = document.createElement('div'); row.className = 'row';
      const info = document.createElement('div');
      info.innerHTML = `<strong>${skin.label}${save.skin === id ? ' · فعال' : ''}</strong><div class="note">سرعت ×${skin.speed.toFixed(2)} · امتیاز ×${skin.score.toFixed(2)}${owned ? '' : ` · قیمت ${skin.cost} سکه`}</div>`;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = save.skin === id ? 'انتخاب‌شده' : owned ? 'انتخاب' : `خرید ${skin.cost}`;
      button.disabled = save.skin === id;
      button.onclick = () => {
        if (!owned) {
          if (save.coins < skin.cost) { alert('سکهٔ کافی ندارید.'); return; }
          save.coins -= skin.cost;
          save.owned.push(id);
        }
        save.skin = id;
        applySkin();
        saveProgress();
      };
      row.append(info, button);
      rows.appendChild(row);
    }
  }

  const modeSelect = document.getElementById('flightMode');
  modeSelect.onchange = (event) => {
    save.mode = MODES[event.target.value] ? event.target.value : 'balanced';
    saveProgress();
  };
  document.getElementById('shopOpen').onclick = () => { renderUI(); shop.classList.add('open'); };
  document.getElementById('shopClose').onclick = () => shop.classList.remove('open');
  shop.onclick = (event) => { if (event.target === shop) shop.classList.remove('open'); };

  if (typeof start === 'function') {
    const originalStart = start;
    start = function (...args) {
      flightRewarded = false;
      resetMission();
      const result = originalStart.apply(this, args);
      applySkin();
      return result;
    };
  }

  if (typeof finish === 'function') {
    const originalFinish = finish;
    finish = function (...args) {
      if (typeof state !== 'undefined' && state === 'play' && !flightRewarded) {
        flightRewarded = true;
        const finalScore = Math.max(0, Math.floor(typeof score === 'number' ? score : 0));
        const earned = Math.max(1, Math.floor(finalScore / 500));
        save.coins += earned;
        save.best = Math.max(save.best, finalScore, typeof best === 'number' ? best : 0);
        if (typeof best !== 'undefined') best = save.best;
        try { localStorage.setItem('canyon-flight-best', String(save.best)); } catch { /* unavailable */ }
        saveProgress();
        setTimeout(() => alert(`پرواز تمام شد! ${earned} سکه گرفتی 🪙`), 180);
      }
      return originalFinish.apply(this, args);
    };
  }

  if (typeof update === 'function') {
    const originalUpdate = update;
    update = function (dt) {
      const mode = MODES[save.mode] || MODES.balanced;
      const skin = SKINS[save.skin] || SKINS.classic;
      const previousScore = typeof score === 'number' ? score : 0;
      const result = originalUpdate.call(this, dt * mode.speed * skin.speed);
      if (typeof score === 'number' && score > previousScore) {
        score = previousScore + (score - previousScore) * mode.score * skin.score;
      }
      if (!save.missionClaimed && typeof score === 'number' && score >= 3000) {
        save.missionClaimed = true;
        save.coins += 30;
        saveProgress();
      }
      return result;
    };
  }

  applySkin();
  renderUI();
})();
