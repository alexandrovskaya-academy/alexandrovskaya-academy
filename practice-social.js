(() => {
  const box = document.querySelector('#practice-filter');
  const topic = document.querySelector('#practice-block');
  const exam = document.querySelector('#practice-exam');
  const total = document.querySelector('#practice-count');
  const blocks = [...document.querySelectorAll('[data-block]')];
  const filter = () => {
    let count = 0;
    for (const block of blocks) {
      for (const lesson of block.querySelectorAll('.practice-topic')) {
        const cards = [...lesson.querySelectorAll('.practice-card')];
        for (const card of cards) {
          card.hidden = Boolean(topic.value && block.id !== topic.value ||
            exam.value && card.dataset.exam !== exam.value);
          if (!card.hidden) count++;
        }
        lesson.hidden = cards.every(card => card.hidden);
      }
      block.hidden = !block.querySelector('.practice-topic:not([hidden])');
    }
    total.textContent = count ? 'Найдено материалов: ' + count : 'Ничего не найдено. Измените фильтры или сбросьте фильтры.';
  };
  topic.addEventListener('change', filter);
  exam.addEventListener('change', filter);
  document.querySelector('#practice-reset').addEventListener('click', () => {
    topic.value = ''; exam.value = ''; filter(); topic.focus();
  });
  document.querySelectorAll('.practice-jump a').forEach(a => a.addEventListener('click', () => {
    if (topic.value || exam.value) {
      topic.value = ''; exam.value = ''; filter();
    }
  }));
  box.hidden = false;
  filter();
})();
