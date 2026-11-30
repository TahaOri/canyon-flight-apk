/* مرحله ۵: صفحهٔ نتایج حرفه‌ای و رکوردهای مودها */
(()=>{
  'use strict';
  const SAVE_KEY='canyon-flight-progress-v1';
  const NAMES={free:'پرواز آزاد',rings:'مسابقهٔ حلقه‌ها',time:'رکورد زمانی',survival:'حالت بقا'};
  const fa=n=>Math.floor(Number(n)||0).toLocaleString('fa-IR');

  const style=document.createElement('style');style.textContent=`
  #over .result-card{width:min(420px,92vw);padding:18px;border:1px solid #ffffff24;border-radius:24px;background:linear-gradient(145deg,#173249e8,#07101add);box-shadow:0 22px 60px #0008}
  #over .result-card h1{margin:8px 0 4px;font-size:28px}#over .result-kicker{text-align:center;color:#ffd28a;font-size:11px;letter-spacing:1.5px}#over .big{margin:8px 0;font-size:46px;text-align:center}
  #over .reward{display:flex;justify-content:center;gap:8px;margin:8px 0 12px}#over .reward span{padding:8px 10px;border:1px solid #ffffff22;border-radius:12px;background:#ffffff0b;font-size:12px}
  #over .result-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:10px 0}#over .result-stats div{min-height:66px;display:flex;flex-direction:column;justify-content:center;gap:5px;border:1px solid #ffffff18;border-radius:14px;background:#ffffff09;text-align:center}#over .result-stats b{color:#ffd28a;font-size:17px}
  #over .result-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}#over .result-actions button{min-height:48px;border:0;border-radius:13px;font:900 13px Tahoma,sans-serif}#over .result-actions .again{background:linear-gradient(135deg,#ffe6b4,#efa94f);color:#32200e}#over .result-actions .home{background:#263a4d;color:#fff}
  `;document.head.appendChild(style);

  function load(){try{return JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')}catch(e){return {}}}
  function patchPanel(){
    const over=document.getElementById('over');if(!over)return;
    if(over.querySelector('.result-card'))return;
    const selected=window.__canyonSelectedMode||load().mode||'rings';
    const records=load().modeRecords||{};
    const rec=records[selected]?.value||0;
    const final=typeof score==='number'?Math.max(0,Math.floor(score)):0;
    const elapsedText=typeof elapsed==='number'?elapsed.toFixed(1):'0.0';
    over.innerHTML=`<div class="result-card"><div class="result-kicker">نتیجهٔ پرواز · ${NAMES[selected]||'مسابقه'}</div><h1 id="resultTitle">پایان پرواز</h1><div id="finalScore" class="big">${fa(final)}</div><div class="reward"><span>🪙 پاداش ${fa(Math.max(1,Math.floor(final/500)))}</span><span id="recordBadge">🏆 رکورد ${selected==='time'?rec.toFixed(1)+' ثانیه':fa(rec)}</span></div><div class="result-stats"><div><span>امتیاز</span><b>${fa(final)}</b></div><div><span>زمان</span><b>${elapsedText} ث</b></div><div><span>سرعت</span><b>${typeof speed==='number'?fa(speed*3):'۰'}</b></div></div><div class="result-actions"><button class="again" id="flyAgain" type="button">دوباره پرواز</button><button class="home" id="backHome" type="button">بازگشت به خانه</button></div></div>`;
    const again=document.getElementById('flyAgain'),back=document.getElementById('backHome');
    if(again)again.onclick=()=>{over.classList.add('hidden');if(typeof start==='function')start()};
    if(back)back.onclick=()=>{over.classList.add('hidden');const menu=document.getElementById('menu');if(menu)menu.classList.remove('hidden')};
  }

  if(typeof finish==='function'){
    const originalFinish=finish;
    finish=function(...args){const out=originalFinish.apply(this,args);patchPanel();return out};
  }

  new MutationObserver(()=>{const over=document.getElementById('over');if(over&&!over.classList.contains('hidden'))setTimeout(patchPanel,20)}).observe(document.body,{attributes:true,subtree:true,attributeFilter:['class']});
})();
