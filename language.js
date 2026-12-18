'use strict';
window.DKLanguage = (() => {
  let lang = 'id';
  try { if (localStorage.getItem('dk-play-language') === 'en') lang = 'en'; } catch {}
  const exact = new Map(), folded = new Map(), patterns = [];
  const slot = /(\{\d+\})/g;
  const escapeRegex = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  for (const [id, en] of window.DKMessages) {
    if (!id.includes('{')) {
      exact.set(id, en);
      folded.set(id.toLowerCase(), en);
      continue;
    }
    const parts = id.split(slot);
    const order = parts.filter((_, i) => i % 2).map(s => Number(s.slice(1, -1)));
    const regex = new RegExp('^' + parts.map((piece, i) => i % 2 ? '(.+?)' : escapeRegex(piece)).join('') + '$', 'i');
    patterns.push({regex, en, order, weight: id.replace(slot, '').length});
  }
  patterns.sort((a,b) => b.weight - a.weight);
  const shapes = ['persegi panjang','persegi','bintang','lingkaran','segitiga','hati'];
  for (const shape of shapes) {
    for (const modifier of ['ungu','biru','emas','merah','kuning','kecil','sedang','besar']) {
      exact.set(shape+' '+modifier, folded.get(modifier).toLowerCase()+' '+folded.get(shape));
    }
  }
  const plurals = {stroberi:['strawberry','strawberries'],jeruk:['orange','oranges'],apel:['apple','apples']};
  const sentences=[...exact.keys()].filter(key=>/[.!?]$/.test(key)).sort((a,b)=>b.length-a.length);
  const cache = new Map();
  function english(source) {
    const s = String(source).trim();
    if (!s || !/[A-Za-z]/.test(s)) return s;
    if (exact.has(s)) return exact.get(s);
    if (cache.has(s)) return cache.get(s);
    const first=sentences.find(key=>s.startsWith(key+' '));
    if(first) return exact.get(first)+' '+english(s.slice(first.length+1));
    let result;
    if (folded.has(s.toLowerCase())) {
      const value = folded.get(s.toLowerCase());
      result = /^[a-z]/.test(s) ? value[0].toLowerCase()+value.slice(1) : value[0].toUpperCase()+value.slice(1);
    }
    const fruit = /^(\d+) (stroberi|jeruk|apel)$/.exec(s);
    if (fruit) result = fruit[1]+' '+plurals[fruit[2]][Number(fruit[1])===1?0:1];
    if (!result) {
      for (const {regex,en,order} of patterns) {
        const hit = regex.exec(s);
        if (!hit) continue;
        const values = [];
        order.forEach((slot,i) => { values[slot] = english(hit[i+1]); });
        result = en.replace(/\{(\d+)\}/g, (_, i) => values[i]);
        break;
      }
    }
    if (!result) {
      // Lists and two-sentence hints are assembled by the games as players act.
      for (const separator of [/(?<=[.!?])\s+/, / · /, / → /, /, /, / dan /]) {
        const parts = s.split(separator);
        if (parts.length<2) continue;
        const delimiter = s.match(separator)[0];
        result = parts.map(english).join(delimiter === ' dan ' ? ' and ' : delimiter);
        break;
      }
    }
    if (cache.size>3500) cache.clear();
    cache.set(s, result || s);
    return result || s;
  }
  const attributes = ['title','aria-label','alt','placeholder','content'];
  const sources = new WeakMap();
  function localizeField(node,key,value,write) {
    if (!value || !value.trim()) return;
    let fields = sources.get(node);
    if (!fields) { fields = new Map(); sources.set(node,fields); }
    const known = fields.get(key);
    const original = known && known.output === value ? known.original : value;
    const output = lang==='en' ? original.replace(/\S(?:[\s\S]*\S)?/, text=>english(text)) : original;
    fields.set(key,{original,output});
    if (output!==value) write(output);
  }
  function updateNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement && !node.parentElement.closest('script,style,svg,[translate="no"]')) {
        localizeField(node,'text',node.data,value=>{ node.data=value; });
      }
    } else if (node.nodeType===Node.ELEMENT_NODE && !node.closest('[translate="no"]')) {
      for (const key of attributes) {
        if (key==='content' && !node.matches('meta[name="description"]')) continue;
        if (node.hasAttribute(key)) localizeField(node,key,node.getAttribute(key),value=>node.setAttribute(key,value));
      }
    }
  }
  function updateTree(root) {
    updateNode(root);
    if (root.nodeType!==Node.ELEMENT_NODE || root.matches('script,style,svg,[translate="no"]')) return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{
      acceptNode(node){return node.nodeType===1 && node.matches('script,style,svg,[translate="no"]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;}
    });
    while(walker.nextNode()) updateNode(walker.currentNode);
  }
  function updateSelector() {
    document.documentElement.lang=lang;
    document.querySelectorAll('[data-language]').forEach(select=>{select.value=lang;});
  }
  const observer = new MutationObserver(records=>{
    if (lang!=='en') return;
    for(const record of records) {
      if (record.type==='childList') record.addedNodes.forEach(updateTree);
      else updateNode(record.target);
    }
  });
  document.addEventListener('change', event=>{
    const control=event.target.closest('[data-language]');
    if (!control || !['id','en'].includes(control.value) || control.value===lang) return;
    const previous=lang;
    lang=control.value;
    try { localStorage.setItem('dk-play-language',lang); } catch {}
    updateSelector();
    document.dispatchEvent(new CustomEvent('dk-language',{detail:{previous,lang}}));
    updateTree(document.documentElement);
  });
  function start() {
    updateSelector();
    if (lang==='en') updateTree(document.documentElement);
    observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
  }
  start();
  return {get current(){return lang;}, english, text:source=>lang==='en'?english(source):source, updateTree};
})();
