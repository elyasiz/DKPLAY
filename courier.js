'use strict';
(function courierGame() {
  const {icon} = window.DK;
  const {fullscreen} = window.DKGame;
  const stops = [
    {place:'Perpustakaan', label:'BUKU', symbol:'book', task:'Salin kata pada label. Setiap huruf yang tepat membuat TOBI maju.'},
    {place:'Sekolah', label:'PENSIL', symbol:'grade', task:'Sekarang ada enam huruf. Ketik nama benda untuk paket sekolah.'},
    {place:'Lapangan', label:'BOLA MERAH', symbol:'flag', task:'Ketik dua kata pada label. Sisipkan satu spasi di antaranya.'},
    {place:'Toko Buku', label:'RAK BUKU 12', symbol:'box', task:'Tulis dua kata dan nomor raknya. Periksa urutan kedua angkanya.'},
    {place:'Rumah JENO', label:'Jl. Melati No. 24, Blok B', symbol:'home', exactCase:true, task:'Salin alamat rumah JENO persis seperti contoh. Perhatikan huruf besar, titik, koma, dan spasi.'}
  ];

  const englishLabels=['BOOK','PENCIL','RED BALL','BOOK SHELF 12','24 Lily St., Block B'];
  function delivery(index){
    const stop=stops[index];
    return window.DKLanguage.current==='en'?{...stop,label:englishLabels[index]}:stop;
  }

  function nav(back, playing) {
    return `<nav class="kd-nav" aria-label="Kontrol permainan">
      <a href="${back}">${icon('grid')} Koleksi game</a><div>
      ${playing ? `<button id="restart" type="button" aria-label="Ulangi misi" title="Ulangi misi">${icon('reset')}<span>Ulangi</span></button>` : ''}
      ${fullscreen.button('kd-fullscreen','kd-theater')}</div></nav>`;
  }

  function van() {
    return `<div class="kd-route" aria-hidden="true"><div class="kd-van">
      <i class="kd-shadow"></i><i class="kd-cargo"></i><img src="assets/tobi.webp" alt="" draggable="false">
      <i class="kd-tray"></i><i class="kd-scooter"></i><i class="kd-light"></i>
      <i class="kd-wheel kd-wheel-back"></i><i class="kd-wheel kd-wheel-front"></i>
    </div></div>`;
  }

  function paper(label, guideKeys) {
    const words = label.split(' ').map(word => `<span class="kd-word">${[...word].map(char => `<span data-char>${char}</span>`).join('')}</span>`);
    return `<div class="kd-parcel"><div class="kd-slip">
      <div class="kd-paper-head"><span>Contoh label</span><span class="kd-postage" aria-hidden="true"><i></i>${icon('star')}</span></div>
      <strong id="kd-example" class="kd-example${label.length > 15 ? ' kd-long' : ''}"><span class="sr-only">${label}</span><span aria-hidden="true">${words.join('<span class="kd-space" data-char> </span>')}</span></strong>
      <div class="kd-paper-foot"><span class="kd-barcode" aria-hidden="true"></span>
        ${guideKeys ? '<span class="kd-tip">Tombol berikutnya <kbd></kbd></span>' : ''}
      </div><span class="kd-stamped" hidden>Terkirim</span>
    </div></div>`;
  }

  function screen(index, back) {
    const stop = delivery(index);
    const dots = stops.map((_,i) => `<i class="${i < index ? 'kd-done' : i === index ? 'kd-current' : ''}">${i < index ? icon('check') : i + 1}</i>`).join('');
    return `${nav(back,true)}<section class="kd-game" aria-labelledby="game-heading">
      <header class="kd-street" data-stop="${index+1}">
        <h1 id="game-heading" tabindex="-1">Kurir Keyboard <em>TOBI</em></h1>
        <div class="kd-progress round-progress"><b>Misi ${index+1} dari ${stops.length}</b><span aria-hidden="true">${dots}</span></div>
        <div class="kd-destination"><span>${icon(stop.symbol)} Tujuan</span><b>${stop.place}</b></div>
        ${van()}
      </header>
      <div id="arena" class="arena-keyboard kd-desk">
        <div class="kd-instruction"><span class="kd-instruction-icon" aria-hidden="true">${icon('key')}</span>
          <p id="mission-text"></p><button id="read-mission" type="button" aria-label="Bacakan instruksi" title="Bacakan instruksi" hidden>${icon('volume')}</button></div>
        <div class="kd-counter">${paper(stop.label,index < 2)}
          <form class="kd-write"><label for="parcel-word">Label paketmu</label>
            <input id="parcel-word" type="text" ${stop.exactCase ? '' : 'class="kd-upper"'} maxlength="70" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="${stop.exactCase?'Ketik alamat di sini':'Ketik di sini'}" aria-describedby="kd-example game-feedback">
            <div id="game-feedback" role="status" aria-live="polite" aria-atomic="true"></div>
            <button type="submit" class="kd-action">${icon('box')} Kirim paket</button>
            <button type="button" id="next-round" class="kd-action kd-next" hidden>${icon(index===stops.length-1?'trophy':'flag')} ${index===stops.length-1?'Lihat hasil':'Misi berikutnya'}</button>
          </form>
        </div>
      </div>
    </section>`;
  }

  function retryHint(typed, label, matched) {
    if (!typed) return 'Ketik labelnya dulu, lalu kirim paket.';
    if (matched === label.length) return 'Ada karakter tambahan di akhir. Hapus bagian yang berlebih.';
    const wanted = label[matched];
    const position = matched + 1;
    if (typed[matched] && typed[matched].toUpperCase() === wanted.toUpperCase()) {
      return `Di posisi ${position}, gunakan huruf ${wanted === wanted.toUpperCase() ? 'besar' : 'kecil'} ${wanted}.`;
    }
    const name = {' ':'spasi', '.':'titik', ',':'koma'}[wanted];
    if (name) return `Periksa posisi ${position}. Di sini perlu ${name}.`;
    return `Periksa posisi ${position}. ${/\d/.test(wanted) ? 'Angka' : 'Huruf'} berikutnya ${wanted}.`;
  }

  function courier(ctx) {
    const stop = delivery(ctx.index);
    const board = ctx.body;
    const street = board.closest('.kd-game').querySelector('.kd-street');
    const form = board.querySelector('form');
    const input = form.querySelector('input');
    const chars = [...board.querySelectorAll('[data-char]')];
    const tip = board.querySelector('.kd-tip');
    ctx.mission(stop.task);
    const help = 'Tekan Enter atau pilih Kirim paket.';
    ctx.note(help);

    function paint(typed) {
      let matched = 0;
      while (matched < chars.length && typed[matched] === stop.label[matched]) matched++;
      chars.forEach((char, i) => {
        char.classList.toggle('kd-match', i < matched);
        char.classList.toggle('kd-cursor', i === matched);
        char.classList.toggle('kd-miss', i === matched && i < typed.length);
      });
      if (tip) {
        tip.hidden = matched === chars.length;
        tip.querySelector('kbd').textContent = stop.label[matched] || '';
      }
      street.style.setProperty('--position', (matched / chars.length * 78) + '%');
      return matched;
    }
    function read() {
      return stop.exactCase ? input.value : input.value.trim().toLocaleUpperCase('id');
    }
    input.addEventListener('input', () => {
      if (ctx.done) return;
      // Keep the cursor on the actual in-word space as the child types it.
      const typed = stop.exactCase ? input.value : input.value.trimStart().toLocaleUpperCase('id');
      paint(typed);
      if (input.hasAttribute('aria-invalid')) {
        input.removeAttribute('aria-invalid');
        ctx.note(help);
      }
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (ctx.done || !ctx.alive) return;
      const typed = read();
      const matched = paint(typed);
      if (typed !== stop.label) {
        input.setAttribute('aria-invalid','true');
        ctx.note(retryHint(typed,stop.label,matched), 'retry');
        input.focus();
        return;
      }
      input.value = stop.label;
      ctx.complete(`Paket sampai di ${stop.place}!`);
      input.disabled = true;
      form.querySelector('[type="submit"]').hidden = true;
      board.querySelector('.kd-stamped').hidden = false;
      street.classList.add('kd-arrived');
      street.style.setProperty('--position','100%');
    });
    paint('');
  }

  function result(back) {
    return `${nav(back,false)}<section class="finish kd-finish">
      <div class="kd-finish-town" aria-hidden="true">${van()}</div>
      <div class="kd-award"><h1 tabindex="-1">5 misi selesai!</h1>
        <p>Kelima paket sampai tujuan. Terima kasih sudah membantu TOBI!</p>
        <ul aria-label="Tujuan pengiriman selesai">${stops.map(stop=>`<li>${icon(stop.symbol)}<b>${stop.place}</b></li>`).join('')}</ul>
        <div class="kd-finish-controls"><button type="button" id="again" class="kd-action">${icon('reset')} Main lagi</button><a href="${back}">Pilih game lain</a></div>
      </div></section>`;
  }
  Object.assign(courier, {screen, result, roundCount:stops.length, leave:fullscreen.leave});
  window.DKActivities.keyboard = courier;
})();
