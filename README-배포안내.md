# 나의 맛집 노트 — 배포 안내 (GitHub Pages · Naver 지도 · Play 스토어)

2026-12-25 작성 · 2026-12-25 TOP 30(6개 지역) 업데이트 · 2026-12-25 브랜딩·UI 리뉴얼(`나의 맛집 노트`) · 2026-12-25 v5 `내 위치` 핀 수정 + 지도 위 `식당`/`카페` 토글 · 2026-12-26 v6 목록 2개 높이·`맛집 노트 쓰기`/`내 노트 요약` 위치 이동·외부 링크 복귀 시 높이 고정 · 2026-12-26 v7 지도 위 미니 카드 제거·목록 아래 출처 한 줄로 축소·`외부 평점 안내` 카드 삭제 · 2026-12-26 v8 기본 6개 지역 식당·카페 TOP 70 확장 + 실시간 검색 최대 50곳 · 폴더: `work/our-town-food-map-web/`

## 0. 파일 구성

| 파일 | 설명 |
|---|---|
| `index.html` | 앱 전체(화면·스타일·스크립트 한 파일). 네이버 지도 JS API v3 + 대체 캔버스 지도 |
| `hero-food.jpg` | 히어로 배너 사진 |
| `manifest.json` | PWA 매니페스트 — 이름 `나의 맛집 노트`, `theme_color #1B6F52`, `display standalone` |
| `data/top30.js` | 6개 지역(부산 동래구·해운대구·부산진구, 서울 마포구, 대구 수성구, 인천 연수구) **식당만** Google 지도 평점순 **TOP 70** 데이터 (2026-12-26 조회, 카페 제외·리뷰 30건 이상·동점이면 리뷰 많은 순, 생성 스크립트 `work/foodmap-top30/build_v3.py`) |
| `data/cafes30.js` | 6개 지역 **카페만** Google 지도 평점순 **TOP 70** 데이터 (2026-12-26 조회·최대 70곳·리뷰 20건→10건→제한 없음 순으로 완화·동점이면 리뷰 많은 순, 생성 스크립트 `work/foodmap-top30/build_v3.py`) |
| `sw.js` | 기본 캐시 서비스워커 (`our-town-food-map-v8`, 앱 껍데기 + `data/top30.js`·`data/cafes30.js` 캐시, 네이버 지도 타일·API·Worker 요청은 그대로 인터넷) |
| `icon-192.png` · `icon-512.png` | 3D `맛` 핀 엠블럼 아이콘 |
| `README-배포안내.md` | 이 문서 |

## 1. 로컬 미리보기

```bash
cd work/our-town-food-map-web
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/index.html
```

- 로컬(`localhost`, `127.0.0.1`, `file://`)에서는 네이버 지도 키 인증이 안 되므로 **자동으로 대체 캔버스 지도**로 열리고, 지도 카드 아래에 친절한 안내 배너가 나옵니다. 핀 클릭·목록 연동·기록 추가 등 기능은 그대로 동작합니다.
- `index.html?naver=force` — 로컬에서도 네이버 지도 스크립트를 불러와 봅니다. 인증이 실패하면(401) 안내 배너와 함께 자동으로 대체 지도로 전환합니다.
- `index.html?map=canvas` — 항상 대체 지도로 엽니다.

## 2. 동작 요약 (확정 사항)

