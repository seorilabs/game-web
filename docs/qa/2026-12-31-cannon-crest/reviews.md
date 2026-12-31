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

## 2회차

- 후보 커밋: `f3fe55e3d89a89d0ebc1cb3580a50227231f41d6`
- 검수자: 독립 QA·UX 리뷰 서브에이전트 R2 (구현자 및 1회차와 별도 세션)
- 환경: 로컬 `node scripts/build.mjs` 정적 산출물 + Playwright Chromium·WebKit (격리 브라우저 컨텍스트)
- 판정: **기능 실패, UX 실패** (1회차 22건 중 20건 완전 해소; 신규 치명 1건, 주요 1건, 경미 1건, 사소 1건)

| 분류 | 지적 | 수정 |
|---|---|---|
| 치명 R2-C1 | 조준 중 단차·분화구 턱에서 떨어져 안전 착지해도 `updateHud()`가 다시 호출되지 않아 `#deck` 잠금과 `#fire-btn` 비활성이 남음 | `settleFallingTank()` 착지 시 `landed` 이벤트 발행, `consumeEvents()`에서 즉시 `updateHud()` 호출 + 브라우저 회귀 테스트 추가 |
| 주요 R2-M1 | `320×640` 영어 화면에서 역턴(`2×`) 배지 표시 시 `#pause-btn` 우측이 3~4px 잘림 | `<=400px`에서 `.turn-chip`을 `max-width: 118px; flex-wrap: wrap`으로 접어 4자리 딜레이·역턴 배지에서도 24px 이상 여유 확보 + 320px 한영 회귀 테스트 추가 |
| 경미 R2-m1 | `citadel-wall` 1280×800 하단(`y>700`) 석조 기단 중앙 아래에 흰 가로 틈이 보임 | 해자 두 곳(`390..495`, `905..1010`)만 구름바다로 남기고 세 기단 하단 전체에 비신장 석조 지층 연장 |
| 사소 R2-c1 | `twin-hills` 세로 태블릿(`768×1024`) 하단 44px 스트립 10.5배 신장으로 가로 이음매·세로 줄무늬 발생 | 1:1 자연 비율의 지층 그라데이션·물결 띠(`drawSubsoilSpan`)로 교체 |

## 3회차

- 후보 커밋: `6eb503338d8c434ebebe74b8fccab07ff31b2a45`
- 검수자: 독립 QA·UX 리뷰 서브에이전트 R3 (구현자 및 1·2회차와 별도 세션)
- 환경: 로컬 `node scripts/build.mjs` 정적 산출물 + Playwright Chromium·WebKit (격리 브라우저 컨텍스트)
- 자동 L3 회귀: `node --test tests/*.test.mjs` (`270/270` 통과), `tests/cannon_crest_browser.py` (Chromium·WebKit 통과), `tests/site_browser.py` (Chromium·WebKit 전체 게임·주소·언어 전환·통계 동의 통과)
- 판정: **기능 통과, UX 통과** (치명 0건, 주요 0건, 경미 0건, 사소 2건)

| 항목 | 3회차 확인 결과 |
|---|---|
| R2-C1 (착지 후 조작판 잠금 해제) | `tempest-crown` 단차 낙하 및 `twin-hills` 실제 중포탄 분화구 낙하 모두 착지 즉시 `#deck` 잠금 해제, `#fire-btn` 활성화, `#slope-num` 갱신과 즉시 발사 통과 (Chromium·WebKit) |
| R2-M1 (320px 역턴 배지 잘림) | 320×640 한·영 × 원정·2인 × 바람 극값 16조합 모두 `#pause-btn` `right=314px <= 320px`, 44×44px 터치 크기 유지, 가로 넘침 없음 (Chromium·WebKit) |
| R2-m1 (`citadel-wall` 하단 틈) | 1280×800·768×1024에서 3개 석조 기단 하단 흰 틈 제거, 2개 해자 구름바다 유지 확인 |
| R2-c1 (`twin-hills` 세로 지층 늘림) | 768×1024·390×844에서 1:1 자연 비율 지층 연장, 세로 줄무늬·이음매 없음 확인 |

남겨 둔 사소한 관찰 2건(비차단): WebKit `667×375` 가로 화면에서 `x=0` 지형 연장 경계의 약 1px 서브픽셀 헤어라인, `768×1024` 전장 보기에서 `citadel-wall` 해자 기둥 외곽선이 `y=700`에서 끝나는 점.

완료 기준 충족: 완료한 독립 검수 3회 중 마지막 회차가 기능·UX 모두 통과.

---

# v1.1 시점 이동·미니맵·적 배지 점프 개편 독립 검수 기록

승인 범위: 캔버스 전체 마우스·터치 드래그 시점 이동(드래그 조준 제거로 조작 충돌 0), 실시간 미니맵(탭·스크럽·키보드), 클릭 가능한 화면 밖 적/아군 점프 배지, 이동·조준·발사 시 자동 복귀, `game.seorilabs.com` 공개.

## v1.1 1회차

- 후보 커밋: `98abf9700fb5a13d98ea6e4a1f49752091eb82d6`
- 검수자: 독립 QA·UX 리뷰 서브에이전트 v1.1 R1 (구현자와 분리)
- 환경: 로컬 `node scripts/build.mjs` 정적 산출물 + Playwright Chromium·WebKit (`1280×800`, `1600×900`, `768×1024`, `390×844` 실 CDP 터치, `320×640`, `667×375`, `640×400` 고배율, `24px` 큰 글꼴)
- 판정: **기능 실패, UX 실패** (치명 0건, 주요 3건, 경미 3건, 사소 1건)

