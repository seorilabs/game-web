# 설계 목록

승인된 설계 버전과 실행 기록을 연결한다.

| 작성일 | 설계 | 검토 상태 | 승인 커밋과 근거 | 티켓과 검수 |
|---|---|---|---|---|
| 2026-12-17 | [Seori Arcade 첫 공개 v1](2026-12-17-seori-arcade/design.md) · [당시 테스트 계획](2026-12-17-seori-arcade/test-plan.json) | 작품 구성과 출시 계획 철회. A안의 홈 구조만 유지 | 미승인 | 구현하지 않음 |
| 2026-12-17 | [오늘의 한 판 신작 후보](2026-12-17-arcade-concepts/concepts.md) | 엄마한테 가자 선택 | 기획 시안 | 첫 조작과 결과 확인 |
| 2026-12-17 | [엄마한테 가자](2026-12-17-duckling-crossing/design.md) · [테스트 계획](2026-12-17-duckling-crossing/test-plan.json) | 매일 세 연못과 결과 공유 | [2272a46](https://github.com/seorilabs/game-web/commit/2272a467f06707b97e8b85b7a277495863d8ddaa) 사용자 승인, GitHub Pages 공개까지 | [구현과 검수 #1](https://github.com/seorilabs/game-web/issues/1) |
| 2026-12-18 | [미니게임 여섯 편](2026-12-18-seori-mini/design.md) · [화면 비교](2026-12-18-seori-mini/preview.html) · [테스트 계획](2026-12-18-seori-mini/test-plan.json) | A 숲속 놀이터 | [9159733](https://github.com/seorilabs/game-web/commit/91597336659385b6aba34715d2681a6a17897850) 사용자 승인, 여섯 편 모두 웹 공개 | [구현과 검수 #3](https://github.com/seorilabs/game-web/issues/3) |
| 2026-12-20 | [도토리 까꿍](2026-12-20-mini-acorn-peek/design.md) · [테스트 계획](2026-12-20-mini-acorn-peek/test-plan.json) | 예약 작업 자동 생성, 사람 설계 승인 없음 | 예약 작업 지시(2026-12-20)로 병합, 같은 날 사용자 웹 공개 승인 | [PR #5](https://github.com/seorilabs/game-web/pull/5) |
| 2026-12-21 | [짹짹 메아리](2026-12-21-mini-chirp-echo/design.md) · [테스트 계획](2026-12-21-mini-chirp-echo/test-plan.json) | 예약 작업 자동 생성, 사람 설계 승인 없음 | 예약 작업 상시 공개 승인(2026-12-20) | [PR #7](https://github.com/seorilabs/game-web/pull/7) |
| 2026-12-21 | [숲속 행상](2026-12-21-mini-forest-peddler/design.md) · [테스트 계획](2026-12-21-mini-forest-peddler/test-plan.json) | 저장소 소유자 세션 요청, 사람 설계 승인 없음 | 세션 요청(2026-12-21)으로 병합, 같은 날 사용자 웹 공개 승인 | [PR #8](https://github.com/seorilabs/game-web/pull/8) |
| 2026-12-22 | [숲 그림 밀기](2026-12-22-mini-grove-slide/design.md) · [테스트 계획](2026-12-22-mini-grove-slide/test-plan.json) | 예약 작업 자동 생성, 사람 설계 승인 없음 | 예약 작업 상시 공개 승인(2026-12-20) | [PR #9](https://github.com/seorilabs/game-web/pull/9) |

## 예약 작업 미니게임의 공개 승인

2026-12-20 프로젝트 소유자가 매일 미니게임 예약 작업이 만든 게임을 병합 직후 웹 공개까지 승인했다. 각 게임의 `test-plan.json`은 `release`를 `{"markets":["web"],"until":"public"}`로 적는다. 공개 조건은 독립 검수 3회, 병합 커밋에서 구현자와 다른 에이전트가 실행한 전체 회귀, 중앙 검증기 통과다. 하나라도 통과하지 못하면 공개하지 않고 보고한다.