- **화면 순서**: ① 히어로 배너(`나의 맛집 노트`) → ② 지도 카드 바로 위 오른쪽 끝 `+ 맛집 노트 쓰기` 작은 버튼 → ③ 네이버 지도 카드 → ④ 맛집 목록(지역별 Google 평점 TOP 70 · 2개 카드 높이의 내부 스크롤 박스) → ⑤ `맛집 노트 쓰기` 큰 버튼 → ⑥ 내 노트 요약 3칸(`내 평균 점수`·`저장 가게`·`오늘의 기록`) → ⑦ 지역 맛집 검색(전체 폭 1열). 하단 탭은 `맛집 찾기` / `내 노트`. (v7에서 맨 아래 `외부 평점 안내` 카드 삭제)
- **위치**: 페이지 로드 시 `navigator.geolocation.getCurrentPosition()` 자동 호출 → 허용하면 현재 위치 중심 + 파란 현위치 마커, 거부·오류·미지원이면 자동으로 `부산 동래구` 중심. 지도 오른쪽 위 `내 위치` 버튼으로 다시 시도할 수 있습니다.
- **내 위치 → 동네 이름**: 좌표를 OpenStreetMap Nominatim 역지오코딩(무료·키 없음, 한국어 주소)으로 `부산 동래구`·`경남 창원시 성산구`처럼 바꿔 그 동네 목록을 불러오고, 핀 전체가 화면에 들어오도록 지도 중심·줌을 맞춥니다. Nominatim이 안 되면 25km 안의 기본 지역으로 폴백합니다. (네이버 지도 `reverseGeocode`는 이 키에서 403/500이라 쓰지 않음) 첫 화면 자동 위치 허용과 `내 위치` 버튼 클릭 둘 다 같은 경로를 탑니다.
- **식당 / 카페 토글**: 지도 카드 바로 위 왼쪽 `식당`·`카페` 버튼(기본 `식당`). `식당`은 `data/top30.js`(기본 6개 지역) 또는 Worker 실시간 맛집, `카페`는 `data/cafes30.js`(기본 6개 지역) 또는 Worker 실시간 카페만 최대 50곳을 같은 초록 번호 핀·스크롤 목록으로 보여줍니다. 코럴 ★ 내 노트 핀은 토글과 무관하게 항상 위(`zIndex 200`)에 보입니다.
- **핀**: 초록 번호 핀 `1`~`70`(지역별 평점 높은 식당·카페 TOP 70, `zIndex 10`) · 코럴 알약 핀 `★ 4.8`(내가 기록한 맛집, 내 평점을 핀 안에 바로 표시, 아래 삼각 꼬리, `zIndex 200`으로 초록 핀보다 위) · 파란 점(현위치, `zIndex 300`). 선택·강조 핀은 `zIndex 900`. 범례: `초록: 추천·주변` / `코럴 ★: 내가 기록한 맛집(내 평점 바로 표시)` / `파랑: 현위치`.
- **지역 전환**: 6개 기본 지역을 바꾸면 제목·부제(`{지역명} 평점 높은 식당·카페 TOP 70` — 실제 개수 표기)·70개 핀·70개 목록 카드·범례 카운터(`초록 70 · 코럴 N`)가 함께 갱신되고, 지도 중심·줌은 그 지역 핀 범위에 맞춰 자동으로 맞춰집니다. `내 위치`를 누르면 이후에는 내 위치 중심을 유지합니다.
- **목록 스크롤 박스**: 카드 2개가 온전히 보이고 3번째 카드 상단이 28px 살짝 비치는 높이(`max-height: 348px`, 390px 폭 기준)에서 내부 스크롤되고, 하단 페이드로 더 있음을 알립니다. 높이는 JS(`enforceTop30Height`)가 첫 두 카드의 실측 높이로 계산해 인라인 px(`height`·`max-height`)로 고정하고, `pageshow`·`visibilitychange`·`resize`·`focus` 때마다 다시 적용해 외부 링크(네이버 지도 검색 등)나 다른 앱에 다녀와도 풀리지 않습니다. 지도 핀을 누르면 스크롤 박스 안에서 그 순위 카드로 자동 이동(페이지 스크롤 없음)합니다.
- **지도 위 카드 없음(v7)**: 지도 위에 뜨는 미니 카드/팝업(`#mapInfo`)은 없앴습니다. 핀을 눌러도 지도를 가리는 카드가 뜨지 않고, 목록 스크롤 박스 안에서 그 카드로 이동·강조만 됩니다.
- **목록 카드 클릭** → 지도가 그 핀으로 이동하고 핀을 강조합니다(`zIndex 900`, 지도 제목·캡처에 출처·평점 표시). 목록 카드의 `+ 내 노트` → 상호·주소·분류·좌표가 자동으로 채워진 노트 시트(`맛집 노트 쓰기`).
- **목록 아래 출처 한 줄(v7)**: 기본 6개 지역은 `출처: Google 지도 · 2026.12.26 조회 기준 · 평점·리뷰는 Google 지도에 표시된 값이에요.`, 실시간 지역은 `출처: 네이버 지역 검색 실시간 (평점·리뷰 미제공)` 한 줄만 보여줍니다.
- **주소 → 좌표**: 주소만 넣고 저장한 가게는 네이버 지도가 살아 있는 환경에서 `naver.maps.Service.geocode`(Geocoder)로 좌표를 찾아 핀을 찍고, 찾은 좌표를 기기 저장소에 기억합니다.
- **전국 실시간 검색(기본 6개 지역 밖)**: `지역 바꾸기` → `직접 시·구·동 입력해서 검색`(예: `제주 서귀포시`, `강원 강릉시`) 또는 `내 위치`로 기본 6개 지역 밖 동네가 잡힐 때 → `localStorage` 24시간 캐시 → 없으면 Cloudflare Worker `https://our-town-food-map-api.thinkroadsong.workers.dev/search?region=…` 호출(네이버 지역 검색 · 리뷰 많은 순 · 최대 50곳) → 받은 최대 50곳을 같은 초록 번호 핀·스크롤 목록으로 표시. 제목은 `{지역명} 맛집 TOP {개수}`, 부제는 `네이버 지역 검색 실시간 · 리뷰 많은 순 (최대 50곳)` 으로 표시하고 Google 평점과 섞지 않습니다(네이버 지역 검색에는 평점·리뷰 수가 없어 표시하지 않음).
  - 현재 배포된 Worker(v1.0.0)는 `region` 하나만 받으므로, 식당은 `지역`(기본) + `일식·중식·양식·분식·한식·고기·국밥·해산물·치킨·초밥·파스타·냉면·술집·회` 검색어 조합을, 카페는 `지역 + 카페·커피·로스터리·베이커리…` 조합을 **하나씩 순서대로** 불러 해당 업종만 골라 중복을 빼고 최대 50곳으로 합칩니다(50곳에 닿으면 남은 질의는 건너뜀). `foodmap_api_v3_<지역명>`·`foodmap_api_cafe_v2_<지역명>` 새 캐시 키를 씁니다. (Worker를 `type=cafe` 지원판으로 재배포하면 더 가벼워짐)
