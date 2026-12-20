'use strict';
const volumes = [...document.querySelectorAll('.grid')];
const picker = document.querySelector('.picker select');
const resume = document.querySelector('.resume');
const lessons = [...document.querySelectorAll('li a')];
const topics = [...document.querySelectorAll('li input')];
const panel = document.querySelector('#progress-panel');
const progressKey = 'history_pro_progress';
const lastKey = 'history_pro_last_lesson';
const illustratedChapters = document.querySelectorAll('dialog.illustrated');

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Allow reading with storage disabled. */ }
}

function updateStats() {
  const count = topics.filter(box => box.checked).length;
  document.querySelector('#stats').textContent = count + ' из ' + topics.length + ' тем';
  document.querySelector('.track span').style.width = (100 * count / topics.length) + '%';
  for (const chapter of illustratedChapters) {
    const total = chapter.querySelectorAll('li input').length;
    const completed = chapter.querySelectorAll('li input:checked').length;
    const progress = chapter.querySelector('progress');
    progress.max = total;
    progress.value = completed;
    const label = 'Изучено ' + completed + ' из ' + total + ' тем';
    const stats = chapter.querySelector('.chapter-stats span');
    if (stats.textContent !== label) stats.textContent = label;
  }
}
function saveProgress() {
  write(progressKey, JSON.stringify(topics.filter(box => box.checked).map(box => box.value)));
  updateStats();
}
function updateResume() {
  const recent = read(lastKey);
  for (const link of document.querySelectorAll('.illustrated li a')) {
    if (link.getAttribute('href') === recent) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  }
  const target = lessons.find(a => a.getAttribute('href') === recent)
    || topics.find(box => !box.checked)?.nextElementSibling || lessons[0];
  resume.setAttribute('href', target.getAttribute('href'));
  resume.title = target.textContent.trim();
}
function refresh() {
  let saved;
  try { saved = JSON.parse(read(progressKey)); } catch { saved = []; }
  const done = new Set(Array.isArray(saved) ? saved : []);
  for (const box of topics) box.checked = done.has(box.value);
  updateStats();
  updateResume();
}
for (const box of topics) box.addEventListener('change', () => {
  saveProgress();
  updateResume();
});
document.querySelector('.progress').addEventListener('click', () => panel.showModal());
document.querySelector('#reset').addEventListener('click', () => {
  if (!confirm('Сбросить отметки об изученных темах?')) return;
  for (const box of topics) box.checked = false;
  saveProgress();
  updateResume();
  panel.close();
});
for (const link of [resume, ...lessons]) {
  const remember = () => {
    write(lastKey, link.getAttribute('href'));
    updateResume();
  };
  link.addEventListener('click', remember);
  link.addEventListener('auxclick', e => { if (e.button === 1) remember(); });
}

function displayVolume(volume) {
  for (const section of volumes) section.hidden = section !== volume;
  document.querySelector('h1').textContent = volume.getAttribute('aria-label');
  picker.value = volume.id;
  document.querySelector('.picker span').textContent =
    'Том ' + (volumes.indexOf(volume) + 1) + ' из ' + volumes.length;
}

// Keep the original chapter anchors so links from individual lessons are still valid.
function route() {
  const target = document.getElementById(location.hash.slice(1));
  const chapter = target?.matches('article dialog') ? target : null;
  const volume = chapter?.closest('.grid') || (volumes.includes(target) ? target : volumes[0]);
  const open = document.querySelector('dialog[open]');
  if (open && open !== chapter) open.close();
  displayVolume(volume);
  if (chapter && !chapter.open) {
    const cover = chapter.previousElementSibling;
    cover.focus({preventScroll:true});
    cover.scrollIntoView({block:'nearest'});
    chapter.showModal();
    chapter.scrollTop = 0;
  }
}
picker.addEventListener('change', () => {
  history.pushState(null, '', '#' + picker.value);
  route();
  window.scrollTo(0,0);
});
for (const link of document.querySelectorAll('.cover')) {
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    history.pushState({fromGallery: true}, '', link.hash);
    route();
  });
}
for (const dialog of document.querySelectorAll('dialog')) {
  function dismiss() {
    if (dialog === panel) return dialog.close();
    if (history.state?.fromGallery) return history.back();
    history.replaceState(null, '', '#' + dialog.closest('.grid').id);
    route();
  }
  dialog.querySelector('.close').addEventListener('click', dismiss);
  dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dismiss();
  });
}
window.addEventListener('popstate', route);
window.addEventListener('hashchange', route);
window.addEventListener('pageshow', () => { refresh(); route(); });
window.addEventListener('storage', refresh);
refresh();
route();
