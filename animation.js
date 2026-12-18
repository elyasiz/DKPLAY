'use strict';
(function animationStudio(){
  const {icon,tone}=window.DK;
  const {fullscreen}=window.DKGame;
  const poses={ready:'Siap',crouch:'Jongkok',fly:'Melayang',land:'Mendarat',bow:'Hormat'};
  const beats={320:'Cepat',600:'Sedang',1000:'Lama'};
  const jump=['crouch','fly','land'];
  const scripts=[
    {name:'Lompatan pertama',order:['ready','fly','land'],task:'Susun Siap, Melayang, lalu Mendarat. Putar film untuk melihat lompatan JENO.'},
    {name:'Ancang-ancang',order:['ready',...jump],task:'Mulai dari Siap. Sebelum Melayang, JENO perlu Jongkok untuk mengambil ancang-ancang. Akhiri dengan Mendarat.'},
    {name:'Tahan di udara',order:['ready',...jump],timing:{1:320,2:1000},task:'Susun lompatan lengkap dari Siap sampai Mendarat. Atur Jongkok menjadi Cepat dan Melayang menjadi Lama.'},
    {name:'Dua lompatan',order:[...jump,...jump],timing:{1:320,4:1000},night:true,task:'Ulangi Jongkok, Melayang, dan Mendarat dua kali. Buat Melayang pertama Cepat dan Melayang kedua Lama.'},
    {name:'Pertunjukan bintang',order:['ready',...jump,...jump,'bow'],timing:{2:1000,5:320,7:1000},night:true,task:'Awali dengan Siap, lakukan dua lompatan lengkap, lalu Hormat. Buat Melayang pertama Lama, Melayang kedua Cepat, dan Hormat Lama.'}
  ];
  const sprite=key=>`assets/studio-jeno/${key}.webp`;
  function nav(back,playing){
    return `<nav class="ja-nav" aria-label="Kontrol permainan"><a href="${back}">${icon('grid')} Koleksi game</a><div>
      ${playing?`<button type="button" id="restart" aria-label="Ulangi misi" title="Ulangi misi">${icon('reset')}<span>Ulangi</span></button>`:''}
      ${fullscreen.button('ja-full','ja-theater')}</div></nav>`;
  }
  function stage(script,final=false){
    return `<div class="ja-proscenium"><div class="ja-stage${script.night?' ja-night':''}">
      <div class="ja-valance" aria-hidden="true"></div><i class="ja-curtain ja-left" aria-hidden="true"></i><i class="ja-curtain ja-right" aria-hidden="true"></i>
      <div class="ja-floor-shadow" aria-hidden="true"></div>
      <div class="ja-player" aria-hidden="true"><img src="${sprite(final?'bow':'ready')}" alt="" draggable="false"></div>
      </div><div class="ja-stage-caption">${icon('play')}<span class="ja-caption">${script.name}</span>${final?'':'<button type="button" class="ja-stage-stop" hidden>Hentikan</button>'}</div></div>`;
  }
  function progress(index){
    return `<div class="ja-progress round-progress"><b>Misi ${index+1} dari ${scripts.length}</b><span aria-hidden="true">${scripts.map((_,i)=>`<i class="${i===index?'ja-now':i<index?'ja-done':''}">${i<index?icon('check'):i+1}</i>`).join('')}</span></div>`;
  }
  function screen(index,back){
    const script=scripts[index],count=script.order.length;
    const bank=['fly','land','ready','bow','crouch'].filter(pose=>script.order.includes(pose));
    const frames=script.order.map((_,i)=>`<div class="ja-frame">
      <button type="button" class="ja-slot" data-act="select" data-slot="${i}" aria-pressed="${i===0}">
        <span class="ja-number">${i+1}</span><span class="ja-thumb"></span><b class="ja-slot-name"></b>
      </button>${script.timing?`<select data-speed="${i}" aria-label="Tempo gambar ${i+1}" disabled>${Object.entries(beats).map(([ms,name])=>`<option value="${ms}"${ms==='600'?' selected':''}>${name}</option>`).join('')}</select>`:''}</div>`).join('');
    return `${nav(back,true)}<section class="ja-game" aria-labelledby="game-heading"><header class="ja-header">
      <div class="ja-intro">${progress(index)}<h1 id="game-heading" tabindex="-1">Studio Animasi <em>JENO</em></h1>
      <div class="ja-brief"><p id="mission-text"></p><button type="button" id="read-mission" aria-label="Bacakan instruksi" title="Bacakan instruksi" hidden>${icon('volume')}</button></div></div>
      ${stage(script)}</header><div id="arena" class="ja-arena">
      <section class="ja-palette"><h2>Pilih pose</h2><div class="ja-bank">${bank.map(key=>`<button type="button" class="ja-card" data-act="add" data-pose="${key}" aria-label="Pasang pose ${poses[key]}"><span><img src="${sprite(key)}" alt="" draggable="false"></span><b>${poses[key]}</b></button>`).join('')}</div></section>
      <section class="ja-editor"><div class="ja-line"><h2>Pita film</h2><span class="ja-fill-count">0 / ${count}</span><button type="button" class="ja-delete" data-act="remove" disabled>${icon('close')} Hapus pose</button></div>
      <div class="ja-strip" style="--frames:${count};--phone-cols:${count>4?Math.ceil(count/2):count}">${frames}</div></section>
      <div class="ja-footer"><div id="game-feedback" role="status" aria-live="polite" aria-atomic="true"></div><div class="ja-controls">
        <button type="button" class="ja-play" id="ja-play" disabled>${icon('play')} Putar film</button>
        <button type="button" class="ja-next" id="next-round" hidden>${icon(index===scripts.length-1?'trophy':'flag')} ${index===scripts.length-1?'Lihat hasil':'Misi berikutnya'}</button></div></div>
      </div></section>`;
  }
  function animation(ctx){
    const script=scripts[ctx.index];
    const frames=script.order.map(()=>({pose:null,ms:600}));
    const arena=ctx.body, game=arena.closest('.ja-game'),stageEl=game.querySelector('.ja-stage');
    const actor=stageEl.querySelector('img'),caption=game.querySelector('.ja-caption');
    const stageStop=game.querySelector('.ja-stage-stop');
    const strip=[...arena.querySelectorAll('.ja-frame')],cards=[...arena.querySelectorAll('.ja-card')];
    const play=arena.querySelector('#ja-play'),remove=arena.querySelector('[data-act="remove"]');
    const playContents=`${icon('play')} Putar film`,stopContents=`<span class="ja-stop-icon" aria-hidden="true"></span> Hentikan`;
    const count=frames.length;
    let cursor=0,playing=false,take=0,followStage=false;
    ctx.mission(script.task);

    function paint(){
      const filled=frames.filter(f=>f.pose).length;
      const locked=playing||ctx.done;
      cards.forEach(b=>{b.disabled=locked;});
      strip.forEach((el,i)=>{
        const f=frames[i],button=el.querySelector('.ja-slot'),thumb=el.querySelector('.ja-thumb');
        button.disabled=locked;
        button.setAttribute('aria-pressed',String(!locked && cursor===i));
        button.setAttribute('aria-label',`Gambar ${i+1}, ${f.pose?poses[f.pose]:'kosong'}. Pilih untuk mengedit.`);
        if(thumb.dataset.pose!==(f.pose||'')){
          thumb.dataset.pose=f.pose||'';
          thumb.innerHTML=f.pose?`<img src="${sprite(f.pose)}" alt="" draggable="false">`:'<span aria-hidden="true">+</span>';
        }
        el.querySelector('.ja-slot-name').textContent=f.pose?poses[f.pose]:'Kosong';
        const select=el.querySelector('select');
        if(select){select.disabled=locked||!f.pose;select.value=String(f.ms);}
      });
      arena.querySelector('.ja-fill-count').textContent=`${filled} / ${count}`;
      remove.disabled=locked||!frames[cursor].pose;
      play.disabled=!playing && filled!==count;
      play.innerHTML=playing?stopContents:ctx.done?`${icon('play')} Putar ulang`:playContents;
      game.classList.toggle('ja-running',playing);
      stageStop.hidden=!playing;
    }
    function showPose(pose,i,moving=false){
      const key=pose||'ready';
      if(actor.dataset.pose!==key){actor.src=sprite(key);actor.dataset.pose=key;}
      stageEl.dataset.pose=key;
      stageEl.style.setProperty('--actor-x',(moving?25+50*i/(count-1):50)+'%');
    }
    function hint(){
      if(frames.every(f=>f.pose))return 'Pita sudah penuh. Putar film atau pilih gambar untuk mengeditnya.';
      return `Pilih pose untuk gambar ${cursor+1}.`;
    }
    function validate(){
      for(let i=0;i<count;i++){
        if(frames[i].pose!==script.order[i])return {i,text:`Di gambar ${i+1}, JENO perlu ${poses[script.order[i]]}. Pilih pose itu untuk menggantinya.`};
      }
      for(const [at,ms] of Object.entries(script.timing||{})){
        const i=Number(at);
        if(frames[i].ms!==ms)return {i,text:`Ubah tempo ${poses[frames[i].pose]} pada gambar ${i+1} menjadi ${beats[ms]}.`};
      }
      return null;
    }
    function finishPlayback(){
      playing=false;
      strip.forEach(el=>el.classList.remove('ja-on-air'));
      if(followStage)arena.querySelector('.ja-footer').scrollIntoView({block:'nearest'});
      if(ctx.done){caption.textContent=script.name;paint();ctx.note('Film selesai diputar.','success');return;}
      const error=validate();
      if(error){
        cursor=error.i;
        caption.textContent=script.name;
        showPose(frames[cursor].pose,cursor);
        paint();
        ctx.note(error.text,'retry');
      }else{
        caption.textContent='Film selesai';
        ctx.complete(`Film “${script.name}” selesai. Gerakan JENO sudah sesuai arahan!`);
        paint();
      }
    }
    function playFrame(i,generation){
      if(generation!==take||!ctx.alive)return;
      if(i===count){finishPlayback();return;}
      const frame=frames[i];
      strip.forEach((el,n)=>el.classList.toggle('ja-on-air',n===i));
      caption.textContent=`Gambar ${i+1} / ${count} · ${poses[frame.pose]}`;
      showPose(frame.pose,i,true);
      ctx.later(()=>playFrame(i+1,generation),frame.ms);
    }
    stageStop.addEventListener('click',()=>play.click());
    play.addEventListener('click',()=>{
      if(!ctx.alive)return;
      if(playing){
        take++;playing=false;
        strip.forEach(el=>el.classList.remove('ja-on-air'));
        showPose(frames[cursor].pose,cursor);
        caption.textContent=script.name;paint();ctx.note('Pemutaran dihentikan.');
        if(followStage || document.activeElement===stageStop)play.focus();
        return;
      }
      if(frames.some(f=>!f.pose))return;
      const stageBox=stageEl.getBoundingClientRect();
      followStage=stageBox.top<0 || stageBox.bottom>innerHeight;
      playing=true;paint();ctx.note('Film sedang diputar.');playFrame(0,++take);
      if(followStage)stageEl.parentElement.scrollIntoView({block:'center'});
    });
    ctx.click((action,button)=>{
      if(playing)return;
      if(action==='select'){
        cursor=Number(button.dataset.slot);showPose(frames[cursor].pose,cursor);
        ctx.note(`Gambar ${cursor+1} dipilih. Ketuk pose untuk mengisinya.`);paint();return;
      }
      if(action==='remove'){frames[cursor]={pose:null,ms:600};showPose(null,cursor);}
      if(action==='add'){
        const key=button.dataset.pose;
        frames[cursor].pose=key;showPose(key,cursor);
        const after=frames.findIndex((frame,i)=>i>cursor&&!frame.pose);
        const empty=after>=0?after:frames.findIndex(frame=>!frame.pose);
        if(empty>=0)cursor=empty;
        tone();
      }
      paint();ctx.note(hint());
    });
    arena.addEventListener('change',event=>{
      const select=event.target.closest('select[data-speed]');
      if(!select||playing||ctx.done)return;
      const i=Number(select.dataset.speed),ms=Number(select.value);
      if(!frames[i].pose||!beats[ms])return;
      frames[i].ms=ms;cursor=i;paint();ctx.note(`Tempo gambar ${i+1} sekarang ${beats[ms]}.`);
    });
    paint();ctx.note(hint());
    if(ctx.index>0 && game.getBoundingClientRect().top<0)game.scrollIntoView({block:'start'});
  }
  function result(back){
    return `${nav(back,false)}<section class="finish ja-finish">${stage(scripts[scripts.length-1],true)}
      <div class="ja-award"><h1 tabindex="-1">5 misi selesai!</h1><p>JENO memberi hormat. Kamu sudah menyutradarai lima film pendek!</p>
      <div class="ja-end"><button type="button" id="again" class="ja-play">${icon('reset')} Main lagi</button><a href="${back}">${icon('grid')} Pilih game lain</a></div></div></section>`;
  }
  Object.assign(animation,{screen,result,roundCount:scripts.length,leave:fullscreen.leave});
  window.DKActivities.animation=animation;
})();
