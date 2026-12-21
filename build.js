/*
 * 스페이스인사이트 홈페이지 빌드 스크립트
 * 실행:  node build.js
 *
 *  src/pages/*.html  →  docs/<path>/index.html   (일반 페이지)
 *  src/news/*.html   →  docs/news/<id>/index.html (뉴스 글) + 뉴스 목록 + 메인 최신 뉴스
 *  src/site.json     →  회사 정보(푸터), 도메인
 *
 * 이미지·CSS·JS 는 docs/assets/ 안에 직접 들어 있으며 빌드가 건드리지 않습니다.
 * 외부 라이브러리 없이 Node.js 만 있으면 됩니다.
 */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const OUT = path.join(__dirname, 'docs');
const SITE = JSON.parse(fs.readFileSync(path.join(SRC, 'site.json'), 'utf8').replace(/^\uFEFF/, ''));

const NAV = [
  { key: 'about', label: 'ABOUT', href: 'about/', children: [
    { label: '회사연혁', href: 'history/' },
    { label: '보유역량', href: 'capability/' },
    { label: '고객사', href: 'clients/' },
  ] },
  { key: 'business', label: 'BUSINESS', href: 'business/' },
  { key: 'service', label: 'SERVICE', href: 'service/' },
  { key: 'news', label: 'NEWS', href: 'news/' },
  { key: 'contact', label: 'CONTACT', href: 'contact/' },
];

// 예전 아임웹 주소 → 새 주소 (기존 링크·검색결과가 깨지지 않도록 자동 이동 페이지 생성)
const REDIRECTS = { '28': 'about/', '30': 'history/', '31': 'capability/', '32': 'clients/', '26': 'contact/', 'service1': 'service/' };

// ───────────────────────── helpers ─────────────────────────
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function parse(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const m = raw.match(/^\s*<!--([\s\S]*?)-->\s*/);
  const meta = {};
  if (m) for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m ? raw.slice(m[0].length) : raw };
}

