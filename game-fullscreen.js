'use strict';
window.DKGame.fullscreen = (function setupFullscreen() {
  const view = document.getElementById('game-view');
  let fallback = null;
  const active = () => document.fullscreenElement === view || Boolean(fallback && view.classList.contains(fallback));
  const label = () => active() ? 'Keluar layar penuh' : 'Layar penuh';

  function contents() {
    const path = active() ? 'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6' : 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6';
    return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg><span>${label()}</span>`;
  }

  function button(classes, theaterClass) {
    return `<button class="${classes}" type="button" data-fullscreen="${theaterClass}" title="${label()}" aria-pressed="${active()}">${contents()}</button>`;
  }

  function update() {
    const control = view.querySelector('[data-fullscreen]');
    if (!control) return;
    control.innerHTML = contents();
    control.title = label();
    control.setAttribute('aria-pressed', String(active()));
    let language = view.querySelector('.language-choice');
    if (active() && !language) {
      language = document.querySelector('.header-tools .language-choice').cloneNode(true);
      control.before(language);
      language.querySelector('select').value = window.DKLanguage.current;
    } else if (!active()) language?.remove();
  }

  function leave() {
    if (fallback) view.classList.remove(fallback);
    fallback = null;
    if (document.fullscreenElement === view) document.exitFullscreen().catch(() => {});
    update();
  }

  view.addEventListener('click', async event => {
    const control = event.target.closest('[data-fullscreen]');
    if (!control) return;
    if (active()) return leave();
    const game = view.dataset.game;
    try {
      if (!view.requestFullscreen) throw new Error('Fullscreen unavailable');
      await view.requestFullscreen();
    } catch {
      if (view.dataset.game === game && control.isConnected) {
        fallback = control.dataset.fullscreen;
        view.classList.add(fallback);
      }
    }
    update();
  });
  document.addEventListener('fullscreenchange', update);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && fallback) leave();
  });
  return {button, active, leave, update};
})();
