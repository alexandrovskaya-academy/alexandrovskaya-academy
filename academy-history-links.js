const baseEpochs = new Set(['rus', 'state', 'empire', 'ussr', 'russia']);
function openSavedEpoch() {
  if (baseEpochs.has(location.hash.slice(1))) location.replace('history-base.html' + location.hash);
}
openSavedEpoch();
window.addEventListener('hashchange', openSavedEpoch);
