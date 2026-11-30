/* هذا الملف يُحقن في تطبيق الويب أثناء البناء */
(()=>{
  'use strict';

  const menu=document.getElementById('menu');
  if(!menu)return;

  const style=document.createElement('style');
  style.textContent=`
#menu{padding:18px}
.home-shell{width:min(430px,calc(100vw - 32px));display:flex;flex-direction:column;align-items:stretch;gap:12px;padding:18px;border:1px solid rgba(255,255,255,.22);border-radius:26px;background:linear-gradient(145deg,rgba(12,25,38,.92),rgba(4,10,18,.82));box-shadow:0 24px 70px rgba(0,0,0,.38);backdrop-filter:blur(14px)}
.home-brand{color:#ffe0b0;font-size:11px;letter-spacing:2.5px;text-align:center}
.home-title{margin:0;font-size:clamp(34px,9vw,52px);line-height:1.12;text-align:center}
.home-subtitle{margin:0;min-height:44px;color:#d9e1eb;font-size:13px;line-height:1.8;text-align:center}
.home-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.home-stat{min-height:62px;display:flex;flex-direction:column;justify-content:center;border:1px solid rgba(255,255,255,.16);border-radius:16px;background:rgba(255,255,255,.07);text-align:center}
.home-stat span{color:#bdcbd8;font-size:11px}.home-stat strong{margin-top:4px;color:#fff;font-size:20px}
.home-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px}.home-actions .primary{grid-column:1/-1;min-height:58px;font-size:18px}
.home-actions button{min-height:48px;border:0;border-radius:14px;color:#fff;background:rgba(255,255,255,.11);font:800 13px Tahoma,sans-serif}.home-actions .primary{color:#32200e;background:linear-gradient(135deg,#ffe6b4,#f2a74e);box-shadow:0 10px 26px rgba(242,167,78,.22)}
.home-actions button:disabled{cursor:not-allowed;opacity:.48}
@media (max-height:620px){#menu{padding:10px}.home-shell{gap:8px;padding:13px}.home-subtitle{min-height:auto}.home-stat{min-height:54px}}
`;
  document.head.appendChild(style);

  menu.innerHTML=`
  <div class="home-shell">
    <div class="home-brand">CANYON FLIGHT · MOBILE 3D</div>
    <h1 class="home-title">✈️ پرواز در دره</h1>
    <p class="home-subtitle">از دالان‌های صخره‌ای عبور کن، حلقه‌ها را رها نکن و رکورد تازه بساز.</p>
    <div class="home-stats">
      <div class="home-stat"><span>بهترین امتیاز</span><strong id="homeBest">۰</strong></div>
      <div class="home-stat"><span>سکه‌ها</span><strong id="homeCoins">۰</strong></div>
    </div>
    <div class="home-actions">
      <button id="start" class="primary" type="button">▶ شروع پرواز</button>
      <button id="homeShop" type="button">🛒 فروشگاه</button>
      <button type="button" disabled>🛩 آشیانه — بعداً</button>
    </div>
  </div>`;

  let progress={coins:0,best:0};
  try{progress={...progress,...JSON.parse(localStorage.getItem('canyon-flight-progress-v1')||'{}')}}catch(e){}
  const fmt=n=>Math.floor(Number(n)||0).toLocaleString('fa-IR');
  document.getElementById('homeCoins').textContent=fmt(progress.coins);
  document.getElementById('homeBest').textContent=fmt(progress.best||best||0);

  document.getElementById('start').onclick=start;
  document.getElementById('homeShop').onclick=()=>document.getElementById('shopOpen')?.click();
})();
