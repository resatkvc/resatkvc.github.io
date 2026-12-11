/* =========================================================
   Reşat Kavcı — etkileşimler
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Dil ---------- */
  var TR = Object.assign({}, window.I18N_TR_EXTRA || {});
  var EN = window.I18N_EN || {};

  // Türkçe metinleri HTML'den bir kez oku
  $$('[data-i18n]').forEach(function (el) { TR[el.dataset.i18n] = el.textContent.trim(); });
  $$('[data-i18n-html]').forEach(function (el) { TR[el.dataset.i18nHtml] = el.innerHTML.trim(); });

  function t(key) {
    var dict = root.lang === 'en' ? EN : TR;
    return dict[key] != null ? dict[key] : TR[key];
  }

  function applyLang(lang) {
    root.lang = lang;
    var dict = lang === 'en' ? EN : TR;
    $$('[data-i18n]').forEach(function (el) {
      var v = dict[el.dataset.i18n];
      if (v != null) el.textContent = v;
    });
    $$('[data-i18n-html]').forEach(function (el) {
      var v = dict[el.dataset.i18nHtml];
      if (v != null) el.innerHTML = v;
    });
    document.title = dict['meta.title'] || document.title;
    try { localStorage.setItem('rk-lang', lang); } catch (e) {}
  }

  var savedLang = null;
  try { savedLang = localStorage.getItem('rk-lang'); } catch (e) {}
  var initialLang = savedLang || ((navigator.language || 'tr').toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en');
  applyLang(initialLang);

  $('#langToggle').addEventListener('click', function () {
    applyLang(root.lang === 'en' ? 'tr' : 'en');
  });

  /* ---------- Tema ---------- */
  $('#themeToggle').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('rk-theme', next); } catch (e) {}
  });

  /* ---------- Header + ilerleme çubuğu ---------- */
  var header = $('#header');
  var bar = $('#progress');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobil menü ---------- */
  var nav = $('#nav');
  var menuBtn = $('#menuBtn');
  function closeMenu() { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Aktif menü bağlantısı ---------- */
  var links = $$('.nav a[href^="#"]');
  var sections = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* ---------- Scroll ile görünme ---------- */
  var revealEls = $$('.reveal, .scout');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('is-visible');
        obs.unobserve(el);
        // Belirme bitince gecikmeyi ve yavaş geçişi kaldır; hover efektleri hızlı kalsın
        setTimeout(function () { el.classList.remove('reveal'); el.style.transitionDelay = ''; }, 1400);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { obs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Sayaçlar ---------- */
  function formatNum(n, sep) {
    return sep ? n.toLocaleString(root.lang === 'en' ? 'en-US' : 'tr-TR') : String(n);
  }
  var counters = $$('.count');
  function runCounter(el) {
    var to = +el.dataset.to, sep = el.dataset.format === '1';
    if (reduceMotion) { el.textContent = formatNum(to, sep); return; }
    var start = performance.now(), dur = 1400;
    (function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatNum(Math.round(to * eased), sep);
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  if ('IntersectionObserver' in window) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); cObs.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cObs.observe(c); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- Hero terminali: agent koşumu ---------- */
  var steps = $$('#termBody [data-step]');
  function runTerminal() {
    if (reduceMotion) { steps.forEach(function (s) { s.className = 'is-done'; }); return; }
    var i = 0;
    steps.forEach(function (s) { s.className = ''; });
    (function next() {
      if (i > 0) steps[i - 1].className = 'is-done';
      if (i >= steps.length) { setTimeout(runTerminal, 3200); return; }
      steps[i].className = 'is-running';
      i++;
      setTimeout(next, 700 + Math.random() * 600);
    })();
  }
  setTimeout(runTerminal, 600);

  /* ---------- Pipeline adımlarını sırayla yak ---------- */
  var pipeSteps = $$('.pipe-step');
  var pipeList = $('#pipelineList');
  if (pipeList && 'IntersectionObserver' in window) {
    var pObs = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      pipeSteps.forEach(function (s, idx) {
        setTimeout(function () { s.classList.add('is-lit'); }, reduceMotion ? 0 : idx * 260);
      });
      pObs.disconnect();
    }, { threshold: 0.35 });
    pObs.observe(pipeList);
  } else {
    pipeSteps.forEach(function (s) { s.classList.add('is-lit'); });
  }

  /* ---------- Proje filtresi ---------- */
  var filters = $$('.filter');
  var projects = $$('#projectGrid .project');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      filters.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      projects.forEach(function (p) {
        var cats = (p.dataset.cat || '').split(' ');
        var show = f === 'all' || cats.indexOf(f) !== -1;
        p.classList.toggle('is-hidden', !show);
        if (show) p.classList.add('is-visible');
      });
    });
  });

  /* ---------- E-posta kopyala ---------- */
  var toast = $('#toast');
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }
  var copyBtn = $('#copyEmail');
  copyBtn.addEventListener('click', function () {
    var email = copyBtn.dataset.email;
    var done = function () { showToast(t('contact.copied')); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(email).then(done, function () { window.location.href = 'mailto:' + email; });
    } else {
      var ta = document.createElement('textarea');
      ta.value = email; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { window.location.href = 'mailto:' + email; }
      ta.remove();
    }
  });

  /* ---------- Başlıkta dönen kelime ---------- */
  var wordIdx = 0;
  if (!reduceMotion) {
    setInterval(function () {
      var em = $('#heroTitle .rot');
      var words = t('hero.words');
      if (!em || !words || !words.length) return;
      em.classList.add('is-out');
      setTimeout(function () {
        wordIdx = (wordIdx + 1) % words.length;
        em.textContent = words[wordIdx];
        em.classList.remove('is-out');
      }, 350);
    }, 2600);
  }

  /* ---------- Kayan bant: kesintisiz döngü için kopyala ---------- */
  $$('.marquee-track').forEach(function (track) {
    var clone = track.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.parentNode.appendChild(clone);
  });

  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (finePointer && !reduceMotion) {
    /* Hero ışığı imleci izler */
    var hero = $('.hero');
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--gx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--gy', (e.clientY - r.top) + 'px');
    });

    /* Rozet kartı 3D eğim + terminal paralaks */
    var visual = $('.hero-visual'), badge = $('.badge'), term = $('.terminal');
    visual.addEventListener('pointermove', function (e) {
      var r = visual.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      badge.classList.add('is-tilting');
      badge.style.transform = 'rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 10) + 'deg) rotate(1deg)';
      term.style.transform = 'translate(' + (x * -14) + 'px,' + (y * -10) + 'px) rotate(-1.5deg)';
    });
    visual.addEventListener('pointerleave', function () {
      badge.classList.remove('is-tilting');
      badge.style.transform = '';
      term.style.transform = '';
    });

    /* Kartlarda imleci izleyen ışık */
    $$('.focus-card, .project, .skill-group, .pipe-step, .edu-item').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Gruplu öğeler sırayla belirsin ---------- */
  $$('.focus, .projects, .skills, .timeline, .certs').forEach(function (group) {
    $$('.reveal', group).forEach(function (el, i) { el.style.transitionDelay = Math.min(i, 6) * 80 + 'ms'; });
  });

  /* ---------- Zaman çizelgesi kaydırdıkça dolar ---------- */
  var timeline = $('.timeline');
  var jobs = $$('.job');
  function updateTimeline() {
    if (!timeline) return;
    var r = timeline.getBoundingClientRect();
    var mid = window.innerHeight * 0.6;
    var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
    timeline.style.setProperty('--tl', p.toFixed(3));
    jobs.forEach(function (j) { j.classList.toggle('is-reached', j.getBoundingClientRect().top + 8 < mid); });
  }
  window.addEventListener('scroll', updateTimeline, { passive: true });
  window.addEventListener('resize', updateTimeline);
  updateTimeline();

  /* ---------- Yıl ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
