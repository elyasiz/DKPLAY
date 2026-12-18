'use strict';
(function canteenGame() {
  const {icon, tone} = window.DK;
  const {rupiah, fullscreen} = window.DKGame;
  const menu = {
    roti:{name:'Roti',price:3000}, susu:{name:'Susu',price:4000}, jus:{name:'Jus jeruk',price:4500},
    nasi:{name:'Nasi telur',price:8000}, pisang:{name:'Pisang',price:2500}
  };
  const orders = [
    {guest:'KIBO', cart:{roti:1}, paid:5000, drawer:{1000:Infinity,2000:Infinity},
      task:'Satu roti untuk KIBO. Pilih uang kembalian, lalu ketuk Serahkan.'},
    {guest:'JENO', cart:{roti:1,susu:1}, paid:10000, drawer:{1000:Infinity,2000:Infinity,5000:Infinity},
      task:'JENO membeli roti dan susu. Gabungkan pecahan sampai kembaliannya pas.'},
    {guest:'TOBI', cart:{roti:2,jus:1}, paid:20000, drawer:{500:Infinity,1000:Infinity,2000:Infinity,5000:Infinity}, enterTotal:true,
      task:'TOBI memesan dua roti dan satu jus. Tulis total belanja, lalu siapkan kembaliannya.'},
    {guest:'KIBO', cart:{nasi:2,susu:1,pisang:1}, paid:30000, drawer:{500:1,1000:2,2000:3,5000:0}, enterTotal:true, limited:true,
      task:'Hari ini uang Rp5.000 habis. Hitung pesanan KIBO dan beri kembalian dari uang yang masih ada.'},
    {guest:'JENO', cart:{nasi:2,jus:2,roti:2,pisang:1}, paid:50000, drawer:{500:2,1000:2,2000:3,5000:1,10000:1}, enterTotal:true, limited:true, maxPieces:4,
      task:'JENO membelikan teman-temannya makan siang. Beri kembalian dengan paling banyak 4 lembar atau koin.'}
  ];
  function food(key) {
    return `<img src="assets/kantin/${key}.webp" alt="" draggable="false">`;
  }
  function nav(back, playing) {
    return `<nav class="ct-nav" aria-label="Kontrol permainan"><a href="${back}">${icon('grid')} Koleksi game</a><div>
      ${playing ? `<button type="button" id="restart" title="Ulangi misi" aria-label="Ulangi misi">${icon('reset')}<span>Ulangi</span></button>` : ''}
      ${fullscreen.button('ct-full','ct-theater')}</div></nav>`;
  }
  function scene(index) {
    const finished = index === orders.length;
    const dots = orders.map((_,i)=>`<i class="${i < index ? 'ct-done' : i === index ? 'ct-now' : ''}">${i < index ? icon('check') : i+1}</i>`).join('');
    return `<header class="ct-scene">
      <div class="ct-host" aria-hidden="true"><img src="assets/digi.webp" alt="" draggable="false"></div>
      <div class="ct-sign"><h1 id="game-heading" tabindex="-1">${finished?'5 misi selesai!':'Kasir Kantin <em>DIGI</em>'}</h1>
      <div class="ct-progress round-progress">${finished ? '' : `<b>Misi ${index+1} dari ${orders.length}</b>`}<span aria-hidden="true">${dots}</span></div></div>
      <div class="ct-awning" aria-hidden="true"></div></header>`;
  }
  function receipt(order) {
    const items = Object.entries(order.cart);
    const row = ([key,qty]) => `<li><span>${menu[key].name}</span><b>${qty} × ${rupiah(menu[key].price)}</b></li>`;
    const tray = items.map(([key,qty])=>`<div>${food(key)}${qty > 1 ? `<b>×${qty}</b>` : ''}</div>`).join('');
    return `<section class="ct-order" aria-label="Pesanan dan pembayaran">
      <div class="ct-customer"><img src="assets/${order.guest.toLowerCase()}.webp" alt="" draggable="false"><h2>Pesanan ${order.guest}</h2></div>
      <div class="ct-tray" aria-hidden="true">${tray}</div>
      <div class="ct-ticket"><ul>${items.map(row).join('')}</ul>
      <div class="ct-totals">${order.enterTotal ? `<label for="ct-bill">Total belanja</label><div class="ct-entry"><span>Rp</span><input id="ct-bill" type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" maxlength="20" placeholder="Tulis total" aria-describedby="game-feedback"></div>` : `<span>Total belanja</span><strong>${rupiah(total(order))}</strong>`}
      <span>Uang pembeli</span><strong class="ct-paid">${rupiah(order.paid)}</strong></div></div>
    </section>`;
  }
  function total(order) {
    return Object.entries(order.cart).reduce((sum,[key,qty])=>sum+menu[key].price*qty,0);
  }
  function drawer(order) {
    const buttons = Object.keys(order.drawer).map(n=>`<button type="button" class="ct-cash-key" data-act="add" data-n="${n}">
      <span class="ct-money ct-v${n}"><span aria-hidden="true" class="ct-seal">${icon('star')}</span><b>${rupiah(n)}</b></span>
      ${order.limited ? '<small></small>' : ''}</button>`).join('');
    return `<section class="ct-register" aria-label="Mesin kasir">
      <div class="ct-register-top"><h2>Laci kasir</h2><span class="ct-led" aria-hidden="true"></span></div>
      <div class="ct-display"><span>Kembalianmu</span><strong id="ct-change">${rupiah(0)}</strong></div>
      <div class="ct-keys" style="--keys:${Math.min(Object.keys(order.drawer).length,3)}">${buttons}</div>
      <ul class="ct-selection" aria-label="Pecahan yang disiapkan" hidden></ul>
      <div class="ct-wallet"><span id="ct-chosen"></span><button type="button" data-act="undo" aria-label="Ambil kembali pecahan terakhir" title="Ambil kembali pecahan terakhir">${icon('reset')} Ambil kembali</button></div>
    </section>`;
  }
  function screen(index, back) {
    const order = orders[index];
    return `${nav(back,true)}<section class="ct-game" aria-labelledby="game-heading">${scene(index)}
      <div class="ct-instruction"><span aria-hidden="true">${icon('math')}</span><p id="mission-text"></p>
      <button id="read-mission" type="button" aria-label="Bacakan instruksi" title="Bacakan instruksi" hidden>${icon('volume')}</button></div>
      <div id="arena" class="ct-arena"><div class="ct-counter">${receipt(order)}${drawer(order)}</div>
      <div class="ct-footer"><div id="game-feedback" role="status" aria-live="polite" aria-atomic="true"></div>
      <button class="ct-primary" type="button" data-act="check">${icon('check')} Serahkan</button>
      <button class="ct-primary ct-next" type="button" id="next-round" hidden>${icon(index===orders.length-1?'trophy':'flag')} ${index===orders.length-1?'Lihat hasil':'Misi berikutnya'}</button></div>
      </div></section>`;
  }
  function parseAmount(text) {
    const value = text.trim().replace(/^rp\s*/i,'');
    if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,00)?$/.test(value)) return NaN;
    return Number(value.replace(/,00$/,'').replace(/\./g,''));
  }
  function cashier(ctx) {
    const order = orders[ctx.index], cost = total(order), target = order.paid - cost;
    const history = [], board = ctx.body;
    const totalInput = board.querySelector('#ct-bill');
    const keys = [...board.querySelectorAll('[data-act="add"]')];
    const undo = board.querySelector('[data-act="undo"]');
    const check = board.querySelector('[data-act="check"]');
    const countOf = n => history.filter(value=>value===n).length;
    const chosen = () => history.reduce((sum,n)=>sum+n,0);
    const hint = order.maxPieces ? 'Gunakan paling banyak 4 lembar atau koin.' : order.limited ? 'Angka di bawah pecahan menunjukkan sisa uang di laci.' : 'Ketuk uang untuk menyiapkan kembalian.';
    ctx.mission(order.task);
    ctx.note(hint);

    function update() {
      board.querySelector('#ct-change').textContent = rupiah(chosen());
      const countText = order.maxPieces ? `${history.length} dari ${order.maxPieces} pecahan` : `${history.length} pecahan dipilih`;
      const picked = board.querySelector('#ct-chosen');
      picked.textContent = countText;
      picked.classList.toggle('ct-over',Boolean(order.maxPieces && history.length > order.maxPieces));
      const selection = board.querySelector('.ct-selection');
      selection.hidden = history.length === 0;
      selection.innerHTML = [...new Set(history)].map(n=>`<li>${rupiah(n)} × ${countOf(n)}</li>`).join('');
      undo.disabled = !history.length;
      keys.forEach(key=>{
        const n = Number(key.dataset.n), left = order.drawer[n] - countOf(n);
        key.disabled = left === 0;
        const stock = key.querySelector('small');
        if (stock) stock.textContent = left ? `Sisa ${left}` : 'Habis';
        key.setAttribute('aria-label',`Ambil ${rupiah(n)}${stock ? ', '+stock.textContent.toLowerCase() : ''}`);
      });
    }
    function pay() {
      if (totalInput && parseAmount(totalInput.value) !== cost) {
        totalInput.setAttribute('aria-invalid','true');
        ctx.note(totalInput.value.trim() ? 'Periksa total belanja. Kalikan jumlah tiap jajanan dengan harganya, lalu jumlahkan.' : 'Isi total belanja dari struk terlebih dahulu.', 'retry');
        totalInput.focus({preventScroll:true});
        return;
      }
      const value = chosen();
      if (value !== target) {
        ctx.note(value < target ? 'Kembaliannya masih kurang. Tambahkan uang dari laci.' : 'Kembaliannya terlalu banyak. Ketuk Ambil kembali untuk memperbaiki.', 'retry');
        return;
      }
      if (order.maxPieces && history.length > order.maxPieces) {
        ctx.note(`Nilainya sudah pas! Tukar pecahan kecil dengan yang lebih besar sampai tersisa paling banyak ${order.maxPieces} pecahan.`, 'retry');
        return;
      }
      ctx.complete(`Pas! ${rupiah(order.paid)} dikurangi ${rupiah(cost)} sama dengan ${rupiah(target)}.`);
      board.closest('.ct-game').classList.add('ct-served');
      check.hidden = true;
      undo.disabled = true;
      keys.forEach(key=>{key.disabled=true;});
      if (totalInput) { totalInput.value = new Intl.NumberFormat('id-ID').format(cost); totalInput.disabled=true; }
    }

    totalInput?.addEventListener('input',()=>{
      if (totalInput.hasAttribute('aria-invalid')) { totalInput.removeAttribute('aria-invalid'); ctx.note(hint); }
    });
    totalInput?.addEventListener('keydown',event=>{
      if(event.key==='Enter' && !event.isComposing && !ctx.done){event.preventDefault();pay();}
    });
    ctx.click((action,button)=>{
      if (action==='check') return pay();
      if (action==='undo') history.pop();
      else if (action==='add') {
        const n=Number(button.dataset.n);
        if (chosen()+n > order.paid) {
          ctx.note('Jumlah pilihanmu melebihi uang pembeli. Ambil kembali pecahan terakhir.', 'retry');
          return;
        }
        history.push(n);
      }
      tone();
      const previousFocus = document.activeElement;
      update();
      if (previousFocus === button && button.disabled) (keys.find(key=>!key.disabled) || undo).focus({preventScroll:true});
      ctx.note(`Uang yang kamu siapkan ${rupiah(chosen())}.`);
    });
    update();
  }
  function result(back) {
    return `${nav(back,false)}<section class="finish ct-finish">${scene(orders.length)}<div class="ct-finish-body">
      <div class="ct-finish-tray" aria-hidden="true">${Object.keys(menu).map(food).join('')}</div>
      <p>Lima pesanan selesai. Semua pembeli mendapat kembalian yang tepat!</p>
      <div class="ct-end-controls"><button id="again" type="button" class="ct-primary">${icon('reset')} Main lagi</button><a href="${back}">${icon('grid')} Pilih game lain</a></div>
      </div></section>`;
  }
  Object.assign(cashier,{screen,result,roundCount:orders.length,leave:fullscreen.leave});
  window.DKActivities.cashier=cashier;
})();
