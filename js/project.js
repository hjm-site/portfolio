/* 현정민 포트폴리오 - 프로젝트 상세 (화면 모음) */
(function () {
  'use strict';
  var PF = window.PF, U = window.PFU;
  var root = document.querySelector('[data-project]');
  if (!PF || !U || !root) return;

  var id = new URLSearchParams(location.search).get('id');
  var p = U.project(id);
  if (!p) {
    root.innerHTML = '<div class="wrap pj-empty"><h1>프로젝트를 찾을 수 없어요.</h1><p><a class="btn btn--pink" href="./#works">작업 목록으로</a></p></div>';
    return;
  }
  var co = U.company(p.co);
  var mask = U.mask(p);
  var devs = U.DEVS.filter(function (d) { return mask & d[2]; });
  var state = { group: -1, dev: devs[0][0] };

  document.title = p.title + ' | 현정민 포트폴리오';

  /* 같은 회사 안 이전·다음 프로젝트 */
  var siblings = U.byCompany(p.co).slice().sort(function (a, b) {
    return (a.featured || 99) - (b.featured || 99);
  });
  var at = siblings.indexOf(p);
  var prevP = siblings[(at - 1 + siblings.length) % siblings.length];
  var nextP = siblings[(at + 1) % siblings.length];

  var cover = p.pages.filter(function (pg) { return pg[0] === p.cover; })[0] || p.pages[0];
  var srcs = {};
  devs.forEach(function (d) { if (cover[3] & d[2]) srcs[d[0]] = U.img(cover[0], d[0]); });

  var groupCounts = p.groups.map(function (g, i) { return p.pages.filter(function (pg) { return pg[1] === i; }).length; });
  var back = './?tab=' + p.co + '#works';

  root.innerHTML =
    '<section class="pj-top"><div class="wrap">' +
      '<nav class="crumb" aria-label="현재 위치"><a href="./#works">작업</a><span aria-hidden="true">/</span><a href="' + back + '">' + U.esc(co.short) + '</a><span aria-hidden="true">/</span><span aria-current="page">' + U.esc(p.title) + '</span></nav>' +
      '<div class="pj-hero">' +
        '<div class="pj-hero__main">' +
          '<p class="eyebrow">' + U.esc(co.name) + (p.featured ? ' · 대표작' : '') + '</p>' +
          '<h1 class="pj-title">' + U.esc(p.title) + '</h1>' +
          '<p class="pj-desc">' + U.esc(p.desc) + '</p>' +
          (p.points && p.points.length ? '<ul class="points">' + p.points.map(function (t) { return '<li>' + U.esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>' +
        '<dl class="pj-meta">' +
          (p.period ? '<div><dt>기간</dt><dd>' + U.esc(p.period) + '</dd></div>' : '') +
          '<div><dt>구분</dt><dd>' + U.esc(p.type || '') + '</dd></div>' +
          '<div><dt>화면</dt><dd><b>' + p.pages.length + '</b> 페이지</dd></div>' +
          '<div><dt>기기</dt><dd>' + devs.map(function (d) { return d[1]; }).join(' · ') + '</dd></div>' +
          '<div><dt>기술</dt><dd><ul class="tags">' + (p.tags || []).map(function (t) { return '<li>' + U.esc(t) + '</li>'; }).join('') + '</ul></dd></div>' +
          ((p.links || []).length ? '<div class="pj-meta__links">' + p.links.map(function (l) {
            return '<a class="btn btn--ghost btn--out" href="' + U.esc(l[1]) + '" target="_blank" rel="noopener">' + U.esc(l[0]) + '<span class="sr"> (새 창)</span></a>';
          }).join('') + '</div>' : '') +
        '</dl>' +
      '</div>' +
      '<div class="pj-show">' + U.devicesHTML(srcs, p.title + ' ' + cover[2]) + '</div>' +
    '</div></section>' +

    '<section class="pj-gallery" aria-labelledby="gal-title"><div class="wrap">' +
      '<header class="gal-head">' +
        '<div><p class="sec__no">Archive</p><h2 class="gal-title" id="gal-title">화면 모음 <em data-gal-total>' + p.pages.length + '</em></h2></div>' +
        '<div class="gal-tools">' +
          (p.groups.length > 1 ? '<div class="chips" role="group" aria-label="분류 선택" data-chips>' +
            '<button type="button" aria-pressed="true" data-g="-1">전체 <span>' + p.pages.length + '</span></button>' +
            p.groups.map(function (g, i) { return '<button type="button" aria-pressed="false" data-g="' + i + '">' + U.esc(g) + ' <span>' + groupCounts[i] + '</span></button>'; }).join('') +
          '</div>' : '') +
          '<div class="seg" role="group" aria-label="기기 선택" data-seg>' +
            devs.map(function (d, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-d="' + d[0] + '">' + d[1] + '</button>'; }).join('') +
          '</div>' +
        '</div>' +
      '</header>' +
      '<p class="sr" aria-live="polite" data-gal-status></p>' +
      '<ol class="gal" data-gal></ol>' +
    '</div></section>' +

    '<nav class="pj-nav wrap" aria-label="다른 프로젝트">' +
      '<a class="pj-nav__item" href="' + U.url(prevP.id) + '"><span>이전 프로젝트</span><b>← ' + U.esc(prevP.title) + '</b></a>' +
      '<a class="pj-nav__list" href="' + back + '">' + U.esc(co.short) + ' 작업 목록</a>' +
      '<a class="pj-nav__item pj-nav__item--next" href="' + U.url(nextP.id) + '"><span>다음 프로젝트</span><b>' + U.esc(nextP.title) + ' →</b></a>' +
    '</nav>';

  var gal = root.querySelector('[data-gal]');
  var status = root.querySelector('[data-gal-status]');
  var shown = [];

  function hasDev(pg, dev) { return pg[3] & { pc: 1, tab: 2, mo: 4 }[dev]; }
  function devFor(pg) {
    if (hasDev(pg, state.dev)) return state.dev;
    var d = devs.filter(function (x) { return pg[3] & x[2]; })[0];
    return d ? d[0] : 'pc';
  }

  function render() {
    shown = p.pages.filter(function (pg) { return state.group < 0 || pg[1] === state.group; });
    gal.className = 'gal gal--' + state.dev;
    gal.innerHTML = shown.map(function (pg, i) {
      var d = devFor(pg);
      var other = d !== state.dev ? '<span class="shot__note">' + { pc: 'PC', tab: 'Tablet', mo: 'Mobile' }[d] + ' 화면</span>' : '';
      return '<li class="shot"><button type="button" class="shot__btn" data-i="' + i + '">' +
        '<span class="shot__img shot__img--' + d + '"><img src="' + U.img(pg[0], d, true) + '" alt="" loading="lazy"></span>' +
        '<span class="shot__cap"><span class="shot__no">' + ('00' + (p.pages.indexOf(pg) + 1)).slice(-3) + '</span>' +
        '<span class="shot__name">' + U.esc(pg[2]) + '</span>' +
        (state.group < 0 && p.groups.length > 1 ? '<span class="shot__group">' + U.esc(p.groups[pg[1]]) + '</span>' : '') + other +
        '</span><span class="sr">크게 보기</span></button></li>';
    }).join('');
    status.textContent = shown.length + '개 화면을 보여 주고 있어요.';
  }

  var chips = root.querySelector('[data-chips]');
  if (chips) chips.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    state.group = +b.getAttribute('data-g');
    Array.prototype.forEach.call(chips.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    render();
  });
  var seg = root.querySelector('[data-seg]');
  seg.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    state.dev = b.getAttribute('data-d');
    Array.prototype.forEach.call(seg.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    render();
  });

  /* ---------- 크게 보기 ---------- */
  var lb = document.querySelector('.lb');
  var lbImg = lb.querySelector('[data-lb-img]');
  var lbScroll = lb.querySelector('[data-lb-scroll]');
  var lbTitle = lb.querySelector('[data-lb-title]');
  var lbCount = lb.querySelector('[data-lb-count]');
  var lbDevs = lb.querySelector('[data-lb-devs]');
  var cur = 0, curDev = 'pc', opener = null;

  function show(i, dev) {
    cur = (i + shown.length) % shown.length;
    var pg = shown[cur];
    curDev = dev && hasDev(pg, dev) ? dev : devFor(pg);
    lb.className = 'lb lb--' + curDev;
    lbImg.src = U.img(pg[0], curDev);
    lbImg.alt = p.title + ' ' + pg[2] + ' ' + { pc: 'PC', tab: 'Tablet', mo: 'Mobile' }[curDev] + ' 화면';
    lbTitle.innerHTML = (p.groups.length > 1 ? '<span>' + U.esc(p.groups[pg[1]]) + '</span>' : '') + U.esc(pg[2]);
    lbCount.textContent = (cur + 1) + ' / ' + shown.length;
    lbDevs.innerHTML = devs.map(function (d) {
      var ok = pg[3] & d[2];
      return '<button type="button" data-d="' + d[0] + '" aria-pressed="' + (d[0] === curDev) + '"' + (ok ? '' : ' disabled') + '>' + d[1] + '</button>';
    }).join('');
    lbScroll.scrollTop = 0;
    var nx = shown[(cur + 1) % shown.length];
    if (nx) { var pre = new Image(); pre.src = U.img(nx[0], hasDev(nx, curDev) ? curDev : devFor(nx)); }
  }
  gal.addEventListener('click', function (e) {
    var b = e.target.closest('.shot__btn'); if (!b) return;
    opener = b;
    show(+b.getAttribute('data-i'), state.dev);
    if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
    document.body.classList.add('is-locked');
    lbScroll.focus();
  });
  function close() { if (lb.close) lb.close(); else lb.removeAttribute('open'); }
  lb.addEventListener('close', function () { document.body.classList.remove('is-locked'); if (opener) opener.focus(); });
  lb.querySelector('[data-lb-close]').addEventListener('click', close);
  lb.querySelector('[data-lb-prev]').addEventListener('click', function () { show(cur - 1, curDev); });
  lb.querySelector('[data-lb-next]').addEventListener('click', function () { show(cur + 1, curDev); });
  lbDevs.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    show(cur, b.getAttribute('data-d'));
  });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1, curDev); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1, curDev); }
  });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });

  render();
  U.setupDevices(root);
  U.reveal(root);
})();
