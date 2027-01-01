# 리서치 조사서

- 문서 상태: approved
- 승인 근거: 2027-01-01 소유자가 v1(4c1687e)의 A 햇살 항구와 L3 개발 검수, 웹 공개까지 승인했다.
- Source of truth: 창 청소 화면 구성의 관찰 근거와 가설
- 버전: v1 (2027-01-01)

## 조사 범위

2027-01-01에 Steam 영문 PC 소개와 공개 화면에서 표면의 변화가 어디에 나타나는지 살폈다. 게임 실행 버전, 이용자 수와 수익은 비교하지 않았다. 아래 사례는 기획에 참고한 관찰이며 해당 게임의 자산을 사용하지 않는다.

## 출처 원장

- SRC-001 [PowerWash Simulator](https://store.steampowered.com/app/1290000/PowerWash_Simulator/)의 차량 세척 화면
- SRC-002 [Fresh Start Cleaning Simulator](https://store.steampowered.com/app/1856030/Fresh_Start_Cleaning_Simulator/)의 다리와 물가 화면
- SRC-003 [SqueeGee](https://store.steampowered.com/app/5424560/SqueeGee_Window_Cleaning_Simulator/)의 유리 세척 화면
- SRC-004 [W3C Pointer Events](https://www.w3.org/TR/pointerevents3/)의 포인터 캡처와 취소
- SRC-005 [W3C의 끌기 대체 입력](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- SRC-006 [Android 접근성 권고](https://developer.android.com/guide/topics/ui/accessibility/apps)의 터치 목표 크기. 웹에서는 별도로 CSS 픽셀 단위로 실측한다.

## 경쟁작 매트릭스

| 화면 | 관찰 | 설계에 쓴 원리 |
|---|---|---|
| 차량 | 왼쪽 위 비율과 가운데 물줄기를 같이 볼 수 있다. | 손 아래를 가리지 않게 위에 진행률을 둔다. |
| 물가 | 수치 없이 앞쪽 도구와 다리 자체가 보인다. | 청소를 마친 풍경 위에 결과 창을 덮지 않는다. |
| 유리 | 반쯤 지워진 자국과 도구 목록이 분리돼 있다. | 세 도구는 창 밖에 두고 실제 경로에 반응한다. |

[원본 화면 링크와 장면별 관찰](observations.json)을 함께 본다.

## 리뷰와 플레이어 문제 종합

[Fresh Start의 Steam 리뷰 예시](https://store.steampowered.com/app/1856030/Fresh_Start_Cleaning_Simulator/?curator_clanid=45255086)에는 짧게 즐기는 청소와 좁은 사각지대에 대한 서로 다른 의견이 보인다. 이 표본으로 전체 이용자 선호를 판단하지 않는다.

## 기회와 위험

창 너머 장면을 보고 싶어서 문지른다는 가설을 세웠다. 먼지가 너무 흐리면 전후 차이가 작고, 반대로 불투명하면 어디를 닦는지 알기 어렵다. 두 배경을 동일한 위치와 진행률에서 비교한다.

## 검증할 가설

첫 안내만 보고 비누를 놓는지, 물로 낙엽을 떼는지, 청소 전 모습을 다시 보는지 관찰한다. 외부 플레이테스트는 하지 않았다.

## 결정 반영

시간 제한을 두지 않고 촘촘하게 긁지 않아도 마지막 먼지가 정리되도록 한다. 끌기와 같은 판정의 단일 누르기를 둔다. 참고 작품의 진행 경제는 도입하지 않는다.
