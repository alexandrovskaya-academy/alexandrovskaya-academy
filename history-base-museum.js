'use strict';
(function(){
  const controls=document.querySelector('[data-controls]');if(!controls)return;
  const opts={theme:'academy-history-base-theme'}, panels=[...document.querySelectorAll('[data-era-panel]')], eras=[...document.querySelectorAll('.base-eras a')];
  const cards=[...document.querySelectorAll('[data-topic]')], search=document.getElementById('base-search'), status=document.getElementById('base-results'), dark=document.getElementById('base-theme');
  let active=panels[0].id;
  function text(s){return s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();}
  function current(){
    const hash=location.hash.slice(1);
    const era=panels.find(x=>x.id===hash||x.querySelector('.base-legacy-anchor')?.id===hash);
    if(era)active=era.id;
  }
  function recalc(){
    const query=text(search.value);
    let count=0;
    for(const panel of panels) {
      let matches=0;
      for(const row of panel.querySelectorAll('[data-topic]')){
        row.hidden=Boolean(query&&!query.split(/\s+/).every(t=>text(row.dataset.title).includes(t)));
        if(!row.hidden)matches++;
      }
      panel.hidden=query?matches===0:panel.id!==active;
      count+=matches;
      const toc=panel.querySelector('.gallery-toc');
      if(toc)toc.hidden=Boolean(query);
    }
    for(const a of eras)a.hash==='#'+active&&!query?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current');
    status.hidden=!query;status.textContent=count?'Найдено тем: '+count:'Ничего не найдено. Попробуй другое слово.';
  }
  function theme(on){document.body.classList.toggle('base-dark',on);dark.setAttribute('aria-pressed',String(on));dark.textContent=on?'Светлая тема':'Тёмная тема';}
  controls.hidden=false;
  try{theme(localStorage.getItem(opts.theme)==='1');}catch{}
  dark.addEventListener('click',()=>{const on=dark.getAttribute('aria-pressed')!=='true';theme(on);try{localStorage.setItem(opts.theme,on?'1':'0');}catch{}});
  search.addEventListener('input',recalc);
  window.addEventListener('hashchange',()=>{current();recalc();});
  for(const a of eras)a.addEventListener('click',e=>{e.preventDefault();search.value='';active=a.hash.slice(1);history.pushState(null,'',a.hash);recalc();});
  document.getElementById('base-random').addEventListener('click',()=>{const all=cards.filter(x=>!x.hidden);if(all.length)location.href=all[Math.floor(Math.random()*all.length)].href;});
  current();recalc();
})();
