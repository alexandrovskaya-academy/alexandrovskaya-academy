'use strict';
(function(){
  const controls=document.querySelector('[data-controls]');if(!controls)return;
  const opts={theme:'academy-history-base-theme'}, panels=[...document.querySelectorAll('[data-era-panel]')], eras=[...document.querySelectorAll('.base-eras a')];
  const dark=document.getElementById('base-theme');
  let active=panels[0].id;
  function current(){
    const hash=location.hash.slice(1);
    const era=panels.find(x=>x.id===hash||x.querySelector('.base-legacy-anchor')?.id===hash);
    if(era)active=era.id;
  }
  function recalc(){
    for (const panel of panels) panel.hidden = panel.id !== active;
    for (const link of eras) {
      if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function theme(on){document.body.classList.toggle('base-dark',on);dark.setAttribute('aria-pressed',String(on));dark.textContent=on?'Светлая тема':'Тёмная тема';}
  controls.hidden=false;
  try{theme(localStorage.getItem(opts.theme)==='1');}catch{}
  dark.addEventListener('click',()=>{const on=dark.getAttribute('aria-pressed')!=='true';theme(on);try{localStorage.setItem(opts.theme,on?'1':'0');}catch{}});
  window.addEventListener('hashchange',()=>{current();recalc();});
  for(const a of eras)a.addEventListener('click',e=>{e.preventDefault();active=a.hash.slice(1);history.pushState(null,'',a.hash);recalc();});
  current();recalc();
})();
