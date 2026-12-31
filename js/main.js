/* 현정민 포트폴리오 - 바닐라 JavaScript */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var header = document.querySelector('.hd');
  var toggle = document.querySelector('.hd__toggle');
  var gnb = document.getElementById('gnb');
  var totop = document.querySelector('.totop');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 모바일 메뉴 */
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr').textContent = open ? '메뉴 닫기' : '메뉴 열기';
    gnb.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  gnb.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && gnb.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* 스크롤 상태: 헤더 선, 맨 위로 버튼 */
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 8);
    totop.classList.toggle('is-show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  totop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    document.querySelector('.logo').focus({ preventScroll: true });
  });

  /* 현재 섹션 메뉴 표시 */
  var links = Array.prototype.slice.call(gnb.querySelectorAll('a'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute('href'));
      if (sec) spy.observe(sec);
    });
  }

  /* 등장 효과 */
  var revealTargets = document.querySelectorAll('.stats li, .tl, .feat, .card, .skill');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(function (el) {
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* 숫자 카운트 */
  var nums = document.querySelectorAll('[data-count]');
  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    var start = null;
    var dur = 1200;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString('ko-KR');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          countUp(en.target);
          co.unobserve(en.target);
        }
      });
    });
    nums.forEach(function (el) { co.observe(el); });
  }

  /* 전체 작업 필터 */
  var filterBtns = document.querySelectorAll('.filter button');
  var cards = document.querySelectorAll('#cards .card');
  var status = document.getElementById('filterStatus');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      var shown = 0;
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      cards.forEach(function (c) {
        var on = f === 'all' || c.getAttribute('data-co') === f;
        c.hidden = !on;
        if (on) {
          shown += 1;
          c.classList.add('is-in');
        }
      });
      status.textContent = btn.textContent + ' 작업 ' + shown + '개를 보여 줍니다.';
    });
  });

  /* 프로젝트 상세 보기 */
  var dlg = document.getElementById('project');
  var data = window.PROJECTS || {};
  if (dlg && typeof dlg.showModal === 'function') {
    var el = function (id) { return document.getElementById(id); };
    var img = el('pjImg'), cap = el('pjCap'), count = el('pjCount'), thumbs = el('pjThumbs');
    var current = null, idx = 0, opener = null;

    var esc = function (s) {
      return String(s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    };
    var src = function (key, i) { return 'img/works/' + key + '/' + (i < 9 ? '0' : '') + (i + 1) + '.jpg'; };

    var show = function (i) {
      var total = current.p.shots.length;
      idx = (i + total) % total;
      img.src = src(current.key, idx);
      img.alt = current.p.title + ' - ' + current.p.shots[idx];
      cap.textContent = current.p.shots[idx];
      count.textContent = (idx + 1) + ' / ' + total;
      thumbs.querySelectorAll('button').forEach(function (b, n) {
        if (n === idx) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
      /* 다음 이미지 미리 불러오기 */
      new Image().src = src(current.key, (idx + 1) % total);
    };

    var open = function (key, trigger) {
      var p = data[key];
      if (!p) return;
      current = { key: key, p: p };
      opener = trigger;
      el('pjCo').textContent = p.co;
      el('pjTitle').textContent = p.title;
      el('pjMeta').innerHTML = p.meta.map(function (m) {
        return '<div><dt>' + esc(m[0]) + '</dt><dd>' + esc(m[1]) + '</dd></div>';
      }).join('');
      el('pjPoints').innerHTML = p.points.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      thumbs.innerHTML = p.shots.map(function (s, n) {
        return '<li><button type="button" data-i="' + n + '"><img src="' + src(key, n) + '" alt="" loading="lazy"><span class="sr">' + esc(s) + ' 보기</span></button></li>';
      }).join('');
      show(0);
      dlg.showModal();
      document.body.classList.add('is-locked');
      dlg.querySelector('.pj__close').focus();
    };

    var close = function () { dlg.close(); };
    dlg.addEventListener('close', function () {
      document.body.classList.remove('is-locked');
      if (opener) opener.focus();
    });

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-project]');
      if (!t && !e.target.closest('a')) {
        var c = e.target.closest('.card');
        if (c) t = c.querySelector('[data-project]');
      }
      if (t) open(t.getAttribute('data-project'), t);
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-close]')) close();
      var tb = e.target.closest('#pjThumbs button');
      if (tb) show(parseInt(tb.getAttribute('data-i'), 10));
    });
    el('pjPrev').addEventListener('click', function () { show(idx - 1); });
    el('pjNext').addEventListener('click', function () { show(idx + 1); });
    dlg.addEventListener('keydown', function (e) {
      if (e.target.closest('#pjThumbs')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
    });

    /* 화면을 눌러 크게 보기: 새 탭으로 원본 크기 열기 */
    img.addEventListener('click', function () { window.open(img.src, '_blank', 'noopener'); });
  }
})();
