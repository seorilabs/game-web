# 리서치 조사서

- 문서 상태: approved
- 승인 근거: 사용자가 2027-01-01 대화에서 A 월면 채석장과 설계 v2, 테스트 계획 및 웹 공개까지 승인했다.
- Source of truth: 공세를 읽고 배치를 바꾸는 장면의 관찰 근거
- 조사일: 2026-12-31

## 조사 범위

영문 PC 상점, 미국 iOS 상점과 플레이 장면을 참고했다. 아래 화면의 촬영 빌드는 확인되지 않았다. 프레임 속도나 판매량을 비교하지 않는다. 구조상 적 무리와 지원 가능한 위치가 얼마나 잘 구별되는지에 초점을 맞췄다.

## 출처 원장

| ID | 출처 | 확인한 부분 |
|---|---|---|
| SRC-001 | [Thronefall](https://store.steampowered.com/app/2239150/Thronefall/) | 야간 방어와 건설의 대비 |
| SRC-002 | [They Are Billions](https://store.steampowered.com/app/644930/They_Are_Billions/), [GameStar 전투 화면](https://www.gamestar.de/galerien/they_are_billions%2C132749.html) | 군중과 성벽, 자원 정보와 위협 위치 |
| SRC-003 | [Kingdom Rush Vengeance](https://store.steampowered.com/app/1367550/Kingdom_Rush_Vengeance__Tower_Defense/), [Pocket Gamer 플레이 장면](https://www.pocketgamer.com/kingdom-rush-vengeance/how-to-play-kingdom-rush-vengeance-cheats-and-tips/) | 경로에 따른 타워 배치, 상단 진행 정보와 하단 명령 |
| SRC-004 | [Dome Keeper](https://store.steampowered.com/app/1637320/Dome_Keeper/) | 채굴과 방어를 오가며 생기는 시간 압박 |
| SRC-005 | [The Last Spell](https://store.steampowered.com/app/1105670/The_Last_Spell/) | 방어 뒤 재정비하는 소부대 |
| SRC-006 | [미국 App Store 개별 후기](https://apps.apple.com/us/app/kingdom-rush-vengeance-td-game/id1248033433) | 다른 편성으로 기록을 바꾸는 동기 |
| SRC-007 | [W3C 드래그 대체 수단](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)와 [포인터 목표 크기](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | 단일 포인터로 선택과 목적지 지정, 간격 검토 |
| SRC-008 | [Google 다국어 페이지 안내](https://developers.google.com/search/docs/specialty/international/localized-versions) | 한국어와 영어의 개별 주소에 서로의 hreflang과 자기 언어 주소를 포함하는지 빌드 검사에서 확인한다. |

## 경쟁작 매트릭스

직접 비교는 SRC-001부터 SRC-003까지다. 야간 대비와 경로, 군중의 위치 정보는 쓰고 넓은 지도를 훑거나 생산 시설을 건설하는 과정은 생략한다. 인접 사례 SRC-004의 시간 압박은 이동 중 쉬는 총으로, SRC-005의 재정비는 수리와 재배치 시간으로 해석했다. [화면 관찰](observations.json)은 구도만 기록했다. 다른 작품의 이미지나 캐릭터를 시안에 넣지 않았다.

## 리뷰와 플레이어 문제 종합

SRC-006의 2018-12-24 후기 한 건에서는 편성 변경과 최고 기록 재도전의 즐거움을 언급했다. 오래된 한 사람의 의견이므로 현재 제품 상태나 전체 이용자의 선호를 뜻하지 않는다.

## 기회와 위험

예측한 길에 화력이 닿는지 바로 시험할 수 있다. 적이 겹치면 장갑과 수량을 읽기 어려워진다. 출현 전 길별 합계와 주의할 종류를 쓰고 전투가 시작되면 적을 가리지 않게 길별 숫자를 내리고 아래 조작판에 총 잔여 수를 표시한다.

## 검증할 가설

여러 전선을 보는 중에 두 번 눌러 이동하는 편이 작은 병사를 끄는 것보다 실수가 적을 것으로 본다. 첫 이동, 도착 전 재명령, 만석에서의 부분 입장과 하차를 각각 기록한다.

## 결정 반영

세 길을 모두 보이는 구도에 고정한다. 명령을 길게 누르거나 끌어야만 할 수 있는 동작은 없다. 재도전할 때 같은 적을 보내 편성 변화의 효과를 비교한다.
