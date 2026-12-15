(() => {
  const box = document.querySelector('#practice-filter');
  const topic = document.querySelector('#practice-block');
  const exam = document.querySelector('#practice-exam');
  const search = document.querySelector('#practice-search');
  const total = document.querySelector('#practice-count');
  const blocks = [...document.querySelectorAll('[data-block]')];
  const norm = s => s.toLocaleLowerCase('ru').replaceAll('ё', 'е');
  const filter = () => {
    let count = 0;
    const words = norm(search.value.trim()).split(/\s+/).filter(Boolean);
    for (const block of blocks) {
      for (const lesson of block.querySelectorAll('.practice-topic')) {
        const heading = lesson.querySelector('h3').textContent;
        const cards = [...lesson.querySelectorAll('.practice-card')];
        for (const card of cards) {
          const label = norm(heading + ' ' + card.querySelector('h4').textContent);
          card.hidden = Boolean(topic.value && block.id !== topic.value ||
            exam.value && card.dataset.exam !== exam.value || !words.every(w => label.includes(w)));
          if (!card.hidden) count++;
        }
        lesson.hidden = cards.every(card => card.hidden);
      }
      block.hidden = !block.querySelector('.practice-topic:not([hidden])');
    }
    total.textContent = count ? 'Найдено материалов: ' + count : 'Ничего не найдено. Измените фильтры или сбросьте поиск.';
  };
  topic.addEventListener('change', filter);
  exam.addEventListener('change', filter);
  search.addEventListener('input', filter);
  document.querySelector('#practice-reset').addEventListener('click', () => {
    topic.value = ''; exam.value = ''; search.value = ''; filter(); topic.focus();
  });
  document.querySelectorAll('.practice-jump a').forEach(a => a.addEventListener('click', () => {
    if (topic.value || exam.value || search.value) {
      topic.value = ''; exam.value = ''; search.value = ''; filter();
    }
  }));
  box.hidden = false;
  filter();
})();
