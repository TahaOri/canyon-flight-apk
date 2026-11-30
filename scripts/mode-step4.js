/* مرحله ۴: اجرای واقعی مودهای مسابقه و HUD اختصاصی */
(()=>{
  'use strict';
  const SAVE_KEY='canyon-flight-progress-v1';
  const LABELS={free:'پرواز آزاد',rings:'مسابقه حلقه‌ها',time:'رکورد زمانی',survival:'حالت بقا'};
  let selected='rings',started=false,ringCount=0,finishSent=false;

  const style=document.createElement('style');style.textContent=`
  #modeHud4{position:fixed;z-index:24;top:calc(108px + env(safe-area-inset-top));right:10px;direction:rtl;min-width:150px;border:1px solid #ffffff38;border-radius:13px;background:#09131ed9;color:#fff8eb;padding:8px 10px;backdrop-filter:blur(8px);font:800 12px Tahoma,sans-serif;text-align:right}
  #modeHud4 b{display:block;margin-top:4px;color:#ffd28a;font-size:15px}`;document.head.appendChild(style);
  const hud=document.createElement('div');hud.id='modeHud4';hud.innerHTML='<span id="modeName4">مود</span><b id="modeGoal4">۰</b>';document.body.appendChild(hud);

  function loadSave(){try{return JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')}catch(e){return {}}}
  function persistExtra(data){try{const save={...loadSave(),...data};localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){}}
  function format(n){return Math.floor(Number(n)||0).toLocaleString('fa-IR')}
  function resetMode(){selected=window.__canyonSelectedMode||loadSave().mode||'rings';if(!LABELS[selected])selected='rings';started=false;ringCount=0;finishSent=false;hud.style.display=state==='play'?'block':'block';document.getElementById('modeName4').textContent=LABELS[selected];updateGoal()}
  function updateGoal(){const m=document.getElementById('modeGoal4');if(!m)return;if(selected==='rings')m.textContent=`حلقه‌ها: ${format(ringCount)} / ۲۰`;else if(selected==='time')m.textContent=`زمان: ${elapsed?elapsed.toFixed(1):'0.0'} ثانیه / ۶۰`;else if(selected==='survival')m.textContent=`بقا: ${elapsed?elapsed.toFixed(1):'0.0'} ثانیه`;else m.textContent='بدون محدودیت'}

  if(typeof start==='function'){const originalStart=start;start=function(...args){resetMode();started=true;ringCount=0;return originalStart.apply(this,args)}}

  if(typeof update==='function'){
    const originalUpdate=update;
    update=function(dt){
      let scaled=dt;
      if(selected==='free')scaled=dt*.72;
      if(selected==='survival')scaled=dt*(1+Math.min(elapsed/75,1.35));
      if(selected==='time')scaled=dt;
      const result=originalUpdate.call(this,scaled);
      if(typeof gates!=='undefined'&&Array.isArray(gates))ringCount=gates.filter(g=>g&&g.userData&&g.userData.passed).length;
      if(selected==='rings'&&ringCount>=20&&!finishSent){finishSent=true;finish('مسابقه حلقه‌ها کامل شد')}
      if(selected==='time'&&typeof elapsed==='number'&&elapsed>=60&&!finishSent){finishSent=true;finish('رکورد زمانی کامل شد')}
      updateGoal();
      return result;
    }
  }

  if(typeof finish==='function'){const originalFinish=finish;finish=function(reason){
    if(started&&!finishSent){finishSent=true;const value=Math.max(0,Math.floor(typeof score==='number'?score:0));let record={};try{record=loadSave().modeRecords||{}}catch(e){};const old=Number(record[selected]?.value||0);const isBetter=selected==='rings'||selected==='survival'||selected==='free'?value>old:typeof elapsed==='number'&&(old===0||elapsed<old);if(isBetter){record[selected]={value:selected==='time'?Number(elapsed.toFixed(2)):value};persistExtra({modeRecords:record})}
    }
    return originalFinish.apply(this,arguments);
  }}

  resetMode();
})();
