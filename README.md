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

빌드나 패키지 설치 없이 실행합니다.

```sh
python3 -m http.server 4173 --directory dist
```

http://localhost:4173 에서 확인합니다.

```sh
node check.cjs
node --check dist/app.js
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

`dist/index.html`의 Open Graph 태그는 절대 HTTPS 이미지 주소를 사용합니다. 공유용 이미지는 `dist/assets/jay-share-v1.png`이며, 캐릭터 단독 이미지 대신 가로형 카드를 제공합니다. 이미지를 바꿀 때는 새 파일명을 사용해 기존 이미지 캐시와 구분하세요.

이미 공유한 주소에 예전 카드가 남으면 [카카오 URL 메타정보 관리](https://developers.kakao.com/tool/debugger/sharing)에서 해당 주소를 조회하고 초기화할 수 있습니다. 기존 채팅 메시지는 새로 공유해야 할 수 있습니다.
