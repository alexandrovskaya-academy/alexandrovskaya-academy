const tools = document.querySelector('.catalog-tools');
const search = document.querySelector('#searchInput');
const status = document.querySelector('#search-status');
const randomButton = document.querySelector('#random-topic');
const themeButton = document.querySelector('#theme-switch');
const groups = [...document.querySelectorAll('.catalog-group')];
const topics = groups.flatMap(group => [...group.querySelectorAll('.topic')]);

function normalize(value) {
  return value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
}

const searchableText = new Map(topics.map(topic => [topic, normalize(topic.textContent)]));

function filterTopics() {
  const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  for (const topic of topics) {
    topic.hidden = !words.every(word => searchableText.get(topic).includes(word));
  }
  for (const group of groups) {
    group.hidden = !group.querySelector('.topic:not([hidden])');
  }
  const matches = topics.filter(topic => !topic.hidden).length;
  status.textContent = words.length ? (matches ? `Найдено тем: ${matches}` : 'Темы не найдены') : '';
  randomButton.disabled = matches === 0;
}

function applyTheme(dark) {
  document.body.classList.toggle('catalog-dark', dark);
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
}

search.addEventListener('input', filterTopics);
randomButton.addEventListener('click', () => {
  const matches = topics.filter(topic => !topic.hidden);
  if (matches.length) matches[Math.floor(Math.random() * matches.length)].querySelector('a').click();
});
themeButton.addEventListener('click', () => {
  const dark = !document.body.classList.contains('catalog-dark');
  applyTheme(dark);
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* The catalog works without storage. */ }
});
try { applyTheme(localStorage.getItem('theme') === 'dark'); } catch { applyTheme(false); }
filterTopics();
tools.hidden = false;