- **저장**: 전부 기기 안 `localStorage` (`foodmap_region`, `foodmap_place_*`, `foodmap_visit_*`, `foodmap_api_v3_<지역명>`·`foodmap_api_cafe_v2_<지역명>` 24시간 캐시). 서버 없음, 위치 좌표는 화면에 보여줄 동네 이름을 찾을 때만 OpenStreetMap Nominatim에 좌표가 전달됩니다(키 인증용 좌표 전송 외 다른 용도 없음).

## 3. ① GitHub Pages 업로드 방법

1. GitHub(`thinkroad-song-ai-note`)에 `our-town-food-map` 공개 저장소를 만듭니다.
2. 이 폴더의 파일을 그대로 저장소 **최상위(루트)** 에 올립니다: `index.html`, `data/top30.js`, `data/cafes30.js`, `hero-food.jpg`, `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`, `README-배포안내.md`.
   - 웹에서: 저장소 → Add file → Upload files → 파일 끌어다 놓기 → Commit changes
   - 또는 명령줄:
     ```bash
     cd work
     git clone https://github.com/thinkroad-song-ai-note/our-town-food-map.git
     cp our-town-food-map-web/* our-town-food-map/
     cd our-town-food-map && git add . && git commit -m "나의 맛집 노트 웹앱" && git push
     ```
3. 저장소 **Settings → Pages → Build and deployment**: Source `Deploy from a branch`, Branch `main` / `/ (root)` → **Save**.
4. 1~2분 뒤 확인: `https://thinkroad-song-ai-note.github.io/our-town-food-map/`
5. **네이버 지도 키 확인**: 네이버 클라우드 플랫폼 콘솔 → Maps(Web Dynamic Map)의 **Web 서비스 URL** 에 `https://thinkroad-song-ai-note.github.io` 가 등록돼 있어야 합니다(`work/neighborhood-food-map/muse-zip/food-map/handover/네이버지도-키.txt` 의 `registered_url`). 클라이언트 ID는 `index.html` 의 `NAVER_CLIENT_ID` 상수 한 줄에 있습니다.
   - 등록 주소가 아닌 곳(로컬, 다른 호스팅)에서 열면 키 인증이 실패하고, 앱은 자동으로 대체 캔버스 지도 + 안내 배너로 전환합니다.
   - 키를 바꾸려면 `NAVER_CLIENT_ID` 한 줄만 고치면 됩니다.
6. 배포 후 확인: 페이지를 열었을 때 안내 배너가 없고 지도 카드에 실제 네이버 지도(초록 번호 핀 70개)가 보이면 정상입니다. 위치 권한을 물으면 `허용` → 내 위치 중심으로 이동합니다.

> GitHub Pages 는 https 로만 제공되므로 위치 권한과 서비스워커(PWA)가 모두 정상 동작합니다. `_` 로 시작하는 파일이 없어 `.nojekyll` 은 필요 없습니다.

