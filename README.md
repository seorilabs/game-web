# Seori Arcade

[엄마한테 가자](https://game.seorilabs.com/play/duckling-crossing/)는 UTC 자정마다 세 연못이 열리는 웹 퍼즐이다. 다리의 회전 표시를 눌러 아래 아기 오리부터 위 엄마 오리까지 한 줄로 잇는다. 같은 날짜는 같은 퍼즐을 제공한다. 진행과 기록은 그 브라우저에만 저장한다.

## 플랙 리프

[플랙 리프](https://game.seorilabs.com/ko/play/flak-reef/)와 [Flak Reef](https://game.seorilabs.com/play/flak-reef/)는 정비 로봇으로 포탑을 짓고 하늘바다 떼를 30웨이브 동안 막는 터렛 디펜스다. 갑판 세 곳과 난이도 세 가지가 있다. 포탑 여섯 종을 세 단계까지 강화한 뒤 특화를 둘 중 하나 고르고, 가스로 탄 종류별 공격력을 연구한다. 특화는 그 탄의 연구가 3단계일 때 열린다. 소형에는 파동, 대형에는 미사일이 잘 듣고, 은신한 적은 레이더 안에서만 맞는다. 30웨이브를 막으면 끝없는 웨이브로 이어진다.

마우스는 포탑을 고르고 칸을 누르면 바로 짓는다. 터치는 자리를 고른 뒤 ‘여기에 짓기’나 같은 칸을 다시 누른다. 키보드는 1~6으로 포탑, 방향키와 Enter로 칸, N으로 웨이브 시작이고 나머지는 메뉴의 ‘키보드’에 있다. 진행 중인 판, 기록과 설정은 현재 브라우저의 `seori:flak-reef:v1`에 저장한다. 웨이브 도중에 나가면 그 웨이브를 시작하기 직전으로 돌아간다. 지면 그 웨이브에 수정을 쓰기 전이나 최대 세 웨이브 전으로 돌아갈 수 있다.

규칙은 `src/flak-reef/rules.mjs`, 그리기는 `view.mjs`, 화면과 입력은 `game.mjs`에 있다. 숫자를 바꾸면 `node tests/flak_reef_sim.mjs 8 <갑판 0~2> <easy|normal|hard>`로 전략별 승률을 다시 잰다. 그림은 `scripts/flak_reef_art/`의 three.js 모형을 구운 WebP다. 다시 구우려면 저장소 밖에 three 0.180.0을 설치하고 `THREE=<폴더>/node_modules/three node scripts/flak_reef_art/bake.mjs [이름]`을 실행한다. 공유 그림은 `cover.webp`에서 만들었으므로 `scripts/share.py`를 쓰지 않는다.

검수할 때는 `node --test tests/flak-reef.test.mjs tests/build.test.mjs`를 실행한다. 빌드한 사이트를 띄우고 `python3 tests/flak_reef_browser.py chromium`과 `webkit`을 나란히 실행한다. 여정 이름을 덧붙이면 그것만 실행한다. 홈 연결은 `tests/site_browser.py --game flak-reef`로 확인한다. [설계와 난이도 근거](docs/design/2027-01-02-flak-reef/design.md)를 함께 본다.

## 창문 너머

[창문 너머](https://game.seorilabs.com/ko/play/clear-skies/)와 [Clear Skies](https://game.seorilabs.com/play/clear-skies/)는 세 가지 배치의 창문을 시간제한 없이 닦는 게임이다. 새똥에는 비누와 물을 모두 뿌려 스펀지로 문지른다. 낙엽은 물로 흘려보내고 먼지는 비누나 물로 적셔 닦는다. 새똥과 낙엽이 모두 사라지고 먼지를 94% 이상 닦으면 청소 전후를 비교하거나 다음 창으로 넘어갈 수 있다.

마우스나 터치로 누르거나 끌어서 청소한다. 키보드로는 숫자 1~3으로 도구를 고르고 방향키로 움직인다. 스페이스를 누른 채 움직이면 이어서 닦는다. 이 게임은 현재 브라우저에 음소거 여부만 저장한다. 저장 키는 `seori:clear-skies:v1`이다.

검수할 때는 `node --test tests/clear-skies.test.mjs tests/build.test.mjs`를 실행한다. 빌드한 사이트를 띄우고 같은 `GAME_ORIGIN`에서 공용 Playwright로 `tests/clear_skies_browser.py`와 `tests/site_browser.py`를 실행한다.

## 미니게임

[미니게임 목록](https://game.seorilabs.com/#games)에서 날짜 제한 없이 시작한다. 스물두 게임은 각각 별도 주소가 있다. 첫 조작 전까지 움직이지 않고, 액션 게임은 P 키로 멈추거나 다시 시작할 수 있다. 새로고침하면 새 판이 시작된다. 각 게임의 최고 기록과 소리 설정은 현재 브라우저에 저장한다.

| 주소 | 조작 | 목표 |
|---|---|---|
| [과일 스네이크](https://game.seorilabs.com/play/snake/) | 방향키, 버튼, 밀기 | 벽과 몸을 피해 딸기 먹기 |
| [구름 가오리](https://game.seorilabs.com/play/sky-ray/) | 탭, 스페이스 | 구름 사이로 날아가고 별 모으기 |
| [카드놀이](https://game.seorilabs.com/play/solitaire/) | 카드나 묶음을 고르고 목적지 누르기 | 네 무늬를 A부터 K까지 위에 모으기 |
| [지뢰찾기](https://game.seorilabs.com/play/mines/) | 칸 열기, 표시 모드, 우클릭이나 F | 지뢰를 피해서 41칸 열기 |
| [숲속 짝 맞추기](https://game.seorilabs.com/play/pairs/) | 그림 두 장 뒤집기 | 여덟 쌍 찾기 |
| [별빛 벽돌깨기](https://game.seorilabs.com/play/bricks/) | 스페이스로 발사, 좌우 키나 끌기 | 공 세 개로 벽돌 32개 깨기 |
| [도토리 까꿍](https://game.seorilabs.com/play/acorn-peek/) | 덤불 누르기, 숫자 키 1~9 | 60초 동안 고슴도치를 피해 다람쥐 많이 누르기 |
| [짹짹 메아리](https://game.seorilabs.com/play/chirp-echo/) | 새 누르기, 숫자 키 1~4 | 새들이 노래한 순서를 기억해 같은 순서로 누르기, 15음이면 성공 |
| [숲속 행상](https://game.seorilabs.com/play/forest-peddler/) | 물건과 마을 누르기, 개수 고르기 | 30일 동안 여섯 마을을 돌며 사고팔아 빚을 갚고 도토리 모으기 |
| [숲 그림 밀기](https://game.seorilabs.com/play/grove-slide/) | 조각 누르기, 방향키, 숫자 키 1~8 | 빈칸 쪽으로 조각을 밀어 숲 그림을 1부터 8까지 맞추기, 적게 움직일수록 좋은 기록 |
| [꽃밭 번지기](https://game.seorilabs.com/play/meadow-bloom/) | 꽃 누르기, 숫자 키 1~5 | 왼쪽 위 꽃밭의 색을 바꿔 닿은 같은 꽃을 합치고, 정해진 횟수 안에 판 전체를 한 색으로 만들기, 적게 움직일수록 좋은 기록 |
| [나무집 판자 쌓기](https://game.seorilabs.com/play/treetop-planks/) | 판 누르기, 스페이스나 ↓ 키 | 움직이는 판자를 아래 판자 위에 맞춰 내려놓고 30층까지 쌓기, 딱 맞추면 2점 |
| [열매 자물쇠](https://game.seorilabs.com/play/berry-lock/) | 열매 누르기, 숫자 키 1~6, 지우기(⌫), 확인(Enter) | 다람쥐 창고를 잠근 서로 다른 열매 4개와 순서를 8번 안에 맞히기, 자리까지 맞은 수(●)와 자리만 틀린 수(○)가 단서, 적게 시도할수록 좋은 기록 |
| [반딧불 깨우기](https://game.seorilabs.com/play/firefly-wake/) | 잎 누르기, 방향키로 옮기고 Enter나 스페이스 | 누른 잎과 위·아래·양옆 잎의 반딧불을 깨우거나 재워서 25마리를 모두 깨우기, 적게 누를수록 좋은 기록 |
| [두더지 굴길](https://game.seorilabs.com/play/burrow-line/) | 흙 누르기, 방향키 | 두더지 옆 흙을 한 칸씩 파서 돌과 판 굴을 지나지 않고 굴 하나로 모든 흙 파기, 바로 전 칸을 누르면 되돌아가고 적게 되돌아갈수록 좋은 기록 |
| [개울 돌탑](https://game.seorilabs.com/play/brook-cairns/) | 돌탑 누르기, 숫자 키 1~7, 되돌리기(⌫) | 맨 위 돌을 들어 같은 색 돌 위나 빈 돌탑에 옮기고, 다섯 돌탑을 한 가지 색 돌 4개씩으로 정리하기, 적게 옮길수록 좋은 기록 |
| [생명 사다리](https://game.seorilabs.com/play/life-ladder/) | 판 밀기, 방향키나 W·A·S·D, 화살표 버튼 | 숫자 대신 생물 그림을 쓰는 2048. 모든 그림을 한쪽으로 밀어 같은 그림 둘을 합치고, 세포에서 우주인까지 11단계를 오르기, 끝까지 못 가도 점수가 높을수록 좋은 기록 |
| [연잎 셈뛰기](https://game.seorilabs.com/play/tally-pads/) | 빛나는 연잎 누르기, 방향키나 W·A·S·D, 되돌리기(⌫) | 개구리가 선 연잎의 수만큼 위·아래·양옆으로 똑바로 뛰어 꽃 연잎에 딱 멈추기, 다섯 연못을 건너고 최소 횟수보다 적게 더 뛸수록 좋은 기록 |
| [낙엽 더미](https://game.seorilabs.com/play/leaf-heap/) | 잎 누르기, 방향키로 고르고 Enter나 스페이스 | 붙어 있는 같은 잎 2장 이상을 눌러 쓸어 내기, n장이면 n×(n−1)점이라 한 번에 많이 쓸수록 좋고, 쓸 무리가 없으면 끝, 모두 쓸면 보너스 100점 |
| [도토리 밀기](https://game.seorilabs.com/play/acorn-nudge/) | 다람쥐 옆 칸이나 화살표 누르기, 방향키나 W·A·S·D, 되돌리기(⌫), 처음부터 | 다람쥐가 도토리를 밀어 모든 구멍에 넣기. 한 번에 하나만 밀고 당길 수는 없음. 다섯 마당을 적게 움직일수록 좋은 기록 |
| [숲속 여섯 칸](https://game.seorilabs.com/play/glade-sixes/) | 칸 누르고 그림 누르기, 방향키로 고르고 숫자 키 1~6, 지우기(⌫), P로 일시정지 | 6×6 그림 스도쿠. 가로줄, 세로줄, 2×3 밭마다 여섯 그림을 한 번씩 심기. 겹친 칸은 빨갛게 보이고, 판은 매번 새로 나오며 빨리 채울수록 좋은 기록 |
| [소풍 바구니 셋](https://game.seorilabs.com/play/picnic-trio/) | 위에 드러난 그림 누르기, 방향키로 고르고 Enter나 스페이스 | 겹겹이 쌓인 그림을 일곱 칸 바구니에 담고, 같은 그림 셋이 모이면 사라짐. 바구니가 차기 전에 45장을 모두 비우기, 모은 묶음이 많을수록 좋은 기록 |

## 보드게임

[보드게임](https://game.seorilabs.com/#boards)은 컴퓨터(쉬움, 보통, 어려움)나 옆 사람과 번갈아 두는 게임이다. 순서를 고르고 시작하며 무르기, 기권, 이어 하기가 된다. 하던 판과 상대별 승무패는 현재 브라우저의 `seori:board:v1:<게임>`에만 저장한다. 방향키로 칸을 옮기고 Enter나 스페이스로 둔다.

| 주소 | 조작 | 규칙 |
|---|---|---|
| [오목](https://game.seorilabs.com/play/gomoku/) | 자리 누르기, 터치는 ‘두기’나 같은 자리를 다시 눌러 확정 | 15×15 판에서 다섯 개 이상을 먼저 이으면 이김, 금지 수 없음 |
| [체스](https://game.seorilabs.com/play/chess/) | 말을 누르고 갈 칸 누르기 | 국제 규칙. 캐슬링, 앙파상, 승격, 스테일메이트. 같은 국면 3회, 50수, 이길 말이 없는 경우는 바로 무승부 |
| [장기](https://game.seorilabs.com/play/janggi/) | 상차림을 고르고 말을 누른 뒤 갈 자리 누르기, ‘한수쉼’으로 쉬기 | 대한장기협회 점수제. 두 쪽 모두 30점 미만일 때의 빅장, 잇달아 쉬기, 궁과 사만 남기, 50수는 점수로 가리고, 같은 국면을 세 번째 만드는 수는 막음 |

`src/board/`의 `table.mjs`가 화면과 입력, `save.mjs`가 저장, `brain.mjs`가 컴퓨터의 계산(Web Worker)을 맡는다. 게임마다 하위 폴더에 화면을 모르는 규칙 `rules.mjs`, 수를 고르는 `engine.mjs`, 그림과 말 `view.mjs`를 둔다. 체스와 장기의 수 읽기는 `search.mjs`가 맡는다. 저장한 판은 둔 수의 목록이고 열 때 규칙으로 다시 두어 확인하므로, 규칙을 바꾸면 하던 판이 버려질 수 있다. 규칙이나 엔진을 고치면 `node tests/board_match.mjs <게임>`으로 높은 단계가 바로 아래 단계를 65% 이상 이기고 2초 안에 두는지 확인한다.

## 여우불 미궁

[여우불 미궁](https://game.seorilabs.com/ko/play/foxfire-maze/)은 등불을 든 여우의 눈으로 지하 미로 다섯 층을 걷는 3D 게임이다. 층마다 열쇠를 찾아 문을 열고 내려간다. 보석은 100점, 동전은 10점, 보물 상자는 50점부터 200점까지이며 상자에서 하트가 나오기도 한다. 함정은 가시 바닥, 금 간 바닥, 화살 석상, 구르는 바위 네 가지이고 모두 다치게 하기 전에 움직임과 빛, 소리로 알린다. 하트 세 개를 잃으면 끝나고, 다섯째 층의 문 너머에서 여우불 왕관을 찾으면 성공이다.

1인칭 슈팅 게임처럼 자유롭게 움직인다. 키보드는 ↑↓(W, S)로 걷고 ←→로 누르는 동안 돌고 A, D로 옆걸음하며, X는 뒤돌기, M은 지도, P와 Esc는 멈춤이다. 화면을 누르면 마우스로 둘러본다. 휴대폰에서는 왼손 엄지를 대고 밀면 그쪽으로 걷고 오른손 엄지로 밀면 둘러본다. 한 손으로 할 때는 아래 단추를 쓰며, ↑ 단추를 누른 채 옆으로 밀면 걸으면서 돈다. 벽에 비스듬히 닿으면 벽을 따라 미끄러진다. 층마다 처음 상태를 `seori:foxfire:v1`에 저장해 이어 할 수 있다. 미로는 시드로 만들므로 `src/foxfire/maze.mjs`의 생성 순서를 바꾸면 저장해 둔 판의 층 모양이 달라진다.

규칙(`maze.mjs`, `rules.mjs`)은 화면 없이 1초에 60번 계산하고, `scene.mjs`가 그 상태를 읽어 그린다. 3D는 three.js 0.188.0(MIT)에서 쓰는 이름만 `vendor/three/entry.mjs`에 적어 `assets/foxfire/three.mjs` 하나로 묶었다. 쓰는 이름을 늘리면 빈 폴더에 `three@0.188.0`과 `esbuild`를 설치하고 그 폴더에 entry.mjs를 복사해 다시 묶는다.

```sh
npx esbuild entry.mjs --bundle --minify --format=esm --legal-comments=none \
  --banner:js='/* three.js 0.188.0, MIT, https://threejs.org. License: three-license.txt */' --outfile=three.mjs
```

글꼴은 도현체(SIL OFL 1.1)에서 게임에 나오는 글자만 담았다. 새 글자를 쓰면 `tests/foxfire.test.mjs`가 실패하므로, `fonttools`와 `brotli`가 있는 Python으로 `python3 scripts/foxfire_font.py DoHyeon-Regular.ttf`를 다시 실행한다. 표지와 공유 그림은 게임의 모형을 세워 놓고 찍은 화면이라 `scripts/share.py`로 만들지 않는다.

## 데뷔 옷장

[데뷔 옷장](https://game.seorilabs.com/ko/play/debut-closet/)에서는 솔로부터 5인조까지 여러 팀을 꾸민다. ‘내 작업실’에서 ‘새 인물 만들기’를 누르면 이전 팀을 남겨 두고 새 솔로가 데뷔한다. ‘인물’에서 멤버나 그룹 이름을 검색해 다른 팀에 복사하거나 솔로로 따로 꾸민다. 보관하는 그룹 수에는 따로 제한이 없고 브라우저의 저장 공간에 따라 달라진다. 옷장 40벌과 미션 스탬프는 모든 팀이 함께 쓴다.

옷의 ‘세트’에서 달빛 온실, 네온 롤러장, 구름 우체국, 산호 극장 중 하나를 고르면 코디 세 벌을 비교하고 ‘파츠 20종’에서 원하는 배경과 소품을 고를 수 있다. 전체 파츠는 744개, 세트는 38벌, 컨셉은 36개다. 얼굴, 헤어, 옷, 신발, 소품, 포즈, 무대 탭에서 파츠를 고르고 색과 무늬를 따로 바꾼다. 캐릭터를 누르면 그 부위의 목록이 열린다. 전부 섞기와 탭만 섞기, 섞을 때 지킬 탭 잠금, 80단계 되돌리기(Ctrl+Z)가 있다. 완성하면 포토카드, 단체 포스터, 종이인형 도안, 배경 없는 그림을 PNG로 저장하고 링크로 룩을 보낸다. 꾸미던 상태와 옷장, 스탬프는 현재 브라우저에만 저장한다.

인물과 옷은 `src/closet/`의 코드가 SVG로 그린다. 네 테마의 배경은 `assets/closet/`의 WebP다. 카드와 포스터는 선택한 배경을 그림 안에 담는다. 공유 링크는 목록의 순서를 번호로 담으므로 파츠와 저장 항목은 목록 끝에만 추가하고 순서를 바꾸거나 지우지 않는다. `tests/closet.test.mjs`가 이미 보낸 링크 하나를 고정해 이를 검사한다.

## 고양이 의상실

[고양이 의상실](https://game.seorilabs.com/ko/play/cat-atelier/)에서는 고양이를 다섯 마리까지 꾸민다. ‘고양이’ 탭의 품종 40가지에서 고르거나 털 무늬, 흰 털, 양말 무늬, 귀, 꼬리를 따로 섞는다. 품종을 바꿔도 옷은 그대로이고 세트를 입어도 고양이는 그대로다. 전체 파츠는 815개, 세트는 44벌, 의뢰는 36개다. 매일 한국 시간 오전 9시에 ‘오늘의 의뢰’가 바뀌고, 부탁 네 가지를 들어주면 스탬프를 받는다. 완성하면 포토카드, 가족사진, 종이인형, 배경 없는 그림을 저장하고 링크로 룩을 보낸다.

고양이는 `src/cats/`의 코드가 SVG로 그린다. 화면, 저장, 공유, 그림 파일은 다른 옷장과 같은 `src/closet/`의 공용 코드가 맡는다. 저장 공간(`seori:cats:`)과 링크는 따로여서 서로의 링크는 열리지 않는다. 파츠와 저장 항목은 목록 끝에만 추가한다.

## 도마뱀 옷장

[도마뱀 옷장](https://game.seorilabs.com/ko/play/lizard-closet/)에서는 게코, 카멜레온, 꼬마 용을 골라 다섯 마리 가족까지 꾸민다. 몸 탭에서 종, 무늬, 비늘, 볏, 꼬리를 고르고 나머지는 데뷔 옷장과 같은 방법으로 입힌다. 파츠는 888개, 세트는 42벌, 컨셉은 36개다. 기록은 `seori:lizard:`에 따로 보관해 데뷔 옷장의 그룹과 섞이지 않는다.

화면, 저장, 공유, 그림 파일은 `src/closet/`의 공용 코드가 맡고 `src/lizard/`는 도마뱀의 그림, 목록, 말만 담는다. `src/closet/studio.mjs`나 `camera.mjs`를 고치면 옷장 게임 세 개의 브라우저 테스트를 모두 돌린다. 데뷔 옷장과 마찬가지로 파츠는 목록 끝에만 추가한다.

## 흔들 나무탑

[흔들 나무탑](https://game.seorilabs.com/ko/play/wobble-timber/)에서는 12층 나무탑에서 블록을 하나씩 빼 맨 위에 올린다. 혼자서는 무너질 때까지 옮긴 개수로 최고 기록에 도전하고, 둘이서는 한 기기로 번갈아 하다가 무너뜨린 사람이 진다. 블록을 누르면 헐거운지 알 수 있고, 끝을 잡고 끌거나 ‘빼기’를 눌러 뺀다. 빈 곳을 끌면 탑이 돌고 두 손가락이나 휠로 가까이 본다. 키보드는 방향키, Enter, Q, E를 쓴다. WebGL 2가 필요하다.

규칙은 `src/timber/tower.mjs`, 상자 물리는 `src/timber/solid.mjs`, 그리기는 `src/timber/view.mjs`에 있다. 마찰이나 흔들림을 바꾸면 `node tests/timber_sim.mjs casual 9 200`으로 옮긴 개수를 다시 잰다. 한 번에 한 사람만 재므로 손 떨림이 다른 `careful`, `casual`, `reckless`를 각각 실행한다. 뒤의 두 숫자는 판 수와 첫 판의 난수 씨앗이다.

## 언어별 주소와 검색

영어판은 `/`, 한국어판은 `/ko/` 아래에 있다. 검색엔진이 두 언어를 따로 읽도록 주소를 나눴다. 원본 HTML은 하나이고 한국어 본문과 영어 `data-en`을 함께 담는다. `scripts/build.mjs`가 게시할 때 언어별 페이지, 대표 주소와 언어 짝 표시(canonical, hreflang), 공유용 정보(Open Graph), `sitemap.xml`, `robots.txt`를 만든다.

한국어 브라우저나 한국어를 고른 사람이 영어 주소를 열면 같은 페이지의 `/ko/` 주소로 옮긴다. `/ko/` 주소는 아무도 옮기지 않는다. 언어 단추는 하던 판을 그대로 두고 글과 주소만 바꾼다.

새 게임의 페이지에는 아래 세 가지가 있어야 하고, 빠지면 `tests/build.test.mjs`가 실패한다.

- `<title data-en="영어 이름 - 영어 종류 | Seori Arcade">한국어 이름 - 한국어 종류 | Seori Arcade</title>`: 이름을 모르는 사람이 찾을 말(지뢰찾기, 한붓그리기 퍼즐)을 종류에 쓴다. 한국어 45자, 영어 65자까지 쓴다.
- `<meta name="description" content="한국어 설명" data-en="영어 설명">`: 무엇을 하는 게임인지 한국어 40~110자, 영어 80~170자로 쓴다.
- `assets/share/<id>.png`: `python3 scripts/share.py <id>`가 `assets/<id>.svg`로 만드는 1200×630 공유 그림이다.

`data-en`은 글만 들어 있는 요소에 붙인다. 안에 다른 태그가 있으면 빌드가 멈춘다.

## 방문 통계

페이지 맨 아래에서 허용한 방문만 Google Analytics 4로 센다. 데뷔 옷장, 도마뱀 옷장, 고양이 의상실은 화면 전체를 쓰므로 내 작업실(내 고양이들)과 완성 창 안에서 묻고, 여우불 미궁은 멈춤 창 안에서, 흔들 나무탑과 플랙 리프는 시작 화면과 메뉴에서 묻는다. 보드게임은 상대를 고르는 화면과 대국 중 메뉴에서 묻는다. 허용하기 전과 거절, 철회한 뒤에는 아무것도 보내지 않고, 광고 기능은 끈다. [개인정보 처리방침](https://www.seorilabs.com/privacy/)에 적힌 방식과 같다. `game.seorilabs.com`이 아닌 주소에서는 허용해도 보내지 않는다. 코드는 `assets/stats.mjs`에 있다.

## 개발과 검증

저장소 루트에서 첫 번째 명령으로 연속 1,100일의 경로와 최소 회전 수, 저장과 공유, 게시할 페이지를 검증한다. 두 번째와 세 번째 명령으로 게시할 사이트를 `_build`에 만들어 로컬 서버로 열고, 별도 터미널에서 나머지 명령을 실행한다. 원본을 고치면 두 번째 명령을 다시 실행한다. 브라우저 검사는 Python Playwright와 Chromium, WebKit을 사용한다. 아래는 전체 목록이고, 작업할 때는 바꾼 게임의 검사만 실행한다. 범위는 [AGENTS.md](AGENTS.md)에 있다.

```sh
node --test tests/*.test.mjs
node scripts/build.mjs _build
python3 -m http.server 17649 --bind 127.0.0.1 -d _build
python3 tests/site_browser.py
python3 tests/browser.py
python3 tests/mini_browser.py
python3 tests/board_browser.py
python3 tests/closet_browser.py
python3 tests/cats_browser.py
python3 tests/lizard_browser.py
python3 tests/foxfire_browser.py
python3 tests/cannon_crest_browser.py
python3 tests/timber_browser.py
python3 tests/flak_reef_browser.py
```

환경 변수 `GAME_ORIGIN`으로 검사 주소를 바꾼다. `QA_SHOTS`에 기존 임시 폴더를 지정하면 검수용 화면을 저장한다. 격리된 창에서 공유 API와 클립보드 성공, 취소와 오류를 모의하고 실제 PNG 다운로드도 확인한다. 개인 계정에 메시지를 보내지 않는다.

퍼즐의 v1 생성 규칙과 날짜 대응을 보존한다. 규칙을 바꿀 때는 적용 시작일을 정해 이전 날짜의 링크와 저장 데이터를 유지한다. 검사용 경로 탐색기는 제품 코드에서 분리되어 있다.

## 공개

[승인된 설계와 테스트 계획](docs/design/README.md)을 따른다. PR이 main에 병합되면 `Seori Arcade` 워크플로가 `test`를 통과한 커밋을 바로 게시한다. 브랜치 이름과 작업 환경(로컬, 클라우드 세션, 예약 작업)은 가리지 않는다. 검수 근거 파일, Release, 태그, 수동 실행은 필요 없다. 이는 중앙 계약 `webDeployException`에 등록된 예외다. 병합이 곧 공개이므로 위의 브라우저 검사와 설계에 적은 검수는 병합 전에 마친다. 게시만 실패했으면 main에서 워크플로를 수동 실행해 다시 게시한다. 게시 대상은 `scripts/build.mjs`가 만든 언어별 페이지와 404, assets, src, 사이트맵, robots.txt뿐이다. 게시한 뒤 공개 주소의 HTTPS, 날짜 링크, 완주 기록과 공유, 존재하지 않는 경로를 확인한다.

## 삼국지 오토체스

[삼국지 오토체스](https://game.seorilabs.com/ko/play/three-kingdoms/)에서 유비, 조조, 손권 중 군주를 고른 다음 휘하 장수와 병사를 아래 네 줄에 배치한다. 장수 영입은 2금이고 병사는 무료다. 같은 장수를 세 번, 다섯 번 모으면 승급한다. 적군을 누르면 공격 범위와 기술을 볼 수 있다. 부대를 고르고 칸을 누르거나 끌어 놓는다. 키보드는 방향키로 칸을 찾고 Enter로 놓고 Esc로 선택을 취소한다.

브라우저는 원정, 최고 기록과 설정을 `seori:three-kingdoms:v1`에 보존한다. 전투 도중 다시 열면 출진 시점부터 재생한다. 홈페이지와 별도로 메뉴에서 방문 통계 동의를 바꿀 수 있다.

개발 서버를 열고 `python3 tests/three_kingdoms_browser.py`와 `python3 tests/three_kingdoms_campaign.py`로 화면과 원정을 검사한다. `node tests/three_kingdoms_sim.mjs`는 군주별 세 전략으로 시드 300개씩 비교한다.

## 앰버워치

[한국어](https://game.seorilabs.com/ko/play/amberwatch/)와 [영어](https://game.seorilabs.com/play/amberwatch/)에서 곤충 8종으로 20웨이브를 방어한다. 가로 화면과 WebGL 2가 필요하다. 진행 기록은 이 브라우저에만 저장된다. 전투 중 새로고침하면 해당 웨이브의 준비 단계로 돌아간다. 난이도는 일시정지 메뉴의 새 게임에서 고른다.

게임 데이터는 `insect-defense`의 Web 프리셋으로 내보낸 `assets/amberwatch/amberwatch.pck`다. 첫 공개 원본은 `59f6bec4f12fdf21756873969449e7a6da515b20`이다. `vendor/godot/4.7.2`에 공식 배포 템플릿 `web_nothreads_release.zip`에서 가져온 네 파일을 각각 `gzip -n -9`로 압축해 둔다. 빌드할 때 Node가 압축을 풀어 본편과 함께 제공한다. 엔진을 바꾸면 템플릿과 라이선스도 함께 갱신한다.

로컬 서버를 연 뒤 아래 명령으로 터치 배치, 자동 저장, 복구와 마지막 보스 전투를 확인한다.

```sh
python3 tests/amberwatch_browser.py
BROWSER=webkit python3 tests/amberwatch_browser.py
python3 tests/amberwatch_browser.py --errors
python3 tests/amberwatch_browser.py --campaign
```

## 캐논 크레스트

[한국어](https://game.seorilabs.com/ko/play/cannon-crest/)와 [영어](https://game.seorilabs.com/play/cannon-crest/)에서 탱크 6종과 파괴 가능한 전장 5곳으로 바람·각도·파워·딜레이 턴제를 겨루는 포트리스형 턴제 포격 게임이다. 5전 원정 캠페인, 자유 대전(AI 난이도 3단계), 같은 기기 2인 대전(Pass & Play)을 지원한다.

PC는 방향키/WASD로 이동·각도, `Space`를 길게 눌러 파워 충전 후 발사, `1`/`2` 무기 전환, `Q`/`E`/`R`/`T` 아이템, `Tab` 전장 보기, `P`/`Esc` 일시정지를 쓴다. 화면 전체 마우스·터치 드래그와 실시간 미니맵 누르기·끌기, 화면 밖 적 배지 누르기로 자유롭게 시점을 옮길 수 있고 이동·조준·발사 시 내 탱크로 자동 복귀한다. 조준 중에는 예상 착탄 범위와 상대에게 닿는 파워 구간을 보여 주며, 메뉴에서 끌 수 있다. 진행과 설정은 `seori:cannon-crest:v1`에 저장한다.

개발 서버를 연 뒤 `python3 tests/cannon_crest_browser.py`와 `BROWSER=webkit python3 tests/cannon_crest_browser.py`로 화면, 조작, 조준 안내, 언어 전환, 2인 대전과 저장 예외를 검사한다. `ONLY=aim_guide`처럼 이름을 주면 한 항목만 실행한다.

## 벙커 시프트

[월면 채석장](https://game.seorilabs.com/ko/play/bunker-shift/)에서 여덟 차례의 습격을 막는다. 야외 병사를 드래그로 선택하고 지면, 적, 벙커를 우클릭해 이동과 공격, 입장을 지시한다. 터치는 병사와 목표를 차례대로 누른다. 벙커를 선택한 뒤 병종 이름을 누르면 개별 하차한다.

한 판의 기록은 브라우저의 `seori:bunker-shift:v1`에 저장한다. 전투가 중단되면 마지막 출전 직전으로 돌아간다. 마지막 공세 연습은 일반 진행이나 기록을 바꾸지 않는다.

- `node --test tests/bunker-shift.test.mjs tests/build.test.mjs`로 전투와 저장, 사이트 빌드를 검사한다.
- 빌드 폴더를 로컬에서 제공하고 `GAME_ORIGIN`을 해당 주소로 지정한 뒤 공용 Playwright 환경에서 `python tests/bunker_shift_browser.py`를 실행한다.
- [설계와 테스트 계획](docs/design/2026-12-31-bunker-shift/design.md)과 [효과음 출처](docs/design/2026-12-31-bunker-shift/audio-sources.md)를 참고한다.

## 달에서 태양까지 (Solar Merge)

[한국어](https://game.seorilabs.com/ko/play/solar-merge/)와 [영어](https://game.seorilabs.com/play/solar-merge/)에서 같은 천체를 합친다. 손을 떼거나 클릭해 놓는다. 좌우 방향키로 이동하고 스페이스로 놓고 X로 교환한다. 금성 두 개로 지구를 만들면 교환권 한 장이 들어온다. 목성 두 개가 만나면 태양이 되고 태양 둘을 합치면 성공한다.

- [설계와 지름표](docs/design/2027-01-01-solar-merge/design.md), [규칙](src/solar-merge/rules.mjs), [저장](src/solar-merge/save.mjs)을 참조한다. 설정과 현재 판, 기록은 브라우저의 `seori:solar-merge:v1`에 보관한다.
- `node --test tests/solar-merge.test.mjs tests/build.test.mjs`로 규칙과 빌드를 확인한다. 위의 로컬 서버에서 공용 Playwright로 `tests/solar_merge_browser.py`와 `tests/site_browser.py --game solar-merge`를 실행한다.
