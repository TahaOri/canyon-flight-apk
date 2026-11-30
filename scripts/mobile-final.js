/* مرحله نهایی: بهینه‌سازی موبایل، کارایی و دسترس‌پذیری */
(()=>{
  'use strict';

  const style=document.createElement('style');style.textContent=`
  html,body{overscroll-behavior:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
  canvas{image-rendering:auto}.panel{overscroll-behavior:contain}.mobile-control{touch-action:none}
  @media(max-width:560px){#hud{top:calc(8px + env(safe-area-inset-top))}#progressHud{top:calc(52px + env(safe-area-inset-top));right:6px}#modeHud4{top:calc(92px + env(safe-area-inset-top));right:6px}.panel h1{font-size:25px}.panel p{font-size:12px}.big{font-size:40px}}
  @media(orientation:landscape) and (max-height:500px){.panel{padding:8px 14px}.panel h1{font-size:22px}.panel p{margin:5px auto}.mobile-control{bottom:8px}}
  `;document.head.appendChild(style);

  const meta=document.querySelector('meta[name="viewport"]');
  if(meta)meta.setAttribute('content','width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover');

  // Give the GPU room to breathe on small or low-memory devices.
  const ua=navigator.userAgent||'';
  const isMobile=/Android|iPhone|iPad|iPod/i.test(ua);
  const lowMemory=typeof navigator.deviceMemory==='number'&&navigator.deviceMemory<=4;
  if(isMobile||lowMemory){
    document.documentElement.classList.add('mobile-optimized');
  }

  // Prevent accidental browser gestures while using the flight pad.
  const pad=document.getElementById('controls');
  if(pad){pad.addEventListener('contextmenu',event=>event.preventDefault(),{passive:false});}

  let hiddenAt=0;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){hiddenAt=Date.now();}
    else if(hiddenAt){hiddenAt=0;if(typeof clock!=='undefined'&&clock)clock.getDelta();}
  });
})();
