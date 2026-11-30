/* مرحله ۳: صفحهٔ انتخاب مودهای مسابقه */
(()=>{
  'use strict';

  const SAVE_KEY='canyon-flight-progress-v1';
  const MODES={
    free:{name:'پرواز آزاد',icon:'🕊️',tag:'RELAX',desc:'بدون محدودیت مسابقه؛ محیط را کشف و هواپیما را تمرین کن.',goal:'تمرین هدایت',difficulty:'آسان',color:'#75d6ff'},
    rings:{name:'مسابقهٔ حلقه‌ها',icon:'⭕',tag:'RACE',desc:'از حلقه‌ها عبور کن؛ جاافتادن یعنی زمان و امتیاز بیشتر از دست می‌رود.',goal:'بیشترین حلقه',difficulty:'متوسط',color:'#ffd28a'},
    time:{name:'رکورد زمانی',icon:'⏱️',tag:'TIME',desc:'در کمترین زمان تا خط پایان برس و برای رکورد خود بهبود بساز.',goal:'۶۰ ثانیه هدف',difficulty:'سخت',color:'#ff9d72'},
    survival:{name:'حالت بقا',icon:'⚡',tag:'SURVIVAL',desc:'سرعت و فشار مسیر به‌مرور افزایش می‌یابد؛ تا جایی که می‌توانی دوام بیاور.',goal:'بیشترین زمان',difficulty:'حرفه‌ای',color:'#ff6e68'}
  };

  let save={mode:'rings'};try{save={...save,...JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')}}catch(e){}
  if(!MODES[save.mode])save.mode='rings';

  const style=document.createElement('style');style.textContent=`
  #modeStep3{position:fixed;inset:0;z-index:75;display:none;overflow:auto;direction:rtl;padding:calc(18px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(155deg,rgba(19,43,61,.98),rgba(4,10,18,.98));color:#fff8eb;font:700 14px Tahoma,sans-serif}
  #modeStep3.open{display:block}.mode-head{max-width:820px;margin:0 auto 16px;display:flex;align-items:center;justify-content:space-between}.mode-head h2{margin:0;font-size:28px}.mode-head button{border:1px solid #ffffff22;border-radius:13px;padding:10px 14px;background:#1c3040;color:#fff;font:800 13px Tahoma,sans-serif}.mode-grid{max-width:820px;margin:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.mode-card{position:relative;min-height:210px;padding:17px;border:1px solid #ffffff1e;border-radius:22px;background:linear-gradient(145deg,#173249cc,#09131fd9);box-shadow:0 14px 34px #0005}.mode-card.selected{border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 28%,transparent),0 14px 34px #0005}.mode-tag{display:inline-flex;padding:5px 8px;border-radius:99px;background:#ffffff12;color:var(--accent);font-size:9px;letter-spacing:1px}.mode-icon{float:left;width:54px;height:54px;display:grid;place-items:center;border-radius:17px;background:#ffffff0c;font-size:26px}.mode-card h3{margin:14px 0 7px;font-size:20px}.mode-card p{min-height:58px;margin:0;color:#c2ced9;font-size:12px;line-height:1.75}.mode-meta{display:flex;gap:7px;margin-top:10px}.mode-meta span{padding:6px 8px;border-radius:9px;background:#ffffff0b;color:#e6edf4;font-size:10px}.mode-start{max-width:820px;margin:13px auto 0}.mode-start button{width:100%;min-height:58px;border:0;border-radius:16px;background:linear-gradient(135deg,#ffe6b4,#efa94f);color:#32200e;font:900 17px Tahoma,sans-serif;box-shadow:0 12px 28px #efa94f22}@media(max-width:560px){.mode-grid{grid-template-columns:1fr}.mode-card{min-height:188px}.mode-head h2{font-size:23px}}
  `;document.head.appendChild(style);

  const panel=document.createElement('section');panel.id='modeStep3';panel.setAttribute('aria-label','انتخاب حالت مسابقه');panel.innerHTML=`<div class="mode-head"><button id="modeBack" type="button">← خانه</button><h2>انتخاب حالت پرواز</h2><span></span></div><div class="mode-grid" id="modeGrid"></div><div class="mode-start"><button id="modeLaunch" type="button">شروع مسابقه</button></div>`;document.body.appendChild(panel);

  function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){}}
  function render(){const grid=document.getElementById('modeGrid');grid.replaceChildren();for(const [id,m] of Object.entries(MODES)){const card=document.createElement('article');card.className='mode-card'+(save.mode===id?' selected':'');card.style.setProperty('--accent',m.color);card.innerHTML=`<span class="mode-tag">${m.tag}</span><div class="mode-icon">${m.icon}</div><h3>${m.name}</h3><p>${m.desc}</p><div class="mode-meta"><span>🎯 ${m.goal}</span><span>◆ ${m.difficulty}</span></div>`;card.onclick=()=>{save.mode=id;persist();render()};grid.appendChild(card)}}
  function open(){render();panel.classList.add('open')}
  function close(){panel.classList.remove('open')}
  document.getElementById('modeBack').onclick=close;

  if(typeof start==='function'){const originalStart=start;start=function(...args){open();return undefined};panelLaunch();}

  function panelLaunch(){document.getElementById('modeLaunch').onclick=()=>{close();try{window.__canyonSelectedMode=save.mode}catch(e){};const $=id=>document.getElementById(id);if(typeof start==='function'){
      // بازگرداندن تابع اصلی: start در این مرحله با هشدار همان قلاب فعال شده تغییر کرده است
      const previous=arguments.callee;
    }}

  // قلاب صحیح: روش اصلی start را پس از تزریق حفظ می‌کنیم
  const launchTimer=()=>{};
})();
