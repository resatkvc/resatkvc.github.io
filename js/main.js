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
    var start = performance.now(), dur = 3200;
    var box = el.closest('.stat'); if (box) box.classList.add('is-counting');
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
  var termSum = $('#termSum');
  function runTerminal() {
    if (reduceMotion) {
      steps.forEach(function (s) { s.className = 'is-done'; });
      termSum.classList.add('is-on');
      return;
    }
    var i = 0;
    steps.forEach(function (s) { s.className = ''; $('small', s).textContent = ''; });
    termSum.classList.remove('is-on');
    (function next() {
      if (i > 0) {
        steps[i - 1].className = 'is-done';
        $('small', steps[i - 1]).textContent = (12 + Math.floor(Math.random() * 40)) + 'ms';
      }
      if (i >= steps.length) {
        termSum.classList.add('is-on');
        setTimeout(runTerminal, 4200);
        return;
      }
      steps[i].className = 'is-running';
      i++;
      setTimeout(next, 650 + Math.random() * 550);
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
  function copyText(text, msgKey) {
    var done = function () { showToast(t(msgKey)); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { if (document.execCommand('copy')) done(); } catch (e) {}
    ta.remove();
  }
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.dataset.copy, btn.dataset.msg || 'contact.copied');
      btn.classList.add('is-copied');
      setTimeout(function () { btn.classList.remove('is-copied'); }, 1600);
    });
  });

  /* ---------- Başlıkta dönen kelime ---------- */
  var wordIdx = 0;
  // Başlık her kelimede doğal akar; ama alanın yüksekliği en uzun
  // haline göre sabitlenir, böylece alttaki metin ve butonlar kıpırdamaz.
  function lockRotWidth() {
    var title = $('#heroTitle');
    var em = $('#heroTitle .rot');
    var words = t('hero.words');
    if (!title || !em || !words) return;
    var current = em.textContent;
    title.style.minHeight = '';
    var max = 0;
    words.forEach(function (w) { em.textContent = w; max = Math.max(max, title.getBoundingClientRect().height); });
    em.textContent = current;
    title.style.minHeight = Math.ceil(max) + 'px';
  }
  lockRotWidth();
  window.addEventListener('resize', lockRotWidth);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lockRotWidth);
  $('#langToggle').addEventListener('click', function () { wordIdx = 0; lockRotWidth(); });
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
    var visual = $('.hero-visual'), badge = $('#portrait'), term = $('.terminal');
    visual.addEventListener('pointermove', function (e) {
      var r = visual.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      badge.classList.add('is-tilting');
      badge.style.transform = 'rotateY(' + (x * 10) + 'deg) rotateX(' + (-y * 8) + 'deg)';
      term.style.transform = 'translate(' + (x * -16) + 'px,' + (y * -12) + 'px)';
    });
    visual.addEventListener('pointerleave', function () {
      badge.classList.remove('is-tilting');
      badge.style.transform = '';
      term.style.transform = '';
    });

    /* Kartlarda imleci izleyen ışık */
    $$('.focus-card, .project, .skill-group, .pipe-step, .edu-item, .stat').forEach(function (card) {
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

  /* ---------- Mimari görsel: Agent → MCP → cihazlar ---------- */
  var arch = $('#arch');
  if (arch) {
    var devs = $$('[data-dev]', arch);
    var tools = $$('.arch-tools li', arch);
    var chipsR = $$('.arch-chips i', arch);
    var fan = $('#archFan'), mcpNode = $('.arch-mcp', arch);
    var archLog = $('#archLog'), archPassed = $('#archPassed');
    var logKeys = ['arch.log1', 'arch.log2', 'arch.log3', 'arch.log3', 'arch.log5', 'arch.log6'];
    var ai = 0, passed = 0, archTimer = null;
    var SVGNS = 'http://www.w3.org/2000/svg';

    // MCP'den her platforma ayrı, kıvrımlı bir hat çiz
    function drawFan() {
      if (!fan || getComputedStyle(fan).display === 'none') return;
      var r = fan.getBoundingClientRect(), m = mcpNode.getBoundingClientRect();
      var w = r.width, h = r.height;
      if (!w || !h) return;
      var y0 = m.top + m.height / 2 - r.top;
      fan.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      var old = $$('.fan-line', fan).map(function (g) { return g.getAttribute('class'); });
      fan.innerHTML = '';
      devs.forEach(function (d, i) {
        var dr = d.getBoundingClientRect();
        var y1 = dr.top + dr.height / 2 - r.top;
        var path = 'M0 ' + y0 + ' C ' + (w * 0.55) + ' ' + y0 + ', ' + (w * 0.45) + ' ' + y1 + ', ' + w + ' ' + y1;
        var g = document.createElementNS(SVGNS, 'g');
        g.setAttribute('class', old[i] || 'fan-line');
        var id = 'fanp' + i;
        g.innerHTML =
          '<path id="' + id + '" class="fan-base" d="' + path + '"/>' +
          '<path class="fan-flow" d="' + path + '"/>' +
          (reduceMotion ? '' :
          '<circle class="fan-dot" r="3.5"><animateMotion dur="1.8s" begin="-' + (i * 0.3) + 's" repeatCount="indefinite"><mpath href="#' + id + '"/></animateMotion></circle>');
        fan.appendChild(g);
      });
    }
    function fanLine(i) { return $$('.fan-line', fan)[i]; }

    function archStep() {
      var i = ai % devs.length;
      if (i === 0) {
        devs.forEach(function (d) { d.classList.remove('is-done'); });
        $$('.fan-line', fan).forEach(function (g) { g.classList.remove('is-pass'); });
        passed = 0; archPassed.textContent = '0';
        arch.classList.remove('is-all');
      }
      tools.forEach(function (el, k) { el.classList.toggle('is-on', k === i); });
      devs.forEach(function (d, k) { d.classList.toggle('is-run', k === i); });
      $$('.fan-line', fan).forEach(function (g, k) { g.classList.toggle('is-run', k === i); });
      archLog.textContent = t(logKeys[i]);
      setTimeout(function () {
        var d = devs[i];
        d.classList.remove('is-run');
        if (fanLine(i)) fanLine(i).classList.remove('is-run');
        passed++; archPassed.textContent = String(passed);
        // Geçen platform: onay tiki ve ona giden akış çizgisi yeşil olur (kutu değişmez)
        d.classList.add('is-done');
        if (fanLine(i)) fanLine(i).classList.add('is-pass');
        var c = chipsR[i % chipsR.length];
        c.classList.remove('is-hit'); void c.offsetWidth; c.classList.add('is-hit');
        arch.classList.toggle('is-all', passed === devs.length);
      }, 1000);
      ai++;
    }

    drawFan();
    if ('ResizeObserver' in window) { var fanRO = new ResizeObserver(drawFan); fanRO.observe(arch); }
    window.addEventListener('resize', drawFan);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawFan);

    if (reduceMotion) {
      devs.forEach(function (d) { d.classList.add('is-done'); });
      $$('.fan-line', fan).forEach(function (g) { g.classList.add('is-pass'); });
      archPassed.textContent = String(devs.length);
      arch.classList.add('is-all');
    } else if ('IntersectionObserver' in window) {
      var archObs = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          drawFan();
          if (!archTimer) { archStep(); archTimer = setInterval(archStep, 1600); }
        } else if (archTimer) {
          clearInterval(archTimer); archTimer = null;
        }
      }, { threshold: 0.2 });
      archObs.observe(arch);
    }
  }

  /* ---------- Sağ altta sabit "başa dön" + okuma halkası ---------- */
  var toTop = $('#toTop'), ring = $('#toTopRing');
  var RING = 2 * Math.PI * 22;
  ring.style.strokeDasharray = RING;
  function updateToTop() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    ring.style.strokeDashoffset = RING * (1 - p);
    toTop.classList.toggle('is-on', window.scrollY > 500);
  }
  window.addEventListener('scroll', updateToTop, { passive: true });
  updateToTop();
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Yıl ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
