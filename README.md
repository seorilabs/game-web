# Seori Arcade

[엄마한테 가자](https://game.seorilabs.com/play/duckling-crossing/)는 UTC 자정마다 세 연못이 열리는 웹 퍼즐이다. 다리의 회전 표시를 눌러 아래 아기 오리부터 위 엄마 오리까지 한 줄로 잇는다. 같은 날짜는 같은 퍼즐을 제공한다. 진행과 기록은 그 브라우저에만 저장한다.

## 개발과 검증

저장소 루트에서 첫 번째 명령으로 연속 1,100일의 경로와 최소 회전 수, 저장과 공유를 검증한다. 두 번째 명령으로 로컬 서버를 열고 별도 터미널에서 마지막 명령을 실행한다. 브라우저 검사는 Python Playwright와 Chromium, WebKit을 사용한다.

```sh
node --test tests/*.test.mjs
python3 -m http.server 17649 --bind 127.0.0.1
python3 tests/browser.py
```

환경 변수 `GAME_ORIGIN`으로 검사 주소를 바꾼다. `QA_SHOTS`에 기존 임시 폴더를 지정하면 검수용 화면을 저장한다. 격리된 창에서 공유 API와 클립보드 성공, 취소와 오류를 모의하고 실제 PNG 다운로드도 확인한다. 개인 계정에 메시지를 보내지 않는다.

퍼즐의 v1 생성 규칙과 날짜 대응을 보존한다. 규칙을 바꿀 때는 적용 시작일을 정해 이전 날짜의 링크와 저장 데이터를 유지한다. 검사용 경로 탐색기는 제품 코드에서 분리되어 있다.

## 공개

[승인된 설계와 테스트 계획](docs/design/README.md)을 따른다. PR과 main 반영은 정적 검사만 한다. 최종 커밋의 검수 근거를 비공개 draft Release `development-evidence`에 등록한 다음 main의 Seori Arcade 워크플로를 수동 실행한다. 중앙 웹 검증을 통과하면 첫 화면과 404, assets, src, play만 GitHub Pages에 게시한다. 공개 주소의 HTTPS, 날짜 링크, 완주 기록과 공유, 존재하지 않는 경로를 확인한다.