| 분류 | 지적 | 수정 |
|---|---|---|
| 주요 M-1 | 전장 보기(`🔭`/`Tab`) 상태에서 `#minimap` 끝을 누르면 줌인 보간 중 `manualOffsetX`가 잘려 중앙 부근에서 멈춤 | `cam.manual` + 월드 절대 목표(`targetX`/`targetY`) 모델로 분리하고 최종 `targetScale` 경계 기준으로만 클램프 |
| 주요 M-2 | 포탄 비행 중 경계 클램프가 `manualOffsetX`를 오염시켜 카메라가 포탄보다 ~200px 선행 이탈 | 자동 추종(`cam.manual === false`) 시 `manualOffsetX`를 덮어쓰지 않도록 분리하고 `fire` 이벤트에서 `resetPan()` 호출 |
| 주요 M-3 | 방향키·WASD 단타가 45ms 루프 틱 전에 누락되어 1° 조준 및 연료 0/최대 각도 자동 복귀 실패 | `keydown` 첫 입력에서 즉시 1스텝과 `focusActiveTank()` 실행, 연속 반복 전 초기 지연 구간 도입 |
| 경미 m-1 | 데스크톱 `1280×800`에서 번지 전장 3곳의 `▼ 번지 위험` 라벨이 `#deck` 아래로 잘림 | 현재 보이는 하단 경계(`visBottomY`) 안으로 클램프하고 밝은 외곽선 추가 |
| 경미 m-2 | `#minimap` `onkeydown`에 일시정지 가드가 없어 모달 뒤에서 카메라가 이동 | `if (ui.screen !== 'battle' || ui.paused) return` 가드 및 일시정지 시 `dt: 0` 정지 추가 |
| 경미 m-3 | `reducedMotion: true`에서 `pointerup` 직후 1프레임 동안 `panVx`/`panVy` 잔존 | `endCanvasDrag`에서 `saved.reducedMotion`이면 즉시 `0, 0` 전달 |
| 사소 c-1 | `design.md` 7절에 제거된 `탱크 드래그 조준` 문구 잔존 | v1.1 하이브리드 조작 문구로 갱신 |

## v1.1 2회차

- 후보 커밋: `8acc21aa821756eaefe15cff2d236bff8333725b`
- 검수자: 독립 QA·UX 리뷰 서브에이전트 v1.1 R2 (구현자 및 1회차와 별도 세션)
- 환경: 로컬 정적 산출물 + Playwright Chromium·WebKit (1회차 7건 재검증 및 신규 회귀 탐색)
- 판정: **기능 실패, UX 실패** (1회차 7건 모두 통과; 신규 주요 1건, 사소 1건)

| 분류 | 지적 | 수정 |
|---|---|---|
| 주요 R2-M1 | 하단 `−`/`＋`·`◀`/`▶` 홀드 버튼(`bindHoldButton`)이 일반 탭/클릭(30~100ms)에서 2°~4° 다중 스텝 발생 | `bindHoldButton`에도 `HOLD_INITIAL_DELAY = -0.135`(180ms 단타 보호) 적용, 유휴 시 `holdTimer = 0` 유지, `ui.charging` 중 입력 차단 + 90ms 단타·420ms 홀드 회귀 테스트 추가 |
| 사소 R2-c1 | 일시정지 중 벽시계 `ts / 1000` 기반으로 비콘 링·대기 흔들림 등 보조 애니메이션 미세 지속 | 일시정지 시 멈추는 누적 `simTime` 변수로 교체해 메인 캔버스·미니맵 100% 정지 |

## v1.1 3회차

- 후보 커밋: `42068365f3d628ce8a5e2487eaf656b7173446b6`
- 검수자: 독립 QA·UX 리뷰 서브에이전트 v1.1 R3 (구현자 및 1·2회차와 별도 세션)
- 환경: 로컬 `node scripts/build.mjs` 정적 산출물 + Playwright Chromium·WebKit (격리 브라우저 컨텍스트, 실 CDP 터치 포함)
- 자동 L3 회귀: `node --test tests/*.test.mjs` (`270/270` 통과), `tests/cannon_crest_browser.py` (Chromium·WebKit 각 `6/6` 통과), `tests/site_browser.py` (Chromium·WebKit 전체 `8/8` 통과)
- 판정: **기능 통과, UX 통과** (치명 0건, 주요 0건, 경미 0건, 사소 1건)

| 항목 | 3회차 확인 결과 |
|---|---|
| R2-M1 (각도·이동 버튼 1°/1스텝 단타 & 홀드) | 데스크톱 마우스(0~120ms, Chromium·WebKit) 및 모바일 실 CDP 터치(29~169ms) 모두 정확히 1°/1스텝, `180ms` 경계 정확, `420ms` 홀드 연속 이동 및 차징 중 2핑거 입력 차단 통과 |
| R2-c1 (일시정지 완전 정지) | Sky Bridge 강풍 전투 중 일시정지 320ms 간격 메인 캔버스·미니맵 픽셀 100% 일치, `statusTimer` 동결, 재개 정상 확인 |
| 1회차 회귀 스팟체크 | Scout→미니맵 끝 오차 `<1px`, 2P 1P/2P 비행 추적 오차 `27~36px` (`manual=false`), 탱크 위 풀캔버스 드래그 각도 변화 `0°`, 5개 뷰포트 겹침·넘침 `0건`, 패닝·일시정지 중 언어 전환 통과 |

남겨 둔 사소한 관찰 1건(비차단): 폭발 직후 약 `0.34s` 화면 흔들림 구간에 일시정지할 때 `render.mjs`의 `cam.shake` 무작위 오프셋이 모달 뒤 블러 배경에 남음.

완료 기준 충족: v1.1 개편 독립 검수 3회 완료 및 최종 3회차 기능·UX 모두 통과.