// 매크로:  [[logos|a.png,b.png]]  [[gallery|a.jpg,b.jpg]]  [[subnav|history]]  [[news-latest|5]]
function expand(html, root, ctx) {
  return html
    .replace(/\[\[logos\|([^\]]+)\]\]/g, (_, list) => list.split(',').map(f => f.trim()).filter(Boolean)
      .map(f => `<img src="${root}assets/img/${f}" alt="" loading="lazy">`).join('\n'))
    .replace(/\[\[gallery\|([^\]]+)\]\]/g, (_, list) => list.split(',').map(f => f.trim()).filter(Boolean)
      .map(f => `<a href="${root}assets/img/${f}" data-lightbox><img src="${root}assets/img/${f}" alt="수행 실적" loading="lazy"></a>`).join('\n'))
    .replace(/\[\[subnav\|(\w*)\]\]/g, (_, active) => `<nav class="subnav" aria-label="회사소개 하위 메뉴"><div class="wrap">${
      NAV[0].children.map(c => `<a href="${root}${c.href}"${c.href === active + '/' ? ' class="is-active" aria-current="page"' : ''}>${c.label}</a>`).join('')
    }</div></nav>`)
    .replace(/\[\[news-latest\|(\d+)\]\]/g, (_, n) => ctx.news.slice(0, +n).map(p => `
      <a class="home-news__item" href="${root}news/${p.id}/">
        <div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></div>
        <time datetime="${p.date}">${p.date}</time>
      </a>`).join(''))
    .replace(/@img\//g, `${root}assets/img/`)
    .replace(/@root\//g, root);
}

// 푸터: 회사 정보는 src/site.json 의 company 항목에서 읽습니다 (비어 있는 항목은 표시하지 않음)
function footer() {
  const c = SITE.company;
  const contact = [
    c.tel ? `<b>T.</b> ${esc(c.tel)}` : '',
    c.email ? `<b>Email.</b> ${esc(c.email)}` : '',
  ].filter(Boolean).join(' <i>┃</i> ');
  return `<footer class="site-footer">
  <div class="wrap">
    <strong>${esc(c.name)}</strong>
    <p>대표이사 ${esc(c.ceo)} <i>┃</i> 사업자등록번호 ${esc(c.bizNo)} <i>┃</i> ${esc(c.address)}</p>
    ${contact ? `<p>${contact}</p>` : ''}
    <p class="copy">COPYRIGHT © SpaceInsight ALL RIGHTS RESERVED.</p>
  </div>
</footer>`;
}

function layout({ title, desc, pagePath, active, body, headerSolid, ogImage, ogType }) {
  const depth = pagePath ? pagePath.split('/').filter(Boolean).length : 0;
  const root = depth ? '../'.repeat(depth) : './';
  const fullTitle = title ? `${title} : ${SITE.name}` : `${SITE.name} | ${SITE.nameEn}`;
  const canonical = `${SITE.url}/${pagePath || ''}`;
  const d = esc(desc || SITE.description);
  const og = `${SITE.url}/assets/img/${ogImage || SITE.ogImage}`;
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${ogType || 'website'}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<link rel="icon" href="${root}assets/favicon.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="${root}assets/css/style.css">
</head>
<body${headerSolid ? ' class="header-solid"' : ''}>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="site-header" id="site-header">
  <div class="wrap site-header__inner">
    <a class="logo" href="${root}" aria-label="${SITE.name} 홈">
      <img class="logo--white" src="${root}assets/img/${SITE.logoWhite}" alt="${SITE.nameEn}" width="257" height="50">
      <img class="logo--color" src="${root}assets/img/${SITE.logoColor}" alt="" width="257" height="50">
    </a>
    <button class="nav-toggle" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="site-nav"><span></span><span></span><span></span></button>
    <nav class="site-nav" id="site-nav" aria-label="주 메뉴">
      <ul>
${NAV.map(n => `        <li${n.children ? ' class="has-sub"' : ''}><a href="${root}${n.href}"${n.key === active ? ' class="is-active"' : ''}>${n.label}</a>${
    n.children ? `<ul class="sub">${n.children.map(c => `<li><a href="${root}${c.href}">${c.label}</a></li>`).join('')}</ul>` : ''}</li>`).join('\n')}
      </ul>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
${footer()}
<script src="${root}assets/js/main.js" defer></script>
</body>
</html>
`;
}

function write(rel, html) {
  const file = path.join(OUT, rel, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  return rel;
}

const rootOf = p => (p ? '../'.repeat(p.split('/').filter(Boolean).length) : './');

// ───────────────────────── news ─────────────────────────
const newsDir = path.join(SRC, 'news');
const news = fs.readdirSync(newsDir).filter(f => f.endsWith('.html')).map(f => {
  const { meta, body } = parse(path.join(newsDir, f));
  return { id: path.basename(f, '.html'), ...meta, body };
}).sort((a, b) => (a.date === b.date ? Number(b.id) - Number(a.id) : a.date < b.date ? 1 : -1));

const ctx = { news };
const built = [];

news.forEach((p, i) => {
  const pagePath = `news/${p.id}/`;
  const root = rootOf(pagePath);
  const newer = news[i - 1], older = news[i + 1];
  const body = `
<section class="banner banner--sm" style="background-image:url(${root}assets/img/eafc059911fc9.jpg)">
  <div class="banner__text"><p class="banner__title">뉴스</p><p>스페이스인사이트의 소식을 알려드립니다.</p></div>
</section>
<article class="post wrap wrap--narrow">
  <header class="post__head">
    <p class="post__cat">NEWS</p>
    <h1>${esc(p.title)}</h1>
    <time datetime="${p.date}">${p.date}</time>
  </header>
  <div class="post__body">
${expand(p.body, root, ctx)}
  </div>
  <nav class="post__nav" aria-label="이전·다음 글">
    ${newer ? `<a href="${root}news/${newer.id}/"><span>다음 글</span>${esc(newer.title)}</a>` : ''}
    ${older ? `<a href="${root}news/${older.id}/"><span>이전 글</span>${esc(older.title)}</a>` : ''}
  </nav>
  <p class="post__back"><a class="btn" href="${root}news/">목록</a></p>
</article>`;
  built.push(write(pagePath, layout({ title: p.title, desc: p.summary, pagePath, active: 'news', body, ogImage: p.thumb || undefined, ogType: 'article' })));
});

// 뉴스 목록
{
  const pagePath = 'news/';
  const root = rootOf(pagePath);
  const cards = news.map(p => `
    <a class="news-card" href="${root}news/${p.id}/">
      <div class="news-card__thumb">${p.thumb ? `<img src="${root}assets/img/${p.thumb}" alt="" loading="lazy">` : `<span>SpaceInsight</span>`}</div>
      <div class="news-card__body"><h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p><time datetime="${p.date}">${p.date}</time></div>
    </a>`).join('');
  const body = `
<section class="banner" style="background-image:url(${root}assets/img/eafc059911fc9.jpg)">
  <div class="banner__text"><h1 class="banner__title">뉴스</h1><p>스페이스인사이트의 소식을 알려드립니다.</p></div>
</section>
<section class="section wrap">
  <div class="news-search"><input type="search" id="news-q" placeholder="검색어를 입력해주세요." aria-label="뉴스 검색"></div>
  <div class="news-grid" id="news-grid">${cards}
  </div>
  <p class="news-empty" id="news-empty" hidden>검색 결과가 없습니다.</p>
</section>
<script>
/* 예전 주소(/news/?idx=123&bmode=view) 로 들어오면 새 글 주소로 이동 */
(function(){var m=location.search.match(/[?&]idx=(\\d+)/);if(m&&[${news.map(p => `'${p.id}'`).join(',')}].indexOf(m[1])>-1)location.replace('./'+m[1]+'/');})();
</script>`;
  built.push(write(pagePath, layout({ title: '뉴스', desc: '스페이스인사이트의 소식을 알려드립니다.', pagePath, active: 'news', body })));
}

// ───────────────────────── pages ─────────────────────────
const pagesDir = path.join(SRC, 'pages');
for (const f of fs.readdirSync(pagesDir).filter(f => f.endsWith('.html'))) {
  const { meta, body } = parse(path.join(pagesDir, f));
  const pagePath = meta.path === '/' || !meta.path ? '' : meta.path.replace(/^\/|\/$/g, '') + '/';
  const root = rootOf(pagePath);
  built.push(write(pagePath, layout({ title: meta.title, desc: meta.description, pagePath, active: meta.nav, body: expand(body, root, ctx), headerSolid: meta.header === 'solid' })));
}

// ───────────────────────── redirects / 404 / sitemap ─────────────────────────
for (const [from, to] of Object.entries(REDIRECTS)) {
  write(from + '/', `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${SITE.name}</title><link rel="canonical" href="${SITE.url}/${to}"><meta http-equiv="refresh" content="0; url=../${to}"><meta name="robots" content="noindex"></head><body><a href="../${to}">페이지가 이동되었습니다.</a></body></html>\n`);
}
fs.writeFileSync(path.join(OUT, '404.html'), layout({
  title: '페이지를 찾을 수 없습니다', pagePath: '', headerSolid: true,
  body: `<section class="section wrap notfound"><h1>404</h1><p>요청하신 페이지를 찾을 수 없습니다.</p><p><a class="btn btn--primary" href="./">홈으로</a></p></section>`,
}).replace(/(href|src)="\.\//g, '$1="/'));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${built.sort().map(p => `  <url><loc>${SITE.url}/${p}</loc></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

console.log(`완료: 페이지 ${built.length}개 생성 → ${OUT}`);
