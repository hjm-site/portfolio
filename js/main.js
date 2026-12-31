/* 현정민 포트폴리오 - 바닐라 JavaScript */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hasIO = 'IntersectionObserver' in window;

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

  /* ---------- 헤더 그림자 · 맨 위로 ---------- */
  var hd = document.querySelector('.hd');
  var totop = document.querySelector('.totop');
  function onScroll() {
    var y = window.pageYOffset;
    if (hd) hd.classList.toggle('is-scrolled', y > 10);
    if (totop) totop.classList.toggle('is-show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (totop) {
    totop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      var logo = document.querySelector('.logo');
      if (logo) logo.focus({ preventScroll: true });
    });
  }

  /* ---------- 현재 섹션 표시 ---------- */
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
    navLinks.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute('href'));
      if (sec) navIO.observe(sec);
    });
  }

  /* ---------- 등장 효과 ---------- */
  var revealTargets = document.querySelectorAll('.sticker, .tl, .co, .feat, .more, .skill, .sec__title');
  if (hasIO && !reduceMotion.matches) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(revealTargets, function (el) { el.classList.add('reveal'); revealIO.observe(el); });
  }

  /* ---------- 숫자 카운트 ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function runCount(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(end) || reduceMotion.matches) return;
    var start = null, dur = 1200;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('ko-KR');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (hasIO) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCount(en.target); countIO.unobserve(en.target); }
      });
    }, { threshold: .6 });
    Array.prototype.forEach.call(counters, function (el) { countIO.observe(el); });
  }

  /* ---------- 회사 탭 ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (!panel) return;
      panel.hidden = !on;
      if (on) {
        panel.classList.remove('is-enter');
        void panel.offsetWidth;
        panel.classList.add('is-enter');
        setupDevices(panel);
      }
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      selectTab(tab, false);
      var works = document.getElementById('works');
      var tabsBox = tab.parentNode;
      // 탭 바가 화면 위쪽에 붙어 있으면 새 회사 첫 부분이 보이도록 올려 줘요
      if (works && tabsBox.getBoundingClientRect().top < 140 && works.getBoundingClientRect().top < 0) {
        var panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (panel) window.scrollTo({ top: panel.getBoundingClientRect().top + window.pageYOffset - 170, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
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

  /* ---------- 기기 화면 자동 스크롤 ---------- */
  var paused = false;
  var PX_PER_SEC = 90; // 내려가는 속도 (화면 기준 px/초)

  function measure(img) {
    var screen = img.parentNode;
    var h = screen.clientHeight;
    var ih = img.offsetHeight;
    if (!h || !ih) return;
    var dist = ih - h;
    if (dist > 4) {
      // 내려가기(35%) + 올라오기(35%) + 멈춤(30%) 구간이라 전체 시간은 거리 기준으로 계산해요
      var dur = Math.max(8, Math.min(60, (dist / PX_PER_SEC) / 0.35));
      img.style.setProperty('--dist', -dist + 'px');
      img.style.setProperty('--dur', dur.toFixed(1) + 's');
      img.classList.add('can-scroll');
    } else {
      img.classList.remove('can-scroll');
    }
  }
  function setupDevices(scope) {
    Array.prototype.forEach.call(scope.querySelectorAll('.dv__screen img'), function (img) {
      if (img.complete && img.naturalHeight) measure(img);
      else {
        img.addEventListener('load', function () { measure(img); }, { once: true });
        // 지연 로딩 이미지는 탭이 열려 화면 가까이 오면 불러와요
      }
    });
  }

  var deviceBoxes = document.querySelectorAll('[data-devices]');
  if (hasIO) {
    var devIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('is-playing', en.isIntersecting); });
    }, { threshold: .25 });
    Array.prototype.forEach.call(deviceBoxes, function (box) {
      box.setAttribute('tabindex', box.getAttribute('tabindex') || '-1');
      devIO.observe(box);
    });
  } else {
    Array.prototype.forEach.call(deviceBoxes, function (box) { box.classList.add('is-playing'); });
  }
  setupDevices(document);

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { setupDevices(document); }, 200);
  });

  /* 전체 멈춤/재생 버튼 (WCAG 2.2.2) */
  var motionBtn = document.querySelector('.motion');
  function setPaused(v) {
    paused = v;
    document.body.classList.toggle('is-paused', v);
    if (!motionBtn) return;
    motionBtn.setAttribute('aria-pressed', String(v));
    motionBtn.querySelector('.motion__icon').textContent = v ? '▶' : '❚❚';
    motionBtn.querySelector('.motion__label').textContent = v ? '자동 스크롤 재생하기' : '자동 스크롤 멈추기';
  }
  if (motionBtn) {
    motionBtn.addEventListener('click', function () { setPaused(!paused); });
    if (reduceMotion.matches) motionBtn.hidden = true; // 모션 줄이기 설정이면 애초에 움직이지 않아요
  }
})();
