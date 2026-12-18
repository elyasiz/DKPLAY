(function setupKibo() {
  'use strict';
  const { icon, playWorldSound } = window.DK;
  const { shuffled, fullscreen } = window.DKGame;
  const view = document.getElementById('game-view');
  let motionChoice = null;
  const shapes = {star:'bintang', heart:'hati', triangle:'segitiga', circle:'lingkaran', square:'persegi'};
  const missions = [
    {targets:['star', 'star'], decoys:['heart', 'triangle', 'circle', 'square']},
    {targets:Array(3).fill('heart:ungu'), decoys:['heart:emas', 'heart:biru', 'circle:ungu', 'square:ungu', 'triangle:emas']},
    {targets:['triangle:emas', 'circle:biru', 'triangle:emas', 'circle:biru'],
      decoys:['triangle:biru', 'circle:emas', 'square:biru', 'heart:emas', 'circle:ungu', 'triangle:ungu'], ordered:true},
    {targets:['star:emas', 'heart:ungu', 'star:biru', 'heart:emas', 'star:ungu'],
      decoys:['star:emas', 'heart:biru', 'triangle:ungu', 'heart:ungu', 'circle:emas'], ordered:true},
    {targets:['star:biru', 'heart:ungu', 'star:emas', 'heart:emas', 'star:ungu', 'heart:biru'],
      decoys:['star:ungu', 'heart:emas', 'circle:biru', 'square:emas', 'triangle:ungu', 'circle:ungu'], memory:true}
  ];

  function label(item) {
    const [shape, color] = item.split(':');
    return [shapes[shape], color].filter(Boolean).join(' ');
  }

  function gem(item) {
    const [shape, color] = item.split(':');
    return `<span class="kibo-gem gem-${shape}" ${color ? `data-color="${color}"` : ''} aria-hidden="true"></span>`;
  }

  function controlIcon(path) {
    return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  }

  const pauseIcon = controlIcon('M8 5v14m8-14v14');
  const tapIcon = controlIcon('M8 11V6.8a2 2 0 0 1 4 0V11l.7-.4a2 2 0 0 1 2.7.5 2 2 0 0 1 2.9 1.1c1.3-.4 2.7.5 2.7 2v1.4c0 3.4-1.8 5.9-5.5 5.9h-2.6c-1.6 0-2.9-.7-4-2l-4.3-5.4a1.9 1.9 0 0 1 2.7-2.6L8 12.8V11M3.7 6.4a6.4 6.4 0 0 1 6-5');
  const arrowIcon = controlIcon('M4 12h15m-6-6 6 6-6 6');

  function toolbar(back, hasRound) {
    const motion = hasRound ? '<button class="kibo-tool" id="kibo-motion" type="button" aria-controls="kibo-stage" hidden></button>' : '';
    const restart = hasRound ? `<button class="kibo-tool kibo-reset" id="restart" type="button" title="Ulangi misi">${icon('reset')}<span>Ulangi</span></button>` : '';
    return `<div class="kibo-titlebar">
      <div class="kibo-titlegroup">
        <a class="kibo-back" href="${back}">${icon('grid')} Koleksi game</a>
        ${hasRound ? '<h1 id="game-heading" tabindex="-1">Gelembung <span>KIBO</span></h1>' : '<div class="kibo-title">Gelembung <span>KIBO</span></div>'}
      </div>
      <div class="kibo-tools">${motion}${restart}${fullscreen.button('kibo-tool kibo-expand','kibo-theater')}</div>
    </div>`;
  }

  function screen(index, back) {
    const {targets, ordered, memory} = missions[index];
    const slots = targets.map(item => `<span class="kibo-slot">${memory ? '' : gem(item)}</span>`).join('');
    const pips = missions.map((_, i) => `<i class="${i <= index ? 'on' : ''}"></i>`).join('');
    return `${toolbar(back, true)}
      <section class="kibo-stage" id="kibo-stage" data-round="${index + 1}" aria-labelledby="game-heading">
        <div class="kibo-hud">
          <div class="round-progress kibo-mission">${icon('flag')}<div class="kibo-mission-copy"><b>Misi ${index + 1} dari ${missions.length}</b><span class="kibo-pips" aria-hidden="true">${pips}</span></div></div>
          <div class="kibo-score"><div class="kibo-score-copy"><span>${ordered ? 'Urutan' : 'Ditemukan'}</span><strong id="kibo-count">0 / ${targets.length}</strong></div><div class="kibo-slots" aria-hidden="true">${slots}</div></div>
        </div>
        <div class="kibo-playfield">
          <div class="kibo-guide">
            <div class="kibo-speech"><span class="kibo-sample"></span><strong></strong></div>
            <img class="kibo-mascot" src="assets/kibo.webp" alt="KIBO" draggable="false">
            ${memory ? '<button type="button" class="kibo-tool" id="kibo-recall" hidden>Lihat pola lagi</button>' : ''}
          </div>
          <p class="sr-only" id="mission-text"></p>
          <div class="kibo-waters">
            <div id="arena" class="kibo-board arena-bubbles" role="group" aria-labelledby="mission-text"></div>
            ${memory ? '<div class="kibo-memory" hidden><section aria-labelledby="kibo-memory-title"><h2 id="kibo-memory-title"></h2><ol></ol><button type="button" id="kibo-ready" class="kibo-next">Aku siap!</button></section></div>' : ''}
          </div>
        </div>
      </section>
      <div class="kibo-feedback-row">
        <div class="kibo-feedback">
          <span class="kibo-hint-icon" aria-hidden="true"><span class="kibo-tap">${tapIcon}</span><span class="kibo-check">${icon('check')}</span><span class="kibo-retry">${icon('reset')}</span></span>
          <p id="game-feedback" role="status" aria-live="polite" aria-atomic="true"></p>
          <button id="read-mission" class="kibo-voice" type="button" aria-label="Bacakan instruksi" title="Bacakan instruksi" hidden>${icon('volume')}</button>
        </div>
        <button class="kibo-next" id="next-round" type="button" hidden>${index === missions.length - 1 ? 'Lihat hasil' : 'Misi berikutnya'} ${arrowIcon}</button>
      </div>`;
  }

  function showMissionTop() {
    if (fullscreen.active()) view.scrollTop = 0;
    else if (view.getBoundingClientRect().top < 0) view.scrollIntoView({block:'start', behavior:'instant'});
  }

  function startMotion(ctx) {
    const board = ctx.body;
    const control = view.querySelector('#kibo-motion');
    const mascot = view.querySelector('.kibo-mascot');
    const mascotFloat = mascot.animate([{translate:'0 0'}, {translate:'0 -4.5%'}], {
      duration:1650, direction:'alternate', iterations:Infinity, easing:'ease-in-out'
    });
    let cheer = null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const options = {signal:events.signal};
    const between = (min, max) => min + Math.random() * (max - min);
    const bubbles = [...board.querySelectorAll('.bubble')].map(button => {
      const duration = between(2.8, 5.2);
      const bubble = {
        button, heading:between(0, 2 * Math.PI), bend:between(-.52, .52),
        duration, elapsed:between(.3, duration * .7), rest:between(.35, .7),
        pace:between(.32, .46), hovered:false
      };
      button.addEventListener('pointerenter', event => {bubble.hovered = event.pointerType !== 'touch';}, options);
      button.addEventListener('pointerleave', () => {bubble.hovered = false;}, options);
      return bubble;
    });
    let width, height, gap, inset;
    let frame = 0, lastTime = null;
    const enabled = () => motionChoice ?? !reduced.matches;

    function measure() {
      // The grid supplies evenly spaced starting positions for every screen size.
      for (const {button} of bubbles) button.style.removeProperty('transform');
      const bounds = board.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      for (const bubble of bubbles) {
        const box = bubble.button.getBoundingClientRect();
        bubble.radius = box.width / 2;
        bubble.originX = bubble.x = box.left - bounds.left + box.width / 2;
        bubble.originY = bubble.y = box.top - bounds.top + box.height / 2;
      }
      gap = Math.max(4, Math.min(9, bubbles[0].radius * .1));
      inset = Math.min(gap, 5);
    }

    function advance(bubble, dt) {
      if (bubble.button.disabled || bubble.hovered || bubble.button.matches(':active, :focus-visible')) return;
      bubble.elapsed += dt;
      if (bubble.elapsed >= bubble.duration) {
        if (bubble.elapsed < bubble.duration + bubble.rest) return;
        bubble.elapsed = 0;
        bubble.duration = between(2.8, 5.2);
        bubble.rest = between(.35, .7);
        bubble.bend = between(-.52, .52);
        bubble.heading += between(-.8, .8);
      }
      const ease = Math.min(1, bubble.elapsed / .35, (bubble.duration - bubble.elapsed) / .35);
      const step = bubble.radius * bubble.pace * ease * dt;
      let angle = bubble.heading + bubble.bend * dt;
      const edge = bubble.radius + inset;
      let x = bubble.x + Math.cos(angle) * step;
      let y = bubble.y + Math.sin(angle) * step;
      if ((x < edge && x < bubble.x) || (x > width - edge && x > bubble.x)) {
        angle = Math.PI - angle;
        x = bubble.x + Math.cos(angle) * step;
      }
      if ((y < edge && y < bubble.y) || (y > height - edge && y > bubble.y)) {
        angle = -angle;
        y = bubble.y + Math.sin(angle) * step;
      }

      // A frozen target keeps its space. Popped bubbles let their neighbours pass.
      const obstacle = bubbles.find(other => {
        if (other === bubble || other.button.disabled) return false;
        const spacing = bubble.radius + other.radius + gap;
        return (x - other.x) ** 2 + (y - other.y) ** 2 < spacing ** 2;
      });
      if (obstacle) {
        const away = Math.atan2(bubble.y - obstacle.y, bubble.x - obstacle.x);
        bubble.heading = away + between(-.8, .8);
        return;
      }
      bubble.heading = angle;
      bubble.x = x;
      bubble.y = y;
      bubble.button.style.transform = `translate(${(x - bubble.originX).toFixed(2)}px, ${(y - bubble.originY).toFixed(2)}px)`;
    }

    function animate(now) {
      const dt = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, .05);
      lastTime = now;
      for (const bubble of bubbles) advance(bubble, dt);
      frame = requestAnimationFrame(animate);
    }

    function celebrate() {
      if (!enabled() || document.hidden) return;
      const tilt = getComputedStyle(mascot).rotate;
      cheer?.cancel();
      cheer = mascot.animate({rotate:[tilt, '-5deg', '4deg', '0deg'], easing:'ease-in-out'}, 540);
    }

    function sync() {
      cancelAnimationFrame(frame);
      lastTime = null;
      const moving = enabled();
      const label = moving ? 'Jeda gerak' : 'Mulai gerak';
      control.innerHTML = `${moving ? pauseIcon : icon('play')}<span>${label}</span>`;
      control.title = label;
      control.hidden = ctx.done;
      const visibleMotion = moving && ctx.alive && !document.hidden;
      if (visibleMotion && !ctx.done) {
        mascotFloat.play();
        frame = requestAnimationFrame(animate);
      } else {
        mascotFloat.pause();
      }
      if (cheer && cheer.playState !== 'finished') {
        if (visibleMotion) cheer.play();
        else cheer.pause();
      }
    }

    const observer = new ResizeObserver(measure);
    observer.observe(board);
    observer.observe(bubbles[0].button);
    control.addEventListener('click', () => {motionChoice = !enabled(); sync();}, options);
    reduced.addEventListener('change', () => {motionChoice = null; sync();}, options);
    document.addEventListener('visibilitychange', sync, options);
    ctx.onDestroy = () => {
      cancelAnimationFrame(frame);
      mascotFloat.cancel();
      cheer?.cancel();
      observer.disconnect();
      events.abort();
    };
    measure();
    sync();
    return {sync, celebrate, measure};
  }

  function play(ctx) {
    const {targets, decoys, ordered, memory} = missions[ctx.index];
    const groupSize = 3;
    const sequence = memory ? [...shuffled(targets.slice(0, groupSize)), ...shuffled(targets.slice(groupSize))] : targets;
    const items = shuffled([...sequence, ...decoys]);
    const slots = view.querySelectorAll('.kibo-slot');
    const counter = view.querySelector('#kibo-count');
    const speech = view.querySelector('.kibo-speech strong');
    const sample = view.querySelector('.kibo-sample');
    const panel = view.querySelector('.kibo-memory');
    const recall = view.querySelector('#kibo-recall');
    const collected = [];
    let groupStart = 0;

    ctx.draw(items.map((item, i) => `<button type="button" class="bubble" data-act="${i}" aria-label="Gelembung ${label(item)} ${i + 1}">
      <span class="kibo-glass" aria-hidden="true"><span class="kibo-glint"></span>${gem(item)}</span><span class="kibo-splash" aria-hidden="true"></span>
    </button>`).join(''));
    const motion = startMotion(ctx);

    function showTarget() {
      const step = collected.length;
      counter.textContent = `${step} / ${sequence.length}`;
      slots.forEach((slot, i) => {
        slot.classList.toggle('filled', i < step);
        slot.classList.toggle('current', ordered && i === step);
      });
      if (step === sequence.length) {
        sample.innerHTML = icon('check');
        speech.textContent = 'Berhasil!';
        if (recall) recall.hidden = true;
        return;
      }
      if (memory) {
        sample.textContent = `${step - groupStart + 1}`;
        speech.textContent = `Langkah ${step - groupStart + 1} dari ${groupSize}`;
        ctx.mission(`${speech.textContent}. Ketuk gelembung sesuai pola yang kamu ingat.`);
      } else {
        const target = sequence[step];
        sample.innerHTML = gem(target);
        speech.textContent = `Cari ${label(target)}!`;
        ctx.mission(ordered ? `Ikuti urutan. Langkah ${step + 1} dari ${sequence.length}. ${speech.textContent}` : `Pecahkan ${sequence.length - step} gelembung berbentuk ${label(target)}.`);
      }
    }

    function study(message, focus, kind = 'info') {
      while (collected.length > groupStart) {
        const button = collected.pop();
        button.disabled = false;
        button.classList.remove('popped');
      }
      motion.measure();
      showTarget();
      ctx.body.inert = true;
      panel.hidden = false;
      recall.hidden = true;
      sample.innerHTML = icon('flag');
      speech.textContent = 'Ingat urutannya!';
      const trio = sequence.slice(groupStart, groupStart + groupSize);
      panel.querySelector('h2').textContent = `Ingat pola ${1 + groupStart / groupSize} dari 2`;
      panel.querySelector('ol').innerHTML = trio.map((item, i) => `<li><b aria-hidden="true">${i + 1}</b>${gem(item)}<span>${label(item)}</span></li>`).join('');
      ctx.mission(`Hafalkan dari kiri ke kanan: ${trio.map(label).join(', ')}. Tekan Aku siap, lalu pecahkan ketiganya dari ingatan.`);
      ctx.note(message, kind);
      if (focus) panel.querySelector('button').focus();
    }

    if (memory) {
      study('Ingat tiga gelembung dari kiri ke kanan. Polanya akan disembunyikan saat kamu siap.', false);
      panel.querySelector('button').onclick = event => {
        panel.hidden = true;
        ctx.body.inert = false;
        recall.hidden = false;
        showTarget();
        ctx.note('Pecahkan tiga gelembung dari ingatan. Kalau keliru, coba lagi pola ini.');
        if (event.detail === 0) ctx.body.querySelector('button:not(:disabled)').focus({preventScroll:true});
      };
      recall.onclick = () => study('Pelajari lagi pola ini, lalu mulai dari bentuk pertama.', true);
    } else {
      showTarget();
      ctx.note(ordered ? 'Ikuti urutan dari kiri ke kanan. Cincin ungu menunjukkan langkahmu.' :
        ctx.index === 0 ? 'Ketuk gelembung yang bentuknya sama dengan contoh KIBO.' : 'Cocokkan bentuk dan warnanya dengan contoh KIBO.');
    }
    showMissionTop();

    ctx.click((value, button, event) => {
      if (ctx.body.inert) return;
      const target = sequence[collected.length];
      const keyboard = event.detail === 0;
      if (items[Number(value)] !== target) {
        if (memory) {
          study('Hampir! Lihat lagi urutannya, lalu coba pola ini sekali lagi.', true, 'retry');
        } else {
          ctx.note(`Itu ${label(items[Number(value)])}. Sekarang cari ${label(target)}.`, 'retry');
          button.classList.remove('kibo-wrong');
          void button.offsetWidth;
          button.classList.add('kibo-wrong');
        }
        return;
      }
      button.classList.add('popped');
      button.disabled = true;
      collected.push(button);
      motion.celebrate();
      if (collected.length === sequence.length) {
        showTarget();
        ctx.complete(memory ? 'Kedua pola berhasil! KIBO bangga padamu!' : 'Semua gelembung yang diminta KIBO sudah ditemukan!');
        motion.sync();
        const next = view.querySelector('#next-round');
        if (keyboard) next.focus({preventScroll:true});
        if (next.getBoundingClientRect().bottom > window.innerHeight) next.scrollIntoView({block:'nearest'});
        return;
      }
      playWorldSound('kibo');
      if (memory && collected.length === groupSize) {
        groupStart = collected.length;
        study('Pola pertama berhasil! Sekarang hafalkan tiga gelembung berikutnya.', true);
        return;
      }
      showTarget();
      ctx.note(memory ? `Tepat! Ingat bentuk ke-${collected.length - groupStart + 1}.` : `Benar! Sekarang cari ${label(sequence[collected.length])}.`, 'match');
      if (keyboard) {
        const remaining = [...ctx.body.querySelectorAll('.bubble:not(:disabled)')];
        (remaining.find(other => Number(other.dataset.act) > Number(value)) || remaining[0])?.focus({preventScroll:true});
      }
    });
  }

  function result(back) {
    showMissionTop();
    return `${toolbar(back, false)}
      <section class="finish kibo-finish">
        <div class="kibo-result-card">
          <div class="kibo-prizes" aria-hidden="true">${gem('star')}${gem('heart')}${gem('triangle')}</div>
          <img src="assets/kibo.webp" alt="KIBO" class="kibo-winner" draggable="false">
          <h1 tabindex="-1">${missions.length} misi selesai!</h1>
          <p>Kamu berhasil mencocokkan bentuk dan warna, mengikuti urutan, dan mengingat dua pola bersama KIBO.</p>
          <div class="kibo-win-actions"><button id="again" class="kibo-next" type="button">${icon('reset')} Main lagi</button><a class="kibo-other" href="${back}">${icon('grid')} Pilih game lain</a></div>
        </div>
      </section>`;
  }

  window.DKActivities.bubbles = Object.assign(play, {screen, result, roundCount:missions.length, leave() {
    motionChoice = null;
    fullscreen.leave();
  }});
})();
