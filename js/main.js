/* 현정민 포트폴리오 - 공통 + 메인 페이지 */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hasIO = 'IntersectionObserver' in window;
  var PF = window.PF || { companies: [], projects: [] };

  /* ---------- 공용 도구 (상세 페이지에서도 씀) ---------- */
  var U = window.PFU = {
    esc: function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    },
    company: function (id) { return PF.companies.filter(function (c) { return c.id === id; })[0]; },
    project: function (id) { return PF.projects.filter(function (p) { return p.id === id; })[0]; },
    byCompany: function (co) { return PF.projects.filter(function (p) { return p.co === co; }); },
    mask: function (p) { return p.pages.reduce(function (m, pg) { return m | pg[3]; }, 0); },
    img: function (path, dev, thumb) { return 'img/p/' + path + '_' + dev + (thumb ? '_t' : '') + '.jpg'; },
    url: function (id) { return 'project.html?id=' + encodeURIComponent(id); },
    DEVS: [['pc', 'PC', 1], ['tab', 'Tablet', 2], ['mo', 'Mobile', 4]],
    reduceMotion: reduceMotion
  };

  /* ---------- 모바일 메뉴 ---------- */
  var toggle = document.querySelector('.hd__toggle');
  var gnb = document.getElementById('gnb');
  function closeMenu() {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.querySelector('.sr').textContent = '메뉴 열기';
    gnb.classList.remove('is-open');
  }
  if (toggle && gnb) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.sr').textContent = open ? '메뉴 닫기' : '메뉴 열기';
      gnb.classList.toggle('is-open', open);
    });
    gnb.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && gnb.classList.contains('is-open')) { closeMenu(); toggle.focus(); }
    });
  }

  /* ---------- 헤더 · 진행 막대 · 맨 위로 ---------- */
  var hd = document.querySelector('.hd');
  var bar = document.querySelector('.progress span');
  var totop = document.querySelector('.totop');
  function onScroll() {
    var y = window.pageYOffset;
    var max = doc.scrollHeight - window.innerHeight;
    if (hd) hd.classList.toggle('is-scrolled', y > 10);
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (totop) totop.classList.toggle('is-show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  if (totop) {
    totop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      var logo = document.querySelector('.logo');
      if (logo) logo.focus({ preventScroll: true });
    });
  }

  /* ---------- 등장 효과 ---------- */
  var revealIO = null;
  if (hasIO && !reduceMotion.matches) {
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
  }
  U.reveal = function (scope) {
    if (!revealIO) return;
    Array.prototype.forEach.call(scope.querySelectorAll('.tl, .feat, .card, .skill, .sec__head, .co, .pj-hero, .pj-show'), function (el) {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal');
      revealIO.observe(el);
    });
  };

  /* ---------- 기기 화면 자동 스크롤 ---------- */
  var PX_PER_SEC = 90;
  function measure(img) {
    var h = img.parentNode.clientHeight, ih = img.offsetHeight;
    if (!h || !ih) return;
    var dist = ih - h;
    if (dist > 4) {
      var dur = Math.max(8, Math.min(60, (dist / PX_PER_SEC) / 0.35));
      img.style.setProperty('--dist', -dist + 'px');
      img.style.setProperty('--dur', dur.toFixed(1) + 's');
      img.classList.add('can-scroll');
    } else {
      img.classList.remove('can-scroll');
    }
  }
  function whenLoaded(img, fn) {
    if (img.complete && img.naturalHeight) fn(img);
    else img.addEventListener('load', function () { fn(img); }, { once: true });
  }
  var devIO = hasIO ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { en.target.classList.toggle('is-playing', en.isIntersecting); });
  }, { threshold: .2 }) : null;
  U.setupDevices = function (scope) {
    Array.prototype.forEach.call(scope.querySelectorAll('.dv__screen img'), function (img) { whenLoaded(img, measure); });
    Array.prototype.forEach.call(scope.querySelectorAll('[data-devices]'), function (box) {
      if (box.dataset.observed) return;
      box.dataset.observed = '1';
      if (devIO) devIO.observe(box); else box.classList.add('is-playing');
    });
  };
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { U.setupDevices(document); }, 200);
  });

  /* 기기 목업 HTML */
  U.devicesHTML = function (srcs, title) {
    var cls = { pc: 'dv--pc', tab: 'dv--tab', mo: 'dv--mo' };
    var label = { pc: 'PC', tab: 'Tablet', mo: 'Mobile' };
    var keys = ['pc', 'tab', 'mo'].filter(function (k) { return srcs[k]; });
    var mod = keys.length === 1 ? ' devices--one' : keys.length === 2 ? ' devices--two' : '';
    return '<div class="devices' + mod + '" data-devices>' + keys.map(function (k) {
      return '<figure class="dv ' + cls[k] + '"><div class="dv__screen"><img src="' + srcs[k] + '" alt="' + U.esc(title) + ' ' + label[k] + ' 화면" loading="lazy"></div><figcaption>' + label[k] + '</figcaption></figure>';
    }).join('') + '</div>';
  };

  /* ---------- 숫자 카운트 ---------- */
  function runCount(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(end) || reduceMotion.matches) return;
    var start = null, dur = 1400;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('ko-KR');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if (hasIO && counters.length) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); countIO.unobserve(en.target); } });
    }, { threshold: .6 });
    Array.prototype.forEach.call(counters, function (el) { countIO.observe(el); });
  }

  /* ===================== 메인 페이지 ===================== */
  var tabsBox = document.querySelector('[data-tabs]');
  var panelsBox = document.querySelector('[data-panels]');

  /* 현재 섹션 표시 */
  var navLinks = gnb ? Array.prototype.slice.call(gnb.querySelectorAll('a[href^="#"]')) : [];
  if (hasIO && navLinks.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) navIO.observe(s); });
  }

  /* 소개: 화면 벽 */
  var wall = document.querySelector('[data-wall]');
  if (wall && PF.projects.length) {
    var covers = PF.projects.filter(function (p) { return U.mask(p) & 1; }).map(function (p) { return U.img(p.cover, 'pc', true); });
    var cols = [[], [], []];
    covers.forEach(function (src, i) { cols[i % 3].push(src); });
    wall.innerHTML = cols.map(function (col, i) {
      var items = col.concat(col).map(function (src) { return '<img src="' + src + '" alt="">'; }).join('');
      return '<div class="wall__col wall__col--' + (i + 1) + '"><div class="wall__track">' + items + '</div></div>';
    }).join('');
  }

  /* 흐르는 프로젝트 이름 */
  var marquee = document.querySelector('[data-marquee]');
  if (marquee && PF.projects.length) {
    var names = PF.projects.filter(function (p) { return p.featured; }).map(function (p) { return '<span>' + U.esc(p.title) + '</span><i>✦</i>'; }).join('');
    marquee.innerHTML = '<div>' + names + '</div><div>' + names + '</div>';
  }

  /* 작업: 탭 + 패널 */
  if (tabsBox && panelsBox && PF.companies.length) {
    var params = new URLSearchParams(location.search);
    var startCo = params.get('tab') || PF.companies[0].id;
    if (!U.company(startCo)) startCo = PF.companies[0].id;

    tabsBox.innerHTML = PF.companies.map(function (c) {
      var on = c.id === startCo;
      var n = U.byCompany(c.id).length;
      return '<button type="button" role="tab" id="tab-' + c.id + '" aria-controls="panel-' + c.id + '" aria-selected="' + on + '"' + (on ? '' : ' tabindex="-1"') + '>' +
        U.esc(c.short) + ' <span class="tabs__n"><span class="sr">프로젝트 </span>' + n + '<span class="sr">개</span></span></button>';
    }).join('');

    panelsBox.innerHTML = PF.companies.map(function (c) {
      var list = U.byCompany(c.id);
      var feats = list.filter(function (p) { return p.featured; }).sort(function (a, b) { return a.featured - b.featured; });
      var rest = list.filter(function (p) { return !p.featured; });
      var screens = list.reduce(function (s, p) { return s + p.pages.length; }, 0);
      var html = '<div class="panel" role="tabpanel" id="panel-' + c.id + '" aria-labelledby="tab-' + c.id + '" tabindex="0"' + (c.id === startCo ? '' : ' hidden') + '>';
      html += '<div class="co"><div><p class="co__period">' + U.esc(c.period) + ' · ' + U.esc(c.role) + '</p><h3 class="co__name">' + U.esc(c.name) + '</h3><p class="co__desc">' + U.esc(c.desc) + '</p></div>' +
        '<dl class="co__stats"><div><dt>프로젝트</dt><dd>' + list.length + '</dd></div><div><dt>화면</dt><dd>' + screens.toLocaleString('ko-KR') + '</dd></div></dl></div>';
      html += '<h4 class="sub-title"><span>Featured</span>대표작</h4>';
      feats.forEach(function (p, i) {
        var m = U.mask(p), srcs = {};
        if (m & 1) srcs.pc = 'img/dev/' + p.id + '/pc.jpg';
        if (m & 2) srcs.tab = 'img/dev/' + p.id + '/tab.jpg';
        if (m & 4) srcs.mo = 'img/dev/' + p.id + '/mo.jpg';
        var meta = [p.period, p.type, p.pages.length + '화면'].filter(Boolean).map(U.esc).join(' · ');
        html += '<article class="feat">' +
          '<div class="feat__top"><p class="feat__no" aria-hidden="true">' + ('0' + (i + 1)).slice(-2) + '</p>' +
          '<div class="feat__head"><h4 class="feat__title">' + U.esc(p.title) + '</h4><p class="feat__meta">' + meta + '</p></div>' +
          '<div class="feat__links"><a class="btn btn--pink" href="' + U.url(p.id) + '">자세히 보기<span class="sr">: ' + U.esc(p.title) + ' 전체 화면</span></a>' +
          (p.links || []).map(function (l) { return '<a class="btn btn--ghost btn--out" href="' + U.esc(l[1]) + '" target="_blank" rel="noopener">' + U.esc(l[0]) + '<span class="sr"> (새 창)</span></a>'; }).join('') + '</div></div>' +
          U.devicesHTML(srcs, p.title) +
          '<div class="feat__body"><p class="feat__desc">' + U.esc(p.desc) + '</p><div><ul class="points">' + (p.points || []).map(function (t) { return '<li>' + U.esc(t) + '</li>'; }).join('') + '</ul>' +
          '<ul class="tags">' + (p.tags || []).map(function (t) { return '<li>' + U.esc(t) + '</li>'; }).join('') + '</ul></div></div>' +
          '</article>';
      });
      if (rest.length) {
        html += '<h4 class="sub-title"><span>More</span>그 밖의 작업 <em>' + rest.length + '</em></h4><ul class="cards">' + rest.map(cardHTML).join('') + '</ul>';
      }
      return html + '</div>';
    }).join('');

    var tabs = Array.prototype.slice.call(tabsBox.querySelectorAll('[role="tab"]'));
    var selectTab = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        panel.hidden = !on;
        if (on) {
          panel.classList.remove('is-enter'); void panel.offsetWidth; panel.classList.add('is-enter');
          U.setupDevices(panel); U.reveal(panel);
        }
      });
      if (focus) tab.focus();
      if (history.replaceState) history.replaceState(null, '', '?tab=' + tab.id.replace('tab-', '') + location.hash);
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        selectTab(tab, false);
        if (tabsBox.getBoundingClientRect().top < 120) {
          var panel = document.getElementById(tab.getAttribute('aria-controls'));
          window.scrollTo({ top: panel.getBoundingClientRect().top + window.pageYOffset - 170, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        }
      });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });
    if (params.get('tab') && location.hash === '#works') {
      var w = document.getElementById('works');
      if (w) setTimeout(function () { w.scrollIntoView(); }, 0);
    }
  }

  function cardHTML(p) {
    var meta = [p.period, p.pages.length + '화면'].filter(Boolean).map(U.esc).join(' · ');
    var m = U.mask(p);
    var dev = m & 1 ? 'pc' : (m & 2 ? 'tab' : 'mo');
    return '<li class="card"><a class="card__link" href="' + U.url(p.id) + '">' +
      '<div class="card__shot card__shot--' + dev + '"><img src="' + U.img(p.cover, dev, true) + '" alt="" loading="lazy"></div>' +
      '<div class="card__body"><p class="card__type">' + U.esc(p.type || '') + '</p><h5 class="card__title">' + U.esc(p.title) + '</h5>' +
      '<p class="card__meta">' + meta + '</p><p class="card__desc">' + U.esc(p.desc) + '</p>' +
      '<span class="card__go" aria-hidden="true">자세히 보기 <b>→</b></span></div></a></li>';
  }

  U.setupDevices(document);
  U.reveal(document);
})();
