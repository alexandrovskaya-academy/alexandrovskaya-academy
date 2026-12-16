(() => {
  "use strict";
  const storageKey = "russian_progress";
  const sectionUrls = {"orth": "russian-orfografiya.html", "punct": "russian-punktuatsiya.html", "norm": "russian-yazykovye-normy.html", "text": "russian-rabota-s-tekstom.html", "essay": "russian-sochinenie-ege.html", "final": "russian-itogovoe-sochinenie.html"};
  const topicIds = new Set(["russian_zadanie_1", "russian_zadanie_2", "russian_zadanie_3", "russian_zadanie_22", "russian_zadanie_23", "russian_zadanie_24", "russian_zadanie_25", "russian_zadanie_26", "russian_zadanie_4", "russian_zadanie_5", "russian_zadanie_6", "russian_zadanie_7", "russian_zadanie_8", "russian_zadanie_9", "russian_zadanie_10", "russian_zadanie_11", "russian_zadanie_12", "russian_zadanie_13", "russian_zadanie_14", "russian_zadanie_15", "russian_zadanie_16", "russian_zadanie_17", "russian_zadanie_18", "russian_zadanie_19", "russian_zadanie_20", "russian_zadanie_21", "russian_zadanie_27", "russian_itogovoe_struktura", "russian_itogovoe_napravlenie_1", "russian_itogovoe_napravlenie_2", "russian_itogovoe_napravlenie_3"]);
  const onIndex = document.body.classList.contains("red-index");
  const cards = [...document.querySelectorAll(".article-card[data-topic]")];
  const visibleTopics = onIndex ? [...topicIds] : cards.map(card => card.dataset.topic);

  function readProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return new Set(Array.isArray(parsed) ? parsed.filter(key => topicIds.has(key)) : []);
    } catch { return new Set(); }
  }

  let progress = readProgress();
  function writeProgress(next) {
    progress = next;
    try { localStorage.setItem(storageKey, JSON.stringify([...progress])); } catch {}
    render();
  }

  function render() {
    for (const card of cards) {
      const completed = progress.has(card.dataset.topic);
      card.classList.toggle("completed", completed);
      card.querySelector("input").checked = completed;
    }
    const n = visibleTopics.filter(key => progress.has(key)).length;
    const percent = visibleTopics.length ? Math.round(n / visibleTopics.length * 100) : 0;
    document.getElementById("statsText").textContent = `Изучено ${n} из ${visibleTopics.length} тем`;
    const bar = document.getElementById("totalProgressBar");
    bar.style.width = `${percent}%`;
    bar.textContent = `${percent}%`;
  }

  for (const card of cards) {
    const checkbox = card.querySelector("input");
    checkbox.addEventListener("change", () => {
      const next = readProgress();
      if (checkbox.checked) next.add(card.dataset.topic);
      else next.delete(card.dataset.topic);
      writeProgress(next);
    });
    card.addEventListener("click", event => {
      if (!event.target.closest("a, label, input")) card.querySelector("a").click();
    });
  }

  document.querySelector("[data-reset-progress]")?.addEventListener("click", () => {
    if (confirm("Сбросить весь прогресс по русскому языку?")) writeProgress(new Set());
  });

  function openLegacyBookmark() {
    const key = location.hash.slice(1);
    if (onIndex && Object.hasOwn(sectionUrls, key)) location.replace(sectionUrls[key]);
  }

  window.addEventListener("hashchange", openLegacyBookmark);
  window.addEventListener("pageshow", () => { progress = readProgress(); render(); });
  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) { progress = readProgress(); render(); }
  });
  openLegacyBookmark();
  render();
})();