## 4. ② 실시간 주변 검색 API(네이버 지역 검색) 연결 포인트

지금은 ‘지역 맛집 검색’ 카드가 네이버/구글 지도 검색으로 넘겨줍니다. 실제 주변 가게를 앱 안에 불러오려면 **네이버 지역 검색 API** 를 붙입니다.

- **API**: NAVER Cloud Platform(또는 NAVER API HUB) → **검색 API → 지역** (`https://openapi.naver.com/v1/search/local.json`). 콘솔에서 검색 API 이용 신청 → Client ID · Client Secret 발급. 무료 이용 한도(하루 호출 수)가 있으니 콘솔의 현재 한도를 확인하세요.
- ⚠️ **Client Secret 은 절대 `index.html` 에 넣지 마세요.** 정적 사이트 코드는 누구나 볼 수 있습니다. 비밀값을 숨겨 줄 작은 중계(프록시)를 하나 둡니다 — Cloudflare Workers / Vercel·Netlify Functions / Google Apps Script 웹 앱 등.
- 중계가 하는 일(예):
  ```
  GET https://<내-중계주소>/search?query=동래역 맛집&display=10
  → { "items": [ { "title": "...", "category": "...", "address": "...", "roadAddress": "...", "mapx": "...", "mapy": "..." } ] }
  ```
  중계 서버가 `X-Naver-Client-Id` · `X-Naver-Client-Secret` 헤더를 붙여 네이버 API를 호출하고 필요한 필드만 돌려줍니다.
- **앱에 붙이는 자리**: `index.html` 안 `<script>` 의 `runGeocoder()` 옆에 `searchNearby(query)` 함수를 하나 만들고, 결과를 `mapState.pins` 에 새 종류(예: `kind: 'nearby'`)로 추가합니다. 지금 `buildPins()` 는 `rec`(초록 추천) 과 `mine`(코럴 내 기록) 두 종류만 만들므로, 주변 검색 결과를 초록 계열 핀으로 넣기만 하면 지도·목록 연동이 그대로 따라옵니다.
- **좌표 확인**: 응답의 `mapx`·`mapy` 는 정수로 스케일된 좌표입니다. **10⁷으로 나눠 경도(lng)·위도(lat)로 쓰는지** 실제 응답값으로 먼저 확인하세요(예: 1290837190 → 129.083719). 지도에 어긋나면 이미 쓰고 있는 `naver.maps.Service.geocode`(Geocoder)로 주소를 좌표로 다시 바꿔 쓰면 확실합니다.
- **호출 수 아끼기**: 사용자가 검색 버튼을 눌렀을 때만 호출하고, 같은 검색어 결과는 잠깐 캐시(localStorage 또는 메모리)해 둡니다.

## 5. ③ Google Play `.aab` 패키징 체크리스트 (추후)

