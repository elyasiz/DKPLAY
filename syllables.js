'use strict';
(() => {
  const {icon, tone, speak} = window.DK;
  const {fullscreen, shuffled} = window.DKGame;
  const art = 'assets/kereta-kata/';
  const indonesian = [
    {image:'book', clue:'Buku cerita yang terbuka', parts:['BU','KU'], extras:[]},
    {image:'shoe', clue:'Satu sepatu merah dengan tali', parts:['SE','PA','TU'], extras:[]},
    {image:'coconut', clue:'Buah kelapa dengan daging putih', parts:['KE','LA','PA'], extras:['KA']},
    {image:'train', clue:'Kendaraan yang terdiri dari lokomotif dan gerbong di atas rel', parts:['KE','RE','TA'], extras:['TE','RA'], mystery:true},
    {image:'sun', clue:'Benda bulat keemasan yang menyinari bumi pada siang hari', parts:['MA','TA','HA','RI'], extras:['TI','RA','MU'], mystery:true}
  ];
  const english = [
    {image:'sun',clue:'The sun shining in the sky',parts:['SUN','SHINE'],extras:[]},
    {image:'shoe',clue:'A red sneaker with laces',parts:['SNEAK','ER'],extras:['AR']},
    {image:'book',clue:'An open book of stories',parts:['STO','RY','BOOK'],extras:['BOAT']},
    {image:'coconut',clue:'A fruit with a hairy shell and white flesh',parts:['CO','CO','NUT'],extras:['CA','NET'],mystery:true},
    {image:'train',clue:'The engine that pulls a train',parts:['LO','CO','MO','TIVE'],extras:['TO','CA','TILE'],mystery:true}
  ];
  const tickets=()=>window.DKLanguage.current==='en'?english:indonesian;
  const paints = ['coral','jade','gold','blue','violet','lime','berry'];
  const word = mission => mission.parts.join('').toLowerCase();

  function toolbar(back, playing) {
    return `<nav class="rs-nav" aria-label="Kontrol permainan">
      <a class="rs-back" href="${back}">${icon('grid')} Koleksi game</a>
      <div class="rs-tools">${playing ? '<button type="button" class="rs-tool" id="restart" aria-label="Ulangi misi" title="Ulangi misi">'+icon('reset')+'<span>Ulangi</span></button>' : ''}
        ${fullscreen.button('rs-tool','rs-theater')}</div></nav>`;
  }

  function routeMap(index) {
    return `<div class="round-progress rs-progress"><b>Misi ${index+1} dari ${indonesian.length}</b>
      <ol class="rs-stops" aria-hidden="true">${tickets().map((_,i) =>
        `<li data-stop="${i<index?'done':i===index?'here':'later'}">${i<index?icon('check'):''}</li>`).join('')}</ol></div>`;
  }

  function engine() {
    return `<div class="rs-engine" role="img" aria-label="JENO mengemudikan lokomotif">
      <span class="rs-steam" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="rs-window"><img class="rs-driver" src="assets/jeno.webp" alt="" draggable="false"></span>
      <img class="rs-loco" src="${art}locomotive.webp" alt="" draggable="false"></div>`;
  }

  function carriage(label) {
    return `<span class="rs-car" aria-hidden="true">
      <img src="${art}coach.webp" alt="" draggable="false"><b class="rs-letter">${label}</b></span>`;
  }

  function ticket(mission) {
    return `<section class="rs-ticket" aria-label="Petunjuk kata">
      <img class="rs-clue-image" src="${art+mission.image}.webp" alt="${mission.clue}" draggable="false">
      <div class="rs-ticket-copy"><span class="rs-ticket-label">${mission.mystery?'Tiket misteri':'Tiket kata'}</span>
        <h2><span id="mission-text"${mission.mystery?' hidden':''}></span>${mission.mystery?'<span class="rs-riddle">Apa ini?</span>':''}</h2>
        <div class="rs-clue-tools">
          ${mission.mystery?'<button class="rs-reveal" type="button" data-act="hint" aria-expanded="false" aria-controls="mission-text">Lihat kata</button>':''}
          <button type="button" id="read-mission" class="rs-listen" aria-label="Dengarkan kata" title="Dengarkan kata" hidden>${icon('volume')}<span>Dengar</span></button>
        </div></div></section>`;
  }

  function screen(index,back) {
    const mission=tickets()[index];
    return `${toolbar(back,true)}<section class="rs-game" aria-labelledby="game-heading">
      <header class="rs-marquee"><h1 id="game-heading" tabindex="-1">${window.DKLanguage.current==='en'?'Syllable <em>Train</em>':'Kereta <em>Suku Kata</em>'}</h1>${routeMap(index)}</header>
      <div id="arena" class="arena-syllables rs-arena">
        <div class="rs-scene"><div class="rs-panorama" aria-hidden="true"></div>${ticket(mission)}
          <div class="rs-signal" role="img" aria-label="Sinyal merah, kereta berhenti"><span><i></i><i></i></span></div>
          <div class="rs-track" aria-hidden="true"></div>
          <div class="rs-formation" role="group" aria-label="Rangkaian kereta, baca dari kiri ke kanan" style="--cars:${mission.parts.length}">
            ${engine()}${mission.parts.map((_,i)=>
              `<button type="button" class="rs-slot" data-act="undo" data-slot="${i}" aria-label="Gerbong ${i+1} kosong" disabled>${carriage(i+1)}</button>`).join('')}
          </div>
        </div>
        <div class="rs-platform"><div class="rs-instruction"><h2 id="rs-choose">Pilih gerbong</h2>
          <p id="game-feedback" role="status" aria-live="polite" aria-atomic="true"></p></div>
          <div class="rs-bank" role="group" aria-labelledby="rs-choose"></div>
          <div class="rs-actions"><button type="button" class="rs-action" data-act="check" disabled>${icon('check')} Periksa kata</button>
            <button type="button" class="rs-action rs-next" id="next-round" hidden>${index===indonesian.length-1?'Lihat hasil':'Misi berikutnya'}</button></div>
        </div>
      </div></section>`;
  }

  function arrange(mission) {
    const tiles=shuffled([...mission.parts,...mission.extras].map((text,id)=>({text,id})));
    const inAnswer=tiles.filter(tile=>tile.id<mission.parts.length);
    if (inAnswer.every((tile,i)=>tile.text===mission.parts[i])) {
      const first=tiles.indexOf(inAnswer[0]), last=tiles.indexOf(inAnswer[inAnswer.length-1]);
      [tiles[first],tiles[last]]=[tiles[last],tiles[first]];
    }
    return tiles.map((tile,i)=>({...tile,paint:paints[i%paints.length]}));
  }

  function syllables(ctx) {
    const mission=tickets()[ctx.index];
    const order=arrange(mission);
    const cars=new Map(order.map(tile=>[tile.id,tile]));
    const line=Array(mission.parts.length).fill(null);
    const view=ctx.body, bank=view.querySelector('.rs-bank'), check=view.querySelector('[data-act="check"]');
    const slots=[...view.querySelectorAll('.rs-slot')];
    const hint=view.querySelector('[data-act="hint"]');
    let wrongSlot=-1;
    bank.innerHTML=order.map(tile=>
      `<button type="button" class="rs-choice" data-act="add" data-i="${tile.id}" data-paint="${tile.paint}" aria-label="Pasang suku kata ${tile.text}">
        ${carriage(tile.text)}<span class="rs-picked" aria-hidden="true">${icon('check')}</span></button>`).join('');
    const choices=[...bank.querySelectorAll('.rs-choice')];
    ctx.mission(word(mission));
    ctx.note(mission.mystery?'Tebak gambarnya, lalu susun suku katanya.':'Lihat kata di tiket. Ketuk suku kata pertamanya.');

    function showWord(show) {
      ctx.todo.hidden=!show;
      const riddle=view.querySelector('.rs-riddle');
      if (riddle) riddle.hidden=show;
      if (hint) {
        hint.setAttribute('aria-expanded',String(show));
        hint.textContent=show?'Tutup kata':'Lihat kata';
      }
    }

    function update() {
      const next=line.indexOf(null);
      slots.forEach((slot,i)=>{
        const tile=cars.get(line[i]);
        slot.disabled=ctx.done||!tile;
        slot.dataset.filled=String(Boolean(tile));
        slot.dataset.next=String(i===next);
        slot.dataset.error=String(i===wrongSlot);
        slot.dataset.paint=tile?.paint||'empty';
        slot.querySelector('.rs-letter').textContent=tile?tile.text:i+1;
        slot.setAttribute('aria-label',tile?
          (ctx.done?`Gerbong ${i+1}, ${tile.text}`:`Lepas ${tile.text} dari gerbong ${i+1}`):`Gerbong ${i+1} kosong`);
      });
      choices.forEach(choice=>{
        const used=line.includes(Number(choice.dataset.i));
        choice.dataset.used=String(used);
        choice.disabled=ctx.done||used||next===-1;
      });
      check.disabled=ctx.done||next!==-1;
    }
    update();

    ctx.click((action,button,event)=>{
      if (action==='hint') {
        showWord(ctx.todo.hidden);
        return;
      }
      if (action==='check') {
        if (line.includes(null)) return;
        wrongSlot=line.findIndex((id,i)=>cars.get(id).text!==mission.parts[i]);
        if (wrongSlot>=0) {
          update();
          ctx.note(`Gerbong ke-${wrongSlot+1} belum cocok. Ketuk gerbong itu untuk menggantinya.`,'retry');
          if (event.detail===0) slots[wrongSlot].focus({preventScroll:true});
          return;
        }
        showWord(true);
        if (hint) hint.hidden=true;
        view.classList.add('rs-depart');
        view.querySelector('.rs-signal').setAttribute('aria-label','Sinyal hijau, kereta berangkat');
        ctx.complete(`${mission.parts.join(' · ')} berbunyi ${word(mission)}. Kereta berangkat!`);
        check.hidden=true;
        update();
        speak(word(mission));
        return;
      }
      wrongSlot=-1;
      if (action==='add') {
        const id=Number(button.dataset.i), next=line.indexOf(null);
        if (next<0||line.includes(id)) return;
        line[next]=id;
        tone();
        update();
        ctx.note(line.includes(null)?`${cars.get(id).text} terpasang. Pilih suku kata berikutnya.`:'Rangkaian lengkap. Yuk, periksa katanya!');
        if (event.detail===0) (choices.find(choice=>!choice.disabled)||check).focus({preventScroll:true});
      } else if (action==='undo') {
        const i=Number(button.dataset.slot), id=line[i];
        if (id===null) return;
        line[i]=null;
        update();
        ctx.note(`Gerbong ke-${i+1} kosong. Pilih suku kata penggantinya.`);
        if (event.detail===0) choices.find(choice=>Number(choice.dataset.i)===id).focus({preventScroll:true});
      }
    });
  }

  function result(back) {
    return `${toolbar(back,false)}<section class="finish rs-finish">
      <div class="rs-finale"><div class="rs-panorama" aria-hidden="true"></div>${engine()}<div class="rs-track" aria-hidden="true"></div></div>
      <div class="rs-album"><h1 tabindex="-1">5 misi selesai!</h1>
        <p>Lima tiket kata terkumpul. Yuk, baca lagi bersama JENO!</p>
        <ul class="rs-souvenirs" aria-label="Lima tiket kata">${tickets().map(m=>
          `<li><img src="${art+m.image}.webp" alt="" draggable="false"><b>${m.parts.join('·')}</b></li>`).join('')}</ul>
        <div class="rs-replay"><button type="button" id="again" class="rs-action">${icon('reset')} Main lagi</button>
          <a class="rs-tool" href="${back}">${icon('grid')} Pilih game lain</a></div>
      </div></section>`;
  }

  Object.assign(syllables,{screen,result,roundCount:indonesian.length,leave:fullscreen.leave});
  window.DKActivities.syllables=syllables;
})();
