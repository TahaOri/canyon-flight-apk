/* مرحله ۲: فروشگاه کامل و جداگانهٔ هواپیماها */
(()=>{
  'use strict';

  const SAVE_KEY='canyon-flight-progress-v1';
  const PLANES={
    classic:{name:'کلاسیـک',cost:0,desc:'هواپیمای متعادل و قابل‌اعتماد',speed:1,control:1,stability:1,color:'#f0eee6'},
    falcon:{name:'شاهین',cost:100,desc:'سرعت بالا و فرمان‌پذیری تیز',speed:1.12,control:1.08,stability:.92,color:'#ff8758'},
    polar:{name:'قطبی',cost:150,desc:'پایداری عالی برای مسیرهای سخت',speed:.96,control:1.05,stability:1.16,color:'#82ddff'},
    emerald:{name:'زمرد',cost:200,desc:'ترکیب سریع و پایدار برای رکوردها',speed:1.06,control:1.1,stability:1.08,color:'#42c98e'}
  };

  const defaultSave={coins:0,best:0,mode:'balanced',skin:'classic',owned:['classic']};
  let save=defaultSave;
  try{save={...defaultSave,...JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')};save.owned=['classic',...(Array.isArray(save.owned)?save.owned:[])].filter((v,i,a)=>a.indexOf(v)===i&&PLANES[v]);if(!PLANES[save.skin])save.skin='classic'}catch(e){}

  const fa=n=>Math.floor(Number(n)||0).toLocaleString('fa-IR');
  const style=document.createElement('style');
  style.textContent=`
  #shopPanel{display:none!important}
  #shopStep2{position:fixed;inset:0;z-index:80;display:none;overflow:auto;direction:rtl;padding:calc(18px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom));background:radial-gradient(circle at top,#1a3548 0,#09131f 55%,#03070d 100%);color:#fff8eb;font:700 14px Tahoma,sans-serif}
  #shopStep2.open{display:block}
  .shop-head{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:760px;margin:0 auto 14px}.shop-head h2{margin:0;font-size:26px}.shop-head button,.plane-action{border:0;border-radius:13px;padding:11px 15px;color:#fff;background:#263a4d;font:800 13px Tahoma,sans-serif}.shop-wallet{padding:9px 12px;border:1px solid #ffffff22;border-radius:12px;background:#0c1925}.shop-grid{max-width:760px;margin:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .plane-card{position:relative;overflow:hidden;min-height:230px;padding:14px;border:1px solid #ffffff20;border-radius:22px;background:linear-gradient(145deg,#152638cc,#09131ecc);box-shadow:0 16px 38px #0006}.plane-card.active{border-color:#ffd28a}.plane-preview{height:112px;display:grid;place-items:center}.plane-preview .silhouette{position:relative;width:112px;height:32px;border-radius:70% 20% 70% 20%;background:var(--plane);box-shadow:-28px 6px 0 -12px var(--plane),28px -2px 0 -13px var(--plane),0 12px 18px #0009;transform:perspective(180px) rotateX(62deg) rotateZ(-3deg)}.plane-preview .silhouette:before{content:'';position:absolute;left:-24px;top:13px;width:156px;height:8px;border-radius:50%;background:var(--plane);transform:rotate(-8deg)}
  .plane-card h3{margin:4px 0 5px;font-size:18px}.plane-card p{min-height:38px;margin:0 0 8px;color:#bfcbd8;font-size:12px;line-height:1.65}.plane-bars{display:grid;gap:5px;margin-bottom:11px}.plane-bar{display:grid;grid-template-columns:54px 1fr;align-items:center;gap:7px;font-size:10px}.plane-bar i{height:5px;overflow:hidden;border-radius:99px;background:#ffffff18}.plane-bar i:after{content:'';display:block;width:var(--value);height:100%;border-radius:99px;background:#ffd28a}.plane-action{width:100%;background:linear-gradient(135deg,#ffe6b4,#efa94f);color:#32200e}.plane-action.owned{background:#294359;color:#fff}.plane-action.selected{background:#ffffff12;color:#ffd28a;border:1px solid #ffd28a55}
  @media(max-width:520px){.shop-grid{grid-template-columns:1fr}.plane-card{min-height:210px}}
  `;document.head.appendChild(style);

  const panel=document.createElement('section');panel.id='shopStep2';panel.setAttribute('aria-label','فروشگاه هواپیما');
  panel.innerHTML=`<div class="shop-head"><button id="shopBack" type="button">← خانه</button><h2>فروشگاه هواپیما</h2><div class="shop-wallet">🪙 <span id="shopCoins">۰</span></div></div><div class="shop-grid" id="shopGrid"></div>`;document.body.appendChild(panel);

  function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){}}
  function open(){save= {...save,owned:['classic',...(Array.isArray(save.owned)?save.owned:[])].filter((v,i,a)=>a.indexOf(v)===i&&PLANES[v])};render();panel.classList.add('open')}
  function close(){panel.classList.remove('open')}
  function render(){document.getElementById('shopCoins').textContent=fa(save.coins);const grid=document.getElementById('shopGrid');grid.replaceChildren();for(const [id,p] of Object.entries(PLANES)){const owned=save.owned.includes(id);const selected=save.skin===id;const card=document.createElement('article');card.className='plane-card'+(selected?' active':'');card.innerHTML=`<div class="plane-preview"><div class="silhouette" style="--plane:${p.color}"></div></div><h3>${p.name}</h3><p>${p.desc}</p><div class="plane-bars"><div class="plane-bar"><span>سرعت</span><i style="--value:${Math.round(p.speed*82)}%"></i></div><div class="plane-bar"><span>کنترل</span><i style="--value:${Math.round(p.control*82)}%"></i></div><div class="plane-bar"><span>پایداری</span><i style="--value:${Math.round(p.stability*82)}%"></i></div></div>`;const button=document.createElement('button');button.type='button';button.className='plane-action '+(owned?'owned':'')+(selected?' selected':'');button.textContent=selected?'انتخاب شده':owned?'انتخاب':'خرید · '+fa(p.cost)+' سکه';button.onclick=()=>{if(!owned){if(save.coins<p.cost){alert('سکهٔ کافی ندارید.');return}save.coins-=p.cost;save.owned.push(id)}save.skin=id;persist();render()};card.appendChild(button);grid.appendChild(card)}}
  document.getElementById('shopBack').onclick=close;
  panel.onclick=e=>{if(e.target===panel)close()};
  const oldOpen=document.getElementById('shopOpen');
  if(oldOpen)oldOpen.addEventListener('click',e=>{e.stopImmediatePropagation();open()},true);
})();
