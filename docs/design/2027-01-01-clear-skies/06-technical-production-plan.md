# 기술 제작 계획

- 문서 상태: approved
- 승인 근거: 2027-01-01 소유자가 v1(4c1687e)의 A 햇살 항구와 L3 개발 검수, 웹 공개까지 승인했다.
- Source of truth: 제품 모듈의 경계와 오류 처리
- 버전: v1 (2027-01-01)

## 아키텍처와 엔진

기존 Seori Arcade의 정적 HTML과 JavaScript 모듈을 쓴다. 시안은 오프라인에서 파일로 열리도록 [HTML 하나](concepts/clear_skies_proto_270101_01.html)에 규칙과 화면 코드를 넣고 배경, 소리, 글꼴을 상대 경로로 읽는다. 제품에서는 선택한 방향 하나를 분리한다.

| 위치 | 책임 |
|---|---|
| play/clear-skies/index.html | 언어별 접속, 게임 조작과 접근성 정보 |
| src/clear-skies/rules.mjs | 입력 보간, 상태와 완료 판정 |
| src/clear-skies/ | 그리기, 사용자 입력, 안내와 소리 연결 |
| assets/clear-skies/ | 선택한 풍경과 폰트, 이용 조건, 효과음과 스타일 |
| index.html 및 사이트 페이지 목록 | 카드, 언어별 진입, 공유 그림 연결 |

## 데이터 계약

격자 한 칸의 값은 0 건조, 1 비누, 2 물, 3 둘 다, 4 청소 완료다. 얼룩별 좌표와 처리 상태는 따로 둔다. 창 크기와 독립된 논리 좌표로 환산한다. 포인터 한 개를 캡처한다. 취소와 초점 이탈 시 현재 경로를 끊는다.

[추출 설정](concepts/extract.json)이 TUNE, LAYOUTS와 DBG_SNAPS를 읽는다. 세 프리셋은 빈 판, 새똥 한 곳을 불린 판, 두 번째 판의 잎 하나를 뗀 상태다. 재생 명령과 설계 자료는 공개 대상에서 뺀다.

| 키 | 한국어 | 영어 |
|---|---|---|
| tool.soap | 비누 | Soap |
| tool.water | 물 | Water |
| tool.sponge | 스펀지 | Sponge |
| hint.first | 새똥에 비누를 뿌려요 | Spray soap on the bird droppings. |
| progress | 깨끗한 정도 {percent}% | {percent}% clean |
| result.before | 청소 전 보기 | Before |
| result.after | 청소 후 보기 | After |
| result.next | 다음 창 닦기 | Next window |

제품은 두 언어의 키가 같아야 한다. 설계용 데모는 한국어다.

## 분석 이벤트 분류

테스트에서만 도구 변경, 첫 제거, 완료와 전후 비교를 관찰한다. 이용자의 좌표나 기록을 전송하지 않는다.

## 성능 예산

목표는 대표 브라우저에서 문지르기 피드백 100ms 이내, 제품의 최초 게임 전용 전송량 1.5MB 이하이다. 배경, 먼지와 거품을 분리하고 변경된 면만 다시 만든다. 정지 중에는 불필요한 반복 그리기를 피한다. 그림을 못 읽으면 안내와 다시 로드 경로를 표시하고 소리 로드가 실패해도 게임은 진행한다.

## 저장 마이그레이션

기존 게임의 저장은 열거나 수정하지 않는다. 제품에서는 seori:clear-skies:v1 키의 음소거 불리언만 읽는다. 인식할 수 없는 값과 저장 차단 시 기본값을 사용한다. 시안은 새로 열 때마다 초기 상태다.

## 백엔드와 보안 경계

정적 파일과 브라우저 메모리만 쓴다. 별도 API, 계정, 비밀값과 네트워크 동기화가 없다.

## 플랫폼 연동

Canvas 2D 위에 포인터와 키보드 입력을 연결한다. 창의 직접 조작 영역에만 브라우저의 기본 제스처를 억제한다. 언어 이동과 홈 복귀는 현행 사이트 규칙을 따른다.

## 제작 단계

방향 선택과 계획 승인 뒤 실행 티켓에 조건을 연결한다. 기능 목록에 clear-skies를 추가한다. 기존 시안과 같은 입력 결과를 먼저 시험하고 정식 규칙, 브라우저, 홈 순으로 연결한다. 연출은 시작, 충돌, 절반 청소, 완료 프레임을 눈으로 확인한다.

## 빌드와 테스트 명령

시안은 설계 폴더에서 `node concepts/replay.mjs`로 재생한다. 아래는 승인 이후 저장소 루트에서 제품에 적용할 명령이다. 공용 Playwright Python을 사용한다.

```sh
node --test tests/clear-skies.test.mjs tests/build.test.mjs
node scripts/build.mjs "$out"
~/.local/share/seorilabs/playwright/venv/bin/python tests/clear_skies_browser.py
~/.local/share/seorilabs/playwright/venv/bin/python tests/site_browser.py
```

출력은 작업용 빈 폴더를 쓰고 빌드 검수는 해당 폴더의 격리된 서버에서 수행한다. 다른 게임의 전체 단위 검사는 PR의 test가 담당한다.
