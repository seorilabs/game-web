# 캐논 크레스트(Cannon Crest) 독립 검수 기록

승인된 설계 정본: [design.md](../../design/2026-12-31-cannon-crest/design.md) · [test-plan.json](../../design/2026-12-31-cannon-crest/test-plan.json)
선택된 시각 방향: **A. 햇살 하늘섬** (`522ce47`)
완료 기준: 독립 검수 연속 2회 통과 또는 완료 3회 중 마지막 회차 통과.

## 1회차

- 후보 커밋: `5c44abb96c77c6588ab9bf4b0e6edfe510ff1395`
- 검수자: 독립 QA·UX 리뷰 서브에이전트 R1 (구현자와 분리)
- 환경: 로컬 `node scripts/build.mjs` 정적 산출물 + Playwright Chromium·WebKit (격리 브라우저 컨텍스트, 빈 `localStorage`·손상 `localStorage`·차단 `localStorage` 별도 실행, `1280×800`·`900×800`·`768×1024`·`390×844`·`320×640`·`667×375`·글자 확대·150% 줌)
- 판정: **기능 실패, UX 실패** (치명 3건, 주요 8건, 경미 7건, 사소 4건)

| 분류 | 지적 | 수정 |
|---|---|---|
| 치명 C1 | 전투 중 일시정지에서 언어를 바꾼 뒤 재개하면 하단 조작판이 잠긴 채 풀리지 않음 | `resumeBattle()` 공통 복구 함수로 모든 재개 경로(`계속하기`, `Esc`, `P`, `cancel`)에서 `updateHud()` 호출 |
| 치명 C2 | `window.localStorage` getter가 `SecurityError`를 던지면 타이틀이 빈 화면으로 멈춤 | `save.mjs` 내부 `try/catch`로 `localStorage` 지연 조회, 외부 직접 접근 제거 |
| 치명 C3 | 조준 중 절벽·단차 밖으로 이동하면 탱크가 공중에 멈춤 | `moveActiveTank()`에서 단차 초과 시 `falling=true` 전환 및 `aim` 페이즈에서도 중력 낙하·안착·번지 KO 지속 처리 |
| 주요 M1 | 320px 타이틀·설정 화면에서 3열 탱크 카드가 내부 넘침 | `<=400px`에서 2열 탱크 그리드로 전환하고 `.tank-thumb`를 `min(88px, 100%)` 비율 반응형으로 변경 |
| 주요 M2 | 배스천 포신이 포탑 마운트에서 앞으로 떨어져 보임 | `tanks.webp` 셀 여백을 균등화하고 배스천 `pivotX`를 `6`, `pivotY`를 `-29`로 밀착 조정 |
| 주요 M3 | 모바일 세로 시점 이동이 ±560px에서 막혀 오른쪽 적(`x=1185`)에 닿지 못함 | `panBy()`·`updateCamera()`의 수동 패닝 한계를 실제 `WORLD_W - halfW` 기준으로 동적 계산 |
| 주요 M4 | 2인 대전에서 2P가 이겨도 결과 창이 1P 통계를 표시함 | `computeBattleScore(match, winnerIndex)`와 승자 통계 표시로 수정 |
| 주요 M5 | AI 차례에 화면 밖 아군 탱크가 빨간 `적` 배지로 표시됨 | `teamIndex === 0`일 때 `나/ME` 청록 배지로 구분 표시 |
| 주요 M6 | 모바일·태블릿(`<=860px`)에서 `역턴 가능` 표시가 숨겨짐 | `.turn-tag`를 숨기지 않고 좁은 화면용 `역턴/2×` 황금 배지로 상시 표시 |
| 주요 M7 | 루트 글꼴 크기 확대가 반영되지 않고 `900px`/150% 줌에서 파워바가 찌그러짐 | `rem`/`clamp` 타이포그래피 적용 및 2줄 콘솔 전환 분기점을 `<=980px`로 상향 |
| 주요 M8 | 전투 중 언어 전환 뒤 상단 배너에 이전 언어 문구가 남음 | 상태 배너를 번역 콜백(`statusFn`)으로 보관해 언어 전환 즉시 재번역 |
| 경미 m1~m7 | 320px/가로 화면 44px 미만 버튼, `blur` 시 충전 고착, `body > #stats` 고아 배치, 제퍼 셀 경계 픽셀 번짐, 고각 포신·콜아웃과 HP바 겹침, 5전 챔피언 HP 1214→1300 및 한영 aria-label, AI 이동 후 재계산·포구 위치 | 가로 2줄 컴팩트 덱 및 44px 보장, `blur` 정리, 부팅 시 `#privacy` 이동, 340×204 여백 시트 재패킹, HP바·콜아웃 상향, 챔피언 HP 1300·접근성 문구 현지화, AI 이동 후 `chooseAiShot()` 및 `launchVector()` 포구 섬광 적용 |
| 사소 c1~c4 | 타이틀 배경의 조준선·HP바 비침, 영어 `WARP/Warp` 중복, 성벽 요새 좌우 하늘 틈·성가퀴 비대칭·번지 표기 치우침, 지반 하단 단색 이음매 | `isBackdrop`으로 타이틀 HUD 억제, `✦/Warp` 변경, 성벽 요새 `extendEdges`·7등분 대칭 성가퀴·중앙 힌트, 지층 하단 자연 연장 |
