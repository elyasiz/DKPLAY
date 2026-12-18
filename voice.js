'use strict';
window.DKVoice = (() => {
  const base = new URL('assets/voices/',document.currentScript.src);
  let playing = null, generation = 0;
  function stop() {
    generation++;
    if (playing) { playing.pause(); playing=null; }
    window.speechSynthesis?.cancel();
  }
  function childVoice(lang) {
    const voices = window.speechSynthesis?.getVoices() || [];
    const matches = voices.filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===lang);
    return matches.find(v=>/\b(child|kid|children|junior|anak)\b|\bAna(?:Neural)?\b/i.test(v.name));
  }
  function play(text) {
    stop();
    if (!text || !window.DK?.settings.sound) return;
    const lang=window.DKLanguage.current;
    const words=window.DKLanguage.text(text);
    const chosen=childVoice(lang), token=generation;
    const playClip=()=>{
      if (token!==generation || !window.DK.settings.sound) return;
      const clips=window.DKClips?.[lang];
      const key=words.trim();
      const file=Object.hasOwn(clips||{},key)?clips[key]:null;
      if (!file) return;
      const audio=new Audio(new URL(lang+'/'+file+'.mp3',base));
      playing=audio;
      audio.onended=()=>{if(playing===audio)playing=null;};
      audio.play().catch(()=>{if(playing===audio)playing=null;});
    };
    if (chosen && window.SpeechSynthesisUtterance) {
      const speech=new SpeechSynthesisUtterance(words);
      speech.voice=chosen; speech.lang=chosen.lang; speech.rate=.9;
      speech.onerror=playClip;
      window.speechSynthesis.speak(speech);
    } else playClip();
  }
  return {play,stop};
})();
