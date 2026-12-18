'use strict';
(function sortingFactory(){
  const {icon,tone}=window.DK,{motionReduced,fullscreen}=window.DKGame;
  const art='assets/digi-sorter/';
  const colors={blue:'Biru',red:'Merah',yellow:'Kuning'};
  const forms={circle:'Lingkaran',square:'Persegi',triangle:'Segitiga'};
  // The full shift includes each color and shape pairing once.
  const parcels=[['red','square'],['blue','circle'],['yellow','triangle'],['red','triangle'],['blue','square'],['yellow','circle'],['blue','triangle'],['red','circle'],['yellow','square']];
  const shifts=[
    {name:'Paket biru',quantity:5,rules:[{kind:'color',color:'blue'}],task:'Kirim semua paket biru ke kotak A. Paket lainnya masuk ke B.'},
    {name:'Dua petunjuk',quantity:6,rules:[{kind:'both',color:'red',form:'square',op:'and'}],task:'Kotak A khusus untuk persegi merah. Warna dan bentuknya harus sama-sama cocok. Sisanya masuk ke B.'},
    {name:'Salah satu cocok',quantity:7,rules:[{kind:'logic',color:'yellow',form:'triangle',op:'or'}],task:'Kirim paket ke A jika warnanya kuning ATAU bentuknya segitiga. Paket dengan salah satu ciri itu sudah boleh masuk. Sisanya ke B.'},
    {name:'Tiga jalur',quantity:8,night:true,rules:[{kind:'color',color:'blue'},{kind:'form',form:'circle'}],task:'Dahulukan paket biru ke A. Dari paket yang tersisa, kirim lingkaran ke B. Semua paket lain ke C.'},
    {name:'Lembur bintang',quantity:9,night:true,rules:[{kind:'logic',color:'blue',form:'triangle',op:'and'},{kind:'logic',color:'blue',form:'circle',op:'or'}],task:'Ke A hanya segitiga biru. Dari sisanya, kirim paket biru ATAU lingkaran ke B. Masukkan semua paket lain ke C.'}
  ];
  const letters=['A','B','C'];
  const describe=([color,form])=>`${forms[form].toLowerCase()} ${colors[color].toLowerCase()}`;
  function matches(rule,[color,form]){
    if(rule.kind==='color')return rule.color===color;
    if(rule.kind==='form')return rule.form===form;
    return rule.op==='or'?rule.color===color||rule.form===form:rule.color===color&&rule.form===form;
  }
  function route(rules,parcel){
    const i=rules.findIndex(rule=>matches(rule,parcel));
    return i<0?rules.length:i;
  }
  function pack(parcel){
    const [color,form]=parcel;
    return `<span class="ds-pack ds-${color}" aria-hidden="true"><i class="ds-shape ds-${form}"></i><b>${colors[color]}</b></span>`;
  }
  function nav(back,restart){
    return `<nav class="ds-nav" aria-label="Kontrol permainan"><a href="${back}">${icon('grid')} Koleksi game</a><div>${restart?`<button id="restart" type="button" aria-label="Ulangi misi" title="Ulangi misi">${icon('reset')}<span>Ulangi</span></button>`:''}${fullscreen.button('ds-full','ds-theater')}</div></nav>`;
  }
  function positions(count){return count===2?[48,77]:[39,62,85];}
  function floor(shift){
    const bins=positions(shift.rules.length+1).map((x,i)=>`<div class="ds-bin" style="--x:${x}%" data-bin="${i}"><img src="${art+letters[i].toLowerCase()}.webp" alt=""><span class="ds-load" aria-hidden="true"></span><b aria-label="Kotak ${letters[i]}">${letters[i]}</b><span class="ds-count" aria-label="Jumlah paket di kotak ${letters[i]}">0</span></div>`).join('');
    return `<div class="ds-floor${shift.night?' ds-night':''}"><div class="ds-shift">${icon('box')}${shift.name}</div><button type="button" class="ds-floor-stop" data-act="stop" hidden>Hentikan</button>
      <div class="ds-belt" aria-hidden="true"></div><img class="ds-host" src="assets/digi.webp" alt="DIGI mengawasi mesin sortir" draggable="false"><img class="ds-machine" src="${art}machine.webp" alt="" draggable="false"><div class="ds-waiting" aria-hidden="true">${pack(parcels[0])}</div><div class="ds-transit" aria-hidden="true"></div>${bins}</div>`;
  }
  function select(i,key,label,options){
    return `<label class="ds-field"><span>${label}</span><select data-rule="${i}" data-key="${key}" aria-label="${label} untuk kotak ${letters[i]}"><option value="">Pilih</option>${Object.entries(options).map(([v,name])=>`<option value="${v}">${name}</option>`).join('')}</select></label>`;
  }
  function recipe(rule,i){
    const color=rule.kind!=='form'?select(i,'color','Warna',colors):'';
    const form=rule.kind!=='color'?select(i,'form','Bentuk',forms):'';
    const gate=rule.kind==='both'?'<b class="ds-and">DAN</b>':rule.kind==='logic'?select(i,'op','Logika',{and:'DAN',or:'ATAU'}):'';
    return `<fieldset class="ds-rule"><legend><b class="ds-letter ds-bin-${i}">${letters[i]}</b>${i?'Lalu periksa sisanya':'Periksa dulu'}</legend><div class="ds-fields">${color}${gate}${form}</div></fieldset>`;
  }
  function screen(index,back){
    const shift=shifts[index];
    const progress=shifts.map((_,n)=>`<i class="${n<index?'ds-finished':n===index?'ds-current':''}">${n<index?icon('check'):n+1}</i>`).join('');
    return `${nav(back,true)}<section class="ds-game" aria-labelledby="game-heading"><header class="ds-head"><div><h1 id="game-heading" tabindex="-1">Pabrik Sortir <em>DIGI</em></h1><div class="ds-brief"><p id="mission-text"></p><button id="read-mission" type="button" aria-label="Bacakan instruksi" title="Bacakan instruksi" hidden>${icon('volume')}</button></div></div><div class="ds-progress round-progress"><b>Misi ${index+1} dari 5</b><span aria-hidden="true">${progress}</span></div></header>
    <div id="arena" class="ds-arena">${floor(shift)}<div class="ds-panel">
    <div class="ds-queue"><h2>Antrean paket</h2><ol>${parcels.slice(0,shift.quantity).map(p=>`<li aria-label="${describe(p)}" title="${describe(p)}">${pack(p)}</li>`).join('')}</ol></div>
    <div class="ds-console"><h2>Atur mesin</h2><div class="ds-rules">${shift.rules.map(recipe).join('')}<div class="ds-rest"><b class="ds-letter ds-bin-${shift.rules.length}">${letters[shift.rules.length]}</b> Semua sisanya</div></div></div>
    <div class="ds-footer"><div id="game-feedback" role="status" aria-live="polite"></div><div class="ds-actions"><button type="button" class="ds-run" data-act="test">${icon('play')} Jalankan mesin</button><button id="next-round" type="button" class="ds-next" hidden>${icon(index===4?'trophy':'flag')} ${index===4?'Lihat hasil':'Misi berikutnya'}</button></div></div></div></div></section>`;
  }
  function sorter(ctx){
    const shift=shifts[ctx.index],arena=ctx.body,rules=shift.rules.map(r=>({kind:r.kind,op:r.kind==='both'?'and':''}));
    const floorEl=arena.querySelector('.ds-floor'),transit=floorEl.querySelector('.ds-transit'),bins=[...floorEl.querySelectorAll('.ds-bin')];
    const queue=[...arena.querySelectorAll('.ds-queue li')],inputs=[...arena.querySelectorAll('select')],run=arena.querySelector('.ds-run');
    const normalRun=`${icon('play')} Jalankan mesin`;
    let running=false,take=0,follow=false;
    ctx.mission(shift.task);
    function lock(){
      inputs.forEach(input=>{input.disabled=running||ctx.done;});run.disabled=ctx.done;run.innerHTML=running?'<span class="ds-stop-icon" aria-hidden="true"></span> Hentikan':normalRun;
      floorEl.classList.toggle('ds-running',running);
      floorEl.querySelector('.ds-floor-stop').hidden=!running;
    }
    function clearRun(){
      floorEl.classList.remove('ds-tested');
      transit.replaceChildren();queue.forEach(li=>li.className='');bins.forEach(bin=>{bin.querySelector('.ds-count').textContent='0';bin.querySelector('.ds-load').replaceChildren();bin.classList.remove('ds-received','ds-wrong');});
    }
    function stop(){
      take++;running=false;clearRun();lock();ctx.note('Mesin berhenti. Kamu bisa mengubah aturan atau mencobanya lagi.');
    }
    function send(i,generation){
      if(!ctx.alive||take!==generation)return;
      if(i===shift.quantity){
        running=false;ctx.complete(`${shift.quantity} paket sampai di kotak yang tepat. Giliran kerja DIGI selesai!`);lock();
        if(follow)arena.querySelector('.ds-footer').scrollIntoView({block:'nearest'});
        return;
      }
      const parcel=parcels[i],got=route(rules,parcel),wanted=route(shift.rules,parcel);
      const delay=motionReduced()?240:630;
      queue[i].className='ds-active';bins.forEach(bin=>bin.classList.remove('ds-received'));
      transit.innerHTML=`<div class="ds-flying" style="--dest:${positions(bins.length)[got]}%;--travel:${delay}ms">${pack(parcel)}</div>`;
      ctx.later(()=>{
        if(take!==generation)return;
        transit.replaceChildren();
        const bin=bins[got],n=bin.querySelector('.ds-count');n.textContent=String(Number(n.textContent)+1);
        const load=bin.querySelector('.ds-load'),token=document.createElement('i');
        token.className=`ds-shape ds-${parcel[0]} ds-${parcel[1]}`;load.append(token);
        if(got!==wanted){
          running=false;queue[i].className='ds-error';bin.classList.add('ds-wrong');lock();
          ctx.note(`Paket ${describe(parcel)} masuk kotak ${letters[got]}. Seharusnya ke ${letters[wanted]}. Coba ubah aturan mesin.`,'retry');
          if(follow)arena.querySelector('.ds-footer').scrollIntoView({block:'nearest'});
          return;
        }
        bin.classList.add('ds-received');queue[i].className='ds-sorted';ctx.later(()=>send(i+1,generation),motionReduced()?30:90);
      },delay);
    }
    arena.addEventListener('change',e=>{
      const input=e.target.closest('select[data-rule]');if(!input||running||ctx.done)return;
      rules[Number(input.dataset.rule)][input.dataset.key]=input.value;
      clearRun();ctx.note(inputs.every(el=>el.value)?'Aturan siap. Jalankan mesin untuk mengujinya.':'Lengkapi aturan di panel mesin.');
    });
    ctx.click(action=>{
      if(action==='stop'&&running){stop();run.focus();return;}
      if(action!=='test')return;
      if(running){stop();return;}
      const empty=inputs.find(el=>!el.value);
      if(empty){ctx.note(`Pilih ${empty.getAttribute('aria-label').toLowerCase()} terlebih dahulu.`,'retry');empty.focus();return;}
      running=true;clearRun();floorEl.classList.add('ds-tested');lock();ctx.note('Mesin berjalan. Perhatikan kotak tujuan setiap paket.');
      const rect=floorEl.getBoundingClientRect();follow=rect.bottom<innerHeight*.48||rect.top>innerHeight*.7;
      if(follow)floorEl.scrollIntoView({block:'center'});
      send(0,++take);
    });
    ctx.note('Pilih aturan, lalu jalankan mesin.');
    const head=arena.previousElementSibling;if(ctx.index>0&&head.getBoundingClientRect().top<0)head.scrollIntoView({block:'start'});
  }
  function result(back){
    return `${nav(back,false)}<section class="finish ds-finish"><div class="ds-final-art"><img src="assets/digi.webp" alt="DIGI"><img src="${art}machine.webp" alt=""></div><div class="ds-award"><h1 tabindex="-1">5 misi selesai!</h1><p>Semua paket tersortir. Kamu sudah mengajari mesin DIGI mengikuti aturan warna, bentuk, dan urutan!</p><div class="ds-actions"><button id="again" class="ds-run" type="button">${icon('reset')} Main lagi</button><a href="${back}" class="ds-next">${icon('grid')} Pilih game lain</a></div></div></section>`;
  }
  Object.assign(sorter,{screen,result,roundCount:shifts.length,leave:fullscreen.leave});window.DKActivities.sorter=sorter;
})();
