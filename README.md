# 재이의 밥상

재이의 음식 취향으로 오늘의 급식과 집에 돌아왔을 때의 식욕을 예상하는 모바일 웹페이지입니다.

**사이트:** https://colinjeong.github.io/jay-table/

## 기능

- 한국 시간 기준 오늘의 급식과 월간 식단
- 고기, 돈까스, 생선, 네모햄을 반영하는 재이 지수
- 급식 취향 기반 식욕 예보와 엄마에게 한마디
- 배고플 것 같은 날의 캐릭터 움직임과 코랄 강조
- 음식별 취향 조정과 선택적인 식사 기록

간식을 먹었는지 몰라도 사용할 수 있습니다. 간식의 영향은 보조 설명으로 제공합니다. 점수는 실제 섭취량이나 건강 상태를 측정한 값이 아닌 단순한 취향 기반 예상입니다.

## 로컬 실행

패키지 설치는 필요 없습니다. 공유 페이지와 서비스 워커를 먼저 생성합니다.

```sh
node scripts/build-share.cjs
node scripts/build-pwa.cjs
python3 -m http.server 4173 --directory dist
```

http://localhost:4173 에서 확인합니다.

```sh
node check.cjs
node --check dist/app.js
node scripts/check-food-assets.cjs
node scripts/check-pwa.cjs
```

## 배포

`main`에 push하면 GitHub Actions가 계산 검증을 수행한 후 `dist/`를 GitHub Pages에 배포합니다. 저장소의 **Actions → Deploy GitHub Pages**에서 상태를 볼 수 있습니다.

## 데이터와 저장

- 식단은 현재 2026년 12월 자료이며 `dist/menu.js`에 있습니다.
- 계산 규칙은 `dist/model.js`, 화면 동작은 `dist/app.js`에 있습니다.
- 취향과 기록은 브라우저의 localStorage에만 저장됩니다. 서버로 전송하거나 다른 기기에 동기화하지 않습니다.
- 사이트 주소가 바뀌면 이전 주소의 브라우저 기록은 자동으로 옮겨지지 않습니다.
- 원본 식단 PDF, 기관명, 기존 호스팅 설정과 개인 기록은 공개 소스에 포함하지 않습니다.

폰트와 아이콘 출처는 [ASSETS.md](ASSETS.md)를 참고하세요.

## 공유 미리보기

`dist/index.html`의 Open Graph 태그는 절대 HTTPS 이미지 주소를 사용합니다. 공유용 이미지는 `dist/assets/jay-share-v2.png`이며, 캐릭터 단독 이미지 대신 가로형 카드를 제공합니다. 이미지를 바꿀 때는 새 파일명을 사용해 기존 이미지 캐시와 구분하세요.

