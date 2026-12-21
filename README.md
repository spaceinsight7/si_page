# 스페이스인사이트 홈페이지 (정적 HTML)

아임웹 없이 운영할 수 있도록 다시 만든 회사 홈페이지입니다.
**`docs/` 폴더 전체가 완성된 사이트**이며, 이 폴더만 어디든 올리면 그대로 동작합니다.

## 폴더 구조

```
docs/                 ← 배포되는 사이트 (이 폴더를 호스팅에 올립니다)
  index.html            메인
  about/ history/ capability/ clients/ business/ service/ contact/
  news/                 뉴스 목록, news/<글번호>/ 가 각 글
  assets/css/style.css  디자인(색상·글꼴·여백)
  assets/js/main.js     슬라이드·메뉴·팝업 동작
  assets/img/           모든 이미지
  28/ 30/ 31/ 32/ 26/ service1/   예전 아임웹 주소 → 새 주소 자동 이동
src/                  ← 수정할 때 고치는 원본
  site.json             회사 정보(푸터), 도메인
  pages/*.html          각 페이지 본문
  news/*.html           뉴스 글 (파일 1개 = 글 1개)
build.js              ← src 를 docs 로 만들어 주는 스크립트
serve.js              ← 내 컴퓨터에서 미리보기
```

## 수정하는 방법

1. `src/` 안의 파일을 고칩니다. (메뉴·헤더·푸터 구조는 `build.js` 상단)
2. 빌드: `node build.js`
3. 미리보기: `node serve.js` 실행 후 브라우저에서 http://localhost:4173
4. `docs/` 를 호스팅에 다시 올립니다. (깃허브라면 커밋 → 푸시)

> `docs/` 안의 html 을 직접 고쳐도 되지만, 다음 빌드 때 덮어써집니다. css·js·이미지는 `docs/assets/` 에서 직접 고칩니다.

### 푸터의 이메일

`src/site.json` 의 `company.email` 이 **비어 있습니다.** 표시할 이메일 주소를 넣고 `node build.js` 를 실행하면 모든 페이지 푸터에 나타납니다.

### 뉴스 글 추가

`src/news/` 에 새 파일을 만듭니다. 파일 이름(숫자)이 글 주소가 됩니다. 예: `src/news/20270115.html`

```html
<!--
title: 글 제목
date: 2027-01-15
thumb: 목록에_보일_이미지.jpg
summary: 목록과 메인에 보일 한두 줄 요약
-->
<p><img src="@img/본문_이미지.jpg" alt="설명"></p>
<p>본문 내용…</p>
```

이미지는 `docs/assets/img/` 에 넣고 `@img/파일명` 으로 씁니다. `node build.js` 를 실행하면 뉴스 목록·메인의 최신 소식·이전/다음 글이 자동으로 갱신됩니다.

### 고객사 로고 · 수행 실적 · 인증서 추가

- 고객사: `src/pages/clients.html` 의 `[[logos|…]]` 목록에 파일명 추가
- 서비스 실적 카드: `src/pages/service.html` 의 `[[gallery|…]]` 목록에 파일명 추가
- 특허·인증서: `src/pages/capability.html` 의 `<figure>` 블록 복사
- 연혁: `src/pages/history.html` 의 `<li>` 추가

## 배포 방법

### A. GitHub Pages (무료)

1. https://github.com 에서 저장소(Repository)를 새로 만듭니다. (Public)
2. 이 폴더 전체를 저장소에 올립니다. git 이 설치되어 있지 않다면 [GitHub Desktop](https://desktop.github.com) 이 가장 쉽습니다.
3. 저장소 **Settings → Pages → Build and deployment** 에서
   Source: `Deploy from a branch`, Branch: `main` / 폴더: **`/docs`** 선택 후 Save.
4. 1~2분 뒤 `https://<계정>.github.io/<저장소>/` 에서 확인합니다.

### B. Cloudflare Pages / Netlify (무료)

저장소를 연결하고 **빌드 명령은 비워 두고, 출력(Publish) 폴더를 `docs`** 로 지정합니다.
깃허브 없이 `docs` 폴더를 끌어다 놓아 올리는 것도 가능합니다.

### C. 일반 웹호스팅 (카페24, 가비아 등)

FTP 로 `docs/` **안의 내용물**을 웹 루트(`www` 또는 `public_html`)에 올립니다.

## 도메인(www.spaceinsight.co.kr) 연결

도메인을 구입한 곳(가비아·후이즈·아임웹 등)의 DNS 설정에서 바꿉니다. **이 설정을 바꾸는 순간 방문자가 새 사이트로 넘어오므로**, 위 배포 주소에서 충분히 확인한 뒤 진행하세요.

GitHub Pages 기준:

| 종류 | 호스트 | 값 |
|---|---|---|
| CNAME | `www` | `<계정>.github.io` |
| A | `@` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |

그다음 저장소 **Settings → Pages → Custom domain** 에 `www.spaceinsight.co.kr` 입력 → DNS 확인이 끝나면 **Enforce HTTPS** 를 켭니다.

- 도메인을 아임웹에서 구입했다면, 아임웹 요금제를 해지하기 전에 도메인 유지·이전 방법을 먼저 확인하세요.
- 도메인이 바뀌면 `src/site.json` 의 `url` 을 고치고 다시 빌드합니다. (검색엔진용 주소·사이트맵에 쓰입니다)

## 아임웹 버전과 달라진 점

- 상단 돋보기(사이트 검색), 로그인·알림 기능은 없습니다. 뉴스 페이지의 검색창은 제목·요약을 걸러 주는 방식으로 동작합니다.
- 서비스 페이지의 실적은 좌우로 넘기는 슬라이드 대신 한눈에 보이는 격자로 배치했습니다. (누르면 크게 보기)
- 뉴스는 2쪽으로 나누지 않고 한 페이지에 모두 보여 줍니다.
- 푸터의 `COPYLIGHT` 오타를 `COPYRIGHT` 로 고쳤습니다.
