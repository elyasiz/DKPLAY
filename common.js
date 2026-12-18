'use strict';
window.DK = (() => {
  const paths = {
    home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    heart:'<path d="M20.4 4.8a5.5 5.5 0 0 0-7.8.2l-.6.7-.6-.7a5.5 5.5 0 0 0-8 .2c-2 2.3-1.8 5.7.3 7.9L12 21l8.3-7.9c2.3-2.3 2.4-5.9.1-8.3z"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 4.8 4.8"/>',
    volume:'<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 9 6 6m0-6-6 6"/>',
    play:'<path d="m7 4 13 8-13 8z" fill="currentColor" stroke-linejoin="round"/>',
    star:'<path d="m12 2.5 2.9 6 6.6 1-4.7 4.6 1.1 6.7-5.9-3.2-5.9 3.2 1.1-6.7-4.7-4.6 6.6-1z"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    gamepad:'<path d="M7 6h10c3 0 4.3 2.7 5 7.5.8 5.2-1.2 6.3-3.6 4.6L15 15.5H9l-3.4 2.6C3.2 19.8 1.2 18.7 2 13.5 2.7 8.7 4 6 7 6z"/><path d="M5.5 11h5m-2.5-2.5v5m7.6-3.5h.1m2.4 2.7h.1"/>',
    sliders:'<path d="M3 7h9m5 0h4M3 17h4m5 0h9"/><circle cx="14.5" cy="7" r="2.5"/><circle cx="9.5" cy="17" r="2.5"/>',
    chevron:'<path d="m7 10 5 5 5-5"/>', book:'<path d="M3 5c4-1.5 6.5-1 9 1.3C14.5 4 17 3.5 21 5v14c-3-.8-6-.8-9 1-3-1.8-6-1.8-9-1z"/><path d="M12 6.3v13.4"/>',
    grade:'<path d="m2 9 10-5 10 5-10 5zM6 11v5q6 5 12 0v-5m4-2v7"/>',
    shape:'<path d="m8 3 5 8H3z"/><rect x="4" y="14" width="7" height="7" rx="1"/><circle cx="17" cy="16" r="4"/>',
    code:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',palette:'<path d="M20 14c-1 0-4-1-5 1-.4 1 .7 2.5 0 4-1 2-4 2.4-7 1a9 9 0 1 1 13-10c.4 2-.1 3.5-1 4z"/><path d="M6.8 10h.1m3-3h.1m4.5 0h.1m2.8 3h.1"/>',
    math:'<path d="M3 7h8M7 3v8m8-4h6M3 17h8m4 0h6m-6 3h6M5 15l4 4m0-4-4 4"/>',
    mouse:'<rect x="5.5" y="2" width="13" height="20" rx="6.5"/><path d="M12 6v4"/>',spark:'<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    reset:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>', check:'<path d="m4 12 5 5L20 6"/>',flag:'<path d="M5 21V3m0 1c4-3 8 3 14 0v9c-6 3-10-3-14 0"/>',
    music:'<path d="M9 17V5l11-2v12M9 8l11-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.5"/><ellipse cx="17" cy="15.5" rx="3" ry="2.5"/>',
    box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 5 9-5m-9 5v9"/>',time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    trophy:'<path d="M7 3h10v6c0 4-2 6-5 6s-5-2-5-6zM7 5H3v3c0 3 2 4 5 4m9-7h4v3c0 3-2 4-5 4m-4 3v4m-5 2h10"/>',
    key:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 10h1m3 0h1m3 0h1m3 0h.5M7 15h10"/>',
    close:'<path d="m6 6 12 12m0-12L6 18"/>'
  };
  function icon(name){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.gamepad)+'</svg>';}
  const levelNames=Array.from({length:7},(_,i)=>'Little Creator Level '+(i+1));
  function levelRange(levels){
    const first=levels[0],last=levels[levels.length-1];
    return first===last?levelNames[first]:levelNames[first]+'–'+(last+1);
  }
  const games=[
    {id:'matching',steam:["Math","Art"],title:'Matching Card',topic:'Logika',group:'Coding & logika',grades:[0,1,2],mascot:'digi',color:'#6141d5',icon:'grid',description:'Latih daya ingat bersama DIGI. Cari pasangan kartu bergambar, cocokkan bayangan, lalu hitung bintang.'},
    {id:'bubbles',steam:["Math","Art"],title:'Gelembung KIBO',topic:'Bentuk & warna',group:'Bentuk & warna',grades:[0],mascot:'kibo',color:'#17b7dc',icon:'shape',description:'Pecahkan gelembung sesuai bentuk dan warna, lalu ingat pola rahasia KIBO.'},
    {id:'shapes',steam:["Engineering","Math","Art"],title:'Bengkel Bentuk JENO',topic:'Bentuk & warna',group:'Bentuk & warna',grades:[0,1],mascot:'jeno',color:'#fa805c',icon:'shape',description:'Rakit kendaraan dari potongan bentuk di bengkel JENO.'},
    {id:'robot',steam:["Technology","Engineering"],title:'Misi Robot TOBI',topic:'Coding',group:'Coding & logika',grades:[1,2,3],mascot:'tobi',color:'#8651ea',icon:'code',description:'Susun perintah dan bantu TOBI menemukan baterainya!'},
    {id:'picnic',steam:["Math"],title:'Piknik KIBO',topic:'Matematika',group:'Matematika',grades:[0,1],mascot:'kibo',color:'#51c68f',icon:'math',description:'Bagikan buah piknik supaya semua teman mendapat bagian yang sama.'},
    {id:'syllables',steam:["Art"],title:'Kereta Suku Kata',topic:'Bahasa',group:'Bahasa',grades:[1,2],mascot:'jeno',color:'#f4ae34',icon:'book',description:'Susun gerbong suku kata bersama JENO dan tebak gambar dalam lima misi.'},
    {id:'keyboard',steam:["Technology"],title:'Kurir Keyboard TOBI',topic:'Bahasa',group:'Bahasa',grades:[1,2,3],mascot:'tobi',color:'#51aacb',icon:'key',description:'Antar lima paket bersama TOBI. Ketik label, nomor rak, dan alamat tujuan.'},
    {id:'cashier',steam:["Math"],title:'Kasir Kantin DIGI',topic:'Matematika',group:'Matematika',grades:[2,3,4],mascot:'digi',color:'#ed9660',icon:'math',description:'Layani lima pesanan kantin bersama DIGI. Hitung harga jajanan dan pilih uang kembalian yang tepat.'},
    {id:'animation',steam:["Art","Technology"],title:'Studio Animasi JENO',topic:'Kreasi digital',group:'Kreasi digital',grades:[2,3,4],mascot:'jeno',color:'#f077aa',icon:'palette',description:'Sutradarai lima film JENO. Susun pose di pita film, atur temponya, lalu tonton di panggung.'},
    {id:'bridge',steam:["Engineering","Math"],title:'Jembatan untuk KIBO',topic:'Matematika',group:'Matematika',grades:[3,4,5],mascot:'kibo',color:'#62c7c3',icon:'math',description:'Bangun lima jembatan bersama KIBO. Padukan panjang balok agar mobil buah sampai di pasar.'},
    {id:'sorter',steam:["Technology","Math"],title:'Pabrik Sortir DIGI',topic:'Logika',group:'Coding & logika',grades:[4,5,6],mascot:'digi',color:'#6074ee',icon:'code',description:'Program mesin DIGI dalam lima misi. Sortir paket berdasarkan warna, bentuk, dan urutan aturan.'}
  ];
  function read(key,fallback){try{const value=JSON.parse(localStorage.getItem('dk-play-'+key));return value===null?fallback:value;}catch{return fallback;}}
  function save(key,value){try{localStorage.setItem('dk-play-'+key,JSON.stringify(value));}catch{}}
  const settings={sound:read('sound',true)!==false};
  let context=null;
  let worldAudio=null;
  function stopWorldSound() {
    if (worldAudio) {
      worldAudio.pause();
      worldAudio = null;
    }
  }
  function playWorldSound(world) {
    stopWorldSound();
    if (!settings.sound) return;
    const clip = new Audio('assets/park-'+world+'.wav');
    worldAudio = clip;
    clip.volume = .68;
    clip.play().catch(() => {});
  }
  function tone(win=false){if(!settings.sound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;context=context||new Audio();if(context.state==='suspended')context.resume().catch(()=>{});const notes=win?[523,659,784]:[510];notes.forEach((hz,i)=>{let start=context.currentTime+i*.09;const o=context.createOscillator(),g=context.createGain();o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.075,start+.009);g.gain.exponentialRampToValueAtTime(.0001,start+.16);o.connect(g);g.connect(context.destination);o.start(start);o.stop(start+.17);});}catch{}}
  function speak(text){ if(settings.sound) window.DKVoice.play(text); }
  function escape(text){return String(text).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
  return {games,icon,read,save,settings,tone,playWorldSound,stopWorldSound,speak,escape,levelNames,levelRange};
})();
