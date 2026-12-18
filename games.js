'use strict';
window.DKActivities={};
window.DKGame=(()=>{
  const {icon,tone,speak,settings}=window.DK;
  const view=document.getElementById('game-view');let active=null,round=0,back='#',session=null;
  const motionReduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function stop(){if(session)session.destroy();session=null;window.DKVoice.stop();}
  class Session{
    constructor(game,index){this.game=game;this.index=index;this.body=view.querySelector('#arena');this.message=view.querySelector('#game-feedback');this.todo=view.querySelector('#mission-text');this.done=false;this.alive=true;this.timers=new Set();}
    draw(html){
      if(!this.alive)return;
      const previous=document.activeElement;
      const remember=this.body.contains(previous)&&previous.matches('button,select')?Object.entries(previous.dataset):[];
      this.body.innerHTML=html;
      if(remember.length){
        const match=[...this.body.querySelectorAll('button:not(:disabled),select:not(:disabled)')].find(control=>remember.every(([key,value])=>control.dataset[key]===value));
        match?.focus({preventScroll:true});
      }
    }
    mission(text){this.todo.textContent=text;}
    note(text,kind='info'){if(!this.alive)return;this.message.dataset.kind=kind;this.message.textContent=text;}
    complete(text){
      if(this.done||!this.alive)return;
      this.done=true;
      this.note(text,'success');
      tone(true);
      const next=view.querySelector('#next-round');
      next.hidden=false;
      if(this.body.contains(document.activeElement))next.focus({preventScroll:true});
    }
    click(fn){this.body.addEventListener('click',e=>{if(!this.alive||this.done)return;const b=e.target.closest('[data-act]');if(b&&!b.disabled&&this.body.contains(b))fn(b.dataset.act,b,e);});}
    later(fn,ms){const id=setTimeout(()=>{this.timers.delete(id);if(this.alive)fn();},ms);this.timers.add(id);return id;}
    destroy(){this.alive=false;this.timers.forEach(clearTimeout);this.timers.clear();this.onDestroy?.();}
  }
  function updateVoice(){const b=view.querySelector('#read-mission');if(b)b.hidden=!settings.sound;}
  function render(){
    stop();
    const activity=window.DKActivities[active.id];
    const roundCount=activity.roundCount ?? 3;
    const lastRound=round === roundCount - 1;
    view.innerHTML=activity.screen?.(round,back) ?? '<div class="game-breadcrumb"><a href="'+back+'">'+icon('grid')+' Kembali ke koleksi</a><button type="button" id="restart" class="small-action">'+icon('reset')+' Ulangi misi</button></div><section class="game-panel" style="--accent:'+active.color+'"><div class="game-heading"><div><span class="game-topic">'+icon(active.icon)+' '+active.topic+' <span>·</span> '+window.DK.levelRange(active.grades)+'</span><h1 id="game-heading" tabindex="-1">'+active.title+'</h1></div><div class="round-progress" aria-label="Misi '+(round+1)+' dari '+roundCount+'"><b>Misi '+(round+1)+' dari '+roundCount+'</b><div>'+Array.from({length:roundCount},(_,i)=>'<i class="'+(i<=round?'on':'')+'"></i>').join('')+'</div></div></div><div class="mission"><div class="mission-avatar"><img src="assets/'+active.mascot+'.webp" alt=""></div><p id="mission-text"></p><button class="round-action" type="button" id="read-mission" title="Bacakan instruksi" aria-label="Bacakan instruksi" hidden>'+icon('volume')+'</button></div><div id="arena" class="arena arena-'+active.id+'"></div><div class="game-bottom"><div id="game-feedback" role="status" aria-live="polite"></div><button type="button" class="primary" id="next-round" hidden>'+(lastRound?'Lihat hasil':'Misi berikutnya')+'</button></div></section>';
    view.dataset.round=String(round);
    session=new Session(active,round);activity(session);
    view.querySelector('#read-mission').onclick=()=>speak(session.todo.textContent);
    view.querySelector('#restart').onclick=()=>{
      render();
      if(activity.screen)view.querySelector('#game-heading').focus({preventScroll:true});
      else view.querySelector('#mission-text')?.scrollIntoView({block:'nearest'});
    };
    view.querySelector('#next-round').onclick=()=>{if(!session?.done)return;if(!lastRound){round++;render();view.querySelector('#game-heading').focus({preventScroll:true});}else finish();};
    updateVoice();
    window.DKGame.fullscreen?.update();
  }
  function finish(){
    stop();
    const activity=window.DKActivities[active.id];
    const countLabel=(activity.roundCount ?? 3) === 3 ? 'Tiga' : activity.roundCount;
    view.innerHTML=activity.result?.(back) ?? '<div class="finish"><div class="winner">'+icon('trophy')+'</div><div class="win-stars" aria-hidden="true">★ ★ ★</div><h1 tabindex="-1">'+countLabel+' misi selesai!</h1><p>Kamu menuntaskan <strong>'+active.title+'</strong> bersama '+active.mascot.toUpperCase()+'.</p><div><button type="button" id="again" class="primary">'+icon('reset')+' Main lagi</button><a class="quiet-btn" href="'+back+'">'+icon('grid')+' Pilih game lain</a></div></div>';
    view.querySelector('#again').onclick=()=>{
      round=0;
      render();
      if(activity.screen)view.querySelector('#game-heading').focus({preventScroll:true});
    };
    view.querySelector('h1').focus({preventScroll:true});
    window.DKGame.fullscreen?.update();
  }
  function start(game,backLink){
    active=game;view.dataset.game=game.id;back=backLink;round=0;render();
  }
  function leave(){
    stop();
    window.DKActivities[active?.id]?.leave?.();
    delete view.dataset.game;
  }
  document.addEventListener('dk-language',()=>{
    window.DKVoice.stop();
    if(!view.dataset.game)return;
    if(['syllables','keyboard'].includes(active.id)) {
      if(session)render(); else finish();
    }
  });
  if(window.speechSynthesis?.addEventListener)window.speechSynthesis.addEventListener('voiceschanged',updateVoice);
  function shuffled(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[j],a[i]]=[a[i],a[j]];}return a;}
  const rupiah=n=>'Rp'+new Intl.NumberFormat('id-ID').format(n);
  return {start,stop:leave,updateVoice,shuffled,rupiah,motionReduced};
})();
