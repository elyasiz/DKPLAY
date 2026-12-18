'use strict';
(function bridgeGame(){
  const {icon,tone}=window.DK;
  const {fullscreen,motionReduced}=window.DKGame;
  const art='assets/kibo-bridge/';
  const maps=[
    {name:'Kebun Jeruk',spans:[5],stock:[2,4,3],task:'Gabungkan dua balok agar mobil buah bisa melewati sungai selebar 5 petak.'},
    {name:'Tepian Mangga',spans:[9],stock:[2,5,4,3],perSpan:3,task:'Bangun jembatan sepanjang 9 petak. Kali ini KIBO perlu tepat 3 balok.'},
    {name:'Pulau Jambu',spans:[5,6],stock:[3,4,2,6],task:'Ada tiang di tengah sungai! Isi 5 petak sampai tiang, lalu 6 petak lagi sampai ke kios.'},
    {name:'Lembah Senja',spans:[7,8],stock:[4,2,5,6,3,5],perSpan:2,dusk:true,task:'Buat dua bagian jembatan sepanjang 7 dan 8 petak. Gunakan tepat 2 balok untuk setiap bagian.'},
    {name:'Pasar Bintang',spans:[6,7,8],stock:[2,5,3,4,6,3,2,7],perSpan:2,dusk:true,task:'Bangun tiga bagian sepanjang 6, 7, dan 8 petak. Pasangkan 2 balok untuk setiap bagian. Persediaannya dipakai bersama!'}
  ];
  const sum=values=>values.reduce((a,b)=>a+b,0);
  function nav(back,restart){
    return `<nav class="kb-nav" aria-label="Kontrol permainan"><a href="${back}">${icon('grid')} Koleksi game</a><div>${restart?`<button type="button" id="restart" aria-label="Ulangi misi" title="Ulangi misi">${icon('reset')}<span>Ulangi</span></button>`:''}${fullscreen.button('kb-full','kb-theater')}</div></nav>`;
  }
  function landscape(map,finished=false){
    const total=sum(map.spans);
    let end=0;
    const parts=map.spans.map((length,i)=>{
      const left=end/total*100;end+=length;
      return `<div class="kb-span" style="left:${left}%;width:${length/total*100}%;--cells:${length}"><div class="kb-grid"></div><div class="kb-planks">${finished?`<span class="kb-built" style="width:100%;--units:${length}"></span>`:''}</div><span class="kb-distance">${length} petak</span></div>`;
    }).join('');
    let cells=0;
    const piers=map.spans.slice(0,-1).map(n=>{cells+=n;return `<i class="kb-pier" style="left:${cells/total*100}%" aria-hidden="true"></i>`;}).join('');
    return `<div class="kb-scene${map.dusk?' kb-dusk':''}${finished?' kb-arrived':''}">
      <div class="kb-sign">${icon('flag')}<span>${map.name}</span></div>
      <img class="kb-stall" src="${art}stall.webp" alt="" draggable="false">
      <div class="kb-crossing">${piers}${parts}</div>
      <div class="kb-crew"><img class="kb-friend" src="assets/kibo.webp" alt="KIBO melayang menemani mobil buah" draggable="false"><img class="kb-truck" src="${art}truck.webp" alt="Mobil pengantar buah" draggable="false"></div>
    </div>`;
  }
  function screen(index,back){
    const map=maps[index],total=sum(map.spans);
    const steps=maps.map((_,n)=>`<i class="${n===index?'kb-current':n<index?'kb-done':''}">${n<index?icon('check'):n+1}</i>`).join('');
    const sections=map.spans.map((n,i)=>`<button class="kb-tab" type="button" data-act="section" data-s="${i}" aria-pressed="${i===0}">Bagian ${i+1}<b>0 / ${n}</b></button>`).join('');
    const stock=map.stock.map((n,j)=>`<button class="kb-block" type="button" data-act="add" data-j="${j}" aria-label="Pasang balok ${n} petak"><span class="kb-sample" style="--units:${n}"></span><strong>${n} <small>petak</small></strong></button>`).join('');
    return `${nav(back,true)}<section class="kb-game" aria-labelledby="game-heading"><header class="kb-head"><div class="kb-title"><h1 id="game-heading" tabindex="-1">Jembatan untuk <em>KIBO</em></h1><div class="kb-brief"><p id="mission-text"></p><button id="read-mission" type="button" aria-label="Bacakan instruksi" title="Bacakan instruksi" hidden>${icon('volume')}</button></div></div><div class="kb-progress round-progress"><b>Misi ${index+1} dari ${maps.length}</b><span aria-hidden="true">${steps}</span></div></header>
    <div id="arena" class="kb-arena">${landscape(map)}
      <div class="kb-panel"><div class="kb-ruler"><span>${icon('shape')} Panjang jembatan</span><b class="kb-length">0 / ${total} petak</b></div>
      ${map.spans.length>1?`<div class="kb-tabs" role="group" aria-label="Pilih bagian yang akan dibangun">${sections}</div>`:''}
      <div class="kb-bank-head"><h2>Pilih balok</h2><button type="button" class="kb-undo" data-act="undo" disabled>${icon('reset')} Lepas terakhir</button></div>
      <div class="kb-bank" style="--stock:${map.stock.length}">${stock}</div>
      <div class="kb-footer"><div id="game-feedback" role="status" aria-live="polite" aria-atomic="true"></div><div class="kb-actions"><button type="button" class="kb-primary" data-act="test">${icon('play')} Uji jembatan</button><button id="next-round" type="button" class="kb-next" hidden>${icon(index===maps.length-1?'trophy':'flag')} ${index===maps.length-1?'Lihat hasil':'Misi berikutnya'}</button></div></div></div></div></section>`;
  }
  function bridge(ctx){
    const map=maps[ctx.index],arena=ctx.body,scene=arena.querySelector('.kb-scene');
    const sections=map.spans.map(()=>[]),history=[];
    const amounts=()=>sections.map(list=>sum(list.map(j=>map.stock[j])));
    const tabs=[...arena.querySelectorAll('.kb-tab')],spans=[...arena.querySelectorAll('.kb-span')];
    const cards=[...arena.querySelectorAll('.kb-block')],undo=arena.querySelector('.kb-undo'),test=arena.querySelector('[data-act=test]');
    let active=0,crossing=false;
    ctx.mission(map.task);
    function paint(){
      const lengths=amounts(),locked=crossing||ctx.done;
      arena.querySelector('.kb-length').textContent=`${sum(lengths)} / ${sum(map.spans)} petak`;
      cards.forEach((button,j)=>{const used=history.includes(j);button.disabled=locked||used;button.classList.toggle('kb-used',used);});
      spans.forEach((span,i)=>{
        const length=map.spans[i];
        span.classList.toggle('kb-selected',i===active&&!locked);span.classList.toggle('kb-filled',lengths[i]===length);
        const deck=span.querySelector('.kb-planks');
        const beam=(j)=>`<button type="button" class="kb-built" style="width:${map.stock[j]/length*100}%;--units:${map.stock[j]}" data-act="remove" data-piece="${j}" aria-label="Lepas balok ${map.stock[j]} petak dari bagian ${i+1}" ${locked?'disabled':''}><b>${map.stock[j]}</b></button>`;
        deck.innerHTML=sections[i].map(beam).join('');
        if(tabs[i]){
          tabs[i].disabled=locked;tabs[i].setAttribute('aria-pressed',String(i===active));tabs[i].classList.toggle('kb-filled',lengths[i]===length);
          tabs[i].querySelector('b').textContent=`${lengths[i]} / ${length}`;
        }
      });
      undo.disabled=locked||!history.length;test.disabled=locked;
    }
    function hint(){
      const lengths=amounts();
      const remaining=map.spans[active]-lengths[active];
      if(lengths.every((n,i)=>n===map.spans[i]))return 'Jembatan tersambung! Tekan Uji jembatan untuk mengantar buah.';
      const prefix=sections.length>1?`Bagian ${active+1}`:'Jembatan';
      return remaining?`${prefix} masih perlu ${remaining} petak.`:'Pilih bagian yang belum terisi.';
    }
    function add(j){
      const section=sections[active],left=map.spans[active]-amounts()[active],n=map.stock[j];
      if(history.includes(j))return;
      if(n>left){ctx.note(left?`Balok ${n} terlalu panjang. Di sini tersisa ${left} petak.`:'Bagian ini sudah penuh. Pilih bagian lain atau lepas satu balok.','retry');return;}
      if(map.perSpan){
        const last=section.length+1===map.perSpan;
        if(last && n!==left){ctx.note(`Ini balok terakhir untuk bagian ini. Cari panjang ${left} petak atau ganti balok sebelumnya.`,'retry');return;}
        if(!last && n===left){ctx.note(`Panjangnya pas, tetapi bagian ini perlu ${map.perSpan} balok. Coba balok yang lebih pendek.`,'retry');return;}
      }
      section.push(j);history.push(j);tone();
      if(n===left){const next=amounts().findIndex((v,i)=>v<map.spans[i]);if(next!==-1)active=next;}
      paint();ctx.note(hint());
      if(!motionReduced())scene.querySelector(`[data-piece="${j}"]`)?.classList.add('kb-drop');
    }
    function remove(j){
      const section=sections.findIndex(list=>list.includes(j));
      if(section===-1)return;
      active=section;sections[active].splice(sections[active].indexOf(j),1);history.splice(history.indexOf(j),1);
      paint();ctx.note(hint());cards[j].focus({preventScroll:true});
    }
    function launch(){
      const missing=amounts().findIndex((n,i)=>n!==map.spans[i]);
      if(missing!==-1){active=missing;paint();ctx.note(hint(),'retry');return;}
      crossing=true;paint();ctx.note('Mobil buah berangkat!');scene.classList.add('kb-driving');
      const area=scene.getBoundingClientRect(),follow=area.bottom<innerHeight*.45 || area.top>innerHeight*.7;
      if(follow)scene.scrollIntoView({block:'center'});
      ctx.later(()=>{
        crossing=false;scene.classList.add('kb-arrived');
        ctx.complete(`Buah sampai di ${map.name}! Jembatanmu pas ${sum(map.spans)} petak.`);paint();
        if(follow)arena.querySelector('.kb-footer').scrollIntoView({block:'nearest'});
      },motionReduced()?150:1900);
    }
    ctx.click((action,button)=>{
      if(crossing)return;
      if(action==='add')add(Number(button.dataset.j));
      if(action==='remove')remove(Number(button.dataset.piece));
      if(action==='undo' && history.length)remove(history[history.length-1]);
      if(action==='section'){active=Number(button.dataset.s);paint();ctx.note(hint());}
      if(action==='test')launch();
    });
    paint();ctx.note(hint());
    const header=arena.previousElementSibling;
    if(ctx.index>0 && header.getBoundingClientRect().top<0)header.scrollIntoView({block:'start'});
  }
  function result(back){
    return `${nav(back,false)}<section class="finish kb-finish">${landscape(maps[maps.length-1],true)}<div class="kb-award"><h1 tabindex="-1">5 misi selesai!</h1><p>Semua buah sampai ke pasar. KIBO berhasil menyeberangi lima jembatan buatanmu!</p><div class="kb-actions"><button id="again" type="button" class="kb-primary">${icon('reset')} Main lagi</button><a href="${back}" class="kb-out">${icon('grid')} Pilih game lain</a></div></div></section>`;
  }
  Object.assign(bridge,{screen,result,roundCount:maps.length,leave:fullscreen.leave});
  window.DKActivities.bridge=bridge;
})();
