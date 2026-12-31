# 벙커 시프트 효과음

Kenney가 공개한 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 효과음을 사용한다. 2027-01-01 각 배포처와 보유본의 이용 조건, 해시를 확인했다. 원본은 사내 slot-defense의 godot/game/assets/audio/manifest.json에 기록한 CC0 조각이다. 다른 작품의 배경음악과 연주를 포함하지 않는다.

모두 0초부터 단일 채널 24 kHz PCM으로 변환했다. ffmpeg에서 원래 재생률에 배율을 곱한 뒤 리샘플하고 지정 길이로 자른다. 마지막 48ms는 선형으로 줄이며 고역 통과 주파수는 100Hz다. 파괴음 blast에는 같은 표의 flame을 740Hz 고역 통과 후 합친다. 파괴음 0.47배와 화염음 1.2배를 원래 파괴음 길이만큼 정규화 없이 더한다.

| 파일 | 원자료 | 입력 WAV | 속도 | 길이 | SHA-256 |
|---|---|---|---:|---:|---|
| latch | [Kenney RPG Audio](https://kenney.nl/assets/rpg-audio) Audio/metalLatch.ogg | sfx_reel_start.wav | 1 | 0.19초 | e2be9af3acb92b7a5c58d36df648effbd93a4b37d7966921086b85651567cb14 |
| radio | [Kenney RPG Audio](https://kenney.nl/assets/rpg-audio) Audio/metalClick.ogg | sfx_hold.wav | 1.26 | 0.095초 | 338804b723e894e3c612ea9900c64e4efacab6b26b7b751732f1224f32a4ccd7 |
| burst | [Kenney Sci-Fi Sounds 1.0](https://kenney.nl/assets/sci-fi-sounds) Audio/explosionCrunch_000.ogg | sfx_enemy_explode.wav | 1.79 | 0.135초 | 488838db15e51b9c63ba81e5ae44e9599a9c7e739fc95637b66a45b03f35aee0 |
| flame | [Kenney Sci-Fi Sounds 1.0](https://kenney.nl/assets/sci-fi-sounds) Audio/explosionCrunch_003.ogg | sfx_boss_strike.wav | 1.04 | 0.39초 | 7f8f0ba9331d0afe7e12820be7855fcf0e4058c1fed72ad44386f1e1ecdaee0e |
| scope | [Kenney Digital Audio](https://kenney.nl/assets/digital-audio) Audio/phaserDown3.ogg | sfx_recall.wav | 1.33 | 0.22초 | a85c9b53a7df43732049e256ef8e15e69061ee4bffadaa1c45610f604beec248 |
| hull | [Kenney Impact Sounds 1.0](https://kenney.nl/assets/impact-sounds) Audio/impactPlate_heavy_001.ogg | sfx_core_hit.wav | 0.82 | 0.29초 | 99566fbe332d8b74d3aec30f2506042891e14888f3221abf0c6e3838d7ee7e6a |
| blast | [Kenney Sci-Fi Sounds 1.0](https://kenney.nl/assets/sci-fi-sounds) Audio/lowFrequency_explosion_001.ogg | sfx_giant_explode.wav | 0.97 | 0.67초 | f77a82977fb1e86bd1f2a1e9225eec5a3afe4a76bb320c96de5c917df56019a7 |
| gate | [Kenney Impact Sounds 1.0](https://kenney.nl/assets/impact-sounds) Audio/impactPlate_medium_001.ogg | sfx_merge.wav | 0.74 | 0.54초 | 2eb67ba4f608e5c4b44ae56f49b0baeba939ca17bad275f8fdadab0cf03bb7bf |
| alarm | [Kenney Digital Audio](https://kenney.nl/assets/digital-audio) Audio/lowDown.ogg | sfx_no_result.wav | 5 | 0.1초 | bbc13110e90fbcceabbdf722609b1846fc0b04bd6e729be46e26ca920a9736ed |
