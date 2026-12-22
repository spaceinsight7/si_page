/* 스페이스인사이트 홈페이지 공통 스크립트 (외부 라이브러리 없음) */
(function () {
  'use strict';
  var doc = document.documentElement;
  var body = document.body;
  doc.classList.add('js');

  /* 서버 없이 파일을 직접 열었을 때(file://): 폴더 링크가 index.html 을 열도록 보정 */
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!/^(https?:|tel:|mailto:|#)/.test(h) && /\/$/.test(h)) a.setAttribute('href', h + 'index.html');
    });
  }

  /* 헤더: 스크롤하면 흰 배경으로 전환 */
  function onScroll() { body.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 모바일 메뉴 */
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
  }

  /* 메인 슬라이드 */
  var hero = document.getElementById('hero');
  if (hero) {
    var slides = hero.querySelectorAll('.hero__slide');
    var dots = hero.querySelectorAll('.hero__dots button');
    var cur = 0, timer;
    var show = function (i) {
      slides[cur].classList.remove('is-active'); dots[cur].classList.remove('is-active');
      cur = (i + slides.length) % slides.length;
      slides[cur].classList.add('is-active'); dots[cur].classList.add('is-active');
    };
    var play = function () {
      clearInterval(timer);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(function () { show(cur + 1); }, 5000);
    };
    dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); play(); }); });
    play();
  }

  /* 로고 흐름(마키): 끊김 없이 이어지도록 목록을 한 번 복제 */
  document.querySelectorAll('.marquee__track').forEach(function (t) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    Array.prototype.slice.call(t.children).forEach(function (el) {
      var c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); t.appendChild(c);
    });
    t.style.paddingRight = getComputedStyle(t).columnGap;
  });

  /* 실적 갤러리: 한 줄로 보이고 화살표·자동으로 옆으로 넘어감 (마우스를 올리면 멈춤) */
  document.querySelectorAll('.svc__row').forEach(function (row) {
    var wrap = row.parentNode;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var paused = false, timer;
    var max = function () { return row.scrollWidth - row.clientWidth; };
    var step = function () {
      var a = row.querySelector('a');
      return a ? a.getBoundingClientRect().width + (parseFloat(getComputedStyle(row).columnGap) || 0) : row.clientWidth;
    };
    var go = function (dir, page) {
      var m = max(), x = row.scrollLeft, s = step();
      var d = page ? Math.max(s, Math.floor((row.clientWidth + 4) / s) * s) : s;
      var t = dir > 0 ? (x >= m - 4 ? 0 : Math.min(m, x + d)) : (x <= 4 ? m : Math.max(0, x - d));
      row.scrollTo({ left: t, behavior: reduce ? 'auto' : 'smooth' });
    };
    var play = function () {
      clearInterval(timer);
      if (reduce) return;
      timer = setInterval(function () { if (!paused && !document.hidden && max() > 4) go(1, false); }, 3000);
    };
    [['prev', '이전', '‹', -1], ['next', '다음', '›', 1]].forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'svc__arrow svc__arrow--' + b[0];
      btn.setAttribute('aria-label', b[1] + ' 실적 보기');
      btn.textContent = b[2];
      btn.addEventListener('click', function () { go(b[3], true); play(); });
      wrap.appendChild(btn);
    });
    var update = function () { wrap.classList.toggle('is-static', max() <= 4); };
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) { wrap.addEventListener(ev, function () { paused = true; }, { passive: true }); });
    ['mouseleave', 'focusout', 'touchend'].forEach(function (ev) { wrap.addEventListener(ev, function () { paused = false; }, { passive: true }); });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
    play();
  });

  /* 스크롤 등장 효과 */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Reference 팝업 (<dialog>) */
  document.querySelectorAll('[data-dialog]').forEach(function (btn) {
    var dlg = document.getElementById(btn.getAttribute('data-dialog'));
    if (!dlg || !dlg.showModal) return;
    btn.addEventListener('click', function () { dlg.showModal(); dlg.scrollTop = 0; });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.dialog__close')) dlg.close(); });
  });

  /* 이미지 크게 보기 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lightbox]');
    if (!a) return;
    e.preventDefault();
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', '이미지 크게 보기');
    var img = document.createElement('img');
    img.src = a.href;
    img.alt = (a.querySelector('img') || {}).alt || '';
    var close = document.createElement('button');
    close.type = 'button'; close.setAttribute('aria-label', '닫기'); close.textContent = '×';
    box.appendChild(img); box.appendChild(close);
    var remove = function () { box.remove(); document.removeEventListener('keydown', onKey); a.focus(); };
    var onKey = function (ev) { if (ev.key === 'Escape') remove(); };
    box.addEventListener('click', remove);
    document.addEventListener('keydown', onKey);
    body.appendChild(box);
    close.focus();
  });

  /* 뉴스 검색 (제목·요약 필터) */
  var q = document.getElementById('news-q');
  if (q) {
    var cards = document.querySelectorAll('#news-grid .news-card');
    var empty = document.getElementById('news-empty');
    q.addEventListener('input', function () {
      var k = q.value.trim().toLowerCase(), n = 0;
      cards.forEach(function (c) {
        var hit = !k || c.textContent.toLowerCase().indexOf(k) > -1;
        c.hidden = !hit; if (hit) n++;
      });
      empty.hidden = n > 0;
    });
  }
})();