이미 공유한 주소에 예전 카드가 남으면 [카카오 URL 메타정보 관리](https://developers.kakao.com/tool/debugger/sharing)에서 해당 주소를 조회하고 초기화할 수 있습니다. 기존 채팅 메시지는 새로 공유해야 할 수 있습니다.

## 모바일 UI 개선 (2026-12-03)

- 첫 화면에 귀가 후 식욕, 재이의 한마디, 예상 이유와 핵심 메뉴를 배치했습니다.
- 하단 고정 탭과 중복 제목을 제거했습니다. 오늘/내일 전환, 달력과 취향은 상단에서 접근합니다.
- 홈과 달력은 같은 식욕 분류를 사용합니다. 코랄은 높은 식욕, 테두리는 선택한 날짜입니다.
- 재이 지수와 수식은 ‘예상 이유’ 안에 접어두었습니다. 실제 섭취를 측정한 값이 아닙니다.
- 취향은 네 가지 말로 선택합니다. ‘아직 몰라요’와 ‘보통이에요’는 별도 상태로 보관하되, 계산은 모두 중간값 50을 사용합니다. 기존 점수는 선택을 바꾸기 전까지 유지합니다.
- 새 캐릭터 세 가지와 공유 이미지를 사용합니다. 원본 인물 사진은 저장소에 포함하지 않습니다.
- 움직임은 높은 식욕에서만 4.5초간 재생하며 기기의 동작 줄이기 설정을 따릅니다.

## 카카오톡에서 예전 카드가 보일 때

새 공유 주소: https://colinjeong.github.io/jay-table/today.html

이 주소는 리디렉션 없이 같은 앱을 직접 표시하며 자체 `og:url`과 canonical을 사용합니다. `node scripts/build-share.cjs`가 매 배포마다 현재 `dist/index.html`에서 생성하므로 화면과 공유 정보가 함께 갱신됩니다. 동일한 도메인이므로 기존 브라우저 취향/기록을 그대로 사용합니다. 로컬에서 이 주소를 확인하려면 서버 시작 전에 생성 명령을 실행하세요.

카카오에 저장된 기존 URL의 메타정보는 [카카오톡 URL 메타정보 관리](https://developers.kakao.com/tool/debugger/sharing)에서 초기화할 수 있습니다. 서버의 HTML 변경이 이미 발송된 카드나 단말의 이미지 캐시를 즉시 갱신한다는 뜻은 아닙니다. 새 주소는 새 메시지에 붙여 넣어 공유하세요.

## 음식 이미지와 입력창 개선

- 12월 식단의 서로 다른 메뉴명 119개를 `dist/food-images.js`에서 음식 그림에 연결합니다. 주메뉴·반찬·오전 간식·방과 후 간식까지 포함합니다.
- 신규 그림 107개는 `dist/assets/foods/`에 있으며, 동일한 흰밥이나 비슷한 차·요구르트는 그림을 공유합니다. 실제 배식 사진이 아닌 메뉴를 설명하는 일러스트입니다.
- 첫 화면은 주요 음식 3개를 표시하고, 전체 급식·간식의 그림은 펼쳤을 때 불러옵니다.
- 날짜 입력칸의 최소 너비를 초기화해 작은 화면에서 모달 밖으로 밀리지 않도록 했습니다.
- 음식별 ‘네모햄’ 체크박스를 제거했습니다. 네모햄은 스팸·리챔 등 깡통햄을 뜻하며, 일반 햄·소시지에는 자동 적용하지 않습니다. 저장된 음식별 취향 점수는 유지됩니다.
- 배포 전에 모든 메뉴의 PNG 연결을 자동 검사합니다.


## 홈 화면 앱 (PWA)

- Safari에서 사이트를 연 뒤 공유 → 홈 화면에 추가 → 추가를 선택합니다. ‘웹 앱으로 열기’ 옵션이 있으면 켜 둡니다. 홈 화면의 밥그릇 아이콘으로 실행하면 주소창 없는 독립 화면으로 열립니다.
- 화면 아래 ‘홈 화면에 추가’에서 아이폰·안드로이드 안내와 주소 복사를 제공합니다. 설치 요청을 지원하는 브라우저에서는 설치 버튼도 나타납니다. 설치한 앱에서는 안내 버튼을 숨깁니다.
- 인터넷에 연결해 처음 열면 기본 화면·12월 식단·폰트·캐릭터를 저장합니다. 이후 오프라인에서도 식단, 예측, 로컬 취향·기록 기능을 사용할 수 있습니다. 음식 그림은 서비스 워커가 활성화된 후 요청한 것만 저장하며, 아직 저장되지 않은 그림에는 인터넷 연결이 필요합니다. 브라우저가 저장 공간을 비우면 다시 온라인으로 열어야 합니다.
- `scripts/build-pwa.cjs`는 화면과 코드의 해시로 버전을 만들고 `dist/sw.js`를 생성합니다. 음식 카탈로그 전체를 미리 다운로드하지 않습니다. 새 버전은 기존 밥상 창을 모두 닫은 뒤 다시 열면 적용됩니다. 업데이트가 localStorage를 삭제하지 않습니다.
- 취향과 기록은 브라우저/설치 앱의 저장 공간에 남습니다. 카카오톡·Safari·설치 앱 사이에서 기존 설정이 자동 이전된다고 보장하지 않습니다.

## 가족용 밥상 알림

Firebase Spark의 Cloud Messaging과 공개 저장소의 GitHub Actions 표준 러너를 사용합니다. 유치원 급식이 있는 날에는 한국 시간 오전 7시 30분에 점심 취향 알림을, 오후 3시 30분에 귀가 후 식욕 예보를 보냅니다. 둘 다 점심의 메인 메뉴와 국을 표시합니다. 정기 알림은 예약 시각부터 30분 안에만 발송을 시도하고 그 시각에 만료됩니다. 알림 예보는 기본 취향으로 계산합니다. 기기에 저장한 취향이나 식사 기록은 전송하지 않습니다.

1. Firebase에서 Spark 프로젝트와 웹 앱을 만들고 Cloud Messaging HTTP v1 API와 FCM Registration API를 확인합니다. Cloud Messaging → 웹 푸시 인증서에서 공개 키를 발급합니다.
2. `dist/push-config.json`에 `{"firebase":{"apiKey":"…","appId":"…","projectId":"…","messagingSenderId":"…"},"vapidKey":"…"}` 형식으로 웹 설정과 **공개** VAPID 키를 넣고 배포합니다.
3. 두 아이폰에서 밥상을 홈 화면 앱으로 연 뒤 취향 설정 → 밥상 알림에서 각각 등록하고 기기 코드를 복사합니다. 최대 두 코드를 GitHub Actions 시크릿 `JAY_FCM_DEVICE_IDS`에 줄바꿈으로 구분해 저장합니다. 기기를 다시 설치해 코드가 바뀌거나 알림을 끄면 이 목록을 갱신합니다.
4. Google Cloud에서 `jay-push-sender` 서비스 계정을 만들고 `cloudmessaging.messages.create` 권한만 포함하는 프로젝트 맞춤 역할을 부여합니다. 이 계정의 JSON 키는 GitHub Actions 시크릿 `JAY_FCM_CREDENTIALS`에 보관합니다. 승인된 배포 브랜치의 발송 작업에서만 이 키를 사용해 단기 토큰을 요청합니다. 키 파일은 저장소나 Pages 배포에 포함하지 않습니다. [Google Cloud의 키 관리 지침](https://cloud.google.com/iam/docs/best-practices-for-managing-service-account-keys)을 따릅니다.
5. GitHub Actions의 **Jay Table notifications**에서 `test`를 한 번 실행해 두 기기의 수신을 확인합니다. 확인 후 `JAY_AUTO_PUSH=true`를 설정하면 예약 발송을 시작합니다. `preview`는 오전과 오후 알림 문구를 출력합니다.

Cloudflare에서 예약을 시작하려면 `scheduler/wrangler.toml`과 `scheduler/worker.mjs`를 Workers에 배포합니다. `ColinJeong/jay-table` 저장소의 Actions 쓰기 권한이 있는 세분화 토큰은 Worker의 `JAY_ACTIONS_TOKEN` 시크릿에 저장합니다. 발송 전에는 Worker에 임시로 `*/5 * * * *` 예약을 등록해 GitHub의 `check` 실행에서 두 기기가 검증되는지 확인합니다. 임시 예약을 지우고 GitHub 저장소 변수 `JAY_PUSH_SCHEDULER=cloudflare`를 설정하면 두 정기 예약을 Cloudflare가 시작합니다. `JAY_AUTO_PUSH`는 양쪽 예약의 발송 스위치입니다.

Mac 브라우저 없이 설정할 때는 GitHub Actions 시크릿에 임시 Cloudflare Workers Scripts 편집 토큰(`JAY_CLOUDFLARE_API_TOKEN`)과 밥상 저장소 전용 GitHub 토큰(`JAY_SCHEDULER_ACTIONS_TOKEN`)을 각각 저장합니다. **Provision Jay scheduler**의 `verify`를 실행한 뒤 Cloudflare가 시작한 `check` 작업에서 두 기기 검증을 확인합니다. 이후 `activate`로 정기 예약을 등록하고 `JAY_PUSH_SCHEDULER=cloudflare`를 설정합니다.

GitHub Actions의 예약 실행은 지연될 수 있고, 공개 저장소에 60일간 활동이 없으면 예약이 비활성화됩니다. 2026년 12월 이후 식단은 새 데이터가 등록될 때까지 발송을 건너뜁니다.
