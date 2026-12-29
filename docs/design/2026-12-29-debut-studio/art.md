# 달빛 온실 시안

기존 데뷔 옷장의 가는 색 외곽선과 두 단계 명암에 맞춘다. 인물 뒤의 중앙은 밝고 한산하게, 식물과 조명은 양쪽 가장자리에 둔다. 바닥의 빛 중심은 높이의 약 85%다. 라벤더, 연분홍, 민트와 따뜻한 금색을 중심으로 쓴다. 캐릭터와 글자는 배경에 그리지 않는다. 기존 인물 그림의 기준은 `src/closet/doll.mjs`다.

2026-12-29 Codex 내장 gpt-image-2로 정사각형 불투명 시안 1장을 생성했다. 입력 이미지는 없다. 결과는 1254×1254 PNG이고, 검토용 [moonflower.webp](moonflower.webp)는 `cwebp -q 91 -resize 1080 1080`으로 변환했다. 승인 뒤 다른 세 무대를 제작할 때 이 그림을 배경의 화풍 기준으로 쓴다.

## 입력 문구

Use case: stylized-concept. Create one original square, full-bleed BACKGROUND ONLY artwork, 'Moonflower Conservatory', a pop idol paper-doll game's collectible photo stage. No character, human, text, UI or border. Eye-level straight-on symmetrical view, a lovely luminous glass flower conservatory at blue hour. Very clean friendly 2D cel artwork, crisp elegant colored linework, flat pastel polygons with gentle gradients, delicate small specular accents. Like an impossibly pretty art-directed cut-paper stage set. At the far left and right, tall curved periwinkle iron greenhouse arches laced with large bell-shaped white moonflowers, blush pink climbing roses and teal leaves. Three small golden crescent and star pendants hang at varied heights at the outer edges. A few warm garden lanterns near the foot of these side pillars. Beyond the glass is an airy, mostly open, smooth dreamy light lavender to peach sky above a distant cool blue garden. Leave the middle 55% very quiet and light with lots of empty breathing space, suitable to place outlined anime dolls later. Lower 28% an unoccupied powder lavender glossy tiled floor with a large flat elliptic spotlight inset in delicate gold, on which the dolls will stand at y=86%. Emphasize silhouettes and confident shape design, bright luminous spring color, mint and lilac with touches of warm apricot. Charming, polished, graphic, legible small. No noise, no grain, no bokeh blur, no photorealism, no 3D render, no people or animals, no signage, no logo, no watermark.

## 웹 공개용 배경

승인된 달빛 온실을 기준으로 네온 롤러장, 구름 우체국, 산호 극장을 추가했다. 네 장 모두 Codex 구독의 내장 이미지 생성을 사용했다. [생성 문구](art/manifest.json)와 [제작 원본](art/raw/)은 문서에 보관한다. 인물과 옷은 게임의 벡터 파츠로 따로 그린다.

`assets/closet`에 무대용 1254×1254 WebP 4장과 목록용 192×192 WebP 4장을 둔다. 각각 `cwebp -q 91`, `cwebp -q 83 -resize 192 192`로 변환했다. 무대용은 한 장당 약 210~282KB이며 선택할 때만 읽는다. 목록용은 한 장당 10KB 미만이다. 배경마다 중앙의 얼굴 자리와 가장자리 장식, 바닥과 발의 위치를 점검한다.
