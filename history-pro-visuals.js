/* Supplemental visual notes for the complete reading text, not the short synopsis. */
(() => {
  const script = document.currentScript;
  const reading = document.querySelector('.academy-history-reading .chapter.reading');
  if (!script || !reading || reading.dataset.proStudy === 'ready') return;
  const file = script.dataset.lesson;
  const make = (name, cls, value) => {
    const node = document.createElement(name);
    if (cls) node.className = cls;
    if (value) node.textContent = value;
    return node;
  };
  const labels = {table:'Таблица', scheme:'Схема', definitions:'Определения'};
  const skip = 'details,nav,header,aside,.study-visual,.pro-study,.witnesses,.reading-provenance';
  const normalize = value => value.replace(/\s+/gu, ' ').trim();
  const stems = value => [...new Set((value.toLowerCase().replace(/ё/gu,'е').match(/[а-я]{5,}/gu) || []).map(x => x.slice(0,5)))];
  function positions() {
    const candidates = [...reading.querySelectorAll('p,ul,ol,figure,blockquote,table,.study-date-list')].filter(node =>
      !node.closest(skip) && !node.parentElement.closest('p,ul,ol,figure,blockquote,table,.study-date-list')
      && !node.matches('.pages,.source-caption,.excerpt-heading') && normalize(node.textContent).length >= 24
    ).map(node => node.closest('.reader-table') ?? node);
    const weighted = [...new Set(candidates)].map(node => {
      const excerpt = normalize(node.textContent);
      const section = node.closest('section:not(.reading)');
      const heading = section?.querySelector(':scope > h2,:scope > h3,:scope > h4');
      const w = Math.min(800, excerpt.length);
      return {node, excerpt, heading: heading?.textContent ?? '', w};
    });
    let cursor = 0;
    const total = weighted.reduce((n,x) => n+x.w,0);
    return weighted.map((entry,i) => {
      const nearby = weighted.slice(Math.max(0,i-1),i+2);
      const pos = (cursor+entry.w/2)/total;
      cursor += entry.w;
      return {...entry, pos, terms:new Set(stems(entry.heading+' '+nearby.map(x=>x.excerpt).join(' ')))};
    });
  }
  function choose(block, available) {
    if (!available.length) return null;
    const goal = block.at;
    const minDistance = Math.min(...available.map(x => Math.abs(x.pos-goal)));
    const region = available.filter(x => Math.abs(x.pos-goal)<=Math.max(.15,minDistance+.001) && Math.floor(x.pos*3)===Math.floor(goal*3));
    const pool = region.length ? region : available.filter(x => Math.abs(x.pos-goal)<=minDistance+.05);
    const words = stems([block.title, (block.rows??[]).flat().join(' '), (block.terms??[]).flat().join(' '), (block.steps??[]).join(' ')].join(' '));
    const title = stems(block.title);
    const score = x => 3*title.filter(w=>x.terms.has(w)).length/Math.max(3,title.length)
      + words.filter(w=>x.terms.has(w)).length/Math.max(4,words.length) - 5*Math.abs(x.pos-goal);
    if (block.anchor) {
      const key = normalize(block.anchor).toLowerCase();
      const matches = pool.filter(x => normalize(x.heading+' '+x.excerpt).toLowerCase().includes(key));
      if (matches.length) return matches.reduce((a,b)=>Math.abs(a.pos-goal)<Math.abs(b.pos-goal)?a:b);
    }
    return pool.reduce((a,b)=>score(a)>=score(b)?a:b);
  }
  function panel(block, i) {
    const id = 'pro-study-'+(typeof i === 'number' ? i+1 : i);
    const outer = make('section','pro-study pro-study--'+block.kind);
    outer.dataset.position = String(block.at);
    outer.setAttribute('aria-labelledby',id);
    const title = make('div','pro-study-title',block.title);
    title.id = id;
    outer.append(make('p','pro-study-kicker',labels[block.kind]),title);
    if (block.kind === 'table') {
      const table = make('table','pro-study-table');table.setAttribute('role','table');table.setAttribute('aria-labelledby',id);
      const header = table.createTHead();header.setAttribute('role','rowgroup');
      const head = header.insertRow();head.setAttribute('role','row');
      for (const column of block.columns) {
        const th=make('th','',column);th.scope='col';th.setAttribute('role','columnheader');head.append(th);
      }
      const body = table.createTBody();body.setAttribute('role','rowgroup');
      for (const row of block.rows) {
        const tr=body.insertRow();tr.setAttribute('role','row');
        for (const [j, value] of row.entries()) {
          const td=make(j===0?'th':'td','',value);
          if(j===0){td.scope='row';td.setAttribute('role','rowheader');}
          else {td.dataset.label=block.columns[j];td.setAttribute('role','cell');}
          tr.append(td);
        }
      }
      outer.append(table);
    } else if (block.kind === 'scheme') {
      const ol=make('ol','pro-study-steps');
      for (const text of block.steps) ol.append(make('li','',text));
      outer.append(ol);
    } else {
      const dl=make('dl','pro-study-terms');
      for (const [term, def] of block.terms) {
        const pair=make('div','');pair.append(make('dt','',term),make('dd','',def));dl.append(pair);
      }
      outer.append(dl);
    }
    return outer;
  }
  // The synthesis is the default reading. Keep the unabridged text attached to
  // its original subsection, with existing headings, links, citations and artwork.
  function structureReading(sections) {
    const sourceSections = [...reading.querySelectorAll(':scope > section:not(.pro-study):not(.study-visual)')];
    if (!Array.isArray(sections) || sections.length !== sourceSections.length) return;
    if (sourceSections.some(section => !section.querySelector(':scope > h3'))) return;
    const sourceDetails = [];
    function details(label, cls) {
      const out = make('details',cls);
      out.append(make('summary','',label));
      return out;
    }
    for (const [i, section] of sourceSections.entries()) {
      const heading = section.querySelector(':scope > h3');
      const data = sections[i];
      if (!data.rows?.length) continue;
      const title = normalize(heading.textContent);
      const synthesis = panel({kind:'table',title:'Главное о теме',columns:['Тема или событие','Суть и значение'],rows:data.rows},'section-'+(i+1));
      synthesis.classList.add('pro-section-table');
      synthesis.removeAttribute('data-position');
      synthesis.querySelector('.pro-study-kicker').textContent = 'Теория в таблице';
      synthesis.querySelector('.pro-study-title').textContent = title;
      synthesis.querySelector('.pro-study-title').classList.add('pro-visually-hidden');
      const content = [...section.childNodes].filter(node => node !== heading);
      const carried = content.filter(node => node.nodeType === Node.ELEMENT_NODE && node.matches('.pro-study--scheme,.pro-study--definitions'));
      const full = details('Подробный текст и источники','pro-source');
      const body = make('div','pro-source-body');
      for (const node of content) {
        if (!carried.includes(node)) body.append(node);
      }
      full.append(body);
      sourceDetails.push(full);
      section.append(synthesis);
      if (data.lead) section.append(make('p','pro-section-key',data.lead));
      section.append(...carried);
      section.append(full);
      section.classList.add('pro-structured-section');
    }
    // Earlier signposts remain available without repeating the full structured outline.
    const host = reading.parentElement;
    const older = [...host.children].filter(node => node !== reading && node.matches('section.chapter:not(.reading)'));
    if (file === 'lessons/velikoe-pereselenie.html') {
      const oldArticle = host.querySelector(':scope > article.theory-content');
      if (oldArticle) older.push(oldArticle);
    }
    if (older.length) {
      const extra = details('Вводный конспект и дополнительные материалы', 'pro-source pro-intro-source');
      reading.append(extra);
      extra.append(...older);
    }
    const bar = make('div','pro-edition-bar');
    const copy = make('div','');
    copy.append(make('strong','','Теория по подразделам'),make('p','','Ключевые факты сразу видны в таблицах. Полный текст и источники сохранены под каждым подразделом.'));
    const toggle=make('button','pro-source-toggle','Развернуть подробный текст');
    toggle.type='button';
    const refresh = () => {
      const allOpen = sourceDetails.every(d=>d.open);
      toggle.textContent=allOpen?'Свернуть подробный текст':'Развернуть подробный текст';
      toggle.setAttribute('aria-expanded',String(allOpen));
    };
    toggle.addEventListener('click',() => {
      const next = !sourceDetails.every(d=>d.open);
      sourceDetails.forEach(d=>{d.open=next;});
      refresh();
    });
    sourceDetails.forEach(d=>d.addEventListener('toggle',refresh));
    bar.append(copy,toggle);
    reading.insertBefore(bar,reading.querySelector(':scope > h2')?.nextSibling ?? reading.firstChild);
    refresh();
    function revealAnchor(isInitial = false) {
      if (!location.hash) return;
      let id;
      try { id=decodeURIComponent(location.hash.slice(1)); } catch { return; }
      const target=document.getElementById(id);
      if(!target) return;
      let group=target.closest('.pro-source');
      const wasHidden=group&&!group.open;
      if(wasHidden) while(group){group.open=true;group=group.parentElement.closest('.pro-source');}
      if(wasHidden || isInitial) requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
    }
    window.addEventListener('hashchange',()=>revealAnchor());
    revealAnchor(true);
    let prePrint;
    window.addEventListener('beforeprint',()=>{prePrint=sourceDetails.map(d=>d.open);sourceDetails.forEach(d=>{d.open=true;});});
    window.addEventListener('afterprint',()=>{if(prePrint)sourceDetails.forEach((d,i)=>{d.open=prePrint[i];});});
    reading.dataset.proEdition='structured';
  }
  const route = /^lessons\/(?:topic-(\d+)|(v[234])-(\d+)|([a-z-]+))\.html$/.exec(file ?? '');
  if (!route) return;
  const aliases = {'velikoe-pereselenie':4,baptism:8,yaroslav:9};
  const index = route[1] ? Number(route[1])-1
    : route[2] ? ({v2:58,v3:82,v4:100}[route[2]]+Number(route[3])-1)
    : aliases[route[4]];
  if (!Number.isInteger(index) || index<0 || index>110) return;
  const bucket = index<19?'a':index<38?'b':index<57?'c':index<76?'d':index<94?'e':'f';
  const load = name => fetch(new URL(name+'-'+bucket+'.json',script.src))
    .then(res=>{if(!res.ok) throw new Error('Visual lesson material unavailable');return res.json();});
  Promise.all([
    load('history-pro-data').catch(()=>({})),
    load('history-pro-sections').catch(()=>({}))
  ]).then(([visuals,summaries]) => {
    const blocks = visuals[file] ?? [];
    const available = positions();
    for (const [i, block] of blocks.entries()) {
      const match = choose(block, available);
      if (!match) break;
      available.splice(available.indexOf(match),1);
      const box = panel(block,i);
      box.dataset.sourcePosition = match.pos.toFixed(3);
      match.node.after(box);
    }
    structureReading(summaries[file]);
    if(blocks.length) reading.dataset.proStudy='ready';
  }).catch(() => { /* Keep the original reading available. */ });
})();
