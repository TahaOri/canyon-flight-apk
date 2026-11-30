/* مرحله ۶: آمار کل و دستاوردها */
(()=>{
  'use strict';
  const SAVE_KEY='canyon-flight-progress-v1';
  const ACHIEVEMENTS=[
    {id:'first',name:'پرواز اول',desc:'اولین پرواز را کامل کن',icon:'🛩️',goal:s=>s.flights>=1},
    {id:'coin',name:'کسب‌کار آسمان',desc:'۲۰۰ سکه جمع کن',icon:'🪙',goal:s=>s.coins>=200},
    {id:'score',name:'پادشاه دره',desc:'امتیاز ۵۰۰۰ کسب کن',icon:'🏆',goal:s=>s.best>=5000},
    {id:'rings',name:'جمع‌کن حلقه',desc:'۲۰ حلقه در یک مسابقه کامل کن',icon:'⭕',goal:s=>(s.modeRecords?.rings?.value||0)>=20},
    {id:'skins',name:'کلکسیونر',desc:'حداقل ۳ هواپیما داشته باش',icon:'🎨',goal:s=>(s.owned?.length||0)>=3}
  ];
  const fa=n=>Math.floor(Number(n)||0).toLocaleString('fa-IR');

  let save={coins:0,best:0,owned:['classic'],flights:0,modeRecords:{}};
  try{save={...save,...JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')};save.flights=Number(save.flights)||0}catch(e){}

  const style=document.createElement('style');style.textContent=`
  #statsStep6{position:fixed;inset:0;z-index:88;display:none;overflow:auto;direction:rtl;padding:calc(18px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom));background:radial-gradient(circle at top,#17384d,#070e18 68%,#02050a);color:#fff8eb;font:700 14px Tahoma,sans-serif}
  #statsStep6.open{display:block}.stats-shell{max-width:760px;margin:auto}.stats-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}.stats-head h2{margin:0;font-size:27px}.stats-head button{border:1px solid #ffffff24;border-radius:12px;padding:10px 13px;background:#21384a;color:#fff;font:800 13px Tahoma,sans-serif}
  .stats-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.stats-card{min-height:82px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid #ffffff20;border-radius:17px;background:#ffffff0b}.stats-card b{margin-top:5px;color:#ffd28a;font-size:22px}.stats-card span{color:#bdcad7;font-size:11px}
  .record-list{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.record-item{display:flex;justify-content:space-between;gap:8px;padding:12px;border:1px solid #ffffff18;border-radius:14px;background:#0d1b27}.record-item span{color:#c7d2dc;font-size:12px}.record-item b{color:#fff}
  .achieve-title{margin:16px 0 8px;font-size:17px}.achievement-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.achievement{display:flex;align-items:center;gap:10px;min-height:86px;padding:11px;border:1px solid #ffffff18;border-radius:16px;background:#0d1b27}.achievement.locked{opacity:.48}.achievement .icon{width:44px;height:44px;display:grid;place-items:center;border-radius:13px;background:#ffffff10;font-size:23px}.achievement strong{display:block;margin-bottom:4px}.achievement small{color:#bdcad7;line-height:1.6}@media(max-width:560px){.stats-cards{grid-template-columns:repeat(3,minmax(0,1fr))}.record-list,.achievement-grid{grid-template-columns:1fr}}
  `;document.head.appendChild(style);

  const panel=document.createElement('section');panel.id='statsStep6';panel.setAttribute('aria-label','آمار و دستاوردها');panel.innerHTML=`<div class="stats-shell"><div class="stats-head"><button id="statsBack" type="button">← خانه</button><h2>آمار و دستاوردها</h2><span></span></div><div id="statsContent"></div></div>`;document.body.appendChild(panel);

  function render(){
    try{save={...save,...JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')}}catch(e){}
    const records=save.modeRecords||{};
    const content=document.getElementById('statsContent');
    content.innerHTML=`<div class="stats-cards"><div class="stats-card"><span>پروازها</span><b>${fa(save.flights||0)}</b></div><div class="stats-card"><span>بهترین امتیاز</span><b>${fa(save.best||0)}</b></div><div class="stats-card"><span>کل سکه‌ها</span><b>${fa(save.coins||0)}</b></div></div><div class="record-list"><div class="record-item"><span>پرواز آزاد</span><b>${fa(records.free?.value||0)}</b></div><div class="record-item"><span>حلقه‌ها</span><b>${fa(records.rings?.value||0)} حلقه</b></div><div class="record-item"><span>رکورد زمانی</span><b>${records.time?.value?records.time.value.toFixed(1)+' ث':'—'}</b></div><div class="record-item"><span>حالت بقا</span><b>${fa(records.survival?.value||0)} ث</b></div></div><h3 class="achieve-title">دستاوردها</h3><div class="achievement-grid" id="achievementGrid"></div>`;
    const grid=document.getElementById('achievementGrid');
    for(const item of ACHIEVEMENTS){const ok=item.goal(save);const el=document.createElement('div');el.className='achievement'+(ok?'':' locked');el.innerHTML=`<div class="icon">${item.icon}</div><div><strong>${item.name}${ok?' · کسب شد':''}</strong><small>${item.desc}</small></div>`;grid.appendChild(el)}
  }
  function open(){render();panel.classList.add('open')}
  document.getElementById('statsBack').onclick=()=>panel.classList.remove('open');

  if(typeof finish==='function'){const originalFinish=finish;finish=function(...args){save.flights=(Number(save.flights)||0)+1;try{const current=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');localStorage.setItem(SAVE_KEY,JSON.stringify({...current,flights:(Number(current.flights)||0)+1}))}catch(e){}return originalFinish.apply(this,args)}}

  const menu=document.getElementById('menu');
  if(menu){
    const observer=new MutationObserver(()=>{if(document.querySelector('#statsStep6')&&!document.getElementById('statsOpen')){const actions=menu.querySelector('.home-actions');if(actions){const button=document.createElement('button');button.id='statsOpen';button.type='button';button.textContent='📊 آمار و دستاوردها';button.onclick=open;actions.appendChild(button)}}});observer.observe(menu,{childList:true,subtree:true});
  }
})();
