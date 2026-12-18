(function setupTobi() {
  'use strict';
  const {icon, tone} = window.DK;
  const {fullscreen, motionReduced} = window.DKGame;
  const assets = 'assets/tobi-orbit/';
  const firstHint = 'Perhatikan arah panah TOBI sebelum memilih Maju.';
  const missions = [
    {name:'Dermaga Orbit', rows:['....', 'S..G', '....'], heading:1, tip:'Bantu aku mengambil baterai di ujung dermaga!'},
    {name:'Gudang Kargo', rows:['...G', '..#.', 'S...'], heading:1, tip:'Ada peti di gudang. Putar badanku untuk mencari jalan!'},
    {name:'Labirin Orbit', rows:['.#..G', '.#.#.', '...#.', 'S#...'], heading:0, tip:'Lewati celah di antara peti untuk mencapai baterai!'},
    {
      name:'Gerbang Plasma', heading:0, limit:22,
      rows:['.##...', 'G....#', '##....', '.#...1', 'S..#..'],
      tip:'Injak sakelar 1 untuk membuka baterai.'
    },
    {
      name:'Inti Reaktor', heading:1, limit:32,
      rows:['...#..G', '1#...#.', '.##3#..', '..#....', 'S..#.#.', '.#.2...'],
      tip:'Injak sakelar 1, 2, lalu 3. Setelah itu, ambil baterai terakhir!'
    }
  ].map(mission => ({limit:24, ...mission, relays:(mission.rows.join('').match(/[1-9]/g) || []).length}));
  const directions = [
    {name:'Atas', x:0, y:-1}, {name:'Kanan', x:1, y:0},
    {name:'Bawah', x:0, y:1}, {name:'Kiri', x:-1, y:0}
  ];
  const commands = {
    L:{label:'Kiri', detail:'Putar 90°', path:'M18 20v-5a6 6 0 0 0-6-6H5m5-5L5 9l5 5'},
    F:{label:'Maju', detail:'1 petak', path:'M12 21V4m-7 7 7-7 7 7'},
    R:{label:'Kanan', detail:'Putar 90°', path:'M6 20v-5a6 6 0 0 1 6-6h7m-5-5 5 5-5 5'}
  };

  function glyph(path) {
    return `<svg class="tobi-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;
  }
  const forward = glyph(commands.F.path);
  const padlock = glyph('M8 10V7a4 4 0 0 1 8 0v3m-10 0h12v10H6zM12 14v2');
  const trash = glyph('M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 10v7m4-7v7');
  const consoleIcon = glyph('M5 5v5m0 4v5m7-14v9m0 4v1m7-14v1m0 4v9M2 10h6m1 4h6m1-8h6');

  function header(back, playing) {
    const title = 'Misi Robot <span>TOBI</span>';
    return `<header class="tobi-header">
      <div class="game-breadcrumb tobi-back"><a href="${back}">${icon('grid')} Koleksi game</a></div>
      ${playing ? `<h1 id="game-heading" tabindex="-1">${title}</h1>` : `<div class="tobi-title">${title}</div>`}
      <div class="tobi-tools">
        ${playing ? `<button type="button" id="restart" class="tobi-tool" title="Ulangi misi">${icon('reset')}<span>Ulangi</span></button>` : ''}
        ${fullscreen.button('tobi-tool tobi-expand', 'tobi-theater')}
      </div>
    </header>`;
  }

  function powerState(cell, activated, total) {
    if (cell === 'G' && total) return activated === total ? 'open' : 'locked';
    const number = Number(cell);
    if (!number) return '';
    if (number <= activated) return 'on';
    return number === activated + 1 ? 'next' : 'locked';
  }

  function tileLabel(x, y, cell, power, facing) {
    const kind = {S:'titik awal', G:'baterai', '#':'peti penghalang'};
    const name = [`Baris ${y + 1}`, `kolom ${x + 1}`];
    if (Number(cell)) name.push(`sakelar ${cell}`);
    if (kind[cell]) name.push(kind[cell]);
    if (power) name.push(({on:'menyala', next:'siap diinjak', locked:'terkunci', open:'terbuka'})[power]);
    if (facing !== undefined) name.push(`TOBI menghadap ${directions[facing].name.toLowerCase()}`);
    return name.join(', ');
  }

  function tile(cell, x, y, relayCount) {
    const power = powerState(cell, 0, relayCount);
    const relay = Number(cell);
    let prop = '';
    if (cell === '#') prop = `<img class="tobi-prop tobi-crate" src="${assets}cargo-crate.webp" alt="" draggable="false">`;
    if (cell === 'G') prop = `<span class="tobi-beacon"></span><img class="tobi-prop tobi-battery" src="${assets}power-cell.webp" alt="" draggable="false">${relayCount ? '<span class="tobi-goal-lock" aria-hidden="true">' + padlock + '</span>' : ''}`;
    if (relay) prop = `<span class="tobi-relay" aria-hidden="true"><b>${relay}</b><i>${padlock}${icon('check')}</i></span>`;
    const kind = relay ? 'relay' : ({'#':'crate', G:'goal', S:'start'}[cell] || 'floor');
    return `<div class="tobi-tile" data-surface="${kind}" ${power ? `data-power="${power}"` : ''} role="cell" aria-label="${tileLabel(x, y, cell, power)}">
      <span class="tobi-pad" aria-hidden="true"><i></i></span>${prop}</div>`;
  }

  function mapMarkup(mission) {
    const {rows} = mission;
    const cols = rows[0].length;
    const cells = rows.map((line, y) => `<div class="tobi-grid-row" role="row">${[...line].map((cell, x) => tile(cell, x, y, mission.relays)).join('')}</div>`).join('');
    return `<div class="tobi-field" style="--cols:${cols};--rows:${rows.length};--ratio:${cols / (rows.length * .79)}">
      <div class="tobi-platform">
        <div class="tobi-plane">
          <div class="tobi-map-grid" role="table" aria-label="Peta robot" aria-rowcount="${rows.length}" aria-colcount="${cols}">${cells}</div>
          <div class="tobi-pilot" aria-hidden="true"><span class="tobi-pilot-shadow"></span>
            <span class="tobi-pilot-body"><img src="assets/tobi.webp" alt="" draggable="false"></span>
            <span class="tobi-pointer">${forward}</span>
          </div>
        </div>
      </div>
    </div>`;
  }

  function commandButton(key) {
    const cmd = commands[key];
    return `<button type="button" class="tobi-key" data-key="${key}" data-act="add" aria-label="${cmd.label}" title="${cmd.label} · ${cmd.detail}">
      ${glyph(cmd.path)}<strong>${cmd.label}</strong><small>${cmd.detail}</small>
    </button>`;
  }

  function screen(index, back) {
    const mission = missions[index];
    const pips = missions.map((_, i) => `<i class="${i <= index ? 'is-on' : ''}"></i>`).join('');
    const relayPanel = mission.relays ? `<div class="tobi-circuit">
      <span id="tobi-power-count" role="status">Sakelar 0/${mission.relays}</span>
      <span class="tobi-circuit-lamps" aria-hidden="true">${Array.from({length:mission.relays}, (_, i) =>
        `<i data-relay="${i + 1}" data-power="${i ? 'locked' : 'next'}">${i + 1}</i>`).join('')}</span>
    </div>` : '';
    return `${header(back, true)}
      <div id="arena" class="tobi-arena arena-robot${mission.relays ? ' tobi-challenge' : ''}" data-mode="edit">
        <section class="tobi-stage" aria-labelledby="tobi-location">
          <div class="tobi-space">
            <div class="tobi-hud">
              <div class="tobi-hud-row"><div class="tobi-mission round-progress"><span>Misi ${index + 1} dari ${missions.length}</span><span class="tobi-mission-pips" aria-hidden="true">${pips}</span></div>${relayPanel}</div>
              <h2 id="tobi-location">${mission.name}</h2>
            </div>
            ${mapMarkup(mission)}
          </div>
          <div class="tobi-comms">
            <span class="tobi-avatar" aria-hidden="true"><img src="assets/tobi.webp" alt="" draggable="false"></span>
            <div class="tobi-speech"><strong>TOBI</strong><p id="mission-text"></p></div>
            <button type="button" id="read-mission" class="tobi-read" title="Bacakan instruksi" aria-label="Bacakan instruksi" hidden>${icon('volume')}</button>
            <div class="tobi-bearing"><span class="tobi-bearing-dial" aria-hidden="true">${forward}</span><span>Arah TOBI<b id="tobi-heading"></b></span></div>
          </div>
        </section>
        <section class="tobi-console" aria-labelledby="tobi-console-title">
          <div class="tobi-console-head"><span class="tobi-console-icon">${consoleIcon}</span><h2 id="tobi-console-title">Panel kendali</h2><i class="tobi-grille" aria-hidden="true"></i></div>
          <div class="tobi-console-body">
            <div class="tobi-command-group" role="group" aria-labelledby="tobi-bank-title">
              <h3 id="tobi-bank-title">Pilih perintah</h3><div class="tobi-keys">${Object.keys(commands).map(commandButton).join('')}</div>
            </div>
            <div class="tobi-program">
              <div class="tobi-program-head"><h3 id="tobi-tape-title">Urutan langkah</h3><span class="tobi-count" id="tobi-count">0 / ${mission.limit}</span></div>
              <div class="tobi-tape" role="group" aria-labelledby="tobi-tape-title"></div>
            </div>
            <div class="tobi-launch">
              <div class="tobi-readout">
                <span class="tobi-readout-icon" aria-hidden="true">${icon('flag')}</span>
                <div id="game-feedback" role="status" aria-live="polite"></div>
                <span class="tobi-step-readout" aria-hidden="true"></span>
              </div>
              <div class="tobi-actions">
                <button type="button" class="tobi-run" data-act="run" disabled>${icon('play')} Jalankan</button>
                <button type="button" class="tobi-clear" data-act="clear" title="Kosongkan urutan" disabled>${trash}<span>Kosongkan</span></button>
                <button type="button" class="tobi-next" id="next-round" hidden>${icon(index === missions.length - 1 ? 'trophy' : 'flag')} ${index === missions.length - 1 ? 'Lihat hasil' : 'Misi berikutnya'}</button>
              </div>
            </div>
          </div>
        </section>
      </div>`;
  }

  function play(ctx) {
    const mission = missions[ctx.index];
    const {rows, heading} = mission;
    const cols = rows[0].length;
    const startY = rows.findIndex(row => row.includes('S'));
    const start = {x:rows[startY].indexOf('S'), y:startY, turns:heading};
    const arena = ctx.body;
    const find = selector => arena.querySelector(selector);
    const pilot = find('.tobi-pilot');
    const cells = [...arena.querySelectorAll('.tobi-tile')];
    const tape = find('.tobi-tape');
    const keys = [...arena.querySelectorAll('.tobi-key')];
    const run = find('[data-act="run"]');
    const clear = find('[data-act="clear"]');
    const count = find('#tobi-count');
    const bearing = find('#tobi-heading');
    const readout = find('.tobi-step-readout');
    const statusIcon = find('.tobi-readout-icon');
    const powerCount = find('#tobi-power-count');
    const lamps = arena.querySelectorAll('.tobi-circuit-lamps [data-relay]');
    const planningHint = mission.relays ? 'Maju dan berbelok masing-masing memakai 1 langkah.' : firstHint;
    const queue = [];
    let actor = {...start};
    let activated = 0;
    let mode = 'edit';
    let step = -1;
    let lastCell = null;

    function showActor(slide = false) {
      const facing = (actor.turns % 4 + 4) % 4;
      const cell = cells[actor.y * cols + actor.x];
      if (lastCell) lastCell.element.setAttribute('aria-label', tileLabel(lastCell.x, lastCell.y, rows[lastCell.y][lastCell.x], lastCell.element.dataset.power));
      cell.setAttribute('aria-label', tileLabel(actor.x, actor.y, rows[actor.y][actor.x], cell.dataset.power, facing));
      cell.classList.add('is-visited');
      lastCell = {element:cell, x:actor.x, y:actor.y};
      pilot.classList.toggle('can-slide', slide);
      pilot.style.setProperty('--x', actor.x);
      pilot.style.setProperty('--y', actor.y);
      arena.style.setProperty('--angle', `${actor.turns * 90}deg`);
      pilot.dataset.facing = facing;
      bearing.textContent = directions[facing].name;
    }

    function showCircuit() {
      powerCount.textContent = `Sakelar ${activated}/${mission.relays}`;
      for (const lamp of lamps) lamp.dataset.power = powerState(lamp.dataset.relay, activated, mission.relays);
      cells.forEach((cell, i) => {
        if (!cell.dataset.power) return;
        const x = i % cols, y = Math.floor(i / cols), symbol = rows[y][x];
        const state = powerState(symbol, activated, mission.relays);
        cell.dataset.power = state;
        cell.setAttribute('aria-label', tileLabel(x, y, symbol, state));
      });
    }

    function rewind() {
      actor = {...start};
      step = -1;
      if (activated) {
        activated = 0;
        showCircuit();
      }
      for (const cell of cells) cell.classList.remove('is-visited', 'is-blocked');
      showActor();
    }

    function drawTape() {
      const visibleSlots = Math.min(mission.limit, Math.max(6, Math.ceil(queue.length / 6) * 6));
      const slots = Array.from({length:visibleSlots}, (_, i) => {
        const cmd = commands[queue[i]];
        if (!cmd) return `<span class="tobi-empty-step" aria-hidden="true">${i + 1}</span>`;
        return `<button type="button" class="tobi-step" data-act="remove" data-i="${i}" data-key-color="${queue[i]}"
          aria-label="Hapus langkah ${i + 1}, ${cmd.label}" title="Hapus langkah ${i + 1}, ${cmd.label}"><small>${i + 1}</small>${glyph(cmd.path)}</button>`;
      });
      tape.innerHTML = slots.join('');
      count.textContent = `${queue.length} / ${mission.limit}`;
    }

    function updateControls() {
      const locked = mode === 'running' || mode === 'won';
      arena.dataset.mode = mode;
      const command = commands[queue[step]];
      if (mode === 'running') {
        readout.textContent = command ? `Langkah ${step + 1} dari ${queue.length} · ${command.label}` : 'TOBI menjalankan perintahmu.';
      }
      if (mode === 'running' && command) statusIcon.innerHTML = glyph(command.path);
      else statusIcon.innerHTML = icon(({won:'check', blocked:'reset', short:'reset', running:'play'})[mode] || 'flag');
      keys.forEach(button => { button.disabled = locked; });
      run.disabled = clear.disabled = locked || queue.length === 0;
      run.hidden = clear.hidden = mode === 'won';
      for (const button of tape.querySelectorAll('button')) {
        const i = Number(button.dataset.i);
        button.disabled = locked;
        button.classList.toggle('is-current', i === step);
        button.classList.toggle('is-played', step >= 0 && i < step);
        if (i === step) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
        if (i === step && mode === 'running') {
          const offset = button.offsetTop;
          if (offset < tape.scrollTop || offset + button.offsetHeight > tape.scrollTop + tape.clientHeight) {
            tape.scrollTop = Math.max(0, offset - tape.clientHeight + button.offsetHeight + 8);
          }
        }
      }
    }

    function tick(i) {
      if (i === queue.length) {
        mode = 'short';
        step = -1;
        updateControls();
        const target = activated < mission.relays ? `sakelar ${activated + 1}` : 'baterai';
        const hint = queue.length === mission.limit
          ? `Batas ${mission.limit} langkah terpakai. Susun ulang jalurmu menuju ${target}.`
          : `TOBI belum sampai ke ${target}. Tambah atau ubah langkah, lalu jalankan lagi.`;
        ctx.note(hint, 'retry');
        return;
      }
      step = i;
      const cmd = queue[i];
      if (cmd === 'F') {
        const dir = directions[(actor.turns % 4 + 4) % 4];
        const x = actor.x + dir.x, y = actor.y + dir.y;
        const target = rows[y]?.[x];
        const power = powerState(target, activated, mission.relays);
        if (!target || target === '#' || power === 'locked') {
          mode = 'blocked';
          cells[target ? y * cols + x : actor.y * cols + actor.x].classList.add('is-blocked');
          updateControls();
          const reason = power === 'locked'
            ? `terhalang karena ${target === 'G' ? 'baterai' : 'sakelar ' + target} masih terkunci. Injak sakelar ${activated + 1} dulu.`
            : `terhalang ${target ? 'peti' : 'tepi papan'}. Ketuk langkah itu untuk menghapusnya.`;
          ctx.note(`Langkah ${i + 1} ${reason}`, 'retry');
          return;
        }
        actor.x = x;
        actor.y = y;
        if (power === 'next') {
          activated++;
          showCircuit();
        }
      } else {
        actor.turns += cmd === 'L' ? -1 : 1;
      }
      showActor(true);
      updateControls();
      if (rows[actor.y][actor.x] === 'G') {
        mode = 'won';
        updateControls();
        ctx.complete(`Baterai ditemukan dalam ${i + 1} langkah!`);
        find('#next-round').focus({preventScroll:true});
        return;
      }
      ctx.later(() => tick(i + 1), motionReduced() ? 120 : 440);
    }

    ctx.click((action, button) => {
      if (mode === 'running' || mode === 'won') return;
      if (action === 'run' && queue.length) {
        rewind();
        mode = 'running';
        tape.scrollTop = 0;
        updateControls();
        ctx.note('TOBI menjalankan perintahmu.');
        const field = find('.tobi-platform');
        const board = field.getBoundingClientRect();
        if (board.top < -board.height / 5 || board.bottom > window.innerHeight + board.height / 5) {
          field.scrollIntoView({block:'center', behavior:'instant'});
        }
        ctx.later(() => tick(0), motionReduced() ? 60 : 250);
        return;
      }
      const removedIndex = Number(button.dataset.i);
      const restoreFocus = action === 'remove' && button === document.activeElement;
      if (action === 'add') {
        if (queue.length >= mission.limit) {
          ctx.note(`Urutan sudah penuh (${mission.limit} langkah). Hapus satu langkah untuk menambah perintah.`, 'retry');
          return;
        }
        queue.push(button.dataset.key);
        tone();
      } else if (action === 'remove') {
        queue.splice(removedIndex, 1);
      } else if (action === 'clear') {
        queue.length = 0;
      } else return;
      mode = 'edit';
      rewind();
      drawTape();
      updateControls();
      if (action === 'add') tape.scrollTop = tape.scrollHeight;
      if (restoreFocus) (tape.querySelector(`[data-i="${Math.min(removedIndex, queue.length - 1)}"]`) || keys[1]).focus({preventScroll:true});
      if (action === 'clear') keys[1].focus({preventScroll:true});
      ctx.note(queue.length ? 'Ketuk langkah yang ingin kamu hapus.' : planningHint);
    });

    ctx.mission(mission.relays ? `${mission.tip} Batasnya ${mission.limit} langkah.` : mission.tip);
    ctx.note(planningHint);
    drawTape();
    showActor();
    updateControls();
  }

  function result(back) {
    return `${header(back, false)}
      <section class="finish tobi-finish">
        <div class="tobi-finish-inner">
          <div class="tobi-finish-mascot"><img src="assets/tobi.webp" alt="TOBI" draggable="false"></div>
          <div class="tobi-finish-copy">
            <div class="tobi-haul" aria-hidden="true">${missions.map(() => `<img src="${assets}power-cell.webp" alt="">`).join('')}</div>
            <h1 tabindex="-1">${missions.length} misi selesai!</h1><p>Kamu membantu TOBI menyalakan reaktor dan membawa pulang ${missions.length} baterai.</p>
            <div class="tobi-finish-actions"><button type="button" class="tobi-run" id="again">${icon('reset')} Main lagi</button><a class="tobi-tool" href="${back}">${icon('grid')} Koleksi game</a></div>
          </div>
        </div>
      </section>`;
  }

  Object.assign(play, {screen, result, roundCount:missions.length, leave:fullscreen.leave});
  window.DKActivities.robot = play;
})();
