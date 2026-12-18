'use strict';
(function matchingActivity() {
  const {fullscreen, shuffled} = window.DKGame;
  const {icon, tone} = window.DK;
  const mascots = [['kibo','KIBO'], ['tobi','TOBI'], ['jeno','JENO'], ['digi','DIGI']];
  const fruit = [['kibo-picnic/apple','Apel'], ['kibo-picnic/orange','Jeruk'],
    ['kibo-picnic/strawberry','Stroberi'], ['kantin/pisang','Pisang']];
  const objects = [['kereta-kata/train','Kereta'], ['kereta-kata/book','Buku'],
    ['kereta-kata/shoe','Sepatu'], ['kereta-kata/sun','Matahari']];
  const missions = [
    {pairs:3, cols:3, peeks:2, pool:mascots, task:'Buka dua kartu. Temukan tiga pasang maskot yang sama!'},
    {pairs:4, cols:4, peeks:2, pool:fruit, task:'Cari empat pasang buah yang sama!'},
    {pairs:6, cols:4, peeks:1, pool:[...mascots,...fruit,...objects], task:'Ingat letak gambarnya. Temukan enam pasangan!'},
    {pairs:8, cols:4, peeks:1, pool:[...mascots,...objects], mode:'shadow', task:'Cocokkan setiap gambar dengan bayangannya!'},
    {pairs:10, cols:5, peeks:1, mode:'count', task:'Hitung bintangnya. Cari kartu angka yang cocok!'}
  ];
  const total = missions.reduce((sum, m) => sum + m.pairs, 0);
  const eye = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1.5 12q10.5-16 21 0-10.5 16-21 0Z"/><circle cx="12" cy="12" r="3.3"/></svg>';
  const emblem = '<svg class="mc-logo" viewBox="0 0 68 64" aria-hidden="true"><g transform="rotate(-17 24 33)"><rect x="7" y="10" width="34" height="45" rx="6" fill="#23c9f2" stroke="white" stroke-width="4"/></g><g transform="rotate(13 43 32)"><rect x="24" y="7" width="36" height="48" rx="6" fill="#a06aff" stroke="white" stroke-width="4"/><path fill="#ffe152" stroke="#ffe152" stroke-width="3" stroke-linejoin="round" d="m42 18 4 8 9 2-7 6 2 9-8-4-8 4 2-9-7-6 9-2Z"/></g></svg>';
  const toolbar = (back, restart) => `<div class="mc-tools">
    <a href="${back}">${icon('grid')}<span>Koleksi game</span></a>
    ${restart ? `<button id="restart" type="button">${icon('reset')}<span>Ulangi</span></button>` : ''}
    ${fullscreen.button('mc-full','mc-theater')}
  </div>`;
  const stars = count => `<div class="mc-progress" aria-hidden="true">${missions.map((_,i) =>
    `<span class="${i < count ? 'mc-earned' : ''}">${icon('star')}</span>`).join('')}</div>`;

  function screen(index, back) {
    return `${toolbar(back,true)}
      <section class="mc-space">
        <div class="mc-header">
          <h1 id="game-heading" tabindex="-1">${emblem}<span>Matching <em>Card</em></span></h1>
          <div class="mc-missions"><strong>Misi ${index+1} dari ${missions.length}</strong>${stars(index)}</div>
        </div>
        <div id="arena" class="mc-arena">
          <div class="mc-stage">
            <div class="mc-guide">
              <div class="mc-bubble">
                <p id="mission-text"></p>
                <button type="button" id="read-mission" hidden>${icon('volume')}<span>Dengar</span></button>
              </div>
              <img class="mc-host" src="assets/digi.webp" alt="DIGI" draggable="false">
            </div>
            <div class="mc-board" role="group" aria-label="Papan kartu"></div>
          </div>
          <div class="mc-bar">
            <div class="mc-stats">
              <div>${icon('heart')}<span>Pasangan</span><b id="mc-score">0/${missions[index].pairs}</b></div>
              <div>${icon('grid')}<span>Percobaan</span><b id="mc-tries">0</b></div>
            </div>
            <div id="game-feedback" role="status" aria-live="polite"></div>
            <button class="mc-action" type="button" data-act="peek">${eye}<span>Intip</span><b>${missions[index].peeks}</b></button>
            <button class="mc-action" type="button" id="next-round" hidden><span>${index+1 === missions.length ? 'Lihat hasil' : 'Misi berikutnya'}</span>${icon('play')}</button>
          </div>
        </div>
      </section>`;
  }

  function deal(m) {
    if (m.mode === 'count') {
      return shuffled(Array.from({length:m.pairs}, (_, i) => {
        const n = i+1;
        return [
          {key:n, label:`Angka ${n}`, art:`<b class="mc-number">${n}</b>`},
          {key:n, label:`${n} bintang`, art:`<span class="mc-count">${icon('star').repeat(n)}</span>`}
        ];
      }).flat());
    }
    const pictures = shuffled(m.pool).slice(0,m.pairs);
    return shuffled(pictures.flatMap(([key,name]) => [false, m.mode === 'shadow'].map(shadow => ({
      key, label:shadow ? `Bayangan ${name}` : name,
      art:`<img src="assets/${key}.webp" alt="" draggable="false" class="${shadow ? 'mc-shadow' : ''}">`
    }))));
  }

  function matching(ctx) {
    const m = missions[ctx.index], deck = deal(m);
    const board = ctx.body.querySelector('.mc-board');
    const peek = ctx.body.querySelector('[data-act="peek"]');
    const score = ctx.body.querySelector('#mc-score');
    const tries = ctx.body.querySelector('#mc-tries');
    const progress = ctx.body.closest('.mc-space').querySelectorAll('.mc-progress span');
    let first = null, busy = false, pairs = 0, turns = 0, peeks = m.peeks;
    ctx.mission(m.task);
    ctx.note('Pilih satu kartu untuk mulai!');
    board.style.setProperty('--cols',m.cols);
    board.style.setProperty('--rows',deck.length/m.cols);
    board.innerHTML = deck.map(({art},i) => `
      <button class="mc-card" type="button" data-act="flip" aria-label="Kartu tertutup ${i+1}">
        <span class="mc-tile" aria-hidden="true">
          <span class="mc-back"></span>
          <span class="mc-face">${art}<i>${icon('check')}</i></span>
        </span>
      </button>`).join('');
    const cards = Array.from(board.children);

    function show(i, visible) {
      const card = cards[i];
      card.classList.toggle('mc-up',visible);
      card.setAttribute('aria-label',visible ? `Kartu ${i+1}, ${deck[i].label}` : `Kartu tertutup ${i+1}`);
    }
    function lock(value) {
      busy = value;
      peek.disabled = busy || peeks === 0 || first !== null;
      board.setAttribute('aria-busy', String(busy));
    }
    function preview() {
      if (first !== null || !peeks) return;
      lock(true);
      peek.querySelector('b').textContent = --peeks;
      const unseen = cards.map((card,i) => card.disabled ? -1 : i).filter(i => i >= 0);
      unseen.forEach(i => show(i,true));
      ctx.note('Ingat letak kartunya!');
      tone();
      ctx.later(() => {
        unseen.forEach(i => show(i,false));
        ctx.note('Ayo, cari pasangannya!');
        lock(false);
      }, 2600);
    }
    function found(a,b,usingKeys) {
      const wasFocused = board.contains(document.activeElement);
      pairs++;
      score.textContent = `${pairs}/${m.pairs}`;
      if (pairs === m.pairs) {
        progress[ctx.index].classList.add('mc-earned');
        peek.hidden = true;
        ctx.body.classList.add('mc-done');
        ctx.complete('Semua kartu cocok!');
      } else {
        tone(true);
        ctx.note('Cocok! Cari pasangan lain.','success');
      }
      for (const i of [a,b]) {
        cards[i].classList.add('mc-found');
        cards[i].disabled = true;
      }
      if (!ctx.done && wasFocused && usingKeys) {
        const next = cards.slice(b+1).concat(cards.slice(0,b)).find(c => !c.disabled);
        next?.focus({preventScroll:true});
      }
      lock(false);
    }
    ctx.click((action,button,event) => {
      if (busy) return;
      if (action === 'peek') return preview();
      const i = cards.indexOf(button);
      if (i < 0 || i === first) return;
      show(i,true);
      if (first === null) {
        first = i;
        peek.disabled = true;
        tone();
        ctx.note('Mana pasangannya?');
        return;
      }
      const a = first;
      first = null;
      tries.textContent = ++turns;
      if (deck[a].key === deck[i].key) return found(a,i,event.detail === 0);
      lock(true);
      tone();
      ctx.note('Hampir! Ingat letaknya, ya.','retry');
      ctx.later(() => {
        show(a,false);
        show(i,false);
        lock(false);
      }, m.mode === 'count' ? 1550 : 1050);
    });
    board.addEventListener('keydown', event => {
      if (!event.key.startsWith('Arrow') || ctx.done) return;
      const cols = getComputedStyle(board).gridTemplateColumns.split(' ').length;
      const step = {ArrowUp:-cols, ArrowDown:cols, ArrowLeft:-1, ArrowRight:1}[event.key];
      if (!step) return;
      event.preventDefault();
      for (let i=cards.indexOf(event.target)+step; cards[i]; i+=step) {
        if (!cards[i].disabled) return cards[i].focus();
      }
    });
  }
  function result(back) {
    return `${toolbar(back,false)}<section class="mc-space mc-finish">
      <img class="mc-host" src="assets/digi.webp" alt="DIGI">
      ${stars(missions.length)}
      <h1 tabindex="-1">Hebat, kamu juara kartu!</h1>
      <p>Kamu menemukan ${total} pasangan dalam 5 misi bersama DIGI.</p>
      <div class="mc-end-actions">
        <button type="button" class="mc-action" id="again">${icon('reset')}<span>Main lagi</span></button>
        <a class="mc-action" href="${back}">${icon('grid')}<span>Pilih game lain</span></a>
      </div>
    </section>`;
  }
  Object.assign(matching,{roundCount:missions.length,screen,result,leave:fullscreen.leave});
  window.DKActivities.matching = matching;
})();
