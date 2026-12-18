(function setupShapes() {
  'use strict';
  const {icon, tone} = window.DK;
  const {fullscreen, motionReduced} = window.DKGame;
  const models = window.DKJenoModels;
  const names = {rect:'persegi panjang', square:'persegi', circle:'lingkaran', triangle:'segitiga'};
  const sizes = {small:'Kecil', medium:'Sedang', large:'Besar'};
  const stageNames = {core:'Inti', panels:'Panel surya', antenna:'Antena'};
  const tipDirections = ['atas','kanan','bawah','kiri'];
  const directions = {rect:2, triangle:4};
  const view = document.getElementById('game-view');
  const asset = (model, layer) => `assets/jeno-workshop/${model.id}-${layer}.webp`;
  const objectName = model => model.name[0].toLowerCase() + model.name.slice(1);
  const pieceIcon = kind => `<span class="jeno-token token-${kind}" aria-hidden="true"></span>`;

  function orientation(kind, turn) {
    if (kind === 'triangle') return `ujung ke ${tipDirections[turn % 4]}`;
    if (kind === 'rect') return turn % 2 ? 'tegak' : 'mendatar';
    return '';
  }

  function slotDescription(part) {
    if (!part.size) return `${part.label}, ${names[part.kind]}`;
    return [part.label, `${names[part.kind]} ${sizes[part.size].toLowerCase()}`, orientation(part.kind,part.turn)].filter(Boolean).join(', ');
  }

  function header(back, hasRound) {
    const title = 'Bengkel Bentuk <span>JENO</span>';
    return `<header class="jeno-header">
      <div class="jeno-breadcrumb game-breadcrumb"><a href="${back}">${icon('grid')} Koleksi game</a></div>
      ${hasRound ? `<h1 id="game-heading" tabindex="-1">${title}</h1>` : `<div class="jeno-title">${title}</div>`}
      <div class="jeno-tools">${hasRound ? `<button class="jeno-tool" id="restart" type="button" title="Ulangi misi">${icon('reset')}<span>Ulangi</span></button>` : ''}
        ${fullscreen.button('jeno-tool jeno-expand','jeno-theater')}</div>
    </header>`;
  }

  function slot(model, part, index) {
    const image = asset(model, `p${index}`);
    const box = `left:${part.x/6}%;top:${part.y/3.6}%;width:${part.w/6}%;height:${part.h/3.6}%`;
    return `<button type="button" class="jeno-slot" data-act="slot" data-slot="${index}" style="${box}" aria-label="${slotDescription(part)}" title="${part.label}">
      <img src="${image}" alt="" draggable="false">
      ${part.stage ? '<span class="jeno-slot-lock" aria-hidden="true"></span>' : ''}
    </button>`;
  }

  function choice(kind, count) {
    return `<button class="jeno-piece" type="button" data-act="pick" data-kind="${kind}" draggable="true" aria-pressed="false">
      ${pieceIcon(kind)}<span class="jeno-piece-name">${names[kind]}</span><span class="jeno-quantity" aria-hidden="true">×${count}</span>
    </button>`;
  }

  function sizePicker(model) {
    return `<div class="jeno-size-picker" role="group" aria-labelledby="jeno-tray-title">
      <h2 id="jeno-tray-title">Ukuran keping</h2>
      <div>${model.sizes.map(size => `<button type="button" data-act="size" data-size="${size}" aria-pressed="false">${sizes[size]}</button>`).join('')}</div>
    </div>`;
  }

  function stageBar(model) {
    if (!model.stages) return '';
    return `<ol class="jeno-stages" aria-label="Urutan perakitan">${model.stages.map((stage, i) =>
      `<li data-stage="${stage}"><span class="jeno-stage-mark" aria-hidden="true">${i + 1}</span>${stageNames[stage]}</li>`).join('')}</ol>`;
  }

  function screen(index, back) {
    const model = models[index];
    const object = objectName(model);
    const kinds = [...new Set(model.parts.map(part => part.kind))];
    const pegs = model.parts.map(() => '<i></i>').join('');
    return `${header(back, true)}
      <section aria-labelledby="game-heading">
        <p class="sr-only" id="mission-text"></p>
        <div id="arena" class="arena-shapes jeno-workshop${model.sizes ? ' jeno-challenge' : ''}" data-vehicle="${model.id}">
          <div class="jeno-room">
            <div class="jeno-guide">
              <div class="jeno-reference">
                <strong>Contoh ${object}</strong>
                <img src="${asset(model, 'complete')}" alt="${model.name} yang sudah dirakit" draggable="false">
              </div>
              <div class="jeno-actor"><img class="jeno-mascot" src="assets/jeno.webp" alt="JENO" draggable="false"></div>
            </div>
            <div class="jeno-mat">
              <div class="jeno-mat-head">
                <div class="jeno-round round-progress">${icon('flag')}<b>Misi ${index + 1} dari ${models.length}</b></div>
                ${stageBar(model)}
                <div class="jeno-meter"><span>Terpasang</span><strong id="jeno-count">0 / ${model.parts.length}</strong><span class="jeno-pegs" aria-hidden="true">${pegs}</span></div>
              </div>
              <div class="jeno-model-area">
                <div class="jeno-model" role="group" aria-label="Tempat kepingan ${object}">
                  <img class="jeno-frame" src="${asset(model, 'frame')}" alt="" draggable="false">
                  ${model.parts.map((part, i) => slot(model, part, i)).join('')}
                </div>
              </div>
            </div>
          </div>
          <div class="jeno-tray" role="group" aria-label="Kepingan bentuk">
            ${model.sizes ? sizePicker(model) : `<h2 id="jeno-tray-title">${icon('shape')} Kepingan bentuk</h2>`}
            <div class="jeno-choices">${kinds.map(k => choice(k, model.parts.filter(p => p.kind === k).length)).join('')}</div>
            ${model.sizes ? `<div class="jeno-turn-control">
              <button class="jeno-turn-button" type="button" data-act="turn" aria-keyshortcuts="R" title="Putar ke kanan, atau tekan R" disabled><span aria-hidden="true">↻</span> Putar 90°</button>
              <span class="jeno-direction"></span>
            </div><span class="sr-only">Gunakan Tab untuk memilih tempat. Tekan R untuk memutar keping.</span>` : ''}
          </div>
        </div>
        <div class="jeno-statusbar">
          <div class="jeno-status"><span class="jeno-status-icon" aria-hidden="true"><i class="jeno-hand">${icon('mouse')}</i><i class="jeno-ok">${icon('check')}</i><i class="jeno-again">${icon('reset')}</i></span>
            <p id="game-feedback" role="status" aria-live="polite" aria-atomic="true"></p>
            <button class="jeno-tool jeno-voice" type="button" id="read-mission" title="Bacakan instruksi" aria-label="Bacakan instruksi" hidden>${icon('volume')}</button>
          </div>
          <button class="jeno-primary" id="next-round" type="button" hidden>${index === models.length - 1 ? 'Lihat hasil' : 'Misi berikutnya'}</button>
        </div>
      </section>`;
  }

  function showTop() {
    if (fullscreen.active()) view.scrollTop = 0;
    else if (view.getBoundingClientRect().top < 0) view.scrollIntoView({block:'start', behavior:'instant'});
  }

  function play(ctx) {
    const model = models[ctx.index];
    const filled = new Set();
    const slots = [...ctx.body.querySelectorAll('[data-slot]')];
    const choices = [...ctx.body.querySelectorAll('[data-act="pick"]')];
    const sizeButtons = [...ctx.body.querySelectorAll('[data-size]')];
    const turnButton = ctx.body.querySelector('[data-act="turn"]');
    const directionLabel = ctx.body.querySelector('.jeno-direction');
    const stageSteps = [...ctx.body.querySelectorAll('[data-stage]')];
    const pegs = [...ctx.body.querySelectorAll('.jeno-pegs i')];
    const counter = ctx.body.querySelector('#jeno-count');
    const mascot = ctx.body.querySelector('.jeno-mascot');
    let size = model.sizes?.[0], stage = model.stages?.[0];
    let selected = null, turn = 0, cheering = null;
    let dragging = null, overSlot = null, touch = null, ghost = null, suppressClick = null;

    const instructions = model.sizes
      ? 'Pilih ukuran dan bentuk. Putar keping agar arahnya pas, lalu ketuk tempatnya atau seret kepingnya.'
      : 'Ketuk keping lalu tempat yang cocok, atau seret kepingnya.';
    const firstStep = stage ? ' Mulai dari inti satelit.' : '';
    ctx.mission(`Rakit ${objectName(model)} seperti contoh JENO. ${instructions}${firstStep}`);
    ctx.note(instructions + firstStep);
    showTop();

    function remaining(kind, optionsSize = size) {
      return model.parts.filter((part,i) => !filled.has(i) && part.size === optionsSize && (!kind || part.kind === kind)).length;
    }

    function currentPiece() {
      return selected ? {kind:selected, size, turn} : null;
    }

    function updateStage() {
      if (!model.stages) return;
      stage = model.stages.find(s => model.parts.some((part,i) => part.stage === s && !filled.has(i)));
      stageSteps.forEach((step,i) => {
        const complete = !stage || i < model.stages.indexOf(stage);
        step.classList.toggle('complete', complete);
        if (step.dataset.stage === stage) step.setAttribute('aria-current','step');
        else step.removeAttribute('aria-current');
        step.querySelector('.jeno-stage-mark').textContent = complete ? '✓' : String(i+1);
      });
    }

    function updateToken(button, kind) {
      const token = button.querySelector('.jeno-token');
      const sample = model.parts.find(p => p.kind === kind && p.size === size);
      if (sample) {
        const longest = Math.max(...model.parts.filter(p => p.kind === kind).map(p => Math.max(p.w,p.h)));
        const scale = 94 / longest;
        const sideways = sample.turn % 2;
        token.style.setProperty('--tw', `${scale * (sideways ? sample.h : sample.w)}%`);
        token.style.setProperty('--th', `${scale * (sideways ? sample.w : sample.h)}%`);
      } else {
        token.style.removeProperty('--tw');
        token.style.removeProperty('--th');
      }
      token.style.rotate = `${kind === selected ? turn * 90 : 0}deg`;
    }

    function updateChoices() {
      for (const button of sizeButtons) {
        const bucket = button.dataset.size;
        const count = remaining(null,bucket);
        button.disabled = count === 0;
        button.setAttribute('aria-pressed', String(bucket === size));
        button.setAttribute('aria-label', `${sizes[bucket]}, ${count} keping tersisa`);
      }
      if (turnButton) {
        turnButton.disabled = !directions[selected];
        const direction = orientation(selected,turn);
        directionLabel.textContent = direction;
        turnButton.setAttribute('aria-label', direction ? `Putar 90 derajat ke kanan, sekarang ${direction}` : 'Putar 90 derajat ke kanan');
      }
      for (const button of choices) {
        const kind = button.dataset.kind;
        const count = remaining(kind);
        const name = size ? `${names[kind]} ${sizes[size].toLowerCase()}` : names[kind];
        button.setAttribute('aria-pressed', String(kind === selected));
        button.setAttribute('aria-label', `${name}, ${count} keping tersisa`);
        button.disabled = count === 0;
        button.draggable = count > 0;
        if (model.sizes) updateToken(button,kind);
        const quantity = button.querySelector('.jeno-quantity');
        if (count) quantity.textContent = `x${count}`;
        else if (model.sizes && !model.parts.some(p => p.kind === kind && p.size === size)) quantity.textContent = '0';
        else quantity.innerHTML = icon('check');
      }
      slots.forEach((button,i) => {
        const part = model.parts[i];
        const locked = !filled.has(i) && part.stage !== stage;
        button.classList.toggle('locked', locked);
        button.classList.toggle('matching', !model.sizes && !filled.has(i) && part.kind === selected);
        const inactive = locked || filled.has(i);
        button.tabIndex = inactive ? -1 : 0;
        if (inactive) button.setAttribute('aria-disabled','true');
        else button.removeAttribute('aria-disabled');
        const state = filled.has(i) ? ', sudah terpasang' : locked ? `, terkunci sampai tahap ${stageNames[part.stage]}` : '';
        button.setAttribute('aria-label', slotDescription(part) + state);
      });
    }

    function describeSelection() {
      if (!model.sizes) return ctx.note(`Cari tempat berbentuk ${names[selected]} pada ${objectName(model)}.`);
      if (!selected) return ctx.note(`Ukuran ${sizes[size].toLowerCase()}. Pilih keping yang cocok dengan gambar.`);
      const direction = orientation(selected,turn);
      ctx.note(`Keping ${names[selected]} ${sizes[size].toLowerCase()}${direction ? `, ${direction}` : ''}. Ketuk tempatnya.`);
    }

    function select(kind) {
      if (!remaining(kind)) return;
      if (selected !== kind) turn = 0;
      selected = kind;
      updateChoices();
      describeSelection();
    }

    function rotate() {
      if (!directions[selected] || !model.sizes || ctx.done) return;
      turn = (turn + 1) % 4;
      updateChoices();
      describeSelection();
    }

    function cheer() {
      if (motionReduced()) return;
      const tilt = getComputedStyle(mascot).rotate;
      cheering?.cancel();
      cheering = mascot.animate({rotate:[tilt,'-4deg','3deg','0deg'],easing:'ease-in-out'}, 440);
    }

    function place(button, piece, keyboard = false) {
      const index = Number(button.dataset.slot);
      const part = model.parts[index];
      if (ctx.done || filled.has(index)) return;
      if (part.stage !== stage) {
        ctx.note(`Bagian ini untuk tahap ${stageNames[part.stage]}. Selesaikan ${stageNames[stage].toLowerCase()} dulu.`, 'retry');
        return;
      }
      if (!piece) {
        ctx.note(model.sizes ? 'Pilih ukuran dan keping dari baki lebih dulu.' : `Untuk ${part.label}, pilih ${names[part.kind]} dari baki.`);
        if (keyboard) (sizeButtons.find(b=>!b.disabled) || choices.find(b=>b.dataset.kind===part.kind))?.focus({preventScroll:true});
        return;
      }
      const kind = piece.kind;
      let retry;
      if (kind !== part.kind) retry = model.sizes ? 'Lihat garis tepinya. Coba bentuk lain.' : `Untuk ${part.label}, cari keping berbentuk ${names[part.kind]}.`;
      else if (piece.size !== part.size) retry = 'Bentuknya cocok. Bandingkan lagi ukuran keping dan tempatnya.';
      else if (model.sizes && directions[kind] && piece.turn % directions[kind] !== part.turn % directions[kind]) retry = 'Ukuran dan bentuknya cocok. Putar keping sampai arahnya pas.';
      if (retry) {
        ctx.note(retry,'retry');
        if (!motionReduced()) button.animate({translate:['0','-3px','3px','0'],easing:'ease-in-out'},260);
        return;
      }
      const previousStage = stage;
      filled.add(index);
      selected = null;
      turn = 0;
      button.classList.add('fitted');
      pegs[filled.size - 1].classList.add('filled');
      counter.textContent = `${filled.size} / ${model.parts.length}`;
      updateStage();
      if (model.sizes && !remaining(null)) size = model.sizes.find(s=>remaining(null,s)) || size;
      updateChoices();
      cheer();
      if (filled.size === model.parts.length) {
        ctx.body.classList.add('built');
        ctx.complete(model.sizes ? `${model.name} selesai dirakit. Siap menjelajah!` : `${model.name}mu sudah lengkap. Siap berangkat!`);
        const next = view.querySelector('#next-round');
        if (keyboard) next.focus({preventScroll:true});
        if (next.getBoundingClientRect().bottom > window.innerHeight) next.scrollIntoView({block:'nearest'});
      } else {
        tone();
        ctx.note(previousStage !== stage ? `${stageNames[previousStage]} sudah lengkap. Sekarang rakit ${stageNames[stage].toLowerCase()}.` : `Pas! Keping ${names[kind]} jadi ${part.label}.`, 'match');
        if (keyboard) (sizeButtons.find(b=>b.dataset.size===size) || choices.find(b=>!b.disabled))?.focus({preventScroll:true});
      }
    }

    function activate(action, button, keyboard) {
      if (ctx.done || button.disabled) return;
      if (action === 'pick') {
        select(button.dataset.kind);
        if (keyboard) slots.find(b => model.sizes ? b.tabIndex === 0 : b.classList.contains('matching'))?.focus({preventScroll:true});
      } else if (action === 'slot') place(button, currentPiece(), keyboard);
      else if (action === 'size') {
        size = button.dataset.size;
        if (selected && !remaining(selected)) {selected = null; turn = 0;}
        updateChoices();
        describeSelection();
      } else if (action === 'turn') rotate();
    }

    ctx.click((action,button,event) => {
      if (button === suppressClick && event.detail !== 0) {suppressClick = null; return;}
      activate(action,button,event.detail === 0);
    });

    if (model.sizes) ctx.body.addEventListener('keydown', event => {
      if (event.key.toLowerCase() === 'r' && !event.ctrlKey && !event.altKey && !event.metaKey && !event.repeat) {
        event.preventDefault();
        rotate();
      }
    });

    function dropTarget(element) {
      const button = element?.closest?.('[data-slot]');
      return button && ctx.body.contains(button) && !filled.has(Number(button.dataset.slot)) ? button : null;
    }

    function markDrop(button) {
      if (button === overSlot) return;
      overSlot?.classList.remove('drag-over');
      overSlot = button;
      overSlot?.classList.add('drag-over');
    }

    function clearDrag() {
      dragging = null;
      touch = null;
      ghost?.remove();
      ghost = null;
      markDrop(null);
    }

    ctx.body.addEventListener('dragstart', event => {
      const button = event.target.closest('[data-kind]');
      if (!button || button.disabled || ctx.done || touch) {event.preventDefault(); return;}
      select(button.dataset.kind);
      dragging = currentPiece();
      event.dataTransfer.setData('text/plain', dragging.kind);
      event.dataTransfer.effectAllowed = 'copy';
    });
    ctx.body.addEventListener('dragover', event => {
      if (!dragging) return;
      const target = dropTarget(event.target);
      markDrop(target);
      if (target) {event.preventDefault(); event.dataTransfer.dropEffect = 'copy';}
    });
    ctx.body.addEventListener('dragleave', event => {
      if (overSlot && !overSlot.contains(event.relatedTarget)) markDrop(null);
    });
    ctx.body.addEventListener('drop', event => {
      const target = dropTarget(event.target);
      if (target && dragging) {event.preventDefault(); place(target, dragging);}
      clearDrag();
    });
    ctx.body.addEventListener('dragend', clearDrag);

    // Touch and pen use the same targets as mouse dragging, with tap-to-place available on every device.
    ctx.body.addEventListener('pointerdown', event => {
      suppressClick = null;
      const button = event.target.closest('[data-act]');
      if (event.pointerType === 'mouse' || !event.isPrimary || !button || button.disabled || ctx.done) return;
      touch = {button, id:event.pointerId, x:event.clientX, y:event.clientY};
      button.setPointerCapture(event.pointerId);
    });
    ctx.body.addEventListener('pointermove', event => {
      if (!touch || event.pointerId !== touch.id) return;
      if (!ghost) {
        if (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) < 8) return;
        if (touch.button.dataset.act !== 'pick') {
          suppressClick = touch.button;
          clearDrag();
          return;
        }
        select(touch.button.dataset.kind);
        dragging = currentPiece();
        ghost = touch.button.querySelector('.jeno-token').cloneNode(true);
        ghost.classList.add('jeno-ghost');
        view.append(ghost);
      }
      ghost.style.left = `${event.clientX}px`;
      ghost.style.top = `${event.clientY}px`;
      markDrop(dropTarget(document.elementFromPoint(event.clientX,event.clientY)));
    });
    ctx.body.addEventListener('pointerup', event => {
      if (!touch || event.pointerId !== touch.id) return;
      suppressClick = touch.button;
      if (ghost) {
        const target = dropTarget(document.elementFromPoint(event.clientX,event.clientY));
        if (target) place(target, dragging);
      } else activate(touch.button.dataset.act,touch.button,false);
      clearDrag();
    });
    ctx.body.addEventListener('pointercancel', event => {if (touch?.id === event.pointerId) clearDrag();});
    ctx.body.addEventListener('lostpointercapture', event => {if (touch?.id === event.pointerId) clearDrag();});
    ctx.onDestroy = () => {clearDrag(); cheering?.cancel();};
    updateStage();
    updateChoices();
  }

  function result(back) {
    showTop();
    return `${header(back, false)}
      <section class="finish jeno-finish">
        <div class="jeno-finish-card">
          <div class="jeno-finish-head"><img src="assets/jeno.webp" alt="JENO"><div><h1 tabindex="-1">${models.length} misi selesai!</h1><p>Semua kendaraan berhasil kamu rakit bersama JENO.</p></div></div>
          <div class="jeno-collection">${models.map(m => `<figure><img src="${asset(m,'complete')}" alt=""><figcaption>${m.name}</figcaption></figure>`).join('')}</div>
          <div class="jeno-finish-actions"><button id="again" class="jeno-primary" type="button">${icon('reset')} Main lagi</button><a class="jeno-tool" href="${back}">${icon('grid')} Pilih game lain</a></div>
        </div>
      </section>`;
  }

  window.DKActivities.shapes = Object.assign(play, {screen, result, roundCount:models.length, leave:fullscreen.leave});
})();
