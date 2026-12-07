'use strict';
(async function () {
  const d=document, $=id=>d.getElementById(id), root=new URL(d.body.dataset.libraryRoot,location.href);
  const search=$('search'),file=$('file'),era=$('era'),status=$('status'),grid=$('gallery'),pager=$('pager');
  const prev=$('prev'),next=$('next'),pageDisplay=$('page'), clear=$('clear');
  const el=(tag,cls,value)=>{const x=d.createElement(tag);if(cls)x.className=cls;if(value)x.textContent=value;return x;};
  const normalize=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  const url=new URL(location.href), n=30;
  let catalog, page=1;
  function figure(x) {
    const fig=el('figure'), a=el('a','plate-link'), img=el('img'), cap=el('figcaption');
    a.href=new URL('img/'+x.i,root).href;a.target='_blank';a.rel='noopener';
    a.setAttribute('aria-label','Открыть крупнее: '+x.t);
    img.alt=x.t;img.src=a.href;img.width=x.w;img.height=x.h;img.loading='lazy';img.decoding='async';
    a.append(img);fig.append(a);
    cap.append(el('strong','plate-title',x.t));
    if(x.a)cap.append(el('span','plate-author',x.a));
    if(x.c && x.c!==x.t)cap.append(el('span','plate-context',x.c));
    cap.append(el('small','plate-source','«'+catalog.files[x.f-1]+'» · с. '+x.p+' · № '+x.n));
    fig.append(cap);return fig;
  }
  function render(jump=false) {
    const terms=normalize(search.value).split(/\s+/).filter(Boolean);
    const list=catalog.images.filter(x=>(!file.value||x.f===Number(file.value))&&(!era.value||x.e===era.value)&&terms.every(t=>normalize(x.t+' '+x.a+' '+x.c+' '+catalog.files[x.f-1]).includes(t)));
    const pages=Math.max(1,Math.ceil(list.length/n));page=Math.max(1,Math.min(pages,page));
    const lo=(page-1)*n,hi=Math.min(page*n,list.length);
    status.textContent=list.length?'Изображений: '+list.length+' из '+catalog.images.length+' · показаны '+(lo+1)+'–'+hi:'Совпадений нет. Измени поиск или сбрось фильтры.';
    $('era-note').hidden=!era.value;
    const frag=d.createDocumentFragment();for(const x of list.slice(lo,hi))frag.append(figure(x));grid.replaceChildren(frag);
    pager.hidden=pages<2;prev.disabled=page<=1;next.disabled=page>=pages;pageDisplay.textContent='Страница '+page+' из '+pages;
    if(jump){status.setAttribute('tabindex','-1');status.focus({preventScroll:true});status.scrollIntoView({block:'start'});}
  }
  try{
    catalog=window.academyCultureCatalogue; if(!catalog) { const r=await fetch(new URL('catalog.json',root));if(!r.ok)throw Error('catalog');catalog=await r.json(); }if(!Array.isArray(catalog.images)||!catalog.images.length)throw Error('empty');
    catalog.files.forEach((v,i)=>{const o=el('option','',v);o.value=String(i+1);file.append(o);});
    catalog.eras.forEach(([k,v])=>{if(catalog.images.some(x=>x.e===k)){const o=el('option','',v);o.value=k;era.append(o);}});
    if([...era.options].some(o=>o.value===url.searchParams.get('era')))era.value=url.searchParams.get('era');
    if([...file.options].some(o=>o.value===url.searchParams.get('file')))file.value=url.searchParams.get('file');
    const changed=()=>{page=1;render();};
    search.addEventListener('input',changed);file.addEventListener('change',changed);era.addEventListener('change',changed);
    clear.addEventListener('click',()=>{search.value='';era.value='';file.value='';changed();search.focus();});
    prev.addEventListener('click',()=>{page--;render(true);});next.addEventListener('click',()=>{page++;render(true);});render();
  } catch(e) {status.textContent='Не удалось загрузить каталог. Обнови страницу или вернись к иллюстрациям в уроках.';}
})();
