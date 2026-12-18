'use strict';
(() => {
  const {games,icon,read,save,settings,tone,levelNames,levelRange}=window.DK;
  const $=id=>document.getElementById(id);
  const stored=read('favorit',[]);
  const favorites=new Set(Array.isArray(stored)?stored.filter(id=>games.some(g=>g.id===id)):[]);
  const worlds={kibo:'Teluk', jeno:'Bengkel', tobi:'Kota', digi:'Kota Mini'};
  let world='', levelsOpen=false, grade='', current='home', query='', topic='', comingFrom='home';
  const markers=['','#e56d9b','#ee9358','#e7ba37','#44b58e','#43abca','#6a8be2','#9a72db'];
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
  function showSound(){
    const b=$('sound');b.innerHTML=icon(settings.sound?'volume':'mute');b.title=b.getAttribute('aria-label')||'';b.setAttribute('aria-label',settings.sound?'Matikan suara':'Nyalakan suara');b.title=b.getAttribute('aria-label');b.setAttribute('aria-pressed',String(settings.sound));
  }
  $('sound').addEventListener('click',()=>{
    settings.sound=!settings.sound;
    save('sound',settings.sound);
    if(settings.sound)tone();
    else {window.DK.stopWorldSound();window.DKVoice.stop();}
    showSound();window.DKGame?.updateVoice();
  });
  function drawWorlds() {
    $('world-map').innerHTML = Object.entries(worlds).map(([id, place]) => {
      const name = place+' '+id.toUpperCase();
      const count = games.filter(game => game.mascot === id).length;
      return `<button class="park-world world-${id}" type="button" data-world="${id}" aria-label="${name}, ${count} game" aria-controls="catalog" aria-pressed="false">
        <span class="world-figure"><img class="world-mascot" src="assets/${id}.webp" alt="" draggable="false"><span class="world-effect" aria-hidden="true"></span></span>
        <span class="world-sign"><span class="world-name">${place} <b>${id.toUpperCase()}</b></span><span class="world-play" aria-hidden="true">${icon('play')}</span></span>
      </button>`;
    }).join('');
  }
  function visit(element) {
    element.focus({preventScroll:true});
    element.scrollIntoView({block:'start', behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  $('world-map').addEventListener('click', event => {
    const button = event.target.closest('[data-world]');
    if (!button) return;
    clearFilters();
    world = button.dataset.world;
    levelsOpen = false;
    window.DK.playWorldSound(world);
    if (event.detail && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const box = button.getBoundingClientRect();
      const ring = document.createElement('span');
      ring.className = 'world-ripple';
      ring.style.left = (event.clientX - box.left)+'px';
      ring.style.top = (event.clientY - box.top)+'px';
      button.append(ring);
      ring.addEventListener('animationend', () => ring.remove(), {once:true});
      setTimeout(() => ring.remove(), 650);
    }
    renderCatalog();
    visit($('catalog-title'));
  });
  $('all-worlds').addEventListener('click', () => {
    const previous = world;
    clearFilters();
    renderCatalog();
    $('world-map').querySelector('[data-world="'+previous+'"]')?.focus({preventScroll:true});
    $('featured').scrollIntoView({block:'start'});
  });
  document.querySelectorAll('[data-level-switch]').forEach(button => button.addEventListener('click', () => {
    levelsOpen = !levelsOpen;
    renderCatalog();
    if (levelsOpen) {
      const selected = $('grades').querySelector('[aria-pressed="true"]');
      selected.focus({preventScroll:true});
      $('grade-section').scrollIntoView({block:'nearest'});
    }
  }));
  function drawGrades(){
    $('grades').innerHTML=['Semua',...levelNames].map((label,i)=>{
      const key=i?String(i-1):'';
      const marker=i?'<span class="point" style="--point:'+markers[i]+'"></span>':icon('grid');
      const text=i?'<span class="grade-copy"><small>Little Creator</small> Level '+i+'</span>':label;
      return '<button class="grade" data-grade="'+key+'" aria-label="'+label+'" aria-pressed="'+(key===grade)+'">'+marker+text+'</button>';
    }).join('');
  }
  function updateCount(){const n=$('fav-count');n.textContent=favorites.size;n.hidden=!favorites.size;}
  function favButton(g){const on=favorites.has(g.id);return '<button type="button" class="fav-btn" data-fav="'+g.id+'" aria-label="'+(on?'Hapus ':'Simpan ')+g.title+(on?' dari favorit':' ke favorit')+'" aria-pressed="'+on+'" title="'+(on?'Hapus dari favorit':'Simpan ke favorit')+'">'+icon('heart')+'</button>';}
  const coverSymbols={bubbles:'🫧',shapes:'🚂',robot:'🔋',picnic:'🧺',syllables:'🚂',keyboard:'⌨️',cashier:'🛒',animation:'🎬',bridge:'🌉',sorter:'⚙️'};
  function card(g){
    const mascot=['matching','syllables','keyboard','cashier','animation','bridge','sorter'].includes(g.id)?'':'<img class="mascot-thumb" src="assets/'+g.mascot+'.webp" alt="" loading="lazy">';
    const artwork='<div class="card-art" style="--art:'+g.color+'"><span class="cover-placeholder" aria-hidden="true">'+(coverSymbols[g.id] || '✦')+'</span><img class="scenery" src="assets/card-'+g.id+'.webp" alt="" loading="lazy">'+mascot+'</div>';
    const tags=g.steam.map(field=>'<span class="steam-tag" data-field="'+field+'">'+field+'</span>').join('');
    const metadata='<div class="steam-fields" role="group" aria-label="STEAM" lang="en" translate="no"><small class="steam-key">STEAM</small>'+tags+'</div><div class="card-level">'+levelRange(g.grades)+'</div>';
    return '<article class="game-card card-'+g.id+'"><a class="card-link" href="#main/'+g.id+'" aria-label="Main '+g.title+'">'+artwork+'<div class="card-text"><h3>'+g.title+'</h3>'+metadata+'</div></a>'+favButton(g)+'</article>';
  }
  $('catalog').addEventListener('error',event=>{if(event.target.matches?.('img.scenery'))event.target.hidden=true;},true);
  function clearFilters(){world='';grade='';query='';topic='';levelsOpen=false;$('topic').value='';$('search').value='';drawGrades();}
  function renderCatalog(){
    const fav=current==='favorites',activeSearch=!!query;
    $('featured').hidden=fav||activeSearch;
    const showWorld = !!world && !fav && !activeSearch;
    const canFilter = !fav || favorites.size > 0;
    $('grade-section').hidden=!levelsOpen||!canFilter;
    $('collection-level').hidden=!$('featured').hidden||!canFilter;
    document.querySelectorAll('[data-level-switch]').forEach(button => {
      button.setAttribute('aria-expanded', String(!$('grade-section').hidden));
      button.querySelector('.level-label').textContent = grade === '' ? 'Pilih level' : 'Level '+(Number(grade)+1);
    });
    $('all-worlds').hidden=!showWorld;
    $('world-map').querySelectorAll('[data-world]').forEach(button => {
      button.setAttribute('aria-pressed', String(showWorld && button.dataset.world===world));
    });
    $('collection-icon').innerHTML=icon(fav?'heart':'gamepad');
    $('catalog-title').textContent=fav?'Game favorit':activeSearch?'Hasil pencarian':showWorld?'Main bersama '+world.toUpperCase():'Jelajahi game';
    const searchTerms=query.toLocaleLowerCase('id').split(/\s+/).filter(Boolean);
    const items=games.filter(game=>{
      if(fav&&!favorites.has(game.id))return false;
      if(showWorld&&game.mascot!==world)return false;
      if(topic&&topic!==game.group)return false;
      if(grade&&!game.grades.map(String).includes(grade))return false;
      const grades=game.grades.map(n=>levelNames[n]).join(' ');
      const english=window.DKLanguage.english;
      const haystack=[game.title,game.description,game.group,english(game.title),english(game.description),english(game.group),...game.steam,grades].join(' ').toLocaleLowerCase('id');
      return searchTerms.every(term=>haystack.includes(term));
    });
    let empty;
    if(fav&&!favorites.size)empty='<div class="empty">'+icon('heart')+'<h3>Belum ada game favorit</h3><p>Ketuk hati pada kartu game untuk menyimpannya di sini.</p><a href="#" class="primary">Jelajahi game</a></div>';
    else empty='<div class="empty">'+icon('search')+'<h3>Belum ada game yang cocok</h3><p>Coba kata lain atau tampilkan semua tingkat dan topik.</p><button class="quiet-btn" data-clear>Tampilkan semua</button></div>';
    $('catalog').innerHTML=items.length?items.map(card).join(''):empty;
    $('result-status').textContent=items.length+' game ditemukan.';updateCount();
  }
  $('catalog').addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(b){const id=b.dataset.fav;if(favorites.has(id))favorites.delete(id);else{favorites.add(id);tone();}save('favorit',[...favorites]);renderCatalog();$('catalog').querySelector('[data-fav="'+id+'"]')?.focus({preventScroll:true});}else if(e.target.closest('[data-clear]')){clearFilters();renderCatalog();}});
  $('grades').addEventListener('click',e=>{
    const button=e.target.closest('[data-grade]');
    if(!button)return;
    grade=button.dataset.grade;
    world='';
    drawGrades();
    renderCatalog();
    $('grades').querySelector('[data-grade="'+grade+'"]').focus({preventScroll:true});
  });
  [...new Set(games.map(g=>g.group))].forEach(group=>$('topic').add(new Option(group,group)));
  $('topic').addEventListener('change',()=>{topic=$('topic').value;renderCatalog();});
  $('search').addEventListener('input',()=>{query=$('search').value.trim();if(current==='game'){comingFrom='home';history.pushState(null,'','#');route(false);}else renderCatalog();});
  function route(scroll=true){
    const hash=location.hash.slice(1),g=hash.startsWith('main/')?games.find(x=>x.id===hash.slice(5)):null,prior=current;
    if(current==='game')window.DKGame.stop();
    current=g?'game':hash==='favorit'?'favorites':'home';
    $('home-view').hidden=!!g;$('game-view').hidden=!g;
    $('nav-home').classList.toggle('active',current==='home');$('nav-fav').classList.toggle('active',current==='favorites');
    for(const [id,active] of [['nav-home',current==='home'],['nav-fav',current==='favorites']]){if(active)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');}
    if(g){if(prior!=='game')comingFrom=prior;document.title=g.title+' · DK PLAY';window.DKGame.start(g,comingFrom==='favorites'?'#favorit':'#');}
    else{document.title=(current==='favorites'?'Favorit':'Game edukasi DIGIKIDZ')+' · DK PLAY';if(prior!==current&&prior!=='game')clearFilters();renderCatalog();}
    if(scroll){window.scrollTo({top:0,behavior:'instant'});if(g)$('game-heading')?.focus({preventScroll:true});else if(prior==='game')$('catalog-title').scrollIntoView({block:'start',behavior:'instant'});}
  }
  $('nav-home').addEventListener('click',()=>{clearFilters();if(current==='home'){renderCatalog();window.scrollTo({top:0,behavior:'smooth'});}});
  $('nav-fav').addEventListener('click',()=>{if(current==='favorites'){clearFilters();renderCatalog();}});
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const target=link.getAttribute('href');
    if(target!=='#'&&target!=='#favorit'&&!target.startsWith('#main/'))return;
    event.preventDefault();
    if(location.hash.slice(1)!==target.slice(1)){history.pushState(null,'',target);route();}
    else if(target==='#'){clearFilters();renderCatalog();window.scrollTo({top:0,behavior:'instant'});}
  });
  document.addEventListener('dk-language',()=>{ if(current!=='game')renderCatalog(); });
  window.addEventListener('hashchange',()=>route());drawWorlds();drawGrades();showSound();route(false);
})();
