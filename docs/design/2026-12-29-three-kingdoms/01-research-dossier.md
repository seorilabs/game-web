# 리서치 조사서

- 문서 상태: approved
- 승인 근거: 2026-12-29 사용자 대화 “승인하고 웹공개까지 진행” (v2, 1411cce, L3 개발 검수 및 웹 공개)
- Source of truth: 배치와 입력 근거
- 조사일: 2026-12-29

## 조사 범위

PC용 공식 Steam 상점에 게시된 세 게임의 전투 화면, 미국 App Store의 개별 의견, 기존 데뷔 옷장 실행 화면과 입력 지침을 비교했다. 상점에 편집된 화면에서 플레이 영역만 살폈다. 빌드 버전과 실제 전투 속도, 이용자 전체의 선호는 추정하지 않는다.

## 출처 원장

| ID | 확인한 자료 | 관찰 범위 |
|---|---|---|
| SRC-001 | [Auto Chess](https://store.steampowered.com/app/1530300/Auto_Chess/) | 중앙 전장, 아래 대기석, 좌우의 경쟁 정보 |
| SRC-002 | [Dota Underlords](https://store.steampowered.com/app/1046930/Dota_Underlords/) | 서로 겹치는 교전 장면과 머리 위 체력 표시 |
| SRC-003 | [Super Auto Pets](https://store.steampowered.com/app/1714040/Super_Auto_Pets/) | 양 팀 대치 화면 상단의 재생 제어, 각 말의 수치 위치 |
| SRC-004 | [Dota Underlords 미국 App Store](https://apps.apple.com/us/app/dota-underlords/id1465996312) | 골드와 조합 학습, 대기 시간에 관한 개별 후기 |
| SRC-005 | [W3C 드래그 대안](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | 두 번의 탭으로도 모든 위치 변경을 지원 |
| SRC-006 | [MDN 화면 높이 단위](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length) | 브라우저 조작부에 따라 바뀌는 표시 높이 |
| SRC-007 | [Android의 누르기 영역](https://developer.android.com/guide/topics/ui/accessibility/apps)과 [W3C의 웹 기준](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | 각 플랫폼 단위와 웹 목표 크기를 구분 |
| SRC-008 | [데뷔 옷장 스타일](../../../assets/closet.css) | 기준 커밋 빌드에서 Chromium으로 직접 측정 |

[화면별 관찰 기록](observations.json)은 공용 양식의 모바일 분류로 표시할 수 없는 PC와 오토배틀러를 저장소 안에서 각각 pc와 auto-battler로 적었다.

## 경쟁작 매트릭스

| 관찰 | 취할 원리 | 덜어낼 부분 |
|---|---|---|
| Auto Chess의 아래 대기열 | 대기와 출전을 공간으로 구분 | 혼자 하는 원정에는 다른 이용자 순위가 필요 없다 |
| Dota Underlords의 체력 표시 | 피격 대상에 변화를 붙인다 | 여러 효과가 한 표적을 가리면 피해를 합쳐 표시한다 |
| Super Auto Pets의 재생 버튼 | 전투를 멈추고 빠르게 보는 조작을 가까이 둔다 | 작은 화면에 전투 수치를 항상 띄우지 않는다 |

데뷔 옷장의 390×844 무대는 390×354, 1280×800 무대는 760×745, 오른쪽 조작부는 520×745였다. 844×390은 좌우 분할을 유지했고 320×568에서는 문서 자체가 길어졌다. 모집 후보를 한 줄에 세 명으로 한정하면 전장에 더 큰 면적을 줄 수 있다.

## 리뷰와 플레이어 문제 종합

SRC-004의 후기에는 조합과 배치를 이해하는 데 시간이 들고 라운드 사이가 길다는 의견이 있었다. 표본은 정성적인 힌트다. 우리 게임의 이탈 원인이나 현재 버전의 결함으로 확대하지 않는다.

## 기회와 위험

인연의 이름을 몰라도 놓을 칸을 보여 주면 첫 시도를 도울 수 있다. 매번 유일한 답처럼 보이면 다른 조합을 고르지 않을 위험이 있다.

## 검증할 가설

군주별 장수 이름과 진형 효과를 보여 주면 상대의 약점을 짚기 쉬울 수 있다. 궁병과 연노병을 따로 눌러 사거리를 비교하면 어느 쪽을 보병 바로 뒤에 놓을지 판단하는 데 도움이 된다는 가설이다. 자동 입력은 표시와 판정까지만 확인할 수 있다. 실제 이해도는 사용자 관찰 전까지 미검증이다.

## 결정 반영

전투 중 모집칸을 접고 준비 중에만 추천 위치를 보여 준다. 첫 대응을 서두르지 않도록 준비 제한 시간은 두지 않는다.
