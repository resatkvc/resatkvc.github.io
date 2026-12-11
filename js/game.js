/* Mini QA oyunları: Hata Avı · Flaky mi, Bug mı? · Gereksinimi Test Et (© Reşat Kavcı) */
(function () {
  'use strict';
  var root = document.documentElement;
  var modal = document.getElementById('gameModal');
  var view = document.getElementById('gView');
  if (!modal || !view) return;
  var inner = modal.querySelector('.g-modal-in');
  var openBtn = document.getElementById('gameOpen');
  var closeBtn = document.getElementById('gameClose');

  var L = function () { return root.lang === 'en' ? 'en' : 'tr'; };
  var tx = function (o) { return o == null ? '' : typeof o === 'string' ? o : o[L()]; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  /* Önceki turda çıkanları hatırla, yeni turda önce hiç çıkmamışları seç */
  function freshOrder(key, arr, idf) {
    var last = [];
    try { last = JSON.parse(localStorage.getItem('rk-g-last-' + key) || '[]'); } catch (e) {}
    var a = arr.filter(function (x) { return last.indexOf(idf(x)) < 0; });
    var b = arr.filter(function (x) { return last.indexOf(idf(x)) > -1; });
    return shuffle(a).concat(shuffle(b));
  }
  function remember(key, ids) { try { localStorage.setItem('rk-g-last-' + key, JSON.stringify(ids)); } catch (e) {} }
  function num(n) { return n.toLocaleString(L() === 'en' ? 'en-US' : 'tr-TR'); }

  /* ---------- Ortak metinler ---------- */
  var C = {
    tr: {
      back: '← Oyunlar', finish: 'Bitir ve sonucu gör', again: '↻ Tekrar oyna', others: 'Diğer oyunlar',
      score: 'Skor', next: 'Sonraki →', seeRes: 'Sonucu gör', play: 'Oyna',
      menuK: 'Mini oyunlar', menuT: 'Bir QA gibi <em>düşün</em>.',
      menuL: 'Dört kısa oyun, dört gerçek test becerisi. Süre yok: acele etmeden oyna, bitirince sonucunu gör.',
      found: 'Bulunan', fp: 'False +', q: 'Test', correct: 'Doğru', task: 'Görev', how: 'Nasıl oynanır',
      r100: 'Kusursuz! Senior QA gözü.', r80: "Çok iyi, regression'ı geçtin.", r50: 'Fena değil, bir sprint daha.',
      r0: "Bug'lar prod'a kaçtı… Tekrar dene!", ac: 'Kabul kriterleri',
      note: 'Her oyunda sorular, hatalar ve görevler rastgele seçilir. Sayfayı yenilediğinde ya da tekrar oynadığında karşına farklı bir set çıkar.',
      noteS: 'Bu tur rastgele oluşturuldu · tekrar oynayınca değişir'
    },
    en: {
      back: '← Games', finish: 'Finish & see results', again: '↻ Play again', others: 'Other games',
      score: 'Score', next: 'Next →', seeRes: 'See results', play: 'Play',
      menuK: 'Mini games', menuT: 'Think like a <em>QA</em>.',
      menuL: 'Four short games, four real testing skills. No timer: take your time and see your results at the end.',
      found: 'Found', fp: 'False +', q: 'Test', correct: 'Correct', task: 'Task', how: 'How to play',
      r100: 'Flawless! Senior QA eyes.', r80: 'Great, regression passed.', r50: 'Not bad, one more sprint.',
      r0: 'Bugs escaped to prod… Try again!', ac: 'Acceptance criteria',
      note: 'Questions, bugs and tasks are picked at random. Refresh the page or play again and you get a different set.',
      noteS: 'This round was randomly generated · it changes when you replay'
    }
  };
  var c = function (k) { return C[L()][k]; };

  var ICON = {
    ai: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
    bug: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v3M11 14h.01"/></svg>',
    flaky: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
    form: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/></svg>'
  };

  var META = {
    ai: {
      name: { tr: 'AI Test Lab', en: 'AI Test Lab' }, tag: { tr: 'AI test otomasyonu · MCP', en: 'AI test automation · MCP' },
      desc: { tr: "LLM, agent, MCP, sürücü ve cihazı doğru bağla; pipeline'ı çalıştır, AI'ın ürettiği testi ve raporu gör.", en: 'Wire the LLM, agent, MCP, driver and device correctly, run the pipeline and see the test and report AI produces.' },
      meta: { tr: '≈ 4 dk · 3 seviye', en: '≈ 4 min · 3 levels' }, dev: 'ai', badge: { tr: 'Öne çıkan', en: 'Featured' },
      steps: { tr: ['Görevi ve platformu oku', 'Bileşenleri doğru yuvalara sürükle', '▶ Çalıştır: eksik ya da yanlışsa sistem hata verir'], en: ['Read the task and the platform', 'Drag the components into the right slots', '▶ Run: a missing or wrong piece throws an error'] }
    },
    bug: {
      name: { tr: 'Hata Avı', en: 'Bug Hunt' }, tag: { tr: 'UI testi · mobil', en: 'UI testing · mobile' },
      desc: { tr: 'Ödeme ekranını kabul kriterlerine göre test et, 5 gizli hatayı yakala.', en: 'Test a checkout screen against its acceptance criteria and catch 5 hidden bugs.' },
      meta: { tr: '≈ 2 dk · 5 hata', en: '≈ 2 min · 5 bugs' }, dev: 'phone',
      steps: { tr: ['Görevi ve kabul kriterlerini oku', 'Kritere uymayan alana tıkla', '"Bitir"e bas, bug raporunu gör'], en: ['Read the task and its acceptance criteria', 'Click anything that breaks a criterion', 'Hit "Finish" and read your bug report'] }
    },
    flaky: {
      name: { tr: 'Flaky mi, Bug mı?', en: 'Flaky or Bug?' }, tag: { tr: 'Hata analizi · CI', en: 'Failure triage · CI' },
      desc: { tr: "CI'da kırmızı yanan testlerin geçmişine ve loguna bak, nedenini teşhis et.", en: 'Read the history and logs of failing CI tests and diagnose the cause.' },
      meta: { tr: '≈ 2 dk · 6 test', en: '≈ 2 min · 6 tests' }, dev: 'web',
      steps: { tr: ['Koşu geçmişine ve hata loguna bak', 'Kırmızının nedenini seç', 'Açıklamayı oku, sonraki teste geç'], en: ['Check the run history and error log', 'Pick why the test is red', 'Read the explanation, move on'] }
    },
    form: {
      name: { tr: 'Gereksinimi Test Et', en: 'Test the Requirement' }, tag: { tr: 'Sınır değer testi · form', en: 'Boundary testing · form' },
      desc: { tr: 'Bir kural, çalışan bir form. Değer gir, uygulamanın kurala uyup uymadığına sen karar ver.', en: 'One rule, a working form. Enter values and decide whether the app follows the rule.' },
      meta: { tr: '≈ 3 dk · 5 görev', en: '≈ 3 min · 5 tasks' }, dev: 'phone',
      steps: { tr: ['Görevdeki kuralı oku', 'Forma değer yaz, "Gönder"e bas', 'Karar ver: bug var mı?'], en: ['Read the rule in the task', 'Type a value, press "Submit"', 'Decide: is there a bug?'] }
    }
  };

  /* ---------- Yönetim ---------- */
  var cur = 'menu', S = {};

  function head(id) {
    var m = META[id];
    var st = tx(m.steps).map(function (s, i) { return '<li><b>' + (i + 1) + '</b><span>' + s + '</span></li>'; }).join('');
    return '<div class="g-bar2"><button class="g-back" type="button" data-act="menu">' + c('back') + '</button>' +
      '<span class="mono g-chip">' + tx(m.tag) + '</span></div>' +
      '<h2 class="g-modal-title">' + tx(m.name) + '</h2>' +
      '<ol class="g-steps" aria-label="' + c('how') + '">' + st + '</ol>' +
      (S.over ? '' : '<p class="g-rnd mono">🔀 ' + c('noteS') + '</p>');
  }
  function rating(p) { return p >= 100 ? c('r100') : p >= 80 ? c('r80') : p >= 50 ? c('r50') : c('r0'); }
  function resultCard(extra) {
    var p = S.pct, ok = p >= 80;
    return '<div class="g-card g-res g-res-in"><p class="mono g-tag ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'BUILD SUCCESS' : 'BUILD FAILED') + ' · ' + p + '%</p>' +
      '<h3>' + rating(p) + '</h3>' +
      '<p class="mono g-score">' + c('score') + ': <b>' + p + '</b>/100</p>' +
      (extra ? '<p class="mono g-best">' + extra + '</p>' : '') +
      '<div class="g-acts"><button class="btn btn-primary" type="button" data-act="again">' + c('again') + '</button>' +
      '<button class="btn g-ghost" type="button" data-act="menu">' + c('others') + '</button></div></div>';
  }
  function browser(url, body) {
    return '<div class="g-browser"><div class="g-bwbar"><i></i><i></i><i></i><span class="mono">' + url + '</span></div><div class="g-bwbody">' + body + '</div></div>';
  }

  function show(id) {
    cur = id; S = {};
    if (id !== 'menu') GAMES[id].start();
    render();
    inner.scrollTop = 0;
  }
  function render() {
    if (cur === 'menu') return renderMenu();
    GAMES[cur].render();
  }

  function renderMenu() {
    var h = '<header class="g-modal-head"><p class="kicker mono">' + c('menuK') + '</p><h2 class="g-modal-title">' + c('menuT') + '</h2><p class="g-modal-lead">' + c('menuL') + '</p><p class="g-note2">🔀 ' + c('note') + '</p></header><div class="g-menu">';
    ['ai', 'bug', 'flaky', 'form'].forEach(function (id, i) {
      var m = META[id];
      var art = m.dev === 'ai'
        ? '<span class="g-mini-ai"><i>🧠</i><b></b><i>🤖</i><b></b><i>🔌</i><b></b><i>📱</i></span>'
        : m.dev === 'web'
        ? '<span class="g-mini-web"><span class="g-mini-bar"><i></i><i></i><i></i></span><span class="g-mini-runs"><i class="p"></i><i class="f"></i><i class="p"></i><i class="f"></i><i class="p"></i></span><span class="g-mini-l"></span><span class="g-mini-l s"></span></span>'
        : '<span class="g-mini-phone"><span class="g-mini-l"></span><span class="g-mini-box"></span><span class="g-mini-box"></span><span class="g-mini-btn"></span></span>';
      h += '<button class="g-pick g-pick-' + i + (m.badge ? ' g-pick-feat' : '') + '" type="button" data-act="play" data-game="' + id + '">' +
        '<span class="g-pick-art">' + (m.badge ? '<span class="g-badge mono">★ ' + tx(m.badge) + '</span>' : '') + art + '<span class="g-pick-ic">' + ICON[id] + '</span></span>' +
        '<span class="g-pick-body"><span class="mono g-chip">' + tx(m.tag) + '</span>' +
        '<strong>' + tx(m.name) + '</strong><span class="g-pick-d">' + tx(m.desc) + '</span>' +
        '<span class="g-pick-f"><span class="mono">' + tx(m.meta) + '</span><span class="g-pick-go">' + c('play') + ' →</span></span></span></button>';
    });
    view.innerHTML = h + '</div>';
  }

  /* ================= 1) HATA AVI ================= */
  var UI = {
    tr: {
      title: 'Ödeme', titleb: 'Ödme', n3b: 'Şarj Kab…', frac: '2,5', subb: '₺1.705', items: 'Sepetim', qty: 'Adet', sub: 'Ara toplam', disc: 'İndirim',
      date: 'Teslimat', total: 'Toplam', card: 'Kart numarası', exp: 'SKT', cvv: 'CVV',
      email: 'E-posta', valid: 'Geçerli', n1: 'Kablosuz Kulaklık', n1b: 'Kablosuz Kulakılk',
      n2: 'Telefon Kılıfı', n3: 'Şarj Kablosu', p1: '₺1.250', p2: '₺300', p2b: '$300', p3: '₺200',
      subv: '₺1.750', discl: '%10', discb: '%120', discv: '−₺175', datev: '14 Mart', dateb: '31 Şubat',
      totv: '₺1.575', totb: '₺1.675', btn: 'Ödemeyi Tamamla', btnb: 'Ödemeyi Tamamal',
      btnamt: '₺1.575', btnamtb: '₺1.557', note: '256-bit SSL ile güvenli ödeme', escaped: "Prod'a kaçtı",
      report: 'Bug Report · Sprint 42', empty: 'Henüz kayıt yok. Bulduğun her hata burada bir bilet olarak açılır.',
      taskT: 'TASK-101 · Ödeme ekranını test et',
      sev: { c: 'Kritik', M: 'Major', m: 'Minor' },
      ac: ['Sepet rozeti, sepetteki ürün sayısını göstermeli', 'Fiyatlar geçerli ₺ tutarı olmalı', 'Adet 1 veya üzeri tam sayı olmalı', 'İndirim %0–100 arasında olmalı',
        'Ara toplam = ürün tutarlarının toplamı; toplam = ara toplam − indirim', 'Teslimat tarihi gerçek bir tarih olmalı', 'Kart 16 hane, SKT ileri tarihli, CVV gizli olmalı',
        'E-posta geçerli formatta olmalı', 'Buton tutarı toplamla aynı olmalı', 'Metinler yazım hatasız, eksiksiz ve okunabilir olmalı']
    },
    en: {
      title: 'Checkout', titleb: 'Chekout', n3b: 'Charging Ca…', frac: '2.5', subb: '₺1,705', items: 'My cart', qty: 'Qty', sub: 'Subtotal', disc: 'Discount',
      date: 'Delivery', total: 'Total', card: 'Card number', exp: 'Expiry', cvv: 'CVV',
      email: 'Email', valid: 'Valid', n1: 'Wireless Earbuds', n1b: 'Wireless Earbusd',
      n2: 'Phone Case', n3: 'Charging Cable', p1: '₺1,250', p2: '₺300', p2b: '$300', p3: '₺200',
      subv: '₺1,750', discl: '10%', discb: '120%', discv: '−₺175', datev: '14 March', dateb: '31 February',
      totv: '₺1,575', totb: '₺1,675', btn: 'Complete Payment', btnb: 'Complete Paymnet',
      btnamt: '₺1,575', btnamtb: '₺1,557', note: 'Secure payment with 256-bit SSL', escaped: 'Escaped to prod',
      report: 'Bug Report · Sprint 42', empty: 'No tickets yet. Every bug you find is filed here as a ticket.',
      taskT: 'TASK-101 · Test the checkout screen',
      sev: { c: 'Critical', M: 'Major', m: 'Minor' },
      ac: ['The cart badge shows the number of items in the cart', 'Prices are valid ₺ amounts', 'Quantity is a whole number of 1 or more', 'Discount is between 0–100%',
        'Subtotal = sum of item prices; total = subtotal − discount', 'Delivery date is a real date', 'Card has 16 digits, expiry is in the future, CVV is masked',
        'Email has a valid format', 'Button amount equals the total', 'Texts are typo-free, complete and readable']
    }
  };
  var BUGS = [
    { id: 'badge', el: 'badge', s: 'M', tr: 'Sepet rozeti 5 ürün gösteriyor, sepette 3 ürün var', en: 'Cart badge shows 5 items, cart has 3' },
    { id: 'name1', el: 'name1', s: 'm', tr: 'Ürün adında yazım hatası', en: 'Typo in product name' },
    { id: 'cur', el: 'price2', s: 'M', tr: 'Para birimi tutarsız: ₺ yerine $', en: 'Currency mismatch: $ instead of ₺' },
    { id: 'qty', el: 'qty3', s: 'c', tr: 'Negatif adet (-1) kabul ediliyor', en: 'Negative quantity (-1) accepted' },
    { id: 'disc', el: 'disc', s: 'c', tr: "%100'ün üzerinde indirim oranı", en: 'Discount rate above 100%' },
    { id: 'total', el: 'total', g: 'sum', s: 'c', tr: 'Toplam yanlış: 1.750 − 175 ≠ 1.675', en: 'Wrong total: 1,750 − 175 ≠ 1,675' },
    { id: 'date', el: 'date', s: 'M', tr: 'Geçersiz teslimat tarihi (31 Şubat)', en: 'Invalid delivery date (31 February)' },
    { id: 'card', el: 'card', s: 'M', tr: 'Kart numarası 17 hane, validasyon yok', en: 'Card number has 17 digits, no validation' },
    { id: 'exp', el: 'exp', s: 'c', tr: 'Süresi geçmiş kart "Geçerli" görünüyor', en: 'Expired card shown as "Valid"' },
    { id: 'cvv', el: 'cvv', s: 'c', tr: 'CVV maskelenmeden açık gösteriliyor', en: 'CVV is shown unmasked' },
    { id: 'email', el: 'email', s: 'M', tr: 'Geçersiz e-posta validasyondan geçiyor', en: 'Invalid email passes validation' },
    { id: 'btnT', el: 'btn', s: 'm', tr: 'Ödeme butonunda yazım hatası', en: 'Typo on the payment button' },
    { id: 'btnA', el: 'btn', s: 'c', tr: 'Buton tutarı toplamla uyuşmuyor', en: 'Button amount differs from total' },
    { id: 'note', el: 'note', s: 'm', tr: 'Düşük kontrast: metin okunmuyor (WCAG)', en: 'Low contrast: text unreadable (WCAG)' },
    { id: 'title', el: 'title', s: 'm', tr: 'Sayfa başlığında yazım hatası', en: 'Typo in the page title' },
    { id: 'nan', el: 'price3', s: 'c', tr: 'Fiyat yerine "₺NaN" görünüyor', en: 'Price shows "₺NaN"' },
    { id: 'frac', el: 'qty2', s: 'M', tr: 'Küsuratlı adet (2,5) kabul ediliyor', en: 'Fractional quantity (2.5) accepted' },
    { id: 'sub', el: 'sub', g: 'sum', s: 'c', tr: 'Ara toplam yanlış: 1.250 + 300 + 200 ≠ 1.705', en: 'Wrong subtotal: 1,250 + 300 + 200 ≠ 1,705' },
    { id: 'name3', el: 'name3', s: 'm', tr: 'Ürün adı yarıda kesiliyor', en: 'Product name is cut off' }
  ];
  var cartSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 7H6"/></svg>';

  var BugHunt = {
    start: function () {
      var used = {}, n = 0; S.active = {}; S.found = []; S.fp = 0; S.over = false;
      var ids = [];
      freshOrder('bug', BUGS, function (b) { return b.id; }).forEach(function (b) {
        var g = b.g || b.el;
        if (n < 5 && !used[b.el] && !used[g]) { used[b.el] = 1; used[g] = 1; S.active[b.el] = b; ids.push(b.id); n++; }
      });
      remember('bug', ids);
    },
    has: function (id) { for (var k in S.active) if (S.active[k].id === id) return true; return false; },
    el: function (name, html, cls) {
      var b = S.active[name], st = b ? S.found.indexOf(b.id) : -1;
      var k = 'g-el' + (cls ? ' ' + cls : ''), attr = '';
      if (st > -1) { k += ' is-found'; attr = ' data-n="' + (st + 1) + '"'; }
      else if (S.over && b) k += ' is-missed';
      return '<span class="' + k + '" data-act="pick" data-el="' + name + '"' + attr + '>' + html + '</span>';
    },
    phone: function () {
      var u = UI[L()], e = this.el.bind(this), has = this.has, h = '';
      h += '<div class="g-top">' + e('title', has('title') ? u.titleb : u.title, 'g-h') + e('badge', cartSvg + '<b>' + (has('badge') ? 5 : 3) + '</b>', 'g-cart') + '</div>';
      h += '<p class="g-sec mono">' + u.items + '</p>';
      h += '<div class="g-item"><span class="g-thumb t1"></span><div>' + e('name1', has('name1') ? u.n1b : u.n1, 'g-name') + e('qty1', u.qty + ': 1', 'g-meta') + '</div>' + e('price1', u.p1, 'g-price') + '</div>';
      h += '<div class="g-item"><span class="g-thumb t2"></span><div>' + e('name2', u.n2, 'g-name') + e('qty2', u.qty + ': ' + (has('frac') ? u.frac : '2'), 'g-meta') + '</div>' + e('price2', has('cur') ? u.p2b : u.p2, 'g-price') + '</div>';
      h += '<div class="g-item"><span class="g-thumb t3"></span><div>' + e('name3', has('name3') ? u.n3b : u.n3, 'g-name') + e('qty3', u.qty + ': ' + (has('qty') ? '-1' : '1'), 'g-meta') + '</div>' + e('price3', has('nan') ? '₺NaN' : u.p3, 'g-price') + '</div>';
      h += '<div class="g-sum">' + e('sub', '<span>' + u.sub + '</span><span>' + (has('sub') ? u.subb : u.subv) + '</span>', 'g-row');
      h += e('disc', '<span>' + u.disc + ' (' + (has('disc') ? u.discb : u.discl) + ')</span><span>' + u.discv + '</span>', 'g-row');
      h += e('date', '<span>' + u.date + '</span><span>' + (has('date') ? u.dateb : u.datev) + '</span>', 'g-row');
      h += e('total', '<span>' + u.total + '</span><span>' + (has('total') ? u.totb : u.totv) + '</span>', 'g-row g-total') + '</div>';
      h += '<div class="g-form">';
      h += '<label class="g-f g-wide"><small>' + u.card + '</small>' + e('card', has('card') ? '4242 4242 4242 42424' : '4242 4242 4242 4242', 'g-in mono') + '</label>';
      h += '<label class="g-f"><small>' + u.exp + '</small>' + e('exp', (has('exp') ? '08/19' : '08/29') + ' <i class="g-ok">' + u.valid + '</i>', 'g-in mono') + '</label>';
      h += '<label class="g-f"><small>' + u.cvv + '</small>' + e('cvv', has('cvv') ? '123' : '•••', 'g-in mono') + '</label>';
      h += '<label class="g-f g-wide"><small>' + u.email + '</small>' + e('email', (has('email') ? 'resat@@mail.com' : 'resat@mail.com') + ' <i class="g-ok">✓</i>', 'g-in') + '</label></div>';
      h += e('btn', (has('btnT') ? u.btnb : u.btn) + ' · ' + (has('btnA') ? u.btnamtb : u.btnamt), 'g-btn');
      h += e('note', '🔒 ' + u.note, 'g-note' + (has('note') ? ' g-lowc' : ''));
      return h;
    },
    tickets: function () {
      var u = UI[L()], h = '', k = 0;
      function tk(b, escd) {
        return '<li class="g-tk sev-' + b.s + (escd ? ' is-esc' : '') + '"><span class="mono g-key">QA-' + (101 + k++) + '</span><span class="g-tt">' + b[L()] + '</span><span class="g-sev mono">' + (escd ? u.escaped : u.sev[b.s]) + '</span></li>';
      }
      S.found.forEach(function (id) { h += tk(BUGS.filter(function (b) { return b.id === id; })[0], false); });
      if (S.over) Object.keys(S.active).forEach(function (e) { if (S.found.indexOf(S.active[e].id) < 0) h += tk(S.active[e], true); });
      return h || '<li class="g-empty">' + u.empty + '</li>';
    },
    render: function () {
      var u = UI[L()];
      var task = '<div class="g-task"><p class="mono g-task-k"><span>' + c('task') + '</span>' + u.taskT + '</p><p class="g-ac-h">' + c('ac') + '</p><ul class="g-ac">' +
        u.ac.map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ul></div>';
      var side = S.over ? resultCard(S.found.length + '/5 bug · ' + S.fp + ' false positive') :
        '<div class="g-task-d">' + task + '</div><div class="g-hud g-hud2"><div><span class="mono g-lbl">' + c('found') + '</span><strong class="mono">' + S.found.length + '/5</strong></div>' +
        '<div><span class="mono g-lbl">' + c('fp') + '</span><strong class="mono">' + S.fp + '</strong></div></div>' +
        '<button class="btn btn-primary g-finish" type="button" data-act="finish">✓ ' + c('finish') + '</button>';
      view.innerHTML = head('bug') + (S.over ? '' : '<div class="g-task-m">' + task + '</div>') + '<div class="game' + (S.over ? ' is-over' : ' is-run') + '">' +
        '<div class="g-stage"><div class="g-phone">' + this.phone() + '</div></div>' +
        '<aside class="g-panel">' + side + '<div class="g-report"><p class="mono g-report-h"><span class="g-dot"></span>' + u.report + '</p>' +
        '<ol class="g-tickets">' + this.tickets() + '</ol></div></aside></div>';
    },
    finish: function () {
      S.over = true;
      S.pct = Math.max(0, S.found.length * 20 - S.fp * 5);
      this.render();
      var p = view.querySelector('.g-panel');
      if (p && window.innerWidth < 900) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    act: function (act, t) {
      if (act === 'finish') return this.finish();
      if (act !== 'pick' || S.over) return;
      var b = S.active[t.dataset.el];
      if (b && S.found.indexOf(b.id) < 0) {
        S.found.push(b.id); this.render();
        if (S.found.length === 5) this.finish();
      } else if (!b) {
        S.fp++; this.render();
        var w = view.querySelector('[data-el="' + t.dataset.el + '"]');
        if (w) w.classList.add('is-wrong');
      }
    }
  };

  /* ================= 2) FLAKY MI, BUG MI? ================= */
  var LBL = {
    flaky: { tr: 'Flaky test', en: 'Flaky test' },
    bug: { tr: 'Gerçek bug', en: 'Real bug' },
    env: { tr: 'Ortam sorunu', en: 'Environment issue' }
  };
  var LBLD = {
    flaky: { tr: 'Kod değişmeden bazen geçer, bazen kalır', en: 'Passes and fails with no code change' },
    bug: { tr: 'Bir değişiklikten sonra her koşuda kalır', en: 'Fails on every run after a change' },
    env: { tr: 'Sorun kodda değil: sunucu, cihaz, ağ, ayar', en: 'Not the code: server, device, network, config' }
  };
  var CASES = [
    { n: 'checkout.applyCoupon()', r: 'pfppfp', a: 'flaky', m: 'web · Chrome · staging',
      log: 'TimeoutException: element #coupon-apply not clickable after 5000 ms',
      x: { tr: 'Kod değişmeden bazen geçip bazen kalıyor ve hata bir bekleme sorunu. Çözüm: explicit wait.', en: 'It passes and fails with no code change, and the error is a wait issue. Fix: explicit waits.' } },
    { n: 'auth.loginWithValidUser()', r: 'pppfff', a: 'bug', m: 'api · staging',
      log: { tr: 'AssertionError: expected status 200 but was 500\n↳ ilk kırmızı: commit a3f9c2 "refactor: auth service"', en: 'AssertionError: expected status 200 but was 500\n↳ first red: commit a3f9c2 "refactor: auth service"' },
      x: { tr: "Belirli bir commit'ten sonra her koşuda kalıyor ve sunucu 500 dönüyor: gerçek bir regression.", en: 'Fails on every run after a specific commit and the server returns 500: a real regression.' } },
    { n: 'payment.threeDSRedirect()', r: 'ffffff', a: 'env', m: { tr: 'api · staging (prod: ✓ geçiyor)', en: 'api · staging (prod: ✓ passing)' },
      log: 'UnknownHostException: bank-sandbox.test',
      x: { tr: "Sorun kodda değil: bankanın sandbox adresine staging'den ulaşılamıyor. Aynı test prod'da geçiyor.", en: 'Not the code: the bank sandbox host cannot be reached from staging. Same test passes in prod.' } },
    { n: 'search.filterByCategory()', r: 'ppfpfp', a: 'flaky', m: 'web · Firefox · staging',
      log: 'StaleElementReferenceException: element is not attached to the page document',
      x: { tr: 'Sayfa yenilenirken eski element referansı kullanılıyor, bu yüzden aralıklı kalıyor. Çözüm: elementi yeniden bul.', en: 'A stale element reference is used while the page re-renders, so it fails intermittently. Fix: re-locate the element.' } },
    { n: 'transfer.insufficientBalance()', r: 'pppfff', a: 'bug', m: 'api · staging',
      log: { tr: 'expected error "Yetersiz bakiye" but transfer succeeded\n↳ ilk kırmızı: commit 7be21d "feat: transfer limits"', en: 'expected error "Insufficient balance" but transfer succeeded\n↳ first red: commit 7be21d "feat: transfer limits"' },
      x: { tr: 'Yeni commit sonrası bakiye kontrolü atlanıyor ve test her koşuda kalıyor: gerçek ve kritik bir bug.', en: 'After the new commit the balance check is skipped and the test fails on every run: a real, critical bug.' } },
    { n: 'user.getProfile()', r: 'ffffff', a: 'env', m: { tr: 'api · Jenkins CI (lokalde ✓ geçiyor)', en: 'api · Jenkins CI (✓ passes locally)' },
      log: '401 Unauthorized: token expired (CI secret API_TOKEN)',
      x: { tr: "Lokalde geçiyor, CI'da süresi dolmuş bir şifre (secret) yüzünden kalıyor: ayar, yani ortam sorunu.", en: 'Passes locally, fails in CI because of an expired secret: a configuration (environment) issue.' } },
    { n: 'profile.uploadPhoto()', r: 'pfpfpp', a: 'flaky', m: { tr: 'api · paralel koşum', en: 'api · parallel run' },
      log: 'IntegrityError: user "qa_photo_01" already exists (shared fixture)',
      x: { tr: 'Paralel koşan testler aynı test verisini paylaşıyor, sonuç koşu sırasına göre değişiyor. Çözüm: her teste benzersiz veri.', en: 'Parallel tests share the same test data, so the result depends on order. Fix: unique data per test.' } },
    { n: 'tv.launchApp()', r: 'ffffff', a: 'env', m: { tr: 'Android TV · cihaz çiftliği', en: 'Android TV · device farm' },
      log: 'adb: device "emulator-5554" offline',
      x: { tr: 'Test başlamadan cihaz bağlantısı kopuyor: altyapı, yani ortam sorunu.', en: 'The device connection drops before the test even starts: an infrastructure (environment) issue.' } },
    { n: 'cart.totalWithDiscount()', r: 'pppfff', a: 'bug', m: 'web · Chrome · staging',
      log: { tr: 'expected total ₺1.575 but was ₺1.675\n↳ ilk kırmızı: commit e41c09 "feat: new discount engine"', en: 'expected total ₺1,575 but was ₺1,675\n↳ first red: commit e41c09 "feat: new discount engine"' },
      x: { tr: 'Yeni indirim motorundan sonra toplam her seferinde yanlış hesaplanıyor: gerçek bug.', en: 'Since the new discount engine the total is wrong every time: a real bug.' } },
    { n: 'notification.pushReceived()', r: 'pfpppf', a: 'flaky', m: { tr: 'iOS · gerçek cihaz', en: 'iOS · real device' },
      log: 'AssertionError: push notification not received within 3 s',
      x: { tr: 'Bildirim bazen 3 saniyeden geç geliyor; kod aynı, sonuç değişiyor. Çözüm: sabit bekleme yerine polling ve makul timeout.', en: 'The push sometimes arrives after 3 s; same code, different result. Fix: polling with a sensible timeout.' } },
    { n: 'order.cancelOrder()', r: 'ppppff', a: 'bug', m: 'api · staging',
      log: { tr: 'expected status "CANCELLED" but was "SHIPPED"\n↳ ilk kırmızı: commit 9d1e44 "fix: order state machine"', en: 'expected status "CANCELLED" but was "SHIPPED"\n↳ first red: commit 9d1e44 "fix: order state machine"' },
      x: { tr: 'Sipariş durum makinesindeki değişiklikten sonra iptal her seferinde yanlış duruma geçiyor: gerçek bug.', en: 'After the state machine change, cancel moves to the wrong status every time: a real bug.' } },
    { n: 'report.exportPdf()', r: 'ffffff', a: 'env', m: 'web · Selenium Grid',
      log: 'SessionNotCreatedException: ChromeDriver 129 does not support Chrome 131',
      x: { tr: "Test hiç başlamıyor: Grid'deki tarayıcı ve sürücü sürümleri uyumsuz. Ortam sorunu.", en: 'The test never starts: browser and driver versions on the Grid do not match. An environment issue.' } },
    { n: 'perf.homepageLoad()', r: 'ffffff', a: 'env', m: { tr: 'k6 · performans ortamı', en: 'k6 · performance env' },
      log: 'http_req_failed: 100% · dial tcp 10.0.4.12:8080: connection refused',
      x: { tr: 'İsteklerin hepsi "connection refused" alıyor: servis ayakta değil. Önce ortam ayağa kalkmalı.', en: 'Every request gets "connection refused": the service is down. The environment must come up first.' } },
    { n: 'login.rememberMe()', r: 'pfpfpp', a: 'flaky', m: { tr: 'web · paralel koşum', en: 'web · parallel run' },
      log: 'expected cookie "remember_me" but it was not found (cleared by another test)',
      x: { tr: 'Başka bir test aynı anda çerezleri temizliyor; sonuç koşu sırasına bağlı. Çözüm: testleri izole et.', en: 'Another test clears cookies at the same time; the result depends on order. Fix: isolate tests.' } },
    { n: 'invoice.vatCalculation()', r: 'pppfff', a: 'bug', m: 'api · staging',
      log: { tr: 'expected VAT ₺200 but was ₺180\n↳ ilk kırmızı: commit 4c7a10 "chore: update tax rates"', en: 'expected VAT ₺200 but was ₺180\n↳ first red: commit 4c7a10 "chore: update tax rates"' },
      x: { tr: 'Vergi oranı güncellemesinden sonra KDV her seferinde yanlış: gerçek bug.', en: 'Since the tax rate update the VAT is wrong every time: a real bug.' } }
  ];

  var Flaky = {
    start: function () {
      S.list = freshOrder('flaky', CASES, function (k) { return k.n; }).slice(0, 6);
      remember('flaky', S.list.map(function (k) { return k.n; }));
      S.i = 0; S.ans = []; S.over = false;
    },
    okCount: function () { return S.list.filter(function (k, j) { return S.ans[j] === k.a; }).length; },
    render: function () {
      var h = head('flaky');
      if (S.over) {
        var rows = S.list.map(function (k, j) {
          var ok = S.ans[j] === k.a;
          return '<li class="g-sumrow ' + (ok ? 'ok' : 'no') + '"><span class="g-mark">' + (ok ? '✓' : '✗') + '</span><span class="mono">' + k.n + '</span><span class="g-sev mono">' + tx(LBL[k.a]) + '</span></li>';
        }).join('');
        view.innerHTML = h + '<div class="g-two">' + resultCard(this.okCount() + '/' + S.list.length + ' ' + c('correct').toLowerCase()) + '<ol class="g-sumlist">' + rows + '</ol></div>';
        return;
      }
      var k = S.list[S.i], a = S.ans[S.i], done = a != null, en = L() === 'en';
      var runs = k.r.split('').map(function (r, j) {
        return '<span class="g-run ' + r + '"><b>' + (r === 'p' ? '✓' : '✗') + '</b><small class="mono">#' + (1281 + j) + '</small></span>';
      }).join('');
      var body = '<div class="g-ci-h"><span class="g-ci-st mono">FAILED</span><strong class="mono">' + k.n + '</strong><span class="mono g-case-m">' + tx(k.m) + '</span></div>' +
        '<p class="mono g-lbl">' + (en ? 'Last 6 runs · old → new' : 'Son 6 koşu · eski → yeni') + '</p><div class="g-runs">' + runs + '</div>' +
        '<p class="mono g-lbl">' + (en ? 'Error log' : 'Hata logu') + '</p><pre class="g-log mono">' + esc(tx(k.log)) + '</pre>';
      var ch = ['flaky', 'bug', 'env'].map(function (o) {
        var cls = 'g-opt' + (done ? (o === k.a ? ' is-ok' : o === a ? ' is-no' : ' is-dim') : '');
        return '<button class="' + cls + '" type="button" data-act="ans" data-v="' + o + '"' + (done ? ' disabled' : '') + '><b>' + tx(LBL[o]) + '</b><small>' + tx(LBLD[o]) + '</small></button>';
      }).join('');
      h += '<div class="g-prog mono"><span>' + c('q') + ' ' + (S.i + 1) + '/' + S.list.length + '</span><span>' + c('correct') + ': ' + this.okCount() + '</span></div>' +
        '<div class="g-bar3"><span style="transform:scaleX(' + ((S.i + (done ? 1 : 0)) / S.list.length) + ')"></span></div>' +
        browser('ci.qa-lab.dev/job/regression/1286', body) +
        '<p class="g-ask">' + (en ? 'Why is this test red?' : 'Bu test neden kırmızı?') + '</p>' +
        '<div class="g-opts">' + ch + '</div>' +
        (done ? '<p class="g-exp ' + (a === k.a ? 'ok' : 'no') + '"><b>' + (a === k.a ? '✓ ' + c('correct') + '!' : '✗ ' + (en ? 'Answer: ' : 'Doğru cevap: ') + tx(LBL[k.a]) + '.') + '</b> ' + tx(k.x) + '</p>' : '') +
        '<div class="g-foot">' + (done ? '<button class="btn btn-primary" type="button" data-act="next">' + (S.i + 1 < S.list.length ? c('next') : c('seeRes')) + '</button>' : '') +
        '<button class="g-link" type="button" data-act="finish">' + c('finish') + '</button></div>';
      view.innerHTML = h;
    },
    finish: function () {
      S.over = true;
      S.pct = Math.round(this.okCount() / S.list.length * 100);
      this.render(); inner.scrollTop = 0;
    },
    act: function (act, t) {
      if (S.over) return;
      if (act === 'ans' && S.ans[S.i] == null) {
        S.ans[S.i] = t.dataset.v; this.render();
        var ex = view.querySelector('.g-exp'); if (ex) ex.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      else if (act === 'next') { if (S.i + 1 < S.list.length) { S.i++; this.render(); inner.scrollTop = 0; } else this.finish(); }
      else if (act === 'finish') this.finish();
    }
  };

  /* ================= 3) GEREKSİNİMİ TEST ET ================= */
  var FORMS = [
    { app: { tr: 'Kayıt ol', en: 'Sign up' }, f: { tr: 'Yaş', en: 'Age' }, kind: 'num', min: 18, max: 65, ph: '30',
      rule: { tr: 'Yaş alanı 18 ile 65 arasındaki değerleri (18 ve 65 dahil) kabul etmeli, diğer tüm değerleri reddetmeli.', en: 'The age field must accept values from 18 to 65 (inclusive) and reject everything else.' },
      okM: { tr: 'Kayıt başarılı', en: 'Signed up' }, btn: { tr: 'Kayıt ol', en: 'Sign up' }, bugs: [[18, 66], [19, 65]] },
    { app: { tr: 'Şifre oluştur', en: 'Create password' }, f: { tr: 'Yeni şifre', en: 'New password' }, kind: 'len', min: 8, max: 20, ph: '••••••••',
      rule: { tr: 'Şifre en az 8, en fazla 20 karakter olmalı. Bu aralığın dışındaki şifreler reddedilmeli.', en: 'A password must be at least 8 and at most 20 characters. Anything outside this range must be rejected.' },
      okM: { tr: 'Şifre kaydedildi', en: 'Password saved' }, btn: { tr: 'Kaydet', en: 'Save' }, bugs: [[8, 21], [9, 20]] },
    { app: { tr: 'Sepet', en: 'Cart' }, f: { tr: 'Adet', en: 'Quantity' }, kind: 'num', min: 1, max: 10, ph: '2',
      rule: { tr: 'Bir üründen sepete en az 1, en fazla 10 adet eklenebilmeli.', en: 'A product can be added to the cart with a quantity of at least 1 and at most 10.' },
      okM: { tr: 'Sepete eklendi', en: 'Added to cart' }, btn: { tr: 'Sepete ekle', en: 'Add to cart' }, bugs: [[1, 9], [0, 10]] },
    { app: { tr: 'Para transferi', en: 'Money transfer' }, f: { tr: 'Tutar (₺)', en: 'Amount (₺)' }, kind: 'num', min: 100, max: 50000, ph: '1000',
      rule: { tr: 'Tek seferde en az ₺100, en fazla ₺50.000 transfer yapılabilmeli.', en: 'A single transfer must be at least ₺100 and at most ₺50,000.' },
      okM: { tr: 'Transfer onaylandı', en: 'Transfer approved' }, btn: { tr: 'Gönder', en: 'Send' }, bugs: [[100, 50001], [101, 50000]] },
    { app: { tr: 'Kupon kullan', en: 'Redeem coupon' }, f: { tr: 'Kupon kodu', en: 'Coupon code' }, kind: 'len', min: 6, max: 6, ph: 'QA2026',
      rule: { tr: 'Kupon kodu tam olarak 6 karakter olmalı. Daha kısa ya da uzun kodlar reddedilmeli.', en: 'A coupon code must be exactly 6 characters. Shorter or longer codes must be rejected.' },
      okM: { tr: 'Kupon uygulandı', en: 'Coupon applied' }, btn: { tr: 'Uygula', en: 'Apply' }, bugs: [[6, 7], [5, 6]] },
    { app: { tr: 'Profil', en: 'Profile' }, f: { tr: 'Kullanıcı adı', en: 'Username' }, kind: 'len', min: 4, max: 15, ph: 'qa_ninja',
      rule: { tr: 'Kullanıcı adı en az 4, en fazla 15 karakter olmalı.', en: 'A username must be at least 4 and at most 15 characters.' },
      okM: { tr: 'Profil güncellendi', en: 'Profile updated' }, btn: { tr: 'Kaydet', en: 'Save' }, bugs: [[4, 16], [5, 15]] },
    { app: { tr: 'Taksit seçimi', en: 'Installments' }, f: { tr: 'Taksit sayısı', en: 'Installments' }, kind: 'num', min: 1, max: 12, ph: '6',
      rule: { tr: 'Kartla ödemede 1 ile 12 arasında taksit seçilebilmeli.', en: 'Card payments allow 1 to 12 installments.' },
      okM: { tr: 'Taksit seçildi', en: 'Installments set' }, btn: { tr: 'Onayla', en: 'Confirm' }, bugs: [[1, 11], [0, 12]] },
    { app: { tr: 'Telefon doğrulama', en: 'Phone verification' }, f: { tr: 'Telefon (başında 0 olmadan)', en: 'Phone (without leading 0)' }, kind: 'len', min: 10, max: 10, ph: '5321234567',
      rule: { tr: 'Telefon numarası tam 10 hane olmalı. Eksik ya da fazla hane reddedilmeli.', en: 'A phone number must be exactly 10 digits. Fewer or more must be rejected.' },
      okM: { tr: 'Kod gönderildi', en: 'Code sent' }, btn: { tr: 'Kod gönder', en: 'Send code' }, bugs: [[10, 11], [9, 10]] },
    { app: { tr: 'Etkinlik bileti', en: 'Event tickets' }, f: { tr: 'Bilet adedi', en: 'Tickets' }, kind: 'num', min: 1, max: 6, ph: '2',
      rule: { tr: 'Tek siparişte en az 1, en fazla 6 bilet alınabilmeli.', en: 'One order can contain at least 1 and at most 6 tickets.' },
      okM: { tr: 'Biletler sepette', en: 'Tickets in cart' }, btn: { tr: 'Bilet al', en: 'Buy' }, bugs: [[1, 7], [0, 6]] },
    { app: { tr: 'Kargo gönder', en: 'Ship a parcel' }, f: { tr: 'Ağırlık (kg)', en: 'Weight (kg)' }, kind: 'num', min: 1, max: 30, ph: '5',
      rule: { tr: 'Kargo ağırlığı 1 ile 30 kg arasında olmalı.', en: 'A parcel must weigh between 1 and 30 kg.' },
      okM: { tr: 'Kargo oluşturuldu', en: 'Shipment created' }, btn: { tr: 'Devam', en: 'Continue' }, bugs: [[1, 31], [0, 30]] },
    { app: { tr: 'Kart PIN', en: 'Card PIN' }, f: { tr: 'Yeni PIN', en: 'New PIN' }, kind: 'len', min: 4, max: 4, ph: '••••',
      rule: { tr: 'PIN kodu tam olarak 4 hane olmalı.', en: 'A PIN must be exactly 4 digits.' },
      okM: { tr: 'PIN değiştirildi', en: 'PIN changed' }, btn: { tr: 'Değiştir', en: 'Change' }, bugs: [[3, 4], [4, 5]] },
    { app: { tr: 'İndirim tanımla', en: 'Create discount' }, f: { tr: 'İndirim oranı (%)', en: 'Discount rate (%)' }, kind: 'num', min: 1, max: 50, ph: '15',
      rule: { tr: 'Kampanya indirimi %1 ile %50 arasında tanımlanabilmeli.', en: 'A campaign discount must be between 1% and 50%.' },
      okM: { tr: 'Kampanya kaydedildi', en: 'Campaign saved' }, btn: { tr: 'Kaydet', en: 'Save' }, bugs: [[1, 51], [2, 50]] },
    { app: { tr: 'Hesap oluştur', en: 'Create account' }, f: { tr: 'Ad soyad', en: 'Full name' }, kind: 'len', min: 3, max: 30, ph: 'Ada Lovelace',
      rule: { tr: 'Ad soyad en az 3, en fazla 30 karakter olmalı.', en: 'Full name must be at least 3 and at most 30 characters.' },
      okM: { tr: 'Hesap oluşturuldu', en: 'Account created' }, btn: { tr: 'Oluştur', en: 'Create' }, bugs: [[3, 31], [4, 30]] }
  ];
  var FT = {
    tr: {
      chars: 'karakter', submit: 'Gönder', err: 'Hata', bugY: '🐞 Bug var', bugN: '✓ Doğru çalışıyor',
      logH: 'Test kayıtların', logE: 'Henüz test yok. Forma bir değer yaz ve gönder.', need: 'Karar vermek için önce en az bir değer test et.',
      hint: '💡 İpucu', hintT: 'Hatalar çoğunlukla sınırlarda saklanır. Sınırı, bir altını ve bir üstünü dene: ', acc: 'Kabul edildi', rej: 'Reddedildi',
      decide: 'Kararın:', noBug: 'Uygulama kurala uyuyor, sınırlar doğru çalışıyor. "Bug yok" demek de değerli bir test sonucudur.',
      okFix: 'kabul ediliyor, reddedilmeliydi', rejFix: 'reddediliyor, kabul edilmeliydi', bugPre: 'Bug: ', off: ' Klasik sınır hatası (off-by-one).',
      nan: 'Lütfen bir sayı girin', bugL: '← bug', task: 'Görev', rule: 'Kural', taskN: 'Görev'
    },
    en: {
      chars: 'chars', submit: 'Submit', err: 'Error', bugY: '🐞 There is a bug', bugN: '✓ Works correctly',
      logH: 'Your test log', logE: 'No tests yet. Type a value into the form and submit.', need: 'Test at least one value before deciding.',
      hint: '💡 Hint', hintT: 'Bugs usually hide at the edges. Try each limit, one below and one above: ', acc: 'Accepted', rej: 'Rejected',
      decide: 'Your verdict:', noBug: 'The app follows the rule; the boundaries work. "No bug" is a valuable test result too.',
      okFix: 'is accepted but should be rejected', rejFix: 'is rejected but should be accepted', bugPre: 'Bug: ', off: ' A classic boundary (off-by-one) bug.',
      nan: 'Please enter a number', bugL: '← bug', task: 'Task', rule: 'Rule', taskN: 'Task'
    }
  };
  var ft = function (k) { return FT[L()][k]; };

  var FormTest = {
    start: function () {
      var nBug = Math.random() < 0.5 ? 2 : 3;
      var flags = shuffle([0, 1, 2, 3, 4]).slice(0, nBug);
      var picked = freshOrder('form', FORMS, function (f) { return f.app.en; }).slice(0, 5);
      remember('form', picked.map(function (f) { return f.app.en; }));
      S.list = picked.map(function (f, j) {
        var b = flags.indexOf(j) > -1 ? f.bugs[Math.floor(Math.random() * 2)] : [f.min, f.max];
        return { f: f, lo: b[0], hi: b[1], buggy: flags.indexOf(j) > -1 };
      });
      S.i = 0; S.log = []; S.v = null; S.hint = false; S.res = []; S.over = false; S.msg = null;
    },
    fmt: function (f, n) { return f.kind === 'len' ? n + ' ' + ft('chars') : num(n); },
    bugText: function (it) {
      var f = it.f, v, acc;
      if (it.lo < f.min) { v = it.lo; acc = true; } else if (it.lo > f.min) { v = f.min; acc = false; }
      else if (it.hi > f.max) { v = it.hi; acc = true; } else { v = f.max; acc = false; }
      return ft('bugPre') + this.fmt(f, v) + ' ' + (acc ? ft('okFix') : ft('rejFix')) + '.' + ft('off');
    },
    hintVals: function (f) {
      var a = f.min === f.max ? [f.min - 1, f.min, f.min + 1] : [f.min - 1, f.min, f.max, f.max + 1];
      var self = this;
      return a.map(function (n) { return self.fmt(f, n); }).join(' · ');
    },
    render: function (keepFocus) {
      var h = head('form'), en = L() === 'en', self = this;
      if (S.over) {
        var rows = S.list.map(function (it, j) {
          var ok = S.res[j] === true;
          return '<li class="g-sumrow ' + (ok ? 'ok' : 'no') + '"><span class="g-mark">' + (ok ? '✓' : '✗') + '</span><span>' + tx(it.f.app) + ' · ' + tx(it.f.f) + '</span><span class="g-sev mono">' + (it.buggy ? (en ? 'had a bug' : 'bug vardı') : (en ? 'no bug' : 'bug yoktu')) + '</span></li>';
        }).join('');
        var nOk = S.res.filter(function (r) { return r === true; }).length;
        view.innerHTML = h + '<div class="g-two">' + resultCard(nOk + '/' + S.list.length + ' ' + c('correct').toLowerCase()) + '<ol class="g-sumlist">' + rows + '</ol></div>';
        return;
      }
      var it = S.list[S.i], f = it.f, done = S.v != null;
      var msg = S.msg ? '<div class="g-toast ' + (S.msg.ok ? 'ok' : 'no') + '">' + (S.msg.ok ? '✓ ' + tx(f.okM) : '✗ ' + S.msg.t) + '</div>' : '';
      var app = '<div class="g-app2"><div class="g-top"><span class="g-h">' + tx(f.app) + '</span><span class="g-av"></span></div>' +
        '<div class="g-hero2"><span class="g-thumb t' + ((S.i % 3) + 1) + '"></span><span><b>QA Store</b><small>' + (en ? 'Secure form' : 'Güvenli form') + '</small></span></div>' +
        '<label class="g-lab" for="gIn">' + tx(f.f) + '</label>' +
        '<input id="gIn" class="g-input' + (f.kind === 'num' ? ' mono' : '') + '" type="text" ' + (f.kind === 'num' ? 'inputmode="numeric" ' : '') + 'placeholder="' + (en ? 'e.g. ' : 'örn. ') + f.ph + '" autocomplete="off"' + (done ? ' disabled' : '') + ' />' +
        (f.kind === 'len' ? '<p class="g-cnt mono" id="gCnt">0 ' + ft('chars') + '</p>' : '') +
        '<button class="g-btn g-btn2" type="button" data-act="send"' + (done ? ' disabled' : '') + '>' + tx(f.btn) + '</button>' + msg + '</div>';
      var log = S.log.length ? S.log.map(function (r) {
        var exp = r.n >= f.min && r.n <= f.max, bad = done && r.acc !== exp && r.valid;
        return '<li class="' + (r.acc ? 'acc' : 'rej') + (bad ? ' is-bug' : '') + '"><span class="mono">' + esc(r.show) + '</span><span>' + (r.acc ? '✓ ' + ft('acc') : '✗ ' + ft('rej')) + '</span>' + (bad ? '<b>' + ft('bugL') + '</b>' : '') + '</li>';
      }).join('') : '<li class="g-empty">' + ft('logE') + '</li>';
      var verdict = done
        ? '<p class="g-exp ' + (S.res[S.i] ? 'ok' : 'no') + '"><b>' + (S.res[S.i] ? '✓ ' + c('correct') + '! ' : '✗ ') + '</b>' + (it.buggy ? this.bugText(it) : ft('noBug')) + '</p>' +
          '<div class="g-foot"><button class="btn btn-primary" type="button" data-act="next">' + (S.i + 1 < S.list.length ? c('next') : c('seeRes')) + '</button><button class="g-link" type="button" data-act="finish">' + c('finish') + '</button></div>'
        : '<p class="g-ask">' + ft('decide') + '</p><div class="g-verdict"><button class="g-opt g-vy" type="button" data-act="verdict" data-v="1"' + (S.log.length ? '' : ' disabled') + '><b>' + ft('bugY') + '</b></button>' +
          '<button class="g-opt g-vn" type="button" data-act="verdict" data-v="0"' + (S.log.length ? '' : ' disabled') + '><b>' + ft('bugN') + '</b></button></div>' +
          (S.log.length ? '' : '<p class="g-need mono">' + ft('need') + '</p>') +
          '<div class="g-foot"><button class="g-link" type="button" data-act="finish">' + c('finish') + '</button></div>';
      var taskF = '<div class="g-task"><p class="mono g-task-k"><span>' + ft('task') + ' ' + (S.i + 1) + '/' + S.list.length + '</span>' + tx(f.app) + ' · ' + tx(f.f) + '</p>' +
        '<p class="g-rule2">' + tx(f.rule) + '</p>' +
        (S.hint ? '<p class="g-hintbox">' + ft('hintT') + '<b class="mono">' + this.hintVals(f) + '</b></p>' : '<button class="g-hintbtn" type="button" data-act="hint">' + ft('hint') + '</button>') + '</div>';
      var panel = '<div class="g-task-d">' + taskF + '</div>' +
        '<p class="mono g-report-h"><span class="g-dot"></span>' + ft('logH') + '</p><ol class="g-tlog">' + log + '</ol>' + verdict;
      view.innerHTML = h + '<div class="g-bar3"><span style="transform:scaleX(' + ((S.i + (done ? 1 : 0)) / S.list.length) + ')"></span></div>' +
        '<div class="g-task-m">' + taskF + '</div><div class="game is-run g-formgame"><div class="g-stage"><div class="g-phone">' + app + '</div></div><aside class="g-panel">' + panel + '</aside></div>';
      if (keepFocus) { var inp = document.getElementById('gIn'); if (inp && !done) inp.focus(); }
    },
    send: function () {
      var inp = document.getElementById('gIn'); if (!inp) return;
      var raw = inp.value, f = S.list[S.i].f, it = S.list[S.i];
      if (raw === '' ) { inp.focus(); return; }
      var n, valid = true, show;
      if (f.kind === 'len') { n = Array.from(raw).length; show = (raw.length > 14 ? raw.slice(0, 14) + '…' : raw) + ' (' + n + ' ' + ft('chars') + ')'; }
      else {
        var clean = raw.replace(/[\s.,₺]/g, '');
        n = /^-?\d+$/.test(clean) ? parseInt(clean, 10) : NaN;
        valid = !isNaN(n); show = valid ? num(n) : raw;
      }
      var acc = valid && n >= it.lo && n <= it.hi;
      S.log.push({ n: n, acc: acc, show: show, valid: valid });
      var errT = !valid ? ft('nan') : (en2() ? 'Invalid ' : 'Geçersiz ') + tx(f.f).toLowerCase();
      S.msg = { ok: acc, t: errT };
      this.render(true);
    },
    act: function (act, t) {
      if (S.over) return;
      if (act === 'send') this.send();
      else if (act === 'hint') { S.hint = true; this.render(); }
      else if (act === 'verdict' && S.v == null && S.log.length) {
        S.v = t.dataset.v === '1'; S.res[S.i] = S.v === S.list[S.i].buggy; this.render();
        var ex = view.querySelector('.g-exp'); if (ex) ex.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else if (act === 'next') {
        if (S.i + 1 < S.list.length) { S.i++; S.log = []; S.v = null; S.hint = false; S.msg = null; this.render(); inner.scrollTop = 0; } else this.finish();
      } else if (act === 'finish') this.finish();
    },
    finish: function () {
      S.over = true;
      var nOk = S.res.filter(function (r) { return r === true; }).length;
      S.pct = Math.round(nOk / S.list.length * 100);
      this.render(); inner.scrollTop = 0;
    }
  };
  function en2() { return L() === 'en'; }

  /* ================= 4) AI TEST LAB ================= */
  var AIT = {
    tr: {
      run: '▶ Çalıştır', running: 'Çalışıyor…', clear: 'Temizle', pal: 'Bileşenler', palH: 'Sürükle-bırak ya da önce karta, sonra yuvaya dokun.',
      drop: 'buraya bırak', nextLv: 'Sonraki seviye →', lv: ['Web', 'Mobil', 'Tam sistem'], code: "AI'ın ürettiği test", resT: 'Test sonucu',
      jira: 'Jira bug kaydı', passed: 'geçti', failed: 'kaldı', task: 'Görev', errs: 'hatalı çalıştırma', empty: ' boş: ',
      isA: ' bir ', needs: '; bu yuvaya ', comes: ' gelmeli.', unrel: ' bu görevle ilgisiz. Görevin gerektirdiği yeteneği seç.',
      out: 'Çıktı', fixHint: 'Yuvayı düzelt ve tekrar çalıştır.', lvDone: 'tamamlandı', lvTodo: 'tamamlanmadı', attach: '📎 ekran görüntüsü + video eklendi'
    },
    en: {
      run: '▶ Run', running: 'Running…', clear: 'Clear', pal: 'Components', palH: 'Drag and drop, or tap a card and then a slot.',
      drop: 'drop here', nextLv: 'Next level →', lv: ['Web', 'Mobile', 'Full system'], code: 'Test generated by AI', resT: 'Test result',
      jira: 'Jira bug ticket', passed: 'passed', failed: 'failed', task: 'Task', errs: 'failed runs', empty: ' is empty: ',
      isA: ' is a ', needs: '; this slot needs a ', comes: '.', unrel: ' is unrelated to this task. Pick the skill the task needs.',
      out: 'Output', fixHint: 'Fix the slot and run again.', lvDone: 'completed', lvTodo: 'not completed', attach: '📎 screenshot + video attached'
    }
  };
  var at = function (k) { return AIT[L()][k]; };
  var AI_CAT = {
    llm: 'LLM', agent: 'AI Agent', skill: 'Skill', mcp: 'MCP Server',
    tool: { tr: 'MCP aracı', en: 'MCP tool' }, driver: { tr: 'Sürücü', en: 'Driver' }, device: { tr: 'Cihaz', en: 'Device' },
    report: { tr: 'Rapor', en: 'Report' }, api: { tr: 'API aracı', en: 'API tool' }
  };
  var AI_WHY = {
    llm: { tr: "Agent'ın düşünüp plan yapması için bir dil modeli (LLM) gerekir.", en: 'The agent needs a language model (LLM) to think and plan.' },
    agent: { tr: 'Görevi adımlara bölüp araçları çağıracak bir AI agent gerekir.', en: 'An AI agent is needed to split the task into steps and call tools.' },
    skill: { tr: "Agent'a bu görev için gereken yetenek (skill) takılmalı.", en: 'The agent needs the skill this task requires.' },
    mcp: { tr: 'Agent araçlara MCP Server üzerinden erişir; köprü olmadan hiçbir araç çağrılamaz.', en: 'The agent reaches tools through an MCP server; without it no tool can be called.' },
    tool: { tr: 'Uygulamayı sürecek bir MCP aracı seçilmeli.', en: 'An MCP tool must drive the app.' },
    driver: { tr: 'Mobil otomasyon için platformun sürücüsü gerekir.', en: 'Mobile automation needs the platform driver.' },
    device: { tr: 'Testin koşacağı bir cihaz ya da tarayıcı seçilmeli.', en: 'Pick a device or browser to run the test on.' },
    report: { tr: 'Sonuçların ve bug kayıtlarının gideceği yer seçilmeli.', en: 'Pick where results and bug tickets go.' }
  };
  var AI_CARDS = {
    llm: { cat: 'llm', ic: '🧠', n: 'LLM', s: 'Claude · GPT' },
    agent: { cat: 'agent', ic: '🤖', n: 'AI Agent', s: { tr: 'planlar, araç çağırır', en: 'plans, calls tools' } },
    mcp: { cat: 'mcp', ic: '🔌', n: 'MCP Server', s: { tr: 'araç köprüsü', en: 'tool bridge' } },
    pw: { cat: 'tool', p: 'web', ic: '🎭', n: 'Playwright MCP', s: { tr: 'web tarayıcı', en: 'web browser' } },
    ap: { cat: 'tool', p: 'mobile', ic: '📱', n: 'Appium MCP', s: 'iOS · Android' },
    xcui: { cat: 'driver', p: 'ios', ic: '🍏', n: 'XCUITest', s: 'iOS driver' },
    uia: { cat: 'driver', p: 'android', ic: '🧩', n: 'UiAutomator2', s: 'Android driver' },
    chrome: { cat: 'device', p: 'web', ic: '🌐', n: 'Chrome', s: { tr: 'tarayıcı', en: 'browser' } },
    sim: { cat: 'device', p: 'ios', ic: '📲', n: 'iOS Simulator', s: 'Xcode · macOS' },
    emu: { cat: 'device', p: 'android', ic: '📟', n: 'Android Emulator', s: 'Android Studio' },
    rep: { cat: 'report', ic: '📊', n: 'Allure + Jira', s: { tr: 'rapor ve bug kaydı', en: 'report & bug ticket' } },
    postman: { cat: 'api', ic: '📮', n: 'Postman', s: { tr: 'API testi', en: 'API testing' } },
    skGen: { cat: 'skill', ic: '🧪', n: { tr: 'Senaryo üretici', en: 'Test case generator' }, s: { tr: 'gereksinimden test yazar', en: 'writes tests from specs' } },
    skHeal: { cat: 'skill', ic: '🩹', n: 'Self-healing locator', s: { tr: 'kırık locator onarır', en: 'fixes broken locators' } },
    skImg: { cat: 'skill', ic: '🎨', n: { tr: 'Görsel üretici', en: 'Image generator' }, s: { tr: 'banner tasarlar', en: 'designs banners' } },
    skMail: { cat: 'skill', ic: '✉️', n: { tr: 'E-posta yazarı', en: 'Email writer' }, s: { tr: 'kampanya metni yazar', en: 'writes campaign copy' } }
  };
  var PLAT = { web: 'Web', ios: 'iOS', android: 'Android' };
  var AI_TASKS = {
    web: [
      { tr: 'Web sitesinde login akışını AI agent ile test et.', en: 'Test the website login flow with an AI agent.' },
      { tr: 'Web sitesinde ürün arama ve filtrelemeyi AI agent ile test et.', en: 'Test product search and filters on the website with an AI agent.' },
      { tr: 'Web sitesinde sepete ekleme akışını AI agent ile test et.', en: 'Test the add-to-cart flow on the website with an AI agent.' }
    ],
    mobile: [
      { tr: '{p} uygulamasında ödeme akışını AI agent ile test et.', en: 'Test the payment flow of the {p} app with an AI agent.' },
      { tr: '{p} uygulamasında kayıt olma akışını AI agent ile test et.', en: 'Test the sign-up flow of the {p} app with an AI agent.' },
      { tr: '{p} uygulamasında para transferini AI agent ile test et.', en: 'Test money transfer in the {p} app with an AI agent.' }
    ],
    skGen: { tr: 'Yeni "fatura öde" özelliği geldi. Test senaryolarını AI üretsin, {p} üzerinde koşsun, bug varsa Jira\'ya açsın.', en: 'A new "pay bills" feature shipped. Let AI generate the test cases, run them on {p} and file any bug in Jira.' },
    skHeal: { tr: 'Arayüz güncellendi, locator\'lar kırıldı. Testler kendini onarsın, {p} üzerinde koşsun, sonuç raporlansın.', en: 'The UI changed and locators broke. Let the tests heal themselves, run on {p} and report the results.' }
  };
  var pick1 = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var aiName = function (id) { return tx(AI_CARDS[id].n); };

  var AiLab = {
    mkLevel: function (n, plat, skill) {
      var mob = plat !== 'web', cats, lock = {}, pal;
      if (n === 0) { cats = ['llm', 'agent', 'mcp', 'tool', 'device']; lock = { llm: 1, agent: 1 }; pal = ['mcp', 'pw', 'ap', 'chrome', 'sim', 'postman']; }
      else if (n === 1) { cats = ['llm', 'agent', 'mcp', 'tool', 'driver', 'device', 'report']; lock = { llm: 1, agent: 1, mcp: 1 }; pal = ['pw', 'ap', 'xcui', 'uia', 'chrome', 'sim', 'emu', 'rep']; }
      else {
        cats = ['llm', 'agent', 'skill', 'mcp', 'tool'].concat(mob ? ['driver'] : []).concat(['device', 'report']);
        pal = ['llm', 'agent', 'mcp', 'pw', 'ap', 'xcui', 'uia', 'chrome', 'sim', 'emu', 'rep', 'postman', 'skGen', 'skHeal', 'skImg', 'skMail'];
      }
      var task = n === 2 ? AI_TASKS[skill] : pick1(AI_TASKS[mob ? 'mobile' : 'web']);
      return {
        plat: plat, skill: skill, task: task, pal: shuffle(pal), errors: 0, done: false, log: [], pass: -1, errIdx: -1, err: null,
        slots: cats.map(function (c) { return { c: c, lock: !!lock[c], card: lock[c] ? c : null }; })
      };
    },
    start: function () {
      var last = '';
      try { last = localStorage.getItem('rk-g-last-ai') || ''; } catch (e) {}
      var p2 = last === 'ios' ? 'android' : last === 'android' ? 'ios' : pick1(['ios', 'android']);
      try { localStorage.setItem('rk-g-last-ai', p2); } catch (e) {}
      var p3 = pick1(['web', p2 === 'ios' ? 'android' : 'ios']);
      S.L = [this.mkLevel(0, 'web'), this.mkLevel(1, p2), this.mkLevel(2, p3, pick1(['skGen', 'skHeal']))];
      S.i = 0; S.sel = null; S.running = false; S.over = false; S.tok = {};
    },
    check: function (lv, sl) {
      var en = L() === 'en', id = sl.card, catN = tx(AI_CAT[sl.c]);
      if (!id) return '✗ ' + catN + at('empty') + tx(AI_WHY[sl.c]);
      var cd = AI_CARDS[id], nm = aiName(id), p = PLAT[lv.plat];
      if (cd.cat !== sl.c) return '✗ ' + nm + at('isA') + tx(AI_CAT[cd.cat]) + at('needs') + catN + at('comes');
      if (sl.c === 'skill' && id !== lv.skill) return '✗ ' + nm + at('unrel');
      if (cd.p && !(cd.p === lv.plat || (cd.p === 'mobile' && lv.plat !== 'web'))) {
        if (sl.c === 'tool') return lv.plat === 'web'
          ? (en ? '✗ Appium MCP drives mobile apps; a web test needs Playwright MCP.' : '✗ Appium MCP mobil uygulamaları sürer; web testi için Playwright MCP gerekir.')
          : (en ? '✗ Playwright MCP drives browsers; the ' + p + ' app needs Appium MCP.' : '✗ Playwright MCP tarayıcıyı sürer; ' + p + ' uygulaması için Appium MCP gerekir.');
        if (sl.c === 'driver') return cd.p === 'ios'
          ? (en ? '✗ XCUITest only runs on iOS; Android needs UiAutomator2.' : "✗ XCUITest yalnızca iOS'ta çalışır; Android için UiAutomator2 gerekir.")
          : (en ? '✗ UiAutomator2 only runs on Android; iOS needs XCUITest.' : "✗ UiAutomator2 yalnızca Android'de çalışır; iOS için XCUITest gerekir.");
        if (sl.c === 'device') return lv.plat === 'web'
          ? (en ? '✗ ' + nm + ' is a mobile device; a web test needs a browser (Chrome).' : '✗ ' + nm + ' bir mobil cihaz; web testi için tarayıcı (Chrome) gerekir.')
          : lv.plat === 'ios'
            ? (en ? '✗ An iOS app runs on the iOS Simulator (macOS + Xcode).' : "✗ iOS uygulaması iOS Simulator'da (macOS + Xcode) koşar.")
            : (en ? '✗ An Android app runs on the Android Emulator.' : "✗ Android uygulaması Android Emulator'da koşar.");
      }
      return null;
    },
    okLine: function (lv, sl) {
      var en = L() === 'en', id = sl.card;
      switch (sl.c) {
        case 'llm': return en ? '🧠 LLM analysed the task → 4-step test plan' : '🧠 LLM görevi analiz etti → 4 adımlı test planı';
        case 'agent': return en ? '🤖 Agent took the plan and is calling tools' : '🤖 Agent planı aldı, araçları çağırıyor';
        case 'skill': return id === 'skGen' ? (en ? '🧪 Skill: 6 test cases generated from the spec' : '🧪 Skill: gereksinimden 6 test senaryosu üretildi') : (en ? '🩹 Skill: 3 broken locators healed' : '🩹 Skill: 3 kırık locator onarıldı');
        case 'mcp': return en ? '🔌 MCP Server connected · 14 tools discovered' : '🔌 MCP Server bağlandı · 14 araç keşfedildi';
        case 'tool': return id === 'pw' ? '🎭 playwright.goto("/login") → fill → click → expect' : '📱 appium.tap(~payButton) → swipe → assert';
        case 'driver': return '⚙️ ' + aiName(id) + (en ? ' session started' : ' oturumu açıldı');
        case 'device': return id === 'chrome' ? (en ? '🌐 Chrome 131 launched' : '🌐 Chrome 131 başlatıldı') : id === 'sim' ? (en ? '📲 iPhone 16 · iOS 18 Simulator booted' : '📲 iPhone 16 · iOS 18 Simulator açıldı') : (en ? '📟 Pixel 8 · Android 15 Emulator booted' : '📟 Pixel 8 · Android 15 Emulator açıldı');
        case 'report': return en ? '📊 Allure report published · 1 bug filed in Jira' : "📊 Allure raporu yayınlandı · Jira'ya 1 bug açıldı";
      }
      return '';
    },
    stats: function () { return S.i === 0 ? [4, 0] : S.i === 1 ? [5, 1] : [6, 1]; },
    run: function () {
      var lv = S.L[S.i], self = this, tok = S.tok;
      if (S.running || lv.done) return;
      S.running = true; S.sel = null; lv.pass = -1; lv.errIdx = -1; lv.err = null;
      lv.log = ['$ ai-agent run --platform ' + lv.plat.toLowerCase()];
      function step(k) {
        if (S.tok !== tok) return;
        if (k === lv.slots.length) {
          var st = self.stats();
          lv.log.push('✅ ' + (L() === 'en' ? 'Pipeline completed' : 'Pipeline tamamlandı') + ' · ' + st[0] + ' ' + at('passed') + ', ' + st[1] + ' ' + at('failed') + (st[1] ? (L() === 'en' ? ' → bug filed in Jira' : " → bug Jira'ya açıldı") : ''));
          lv.done = true; S.running = false; self.render();
          var o = view.querySelector('.ai-out'); if (o) o.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return;
        }
        var e = self.check(lv, lv.slots[k]);
        if (e) {
          lv.err = e; lv.errIdx = k; lv.errors++; S.running = false;
          lv.log.push(e); lv.log.push('✗ BUILD FAILED · ' + at('fixHint'));
          self.render();
          var es = view.querySelector('.ai-slot.is-err'); if (es) es.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        lv.pass = k; lv.log.push(self.okLine(lv, lv.slots[k])); self.render();
        setTimeout(function () { step(k + 1); }, 480);
      }
      this.render();
      setTimeout(function () { step(0); }, 300);
    },
    place: function (k, id) {
      var lv = S.L[S.i];
      if (S.running || lv.done) return;
      var sl = lv.slots[k]; if (!sl || sl.lock) return;
      lv.slots.forEach(function (o) { if (o.card === id && !o.lock) o.card = null; });
      sl.card = id; S.sel = null; lv.pass = -1; lv.errIdx = -1; lv.err = null;
      this.render();
    },
    render: function () {
      var h = head('ai'), en = L() === 'en';
      if (S.over) {
        var tot = 0;
        var rows = S.L.map(function (lv, j) {
          tot += lv.errors;
          return '<li class="g-sumrow ' + (lv.done ? 'ok' : 'no') + '"><span class="g-mark">' + (lv.done ? '✓' : '✗') + '</span><span>' + (j + 1) + ' · ' + at('lv')[j] + ' (' + PLAT[lv.plat] + ')</span><span class="g-sev mono">' + (lv.done ? at('lvDone') : at('lvTodo')) + '</span></li>';
        }).join('');
        view.innerHTML = h + '<div class="g-two">' + resultCard(tot + ' ' + at('errs')) + '<ol class="g-sumlist">' + rows + '</ol></div>';
        return;
      }
      var lv = S.L[S.i];
      var pills = '<div class="ai-lvls" role="tablist">' + at('lv').map(function (n, j) {
        return '<button type="button" role="tab" aria-selected="' + (j === S.i) + '" data-act="lvl" data-j="' + j + '" class="' + (j === S.i ? 'is-cur' : '') + (S.L[j].done ? ' is-done' : '') + '"' + (S.running ? ' disabled' : '') + '><b>' + (S.L[j].done ? '✓' : j + 1) + '</b>' + n + '</button>';
      }).join('') + '<span class="ai-lvh">' + (en ? 'Pick any level' : 'İstediğin seviyeyi seç') + '</span></div>';
      var task = '<div class="g-task"><p class="mono g-task-k"><span>' + at('task') + ' ' + (S.i + 1) + '/3</span>' + PLAT[lv.plat] + '</p><p class="g-rule2">' + tx(lv.task).replace('{p}', PLAT[lv.plat]) + '</p></div>';
      var board = lv.slots.map(function (sl, k) {
        var cls = 'ai-slot' + (sl.card ? ' is-filled' : ' is-empty') + (sl.lock ? ' is-locked' : '') + (k <= lv.pass ? ' is-pass' : '') + (k === lv.errIdx ? ' is-err' : '') + (S.sel && !sl.lock && !lv.done ? ' is-target' : '');
        var inner2 = sl.card
          ? '<span class="ai-ic">' + AI_CARDS[sl.card].ic + '</span><b>' + aiName(sl.card) + '</b><small>' + tx(AI_CARDS[sl.card].s) + '</small>'
          : '<span class="ai-q">+</span><b>' + tx(AI_CAT[sl.c]) + '</b><small>' + at('drop') + '</small>';
        var link = k ? '<span class="ai-link' + (k <= lv.pass ? ' is-lit' : '') + (k === lv.errIdx ? ' is-broken' : '') + (S.running && k === lv.pass + 1 ? ' is-flow' : '') + '"><i></i></span>' : '';
        return link + '<button type="button" class="' + cls + '" data-act="slot" data-k="' + k + '"><span class="ai-cat mono">' + tx(AI_CAT[sl.c]) + (sl.lock ? ' 🔒' : '') + '</span>' + inner2 + '</button>';
      }).join('');
      var used = lv.slots.map(function (s) { return s.card; });
      var pal = lv.pal.filter(function (id) { return used.indexOf(id) < 0; }).map(function (id) {
        var cd = AI_CARDS[id];
        return '<button type="button" class="ai-chip' + (S.sel === id ? ' is-sel' : '') + '" draggable="true" data-act="card" data-card="' + id + '"><span class="ai-ic">' + cd.ic + '</span><span><b>' + aiName(id) + '</b><small>' + tx(cd.s) + '</small></span></button>';
      }).join('');
      var term = '<div class="ai-term mono">' + (lv.log.length ? lv.log.map(function (l) {
        var c2 = l.charAt(0) === '$' ? 'cmd' : l.indexOf('✗') === 0 ? 'err' : l.indexOf('✅') === 0 || l.indexOf('⚠️') === 0 ? 'fin' : '';
        return '<p class="' + c2 + '">' + esc(l) + '</p>';
      }).join('') : '<p class="cmd">$ ai-agent run</p><p class="dim">' + (en ? '# place the components and press Run' : '# bileşenleri yerleştir ve Çalıştır\'a bas') + '</p>') + (S.running ? '<p class="cur">▍</p>' : '') + '</div>';
      var out = '';
      if (lv.done) {
        var st = this.stats(), mob = lv.plat !== 'web';
        var code = mob
          ? '@Test\nvoid paymentFlow() {\n  var pay = driver.findElement(\n    AppiumBy.accessibilityId("pay"));\n  pay.click();\n  assertTrue(receipt.isDisplayed());\n}'
          : "test('login', async ({ page }) => {\n  await page.goto('/login');\n  await page.fill('#email', 'qa@test.dev');\n  await page.click('#submit');\n  await expect(page).toHaveURL('/home');\n});";
        out = '<div class="ai-out"><p class="mono g-report-h"><span class="g-dot"></span>' + at('out') + '</p><div class="ai-out-g">' +
          '<div class="ai-oc"><p class="mono g-lbl">' + at('code') + '</p><pre class="g-log mono ai-code">' + esc(code) + '</pre></div>' +
          '<div class="ai-oc"><p class="mono g-lbl">' + at('resT') + '</p><div class="ai-res"><b class="ok">' + st[0] + '</b><span>' + at('passed') + '</span><b class="' + (st[1] ? 'no' : 'ok') + '">' + st[1] + '</b><span>' + at('failed') + '</span></div>' +
          '<div class="ai-resbar"><i style="flex:' + st[0] + '"></i>' + (st[1] ? '<i class="f" style="flex:' + st[1] + '"></i>' : '') + '</div><p class="ai-small mono">Allure · ' + PLAT[lv.plat] + '</p></div>' +
          (st[1] ? '<div class="ai-oc"><p class="mono g-lbl">' + at('jira') + '</p><div class="ai-jira"><span class="mono g-key">QA-' + (214 + S.i) + '</span><b>' + (en ? 'Wrong total on the payment screen' : 'Ödeme ekranında toplam tutar yanlış') + '</b><span class="g-sev mono">' + (en ? 'Critical' : 'Kritik') + '</span><small>' + at('attach') + '</small></div></div>' : '') +
          '</div></div>';
      }
      var foot = '<div class="g-foot">' + (lv.done
        ? '<button class="btn btn-primary" type="button" data-act="next">' + (this.nextTodo() > -1 ? at('nextLv') : c('seeRes')) + '</button>'
        : '<button class="btn btn-primary ai-run" type="button" data-act="run"' + (S.running ? ' disabled' : '') + '>' + (S.running ? at('running') : at('run')) + '</button><button class="g-link ai-clear" type="button" data-act="clear">' + at('clear') + '</button>') +
        '<button class="g-link" type="button" data-act="finish">' + c('finish') + '</button></div>';
      var body = pills + task + '<div class="ai-board">' + board + '</div>' +
        (lv.done ? '' : '<p class="mono g-lbl ai-palh">' + at('pal') + ' · ' + at('palH') + '</p><div class="ai-pal">' + pal + '</div>') +
        foot + term + out;
      view.innerHTML = h + browser('ai-test-lab.dev/pipeline', body);
      var tm = view.querySelector('.ai-term'); if (tm) tm.scrollTop = tm.scrollHeight;
    },
    nextTodo: function () {
      for (var d = 1; d <= 3; d++) { var j = (S.i + d) % 3; if (!S.L[j].done) return j; }
      return -1;
    },
    finish: function () {
      S.tok = {}; S.running = false; S.over = true;
      var sum = 0;
      S.L.forEach(function (lv) { if (lv.done) sum += Math.max(40, 100 - lv.errors * 15); });
      S.pct = Math.round(sum / 3);
      this.render(); inner.scrollTop = 0;
    },
    act: function (act, t) {
      if (S.over) return;
      var lv = S.L[S.i];
      if (act === 'card') { if (!S.running && !lv.done) { S.sel = S.sel === t.dataset.card ? null : t.dataset.card; this.render(); } }
      else if (act === 'slot') {
        var k = +t.dataset.k, sl = lv.slots[k];
        if (S.running || lv.done || sl.lock) return;
        if (S.sel) this.place(k, S.sel);
        else if (sl.card) { sl.card = null; lv.pass = -1; lv.errIdx = -1; lv.err = null; this.render(); }
      }
      else if (act === 'run') this.run();
      else if (act === 'clear') { if (!S.running) { lv.slots.forEach(function (s) { if (!s.lock) s.card = null; }); lv.pass = -1; lv.errIdx = -1; lv.err = null; S.sel = null; this.render(); } }
      else if (act === 'next') { var nx = this.nextTodo(); if (nx > -1) { S.i = nx; S.sel = null; this.render(); inner.scrollTop = 0; } else this.finish(); }
      else if (act === 'lvl') { if (!S.running) { S.i = +t.dataset.j; S.sel = null; this.render(); } }
      else if (act === 'finish') this.finish();
    }
  };

  /* Sürükle-bırak (masaüstü) */
  view.addEventListener('dragstart', function (e) {
    var t = e.target.closest && e.target.closest('[data-card]');
    if (!t || cur !== 'ai') return;
    e.dataTransfer.setData('text/plain', t.dataset.card); e.dataTransfer.effectAllowed = 'move';
    S.sel = null; t.classList.add('is-drag');
  });
  view.addEventListener('dragover', function (e) {
    var s = cur === 'ai' && e.target.closest && e.target.closest('.ai-slot:not(.is-locked)');
    if (!s) return;
    e.preventDefault(); s.classList.add('is-over');
  });
  view.addEventListener('dragleave', function (e) {
    var s = e.target.closest && e.target.closest('.ai-slot'); if (s) s.classList.remove('is-over');
  });
  view.addEventListener('drop', function (e) {
    var s = cur === 'ai' && e.target.closest && e.target.closest('.ai-slot:not(.is-locked)');
    if (!s) return;
    e.preventDefault();
    var id = e.dataTransfer.getData('text/plain');
    if (AI_CARDS[id]) AiLab.place(+s.dataset.k, id);
  });

  var GAMES = { ai: AiLab, bug: BugHunt, flaky: Flaky, form: FormTest };

  view.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t || !view.contains(t) || t.disabled) return;
    var a = t.dataset.act;
    if (a === 'menu') return show('menu');
    if (a === 'play') return show(t.dataset.game);
    if (a === 'again') return show(cur);
    if (GAMES[cur]) GAMES[cur].act(a, t);
  });
  view.addEventListener('keydown', function (e) {
    if (e.target.id === 'gIn' && e.key === 'Enter' && cur === 'form') { e.preventDefault(); FormTest.send(); }
  });
  view.addEventListener('input', function (e) {
    if (e.target.id !== 'gIn') return;
    var cnt = document.getElementById('gCnt');
    if (cnt) cnt.textContent = Array.from(e.target.value).length + ' ' + ft('chars');
  });

  /* ---------- Popup: her açılışta baştan başlar ---------- */
  var lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    show('menu');
    modal.hidden = false; document.body.classList.add('g-lock');
    requestAnimationFrame(function () { modal.classList.add('is-open'); });
    closeBtn.focus();
  }
  function close() {
    modal.classList.remove('is-open'); document.body.classList.remove('g-lock');
    setTimeout(function () { modal.hidden = true; cur = 'menu'; S = {}; view.innerHTML = ''; }, 250);
    if (lastFocus) lastFocus.focus();
  }
  if (openBtn) openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });

  new MutationObserver(function () { if (!modal.hidden) render(); })
    .observe(root, { attributes: true, attributeFilter: ['lang'] });

  if (/^#(oyun|game)/.test(location.hash)) open();
})();