### 5-1. 먼저 확인할 것 (공통)
- [ ] GitHub Pages 배포 주소에서 정상 동작 (진짜 네이버 지도 표시, 위치 허용/거부 모두 OK, PWA 설치)
- [ ] `manifest.json` 확인: `name`(나의 맛집 노트) · `theme_color`(#1B6F52) · `display`(standalone) · 아이콘 192/512
- [ ] 개인정보처리방침: 위치는 기기 안에서만 사용·서버로 보내지 않음, 기록은 기기 localStorage에만 저장 (Play Console ‘데이터 안전’ 신고도 같은 내용으로)
- [ ] **Play 개발자 계정 상태** — 2026-12-25 기준 ‘제한된 개발자 계정’(사업자 상태 선언·전화번호 인증·본인 인증 필요). 복구 전에는 게시할 수 없으니 `work/neighborhood-food-map/muse-zip/food-map/handover/플레이-개발자-계정-복구-체크리스트.md` 순서대로 먼저 해결

### 5-2. 방법 A — TWA(Trusted Web Activity, Bubblewrap) : 웹앱을 그대로 감싸는 권장 방식
- 준비물: Node.js, JDK 17, Android SDK(명령줄 도구). Bubblewrap `init` 이 안내에 따라 설치를 도와줍니다.
- 명령 예 (프로젝트 밖 임시 폴더에서):
  ```bash
  npm i -g @bubblewrap/cli
  bubblewrap init --manifest https://thinkroad-song-ai-note.github.io/our-town-food-map/manifest.json
  bubblewrap build
  ```
  → 서명 키 생성 → `app-release-bundle.aab` → Play Console 업로드
- **디지털 자산 링크(주소창 없는 전체화면 TWA)**: Bubblewrap `build` 가 보여 주는 SHA-256 지문으로
  ```json
  [{ "relation": ["delegate_permission/common.handle_all_urls"],
     "target": { "namespace": "android_app", "package_name": "kr.thinkroad.ourtownfoodmap",
                 "sha256_cert_fingerprints": ["<SHA-256 지문>"] } }]
  ```
  을 만들어 **`https://thinkroad-song-ai-note.github.io/.well-known/assetlinks.json`** 에 올립니다. 프로젝트 페이지(`/our-town-food-map/`)의 `.well-known` 이 아니라 도메인 **루트 저장소**(`thinkroad-song-ai-note.github.io`)에 둡니다.
- TWA는 위치 권한도 웹과 같은 권한 대화상자로 묻습니다. `AndroidManifest.xml` 에 `INTERNET`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION` 이 들어가는지 확인.

### 5-3. 방법 B — Capacitor (네이티브 껍데기 + WebView)
```bash
npm init -y
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "나의 맛집 노트" kr.thinkroad.ourtownfoodmap --web-dir=www
mkdir www && cp ../our-town-food-map-web/{index.html,hero-food.jpg,manifest.json,sw.js,icon-192.png,icon-512.png} www/
npx cap add android
npx cap sync
npx cap open android   # Android Studio → Build → Generate Signed Bundle / APK → Android App Bundle
# 또는: cd android && ./gradlew bundleRelease  → android/app/build/outputs/bundle/release/app-release.aab
```
- ⚠️ Capacitor WebView 는 `location.hostname` 이 `localhost` 라서 지금 코드는 **대체 캔버스 지도**로 엽니다. `capacitor.config.ts` 의 `server: { url: 'https://thinkroad-song-ai-note.github.io/our-town-food-map/', cleartext: false }` 로 배포 주소를 직접 띄우거나(TWA와 비슷), 네이버 콘솔 Web 서비스 URL에 해당 오리진을 추가하세요.
- WebView 위치 권한: `AndroidManifest.xml` 에 `ACCESS_FINE_LOCATION`/`ACCESS_COARSE_LOCATION` 추가 + WebChromeClient 의 `onGeolocationPermissionsShowPrompt` 허용(또는 `@capacitor/geolocation`).
- 서비스워커는 WebView 에서 제한적으로 동작하므로 없어도 됩니다.

### 5-4. Play Console 등록
- [ ] ‘앱 만들기’: 앱 이름 **나의 맛집 노트**, 기본 언어 한국어, 앱/게임: 앱, 무료
- [ ] 스토어 등록정보: 간단한 설명, 아이콘 512×512 PNG(`icon-512.png`), 그래픽 이미지 1024×500, 휴대전화 스크린샷 2장 이상
- [ ] 데이터 안전: 위치(앱 기능에만 이용, 수집·전송 안 함), 개인정보는 기기 안 저장만
- [ ] 개인정보처리방침 URL(GitHub Pages의 간단한 페이지로 가능)
- [ ] **내부 테스트 트랙**에 `.aab` 를 먼저 올려 설치 확인 → 이후 프로덕션
- [ ] 서명 키(`upload-keystore.jks` 와 비밀번호)는 안전한 곳에 보관(잃으면 업데이트 불가)

## 6. 검증 결과 (2026-12-25, 로컬 Playwright 390×844)

- 자동 확인 117개 항목 전부 통과 (스크립트: `work/our-town-food-map-web-build/verify.py`, 결과: `work/our-town-food-map-web-build/verify_result.json`)
- 스크린샷: `downloads/foodmap-web-home.png`, `downloads/foodmap-web-list.png`, `downloads/foodmap-web-bottom.png` (추가: `foodmap-web-mapinfo.png`, `foodmap-web-coral-pin.png`, `foodmap-web-mine-tab.png`, `foodmap-web-geo-denied.png`)
- 로컬 대체 지도 테스트(위치 허용·거부·미지원): **console 오류 0건**, `innerHTML` 0회, `alert/confirm/prompt` 0회
- 네이버 지도 실제 인증은 `https://thinkroad-song-ai-note.github.io` 배포 후에 확인해야 합니다. 로컬에서는 `?naver=force` 로 실제 SDK의 인증 실패 → 자동 대체 폴백을 확인했고, 가짜 `naver.maps` 로 실경로(지도 생성·핀 클릭·목록 연동·Geocoder)를 별도 검증했습니다.
