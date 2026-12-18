'use strict';
(() => {
  const {icon, tone} = window.DK;
  const {fullscreen, motionReduced} = window.DKGame;
  const art = 'assets/kibo-picnic/';
  const friends = ['KIBO', 'JENO', 'TOBI'];
  const names = {strawberry:'stroberi', orange:'jeruk', apple:'apel'};
  const rounds = [
    {stock:{strawberry:6}, guests:friends, task:'Bagi 6 stroberi ke 3 piring. Tiap teman dapat 2 buah.'},
    {stock:{orange:8}, guests:friends.slice(0,2), task:'Bagi 8 jeruk sama rata untuk 2 teman.'},
    {stock:{apple:9}, guests:friends, task:'Ada 9 apel untuk 3 teman. Bisakah kamu membaginya sama rata?'},
    {stock:{strawberry:6, orange:3}, guests:friends, task:'Habiskan stroberi dan jeruk. Tiap piring harus mendapat bagian yang sama untuk setiap jenis buah.'},
    {stock:{strawberry:6, orange:4, apple:7}, guests:friends, task:'Bagi tiap jenis buah sama rata. Kalau sisanya kurang untuk dibagi ke 3 teman, simpan di keranjang.'}
  ];
  const basketSpots = [
    [49,48,-6], [30,47,-18], [65,47,16], [40,43,12], [59,43,-10],
    [24,49,-15], [73,48,17], [48,40,-8], [58,49,8],
    [34,38,-13], [67,39,12], [50,35,8], [41,50,-14], [62,36,7], [55,43,10], [26,42,-6], [72,44,5]
  ];
  const hint = 'Ketuk piring untuk membagikan buah.';
  const hand = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 12.5V6a1.7 1.7 0 0 1 3.4 0v5.6-2a1.6 1.6 0 0 1 3.2 0v1.2a1.6 1.6 0 0 1 3.1.2v1.1a1.6 1.6 0 0 1 3 .6v2.1c0 3.7-2.5 6.2-6 6.2h-1.8c-1.7 0-3.2-.8-4.3-2.1l-3.7-4.5c-1.2-1.5.8-3.5 2.2-2.2L9 14"/><path d="M5 5.5 3.5 5M6.1 2.9l-.8-1.2"/></svg>';

  function fruitImage(fruit) {
    return '<img src="' + art + fruit + '.webp" alt="" draggable="false">';
  }

  function toolbar(back, playing) {
    return `<nav class="pk-nav" aria-label="Kontrol permainan">
      <a class="pk-back" href="${back}">${icon('grid')} Koleksi game</a>
      <div class="pk-tools">
        ${playing ? '<button class="pk-tool" id="restart" type="button" title="Ulangi misi" aria-label="Ulangi misi">' + icon('reset') + '<span>Ulangi</span></button>' : ''}
        ${fullscreen.button('pk-tool', 'pk-theater')}
      </div></nav>`;
  }

  function progress(index) {
    const stops = rounds.map((round, i) =>
      `<span class="pk-stop" data-state="${i < index ? 'done' : i === index ? 'now' : 'later'}">${i < index ? icon('check') : i+1}</span>`).join('');
    return `<div class="round-progress pk-progress"><b>Misi ${index + 1} dari ${rounds.length}</b>
      <span class="pk-stops" aria-hidden="true">${stops}</span></div>`;
  }

  function basket(round) {
    const kinds = Object.keys(round.stock);
    const mixed = kinds.length > 1;
    const pieces = [];
    for (let unit=0; unit<Math.max(...Object.values(round.stock)); unit++) {
      for (const fruit of kinds) if (unit < round.stock[fruit]) pieces.push({fruit,unit});
    }
    const fruits = pieces.map(({fruit,unit},i) => {
      const [x,y,angle] = basketSpots[i % basketSpots.length];
      return `<span class="pk-basket-fruit" data-fruit="${fruit}" data-unit="${unit}" style="--x:${x}%;--y:${y}%;--angle:${angle}deg">${fruitImage(fruit)}</span>`;
    }).join('');
    const picker = mixed ? `<div class="pk-picker" role="group" aria-label="Pilih jenis buah">${kinds.map((fruit,i) =>
      `<button type="button" data-act="choose" data-fruit="${fruit}" aria-pressed="${i === 0}">
        ${fruitImage(fruit)}<span>${names[fruit]}</span><b>${round.stock[fruit]}</b></button>`).join('')}</div>` : '';
    return `<aside class="pk-basket${mixed?' pk-mixed':''}" aria-label="Keranjang buah">
      <div class="pk-basket-art" aria-hidden="true">
        <img class="pk-wicker" src="${art}basket.webp" alt="" draggable="false">
        <div class="pk-harvest">${fruits}</div>
        <img class="pk-wicker pk-wicker-front" src="${art}basket.webp" alt="" draggable="false">
      </div>
      <div class="pk-inventory"><span>Sisa di keranjang</span>
        <strong><b class="pk-remaining">${pieces.length}</b> ${mixed?'buah':names[kinds[0]]}</strong></div>${picker}
    </aside>`;
  }

  function placeSetting(guest, i) {
    const id = guest.toLowerCase();
    return `<div class="pk-setting" data-guest="${id}">
      <div class="pk-name"><span class="pk-portrait"><img src="assets/${id}.webp" alt="" draggable="false"></span><b>${guest}</b></div>
      <button type="button" class="pk-plate" data-act="add" data-i="${i}"
        aria-label="Tambahkan buah ke piring ${guest}">
        <span class="pk-empty" aria-hidden="true">+</span><span class="pk-fruits" aria-hidden="true"></span>
      </button>
      <div class="pk-quantity"><button type="button" class="pk-take" data-act="take" data-i="${i}"
        aria-label="Ambil kembali satu buah dari piring ${guest}" title="Kembalikan satu buah" disabled>−</button>
        <span class="pk-count"><b>0</b> buah</span></div>
    </div>`;
  }

  function screen(index, back) {
    const round = rounds[index];
    return `${toolbar(back, true)}
      <section class="pk-world" aria-labelledby="game-heading">
        <header class="pk-orchard">
          <div class="pk-friend" aria-hidden="true"><span class="pk-ground-shadow"></span>
            <img class="pk-kibo" src="assets/kibo.webp" alt="" draggable="false"></div>
          <div class="pk-heading">${progress(index)}
            <h1 id="game-heading" tabindex="-1">Piknik <em>KIBO</em></h1>
            <div class="pk-mission"><p id="mission-text"></p>
              <button type="button" id="read-mission" title="Bacakan instruksi" aria-label="Bacakan instruksi" hidden>${icon('volume')}</button></div>
          </div>
        </header>
        <div id="arena" class="arena-picnic pk-arena">
          <div class="pk-cloth"><div class="pk-spread">
            ${basket(round)}
            <div class="pk-guests" style="--guests:${round.guests.length}">
              ${round.guests.map(placeSetting).join('')}
            </div>
          </div></div>
          <div class="pk-actions">
            <div class="pk-message"><span class="pk-hand" aria-hidden="true">${hand}</span>
              <span id="game-feedback" role="status" aria-live="polite" aria-atomic="true"></span></div>
            <button type="button" class="pk-action" data-act="check">${icon('check')} Periksa piring</button>
            <button type="button" class="pk-action pk-next" id="next-round" hidden>${index === rounds.length - 1 ? 'Lihat hasil' : 'Misi berikutnya'}</button>
          </div>
        </div>
      </section>`;
  }

  function servings(pieces) {
    const count = pieces.length;
    if (!count) return '';
    const columns = count <= 3 ? count : Math.ceil(Math.sqrt(count));
    const rows = Math.ceil(count / columns);
    return Array.from({length:rows}, (_, row) => {
      const length = row === 0 ? count - (rows - 1) * columns : columns;
      const end = count - (rows - row - 1) * columns;
      return '<span class="pk-fruit-row" style="--rows:' + rows + ';--cols:' + columns + '">' +
        pieces.slice(end-length,end).map(fruitImage).join('') + '</span>';
    }).join('');
  }

  function flyFruit(board, from, to, fruit, animations) {
    if (motionReduced() || !board.animate) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const base = board.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const x = a.left + a.width * .5, y = a.top + a.height * .48;
    const dx = b.left + b.width * .5 - x, dy = b.top + b.height * .48 - y;
    const sprite = new Image();
    sprite.src = art + fruit + '.webp';
    sprite.alt = '';
    sprite.className = 'pk-flying';
    sprite.style.left = (x - base.left) + 'px';
    sprite.style.top = (y - base.top) + 'px';
    board.append(sprite);
    const travel = sprite.animate([
      {transform:'translate(-50%, -50%) scale(.6)', opacity:0},
      {transform:'translate(calc(-50% + ' + dx * .46 + 'px), calc(-50% + ' + (dy * .48 - Math.min(80, Math.abs(dx) * .19 + 26)) + 'px)) rotate(-13deg) scale(1.06)', opacity:1, offset:.48},
      {transform:'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) rotate(6deg) scale(.74)', opacity:0}
    ], {duration:460, easing:'ease-in-out'});
    animations.add(travel);
    travel.onfinish = travel.oncancel = () => { animations.delete(travel); sprite.remove(); };
  }

  function picnic(ctx) {
    const round = rounds[ctx.index];
    const kinds = Object.keys(round.stock);
    const mixed = kinds.length > 1;
    let selected = kinds[0];
    const plates = round.guests.map(() => Object.fromEntries(kinds.map(kind => [kind, 0])));
    const remaining = kind => round.stock[kind] - plates.reduce((sum, plate) => sum + plate[kind], 0);
    const board = ctx.body;
    const basketArt = board.querySelector('.pk-basket-art');
    const settings = [...board.querySelectorAll('.pk-setting')];
    const selectors = [...board.querySelectorAll('[data-act="choose"]')];
    const harvest = [...basketArt.querySelectorAll('.pk-basket-fruit')];
    const animations = new Set();
    ctx.onDestroy = () => { for (const animation of animations) animation.cancel(); };
    ctx.mission(round.task);
    ctx.note(mixed ? 'Pilih buah di keranjang, lalu ketuk piring teman.' : hint);

    function refresh() {
      settings.forEach((setting, i) => {
        const plate = plates[i];
        const pieces = kinds.flatMap(kind => Array(plate[kind]).fill(kind));
        const dish = setting.querySelector('.pk-plate');
        const take = setting.querySelector('.pk-take');
        const returnFocus = document.activeElement === take && !plate[selected];
        const contents = kinds.filter(kind => plate[kind]).map(kind => plate[kind] + ' ' + names[kind]);
        dish.setAttribute('aria-label', 'Tambahkan ' + names[selected] + ' ke piring ' + round.guests[i] + '. ' + (contents.join(', ') || 'Piring kosong') + '.');
        take.setAttribute('aria-label', 'Kembalikan satu ' + names[selected] + ' dari piring ' + round.guests[i]);
        take.title = 'Kembalikan satu ' + names[selected];
        take.disabled = !plate[selected];
        setting.querySelector('.pk-empty').hidden = pieces.length > 0;
        setting.querySelector('.pk-fruits').innerHTML = servings(pieces);
        setting.querySelector('.pk-count b').textContent = pieces.length;
        if (returnFocus) dish.focus({preventScroll:true});
      });
      board.querySelector('.pk-remaining').textContent = kinds.reduce((sum, kind) => sum + remaining(kind), 0);
      harvest.forEach(item => { item.hidden = Number(item.dataset.unit) >= remaining(item.dataset.fruit); });
      selectors.forEach(button => {
        const kind = button.dataset.fruit;
        button.setAttribute('aria-pressed', String(kind === selected));
        button.setAttribute('aria-label', 'Pilih ' + names[kind] + ', ' + remaining(kind) + ' di keranjang');
        button.querySelector('b').textContent = remaining(kind);
      });
    }

    function check(button) {
      for (const kind of kinds) {
        const left = remaining(kind);
        if (left >= plates.length) {
          ctx.note('Masih ada ' + left + ' ' + names[kind] + ' di keranjang. Yuk, bagikan lagi!', 'retry');
          return;
        }
        if (plates.some(plate => plate[kind] !== plates[0][kind])) {
          ctx.note('Jumlah ' + names[kind] + ' belum sama.' + (mixed ? ' Pilih ' + names[kind] + ', lalu' : ' Yuk,') + ' ketuk tanda kurang di piring yang kelebihan.', 'retry');
          return;
        }
      }
      const leftovers = kinds.filter(kind => remaining(kind)).map(kind => remaining(kind) + ' ' + names[kind]);
      const share = kinds.map(kind => plates[0][kind] + ' ' + names[kind]).join(', ');
      board.closest('.pk-world').classList.add('pk-served');
      ctx.complete('Tiap teman mendapat ' + share + '. ' + (leftovers.length ? 'Tersisa ' + leftovers.join(' dan ') + ' di keranjang!' : 'Pembagiannya pas!'));
      button.hidden = true;
      board.querySelectorAll('[data-act]').forEach(control => { control.disabled = true; });
    }

    ctx.click((action, button) => {
      if (action === 'check') return check(button);
      if (action === 'choose') {
        selected = button.dataset.fruit;
        refresh();
        ctx.note(remaining(selected) ? 'Ketuk piring untuk memberi ' + names[selected] + '.' : 'Semua ' + names[selected] + ' ada di piring. Ketuk tanda kurang untuk mengambilnya kembali.');
        return;
      }
      const i = Number(button.dataset.i);
      const adding = action === 'add';
      if (adding && !remaining(selected)) {
        ctx.note(mixed ? 'Semua ' + names[selected] + ' sudah di piring. Pilih buah lain atau ketuk tanda kurang.' : 'Keranjang sudah kosong. Ketuk tanda kurang untuk memindahkan buah.', 'retry');
        return;
      }
      if (!adding && !plates[i][selected]) return;
      plates[i][selected] += adding ? 1 : -1;
      refresh();
      const dish = settings[i].querySelector('.pk-plate');
      flyFruit(board, adding ? basketArt : dish, adding ? dish : basketArt, selected, animations);
      tone();
      ctx.note('Sekarang ada ' + plates[i][selected] + ' ' + names[selected] + ' di piring ' + round.guests[i] + '.');
    });
    refresh();
  }

  function result(back) {

    const keepsakes = Object.keys(names).map(kind => {
      const total = rounds.reduce((sum, round) => {
        const stock = round.stock[kind] || 0;
        return sum + stock - stock % round.guests.length;
      }, 0);
      return '<li>' + fruitImage(kind) + '<span>' + total + ' ' + names[kind] + '</span></li>';
    }).join('');
    const mascots = friends.map(guest =>
      `<img class="pk-pal pk-pal-${guest.toLowerCase()}" src="assets/${guest.toLowerCase()}.webp" alt="${guest}" draggable="false">`).join('');
    return `${toolbar(back, false)}<section class="finish pk-finish">
      <div class="pk-party pk-orchard"><div class="pk-pals">${mascots}</div></div>
      <div class="pk-souvenir"><h1 tabindex="-1">${rounds.length} misi selesai!</h1>
        <p>Semua teman kebagian buah. Terima kasih sudah berbagi!</p>
        <ul class="pk-keepsakes" aria-label="Buah yang kamu bagikan">
          ${keepsakes}
        </ul>
        <div class="pk-replay"><button type="button" id="again" class="pk-action">${icon('reset')} Main lagi</button>
          <a href="${back}" class="pk-tool">${icon('grid')} Pilih game lain</a></div>
      </div></section>`;
  }

  Object.assign(picnic, {screen, result, roundCount:rounds.length, leave:fullscreen.leave});
  window.DKActivities.picnic = picnic;
})();
