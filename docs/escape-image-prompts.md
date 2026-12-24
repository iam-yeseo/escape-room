# 방탈출 시즌 1 그림과 소리 — 1~3편과 공통

게임이 쓰는 그림(`public/escape/art`)과 소리(`public/escape/audio`)를 어떻게 만들었는지 적은 기록이다. 모두 이 게임에 쓰려고 직접 생성했고, 변환한 파일을 사이트가 직접 내려 준다. 게임이 도는 동안 바깥 미디어 주소나 키는 쓰지 않는다.

4~10편의 그림과 소리는 [escape-image-prompts-ep04-10.md](escape-image-prompts-ep04-10.md)에 따로 적었다. 글꼴과 사용 조건은 [assets.md](assets.md)에 있다.

## 지난 시즌에서 이어 쓰는 것 (2026-12-21 KST)

지금 시즌 〈모루 씨, 사망하셨습니다〉 앞에 열 편짜리 시즌이 있었다. 그 시즌은 내렸고, 그때 만든 것 가운데 아래 파일만 계속 쓴다. 그림은 이미지 생성 도구로, 소리는 ElevenLabs Sound Effects v2로 만들었다.

- 그림체는 포근한 3D 클레이 장난감이다. 작은 하이라이트, 둥글고 통통한 형태, 코랄·민트·연보라·황금빛 파스텔을 쓰고 글자와 숫자는 넣지 않는다.
- 배달부 `courier0`~`courier8`은 투명 3행 3열 원화를 자른 것이다. 앞·오른쪽·뒤를 한 행씩 놓고 정지와 두 걸음을 같은 크기로 그렸다. 왼쪽으로 걸을 때는 오른쪽 그림을 뒤집는다. 216px.
- 아이콘 `bag`·`cup`·`gear`·`hint`·`journal`·`lock`·`look`·`radio`·`star`·`time`은 투명 4행 4열 원화를 자른 것이다. 180px.
- ImageMagick으로 칸을 나누고 투명 여백을 정리해 WebP로 저장했다.

| 소리 | 생성 ID | 길이(초) |
| --- | --- | ---: |
| `step.mp3` | `pdWdqMNxuYHfFRVfib1l` | 0.5 |
| `tap.mp3` | `vFKjAZjPczU5HqHR2FV7` | 0.5 |
| `paper.mp3` | `wZQtRjIDmHunB1RjQ0sH` | 0.9 |
| `turn.mp3` | `rujWnRwl4U4M10JHYsKY` | 0.5 |
| `unlock.mp3` | `foMaCgQIAuJhykP1GpPL` | 1.3 |
| `door.mp3` | `9CGyONP3xQeTwrRREhoD` | 1.6 |
| `pickup.mp3` | `UyCvUbDoo83g7zi0RoUb` | 1.1 |
| `oops.mp3` | `0VZkprLhhd7c2z0LH5Ut` | 0.8 |
| `clear.mp3` | `GIikpHPMCTLjUbf6qAmd` | 4 |
| `clack.mp3` | `JdseIUcoQjtiquUJ8Vtw` | 0.73 |
| `glint.mp3` | `GOL8TBmciLw6TyVZWlQZ` | 1.36 |

효과음끼리의 크기 차이는 FFmpeg와 게임 안의 개별 음량으로 맞춘다. 배경음만 되풀이한다.

## 1편 그림과 소리 (2026-12-23 KST)

게임에 넣은 그림이다. 앞서 만든 시안 대신, 지난 시즌의 그림 느낌에 맞춰 캐릭터·지도·표지를 모두 다시 만들었다. ElevenLabs의 이미지 모델 `gpt-image-2.5-sunburst`(flow `fhqcQlDSHL3qib3hs1Kp`)에 지금 게임의 배달부 원화와 표지, 방 원화를 참고 이미지로 넣었다. 프롬프트에 실제 이름과 게임 이름은 넣지 않았다. 약 4,000크레딧을 썼다.

| 파일(`public/escape/art`) | 생성 ID | 내용 |
| --- | --- | --- |
| `c1-ye`·`c1-si`·`c1-min`·`c1-goi` `0~2` | `AlsPc7OriePe9gnE0iVD` | 토끼·고양이·우파루파·두루미. 보통·당황·활짝 |
| `c1-map` `c1-plan` | `IpR84TWXyBtXhOVVmqKi` | 2048×1536 평면도, 가방의 약도 |
| `c1-portrait` `c1-book` `c1-radio` `c1-awards` | `ZcGP5ruxBJymGpw77tRP` | 가까이 보기 A |
| `c1-soup` `c1-sofa` `c1-stairs` `c1-clock` | `NaOMYOfN0lYq4c6xqaox` | 가까이 보기 B. 시계는 바늘이 없고 게임이 그린다 |
| `c1-fuse` `c1-door` `c1-letter` | `HYXFd8tDS7b1Nv9z2TWv` | 가까이 보기 C |
| `c1-shoes` | `LgQPRuHPcQJp3yYW4kRp` | 신발장. 지도와 같은 신발이 되게 다시 만들었다 |
| `c1-i-*` | `Aw14Vuaq7dTcVdstTwWs`, 장화 `lDzVey4UM6lHnJnUNJEm` | 가방 물건 |
| `c1-cover` `c1-cover-thumb` | `T2HZsfF8fvKYqb2BWAOE` | 표지 |
| `c1-open` `c1-butler` `c1-flee` `c1-cellar` | `Z3gpmJQJ2iDFmJTSlzSl` | 도입, 두루미 등장, 계단, 결말 |

- 여러 장을 한 그림에 칸으로 나눠 만든 뒤 잘랐다. 인물과 물건은 투명 배경으로 받았다.
- 지도를 바꾸면 `src/escape/house/ep01.ts`의 좌표를 함께 고친다. `tests/escape-case.test.ts`가 모든 자리까지 걸어갈 수 있는지 검사한다.

소리는 Sound Effects(`eleven_text_to_sound_v3`)로 만들고 FFmpeg로 음량을 맞췄다.

| 파일(`public/escape/audio`) | 생성 ID | 용도 |
| --- | --- | --- |
| `wake.mp3` | `p0Jv37Dfbt02i3JUtXUX` | 빈소 배경음, 18초 반복 |
| `chime.mp3` | `1EnpoBoSZtreDtjqH21H` | 안내 방송 신호음 |
| `heels.mp3` | `XoS2Zef5rAhVrXO0GNEF` | 고이 실장의 구두 소리 |
| `blip.mp3` | `y72TL5eJBbgBEcBay4KI` | 대사가 찍히는 소리. 인물마다 높이를 바꾼다 |

## 2편 그림과 소리 (2026-12-23 KST)

1편과 같은 flow(`fhqcQlDSHL3qib3hs1Kp`), 같은 모델(`gpt-image-2.5-sunburst`, quality high)로 만들었다. 참고 이미지는 1편의 지도·표지·인물이라 그림체와 얼굴이 이어진다. 프롬프트에 실제 이름과 게임 이름은 넣지 않았다. 약 3,500크레딧을 썼다.

| 파일(`public/escape/art`) | 생성 ID | 설정 | 내용 |
| --- | --- | --- | --- |
| `c2-han` `0~2` | `1Bl4VHbU3RFypga7yIhh` | 3:2, 2K, 투명 | 잠옷에 수면 안대를 쓴 펭귄. 보통·당황·활짝 |
| `c2-i-*` | `pjRD6V9MHnS3PjLH05JV` | 3:2, 1K, 투명 | 반려 서류, 반출증, 벽 전화, 전구, 손난로, 꼬리표 |
| `c2-map` `c2-plan` | `n6H6zjHEqAvIT7UXDY03` | 4:3, 2K | 2048×1536 평면도, 가방의 약도와 배전반 그림 |
| `c2-breaker` `c2-papers` `c2-scale` `c2-board` | `86CMD6mJ5Z1pD87KFaO4` | 4:3, 2K | 가까이 보기 A |
| `c2-lunchbox` `c2-garden` `c2-store` `c2-shutter` | `znHw3MbNy8Ohpi7gAO2Y` | 4:3, 2K | 가까이 보기 B |
| `c2-open` `c2-lunch` `c2-doll` `c2-truck` | `wpe4CuQ3EyMeeqkNhp0C` | 3:2, 2K | 도입, 서랍 틈으로 본 도시락, 인형인 척, 결말 |
| `c2-cover` `c2-cover-thumb` | `sFAVsuAySa1NwYf2O8vx` | 3:2, 2K | 표지 |

- 지도의 어둠과 불빛, 고이 실장의 시야는 그림이 아니라 게임이 그린다(`src/escape/house/Basement.tsx`의 `gloom`). 지도는 모든 불이 켜진 모습으로 만들었다.
- 지도를 바꾸면 `src/escape/house/ep02.ts`의 좌표를 함께 고친다. `tests/escape-basement.test.ts`가 모든 자리까지 걸어갈 수 있는지, 순찰 길이 막히지 않는지 검사한다.

| 파일(`public/escape/audio`) | 생성 ID | 설정 | 용도 |
| --- | --- | --- | --- |
| `cold.mp3` | `K3kMSg5mUIfMYup7CCok` | 18초, 반복 | 지하 배경음. 약 −17 LUFS로 올렸다 |
| `phone.mp3` | `kgGWHVlHfykwr6SAp5cz` | 2초 | 벽 전화 |
| `belt.mp3` | `eLPTPMkfBmdKXxAtvjXH` | 5초 | 컨베이어. 끝을 서서히 줄였다 |
| `drawer.mp3` | `WAsWCGXYWEssa4xMLlqw` | 2초 | 서랍 |

<details><summary>프롬프트 원문</summary>

`c2-han`

```text
Character expression sheet for a cosy mobile game. Image 1 is the existing character sheet, image 2 the hero: keep exactly the same toy family, matte soft-vinyl clay surface, proportions (huge soft round head, tiny stubby body), tiny dot eyes, round coral blush and gentle studio light.

Design ONE NEW mascot of this family: a sleepy little penguin who lives in a cool basement drawer like a relaxed tenant. Dusty slate-blue body, cream face and belly, small butter-yellow beak, short flippers. It wears a soft mint satin sleep mask pushed up on its forehead, a loose cream-and-mint striped pyjama top, and fluffy coral slippers. Not sad, not scary: perfectly at home.

Transparent background. A strict grid of 3 columns and 1 row: the same penguin three times, full body, each centred in its cell, all on the same baseline, wide empty space between them, nothing touching or cropped, no floor shadow.
(1) calm and drowsy, half-closed eyes, tiny content smile, holding a small plain mug with a wisp of steam.
(2) wide awake for the first time, both dot eyes round and big, beak a little open, flippers lifted to its cheeks, the sleep mask sliding askew.
(3) warmly delighted, happy closed curved eyes, one flipper raised in a lazy wave.

No text, no letters, no numbers, no outlines.
```

`c2-i-*`

```text
Item icon sheet for the cosy mobile game shown in the reference image, same rounded chubby 3D toy rendering, warm soft light, pastel colours. Transparent background. A strict grid of 3 columns and 2 rows with six separate objects, each centred in its cell with wide empty space, nothing touching, no floor shadow.
Top row: three slightly crumpled cream paper slips fanned out, each with one round coral-red rubber stamp mark (a simple blank ring with a diagonal bar); one clean cream shipping form with empty grey ruled lines, a dashed tear-off edge and a tiny ribbon seal; a chubby coral retro wall telephone with a curly cord.
Bottom row: a glowing round butter-yellow light bulb; a small plush lilac hand-warmer pouch with a soft orange glow; a kraft-paper gift tag tied with a coral ribbon bow.
No text, no letters, no numbers.
```

`c2-map`

```text
Image 1 is a flat-colour floor plan block-out of a basement, used as a walkable top-down game map. Image 2 is the finished map of the floor above in the same game.

Turn image 1 into a finished map in exactly the rendering style, camera and lighting of image 2: classic RPG map view, orthographic, looking down with the back wall of every room visible as an upright wall face, no perspective convergence; rounded chubby handcrafted 3D toy furniture, soft glowing lamps, clean pastel walls, tiny decorative details, bright and cosy, evenly lit in every room.

Preserve the layout of image 1 exactly, same framing, same pixel positions: collision coordinates already exist. Five separate rooms with cream wall rims around a ring-shaped corridor. Every doorway is a straight open passage without a door. Keep every floor empty where it is empty now.

What the shapes are:
- Upper-left cold room, pale icy teal: the back wall is a neat grid of small rounded steel drawers with little handles, six columns and three rows. One lower drawer is pulled open with a warm light, a mint blanket and a pillow inside, and a pair of fluffy coral slippers on the floor in front of it. A big cream refrigerator on the right of the wall. On the left a lilac side table with one candle, below it a teal bench.
- Upper-middle shipping room, lilac wall and honey-wood floor: a wooden desk with a cream parcel scale, a green notice board with three blank paper strips, stacked parcels lower left, and a grey roller conveyor belt that runs to the right through an opening in the wall.
- Upper-right loading bay, peach wall and stone floor: the conveyor belt arrives from the left and ends before a closed pale roller shutter in the back wall with a yellow line on the floor in front of it; wooden crates lower right, a coral hand cart lower left.
- Middle: the ring corridor with a honey-wood floor. In its centre a long low glass greenhouse garden with rounded mint frame, green moss, white flowers and a small pond, seen from above through the glass. Two wooden benches against the corridor's back wall, a potted plant in each upper corner, warm wall lamps, and on the left edge a wooden staircase going up with a coral rope across it.
- Lower-left flower store, mint wall and wooden floor: round funeral wreaths of white and pink flowers on wooden stands along the back wall, a lilac cabinet lower left, one wreath lying on the floor, and lower right one very large cream gift box tied with a coral ribbon.
- Lower-right machine room, butter-yellow wall and grey floor: a cream breaker panel with four coral levers on the back wall, a big rounded blue-grey cooling machine with one round fan at the right, a red boiler upper left, an orange barrel lower left, a copper pipe.
- The small coral boxes on the walls are chubby retro wall telephones, exactly one in each of the five rooms.
Outside the building: one smooth plain dusky teal colour (#3f7f83), nothing else.

No people, no animals, no text, no letters, no numbers.
```

가까이 보기 A

```text
Close-up story illustrations for a cosy mobile game, in exactly the rendering style of the two reference images: rounded chubby 3D toy objects, warm glow, soft bokeh, pastel lilac, mint, coral and butter yellow, cute. This floor is a cool basement, so the walls are soft icy teal and the light is warm.

One sheet with a strict 2 by 2 grid of four equal landscape scenes separated by plain white gutters:
Top left: an open cream breaker panel on a butter-yellow wall with exactly four chubby coral levers in a row, a small round amber lamp above each lever, two lamps glowing and two dark; beside it a thick cable leads to a big humming mint refrigerator.
Top right: three crumpled cream paper forms laid side by side on a teal blanket, only soft grey scribble lines on them, each with one big coral-red rubber stamp ring with a diagonal bar; a pair of fluffy coral slippers at the edge.
Bottom left: a honey-wood desk with a chubby cream parcel scale whose round face looks a little like a stern machine, with one small red lamp; in front of it one clean empty shipping form with grey ruled lines, a pen on a chain and a stamp pad.
Bottom right: a green notice board on a lilac wall with three horizontal wooden slots; each slot has one small toy picture at its left end: a white flower, a small teddy-shaped parcel, a grey bin; next to each picture an empty cream paper strip.

No text, no letters, no numbers, no people.
```

가까이 보기 B

```text
Close-up story illustrations for a cosy mobile game with gentle dark comedy, in exactly the rendering style of images 1 and 3: rounded chubby 3D toy objects, warm glow, soft bokeh, pastel lilac, mint, coral and butter yellow, cute. Image 2 is the character sheet. This floor is a cool basement with soft icy teal walls.

One sheet with a strict 2 by 2 grid of four equal landscape scenes separated by plain white gutters:
Top left: looking into one open steel drawer from above: a neat wrapped lunch box with a folded omelette roll beside it, a small vase with one white flower, and behind them a huge tidy stack of hundreds of tiny blank tear-off calendar slips filling the drawer.
Top right: a long glass greenhouse garden at night with moss, white flowers and a little pond; on the far side behind the glass stands the plump white crane butler from image 2, making a small polite bow towards us, softly blurred by the glass, dim corridor lamps behind. Slightly eerie but cute.
Bottom left: a dim flower store: round funeral wreaths of white and pink flowers with long blank satin ribbons, and hidden among them one very large cream gift box tied with a coral ribbon, a faint sweet golden glow from its lid seam.
Bottom right: a closed pale roller shutter in a peach wall, a yellow line on the floor, a big round green push button beside it that is dark, moonlight leaking under the shutter.

No text, no letters, no numbers.
```

장면 네 장

```text
Story illustrations for a cosy mobile mystery game with gentle dark comedy. Image 1 is existing art of the game: match its rendering, glow, colours and cute mood exactly. Image 2 is the character sheet, image 4 the sleepy penguin, image 3 the hero, a small white bear courier with blue star cap, coral scarf, blue coat and brown satchel. Use these exact mascots with the same proportions and colours.

One sheet with a strict 2 by 2 grid of four equal landscape scenes separated by plain white gutters:
Top left: a soft icy-teal basement wall of rounded steel drawers lit by one candle. One drawer is open with warm light and a mint blanket; the sleepy penguin sits up in it, mask on the forehead, one flipper raised politely. In front the bear courier, the cream cat, the mint axolotl and the lilac bunny huddle together with astonished comic faces.
Top right: seen from inside a dark drawer through its narrow open gap: the plump white crane butler stands in the pale teal room, bowing gently to another closed drawer and holding out a small wrapped lunch box with both white gloves. Quiet, a little touching, slightly eerie.
Bottom left: on a grey conveyor belt stands an open cardboard box with soft tissue paper. The bear courier sits inside pretending to be a plush toy: stiff arms, blank dot eyes, a kraft gift tag with a coral ribbon on its cap, one drop of sweat. The crane butler leans in very close from the side with a friendly smile and both tiny eyes wide open, studying it.
Bottom right: inside a dark parcel truck at night, soft blue moonlight through the open back door; the bear courier peeks out of its cardboard box holding a small glowing lilac hand-warmer pouch, next to one very large cream gift box tied with a coral ribbon. Outside the door, far away, a warm lit loading bay with three tiny silhouettes of the cat, the axolotl and the bunny whispering together.

Funny, warm, slightly eerie, never scary. No text, no letters, no numbers.
```

`c2-cover`

```text
Key art for the second episode of a cosy mobile mystery game with gentle dark comedy. Image 1 is the existing cover art style: match its rendering, glow, colours and cute mood exactly. Image 2 is the character sheet, image 4 the sleepy penguin, image 3 the hero, a small white bear courier with blue star cap, coral scarf, blue coat and brown satchel. Use these exact mascots, same proportions and colours.

Scene: a cool blue-teal basement corridor at night around a glowing glass garden with white flowers. In the foreground, large and centred, the bear courier tiptoes through the dark with one paw at its mouth making a hush sign and the other holding a small candle, looking back over its shoulder. Behind it, on the other side of the glass garden, the plump white crane butler strolls calmly through the only lit doorway, hands folded, friendly smile, one eye open. On the left a wall of rounded steel drawers; from one open drawer with warm light the sleepy penguin with a mint sleep mask peeks out over a mint blanket.

Strong contrast between teal darkness and pools of butter-yellow light. Funny, warm, slightly eerie, never scary. Keep the upper left area calmer for a title. No text, no letters, no numbers.
```

`cold`

```text
Seamless looping ambience of a cool quiet basement at night: soft low refrigerator hum, very faint slow music-box notes far away in the reverb, occasional tiny water drop from an indoor garden. Gentle, slightly eerie, cosy. No voices.
```

`phone`

```text
Old wall telephone handset picked up, one short soft bell ding and a click of the line connecting. Close, dry, cute. No voices.
```

`belt`

```text
Small conveyor belt starting up and rolling a cardboard box over soft rubbery rollers for four seconds, then slowly stopping. Gentle toy-like machine, indoor. No voices.
```

`drawer`

```text
A big cabinet drawer on smooth metal rails sliding open slowly and stopping with a soft muffled thud, small room reverb. No voices.
```

</details>

## 3편 그림과 소리, 편마다 여는 문 (2026-12-23 KST)

1·2편과 같은 flow(`fhqcQlDSHL3qib3hs1Kp`), 같은 모델(`gpt-image-2.5-sunburst`, quality high)로 만들었다. 프롬프트에 실제 이름과 게임 이름은 넣지 않았다.

| 파일(`public/escape/art`) | 생성 ID | 설정 | 내용 |
| --- | --- | --- | --- |
| `c3-dam` `0~2` | `8BBRGkRqMVb9Zv7C2u2p` | 3:2, 2K, 투명 | 노란 조끼를 입은 햄스터 반장. 보통·당황·활짝 |
| `c3-i-*` | `qsrnoh5McfYkFXK5o4AF` | 1:1, 2K, 투명 | 사라진 물건 다섯, 빌린 물건 다섯, 가방 물건과 휴대폰·체중계·도시락통 |
| `c3-map` `c3-plan` | `GIagCw9FG1f635sDki8I` | 4:3, 2K | 2048×1536 평면도, 가방의 약도 |
| `c3-bare` | `8Cmf2o2w5MNZIqJEReyp` | 4:3, 2K | 살림이 다 팔린 같은 지도. 팔린 방만 이 그림으로 바뀐다 |
| `c3-door` | `XJq7vEWovwkHOHVeQcpz` | 1:1, 1K, 투명 | 옷장 뒤 다락문 |
| `c3-p0~3` | `UoLjPq75Bu0vb7XTYrpk` | 4:3, 2K | 정리 전 사진(거실·부엌·욕실·침실) |
| `c3-n0~3` | `6Xw02nhSccm8RRwvqOou` | 4:3, 2K | 같은 구도의 지금 모습. 사라진 것 다섯만 지웠다 |
| `c3-wall` `c3-size` `c3-memo` `c3-wallet` | `vD7Do4ks8QsHHjv5mA0i` | 4:3, 2K | 다락의 사진·파란 종이·쪽지·지갑 |
| `c3-roster` `c3-table` `c3-basket` `c3-phones` | `hZIbSVZmjlaLhq22NpVG` | 4:3, 2K | 가까이 보기 |
| `c3-open` `c3-weigh` `c3-cheeks` `c3-sell` | `mHgLe1Gidz6kzpSrmdHf` | 3:2, 2K | 장면 A |
| `c3-below` `c3-visit` `c3-empty` `c3-hole` | `OEyMtqKha4UqWZf88MOd` | 3:2, 2K | 장면 B |
| `c3-cover` `c3-cover-thumb` | `olAU4KpPhO4dLaml6X4O` | 3:2, 2K | 표지. 첫 장(`MJR8jb9SVcexK5mSnwUE`)에서 창밖의 고이 실장만 고쳤다 |
| `c1-gate` | `UnfCgP0BdTmeLUfQR6W4` | 3:2, 2K | 1편을 열 때 좌우로 열리는 빈소 문 |
| `c2-gate` | `B4WuGB690Szb50SpkIRV` | 1:1, 2K | 2편을 열 때 아래로 빠지는 서랍 |
| `c3-gate` | `QF6zkwgbEYz6BdF4yMGL` | 3:2, 2K | 3편을 열 때 벌어지는 택배 상자 뚜껑 |

- 지도를 바꾸면 `src/escape/house/ep03.ts`의 좌표를 함께 고친다. `c3-map`과 `c3-bare`는 같은 자리에 겹쳐 쓰므로 한쪽만 바꾸면 벽이 어긋난다. `tests/escape-clearing.test.ts`가 모든 단계의 자리까지 걸어갈 수 있는지 검사한다.
- 사진 견주기의 네모 좌표(`photos`)는 800×600 기준이다. 사진을 바꾸면 함께 고친다.
- 문이 열리는 움직임은 `src/escape/Entrance.tsx`와 `escape.css`의 `.eg-door`에 있다. 새 편을 더하면 `c4-gate`를 만들고 `Entrance.tsx`에 여는 방법을 더한다.

| 파일(`public/escape/audio`) | 생성 ID | 설정 | 용도 |
| --- | --- | --- | --- |
| `live.mp3` | `Eneuyr8eE53uog1i8qw8` | 18초, 반복 | 방송 배경음. 첫 시도는 소리가 너무 작아 다시 만들었다 |
| `quack.mp3` | `z4MvTUyx64w7F8tIB9Qr` | 1초 | 볼 속 오리 |
| `sold.mp3` | `7Lya4oMIb2HDj0qQNKt8` | 2초 | 판매 완료 |
| `bell.mp3` | `1bstEEaqNmaj07bLtNQX` | 3초 | 초인종 |

<details><summary>프롬프트 원문</summary>

`c3-dam`

```text
Character expression sheet for a cosy mobile game. Image 1 is the existing character sheet, image 2 the hero, image 3 another mascot of the same game: keep exactly the same toy family, matte soft-vinyl clay surface, proportions (huge soft round head, tiny stubby body), tiny dot eyes, round coral blush and gentle studio light.

Design ONE NEW mascot of this family: a chubby little hamster who is the foreman of a house-clearance company. Warm apricot-and-cream fur, tiny round ears, two buck teeth, and extremely round stuffed cheeks, clearly bulging because small things are hidden inside. It wears a tidy butter-yellow work vest with a small plain clipboard tucked under one arm, a little tool belt, and a mint headset microphone on one ear. A cheerful professional who always looks a tiny bit guilty.

Transparent background. A strict grid of 3 columns and 1 row: the same hamster three times, full body, each centred in its cell, all on the same baseline, wide empty space between them, nothing touching or cropped, no floor shadow.
(1) polite salesperson smile with closed full mouth, one paw raised in greeting.
(2) caught out: eyes round, both paws pressed on its bulging cheeks to keep something from falling out, one drop of sweat, the outline of a small round object pushing against one cheek from inside.
(3) delighted, happy closed curved eyes, arms wide open like finishing a sale.

No text, no letters, no numbers, no outlines.
```

`c3-i-*`

```text
Item icon sheet for the cosy mobile game shown in the reference image, same rounded chubby 3D toy rendering, warm soft light, pastel colours. Transparent background. A strict grid of 4 columns and 4 rows with sixteen separate objects, each centred in its own cell with wide empty space around it, nothing touching, no floor shadow.
Row 1: a small old brass key with a plain round wooden tag on a loop; a yellow rubber duck; a chubby silver-and-coral bottle opener; a round mint twin-bell alarm clock with hands but a blank face.
Row 2: a small rounded nail clipper; a folded sky-blue umbrella with a curved wooden handle and one thin curl of papery onion skin stuck on the handle; a round bamboo dumpling steamer with its lid ajar and a little steam, a small blank round price sticker on the side; a chubby lilac handheld microphone with one torn half of a blank cream cue card tied to it by a ribbon.
Row 3: a thick teal library book with a blank paper pocket and a round blank stamp on the cover; a terracotta pot with a small round green cactus and a blank door-number plate stuck in the soil; a small stack of three instant photos with white borders showing tiny blurry rooms; a worn brown leather wallet with a star button.
Row 4: a chubby mint smartphone held upright whose dark screen shows one single yellow star; a small cream bathroom scale with a round dial; a neat two-tier lunch box wrapped in a coral checked cloth; a cream clipboard with a grey ruled sheet and a tiny weight-shaped paperweight.
No text, no letters, no numbers.
```

`c3-p*` 정리 전 사진

```text
Close-up pictures of a small lived-in home for a cosy mobile game, in exactly the rendering style of the two reference images: rounded chubby 3D toy objects, warm glow, soft bokeh, pastel lilac, mint, coral and butter yellow, cute.

One sheet with a strict 2 by 2 grid of four equal landscape scenes separated by plain white gutters. Straight-on eye-level view, every object clearly separated from its neighbours, medium sized, easy to tap:
Top left, a peach living-room wall with a honey-wood sideboard: on the left, one large wooden picture frame that is completely empty (only bare backing board); in the middle, a row of three wall hooks where only the middle hook holds a small old brass key with a round wooden tag; on the right, a small lamp and a coral rotary telephone.
Top right, a butter-yellow kitchen with a cream sink counter: on the left a mint kettle; in the middle the sink with exactly three used cups standing beside it, one peach, one mint, one lilac; on the right wall one hook with a chubby silver-and-coral bottle opener hanging on it, and next to it a small potted herb.
Bottom left, a pale mint bathroom: on the left the rounded rim of a white bathtub with one yellow rubber duck sitting on it; in the middle a round mirror above a small washbasin with one single toothbrush in a glass; on the right a small wooden shelf with a folded towel, and a small silver nail clipper lying alone in a pink soap dish.
Bottom right, a lilac bedroom at night: on the left the corner of a bed with a sky-blue blanket; in the middle a wooden nightstand with one round mint twin-bell alarm clock with a blank face, a glass of water and a small stack of two books; on the right a window with a crescent moon.

No text, no letters, no numbers, no people, no animals.
```

`c3-map`

```text
Image 1 is a flat-colour floor plan block-out of a small home, used as a walkable top-down game map. Image 2 is a finished map of another building in the same game.

Turn image 1 into a finished map in exactly the rendering style, camera and lighting of image 2: classic RPG map view, orthographic, looking down with the back wall of every room visible as an upright wall face, no perspective convergence; rounded chubby handcrafted 3D toy furniture, soft glowing lamps, clean pastel walls, tiny decorative details, bright and cosy, evenly lit in every room.

Preserve the layout of image 1 exactly, same framing, same pixel positions: collision coordinates already exist. Seven separate areas with cream wall rims. Every doorway is a straight open passage without a door. Keep every floor empty where it is empty now.

What the shapes are:
- Upper-left attic, warm brown wooden walls and floor: a string of small glowing fairy lights along the top of the back wall; pinned on the wall three blank instant photos, one blank pale blue paper pattern of a small coat, and four small blank pastel sticky notes; a dark low wooden table at the right with a small brown leather wallet on it; three round floor cushions side by side at the left, cream, mint and lilac; one cardboard box in the back right corner.
- A short wooden staircase leads down from the attic to the bedroom.
- Middle-left bedroom, lilac wall and honey-wood floor: a bed with white pillow and sky-blue blanket at the left; a big two-door wooden wardrobe standing in front of the staircase, covering its lower end; a wooden nightstand desk at the right with a small round lamp, a window above it.
- Large centre living room, peach wall and honey-wood floor, turned into a tiny home-shopping broadcast stage: coral curtain on the back wall, a low round-cornered cream stage with a pink front edge, a glowing ring light on a stand at its left, a chubby camera on a tripod in front of the stage, a flat television screen glowing pale blue on the back wall at the right, a small wooden sideboard in the upper left corner with an empty picture frame above it and a little key hook rack, a lilac appraiser's table at the right with one paper on it, a mint sofa seen from above at the lower left, a low wooden table behind the sofa with ten small smartphones laid out in two rows, a wooden crate with a blanket in the lower right corner.
- Right kitchen, butter-yellow wall and cream tiled floor: a cream sink counter along the back wall with three small cups, one peach, one mint, one lilac; a mint refrigerator at the right; a wooden shelf on the wall; a small round-cornered wooden dining table with one plate.
- Lower-left bathroom, pale mint wall and pale tiles: a white bathtub with water at the left, a small washbasin with a round mirror, a small white bathroom scale on the floor at the lower right.
- Lower-middle hall, warm beige wall and wooden floor: a low wooden shoe cabinet at the upper left, a green framed notice board with one blank sheet on the wall at the right, a small blue umbrella stand in the upper right corner, two stacked cardboard boxes lower left.
- Lower-right front step outdoors at night: dark blue night wall with one small glowing round lamp, stone paving, a coral letter box at the left on the wall, one very large cream gift box tied with a coral ribbon at the right, one long low stone step at the bottom.
Outside the building: one smooth plain dusty brick-rose colour (#9a5f55), nothing else.

No people, no animals, no text, no letters, no numbers.
```

가까이 보기

```text
Close-up story illustrations for a cosy mobile game with gentle dark comedy, in exactly the rendering style of images 1 and 3: rounded chubby 3D toy objects, warm glow, soft bokeh, cute. Image 2 is the hero, a small white bear courier. This place is a dim wooden attic lit only by small butter-yellow fairy lights: warm brown wood, a little eerie, never scary.

One sheet with a strict 2 by 2 grid of four equal landscape scenes separated by plain white gutters:
Top left: a wooden wall with three instant photos with white borders pinned in a row and joined by a pink string. The photos show the bear courier from image 2, always from behind or from far away: walking with its bag, sleeping on a sofa, waiting at a crossing. Fairy lights above.
Top right: a pinned pale blue paper sewing pattern of a small coat and a cone-shaped hood, a soft yellow measuring tape curling around it, a pair of rounded scissors on a hook and a spool of pink ribbon.
Bottom left: four blank pastel sticky notes, pink, cream, mint and lilac, pinned on the wooden wall, a coil of pink string and a small torch lying on the ledge below them, one warm light above.
Bottom right: a low dark wooden table with a worn brown leather wallet with a star button lying exactly in the centre of a neat blank paper, three different cups around it, a vacuum flask, and three round floor cushions, cream, mint and lilac, each with a soft dent as if someone sat there a moment ago.

No text, no letters, no numbers, no people.
```

다락

```text
Close-up story illustrations for a cosy mobile game, in exactly the rendering style of the two reference images: rounded chubby 3D toy objects, warm glow, soft bokeh, pastel peach, mint, coral, lilac and butter yellow, cute.

One sheet with a strict 2 by 2 grid of four equal landscape scenes separated by plain white gutters:
Top left: a green-framed notice board on a warm beige wall with one cream attendance sheet of plain grey ruled lines, a round pink paw-print stamp on its first line, a pencil on a string, and a tiny yellow work vest hanging on a hook beside it.
Top right: a lilac appraiser's table with a small round-faced kitchen scale, a magnifying glass, a cream sheet with grey ruled lines, a little calculator with blank keys and a bundle of blank paper price tags on strings.
Bottom left: a wooden crate lined with a cream blanket holding exactly five things side by side, clearly separated: a folded sky-blue umbrella with a curved wooden handle, a round bamboo dumpling steamer, a chubby lilac handheld microphone, a thick teal book, a terracotta pot with a small round cactus.
Bottom right: a low wooden table in front of a mint sofa with ten small smartphones laid out in two neat rows of five, every screen showing one simple coral heart, soft blue light on the table, one empty gap at the end where another phone could lie.

No text, no letters, no numbers, no people, no animals.
```

장면 A

```text
Story illustrations for a cosy mobile mystery game with gentle dark comedy. Image 1 is existing art of the game: match its rendering, glow, colours and cute mood exactly. Image 2 is the character sheet, image 3 the hero, a small white bear courier with blue star cap, coral scarf, blue coat and brown satchel, image 4 the hamster foreman with a yellow vest and stuffed cheeks. Use these exact mascots with the same proportions and colours. The place is a cosy peach living room at night turned into a tiny home-shopping broadcast stage: coral curtain, cream round stage, ring light, chubby camera.

One sheet with a strict 2 by 2 grid of four equal landscape scenes separated by plain white gutters:
Top left: on the stage a cardboard box has just been opened; the bear courier sits inside with a kraft gift tag with a coral ribbon on its cap, blinded by the ring light, comically astonished. The lilac bunny presents it with a flourish, holding a microphone; the hamster foreman applauds beside it; behind, the mint axolotl looks through a magnifying glass and the cream cat waves two smartphones with too much enthusiasm.
Top right: the hamster foreman stands on a small cream bathroom scale on the stage, cheeks bulging hugely, sweating, both paws pressed on its cheeks; the lilac bunny gestures at the dial like a show host; the mint axolotl notes something on a clipboard with a tiny satisfied smile.
Bottom left: the hamster foreman, mouth open, has dropped three wet small things onto a mint velvet cushion: an old brass key with a round wooden tag, a yellow rubber duck and a bottle opener. The hamster looks away innocently, the bear courier stares at the cushion.
Bottom right: under one bright spotlight on the dark stage the bear courier sits stiffly like a plush toy on a round pedestal, a kraft tag with coral ribbon on its cap, one drop of sweat, secretly holding a small mint smartphone behind its back. In front the cream cat, the mint axolotl and the lilac bunny admire it with sparkling eyes, hands clasped.

Funny, warm, slightly eerie, never scary. No text, no letters, no numbers.
```

장면 B

```text
Story illustrations for a cosy mobile mystery game with gentle dark comedy. Image 1 is existing art of the game: match its rendering, glow, colours and cute mood exactly. Image 2 is the character sheet, image 3 the hero, a small white bear courier with blue star cap, coral scarf, blue coat and brown satchel, image 4 the hamster foreman. Use these exact mascots with the same proportions and colours.

One sheet with a strict 2 by 2 grid of four equal landscape scenes separated by plain white gutters:
Top left: seen from the top of dark wooden attic stairs looking down into warm light: the bear courier crouches at the top in the dark with one paw over its mouth, and on the lit wall below fall three soft whispering shadows, one of a cat, one of an axolotl with frilly gills and one of a bunny with long ears, heads close together. Eerie and funny.
Top right: an open front door at night, blue moonlight outside: the plump white crane butler in its dark suit stands on the doorstep, bowing politely, both white gloves holding a two-tier lunch box wrapped in a coral checked cloth; the hamster foreman beside it holds out a small paper bag. In the background on a shelf sits the bear courier, frozen stiff like a plush toy, looking sideways.
Bottom left: the same home now completely empty at night, bare peach walls with pale rectangles where furniture and pictures used to be, a few tape marks on the wooden floor, one cardboard box, moonlight through a window; the bear courier stands small in the middle with its back to us.
Bottom right: outside on a stone front step under the moon the four friends sit side by side, cream cat, mint axolotl, bear courier in the centre, lilac bunny; the bear holds up a small blank identity card with one perfectly round hole punched in its middle, and a thin beam of moonlight falls through the hole onto its nose. The axolotl looks away, whistling. Next to them stands one very large cream gift box tied with a coral ribbon.

Funny, warm, slightly eerie, never scary. No text, no letters, no numbers.
```

`c3-cover` 첫 장

```text
Key art for the third episode of a cosy mobile mystery game with gentle dark comedy. Image 1 is the existing cover art style: match its rendering, glow, colours and cute mood exactly. Image 2 is the character sheet, image 3 the hero, a small white bear courier with blue star cap, coral scarf, blue coat and brown satchel, image 4 the hamster foreman. Use these exact mascots, same proportions and colours.

Scene: a cosy home at midnight that has been turned into a tiny home-shopping broadcast stage, warm brick-rose and coral colours. In the foreground, large and centred, the bear courier sits on a round cream pedestal under a spotlight like a plush toy for sale, a big kraft price tag with a coral ribbon hanging from its cap, stiff smile, one drop of sweat. On the right the hamster foreman with huge stuffed cheeks proudly presents it with both paws. On the left, behind a chubby camera with a small red lamp, the lilac bunny with a microphone, the mint axolotl with a magnifying glass and the cream cat waving smartphones all lean in with sparkling eyes. Behind them half of the room is already empty, with cardboard boxes stacked high; in the dark window at the back the silhouette of the white crane butler stands outside in the moonlight, politely raising one glove.

Strong contrast between the bright stage and the dark empty room. Funny, warm, slightly eerie, never scary. Keep the upper left area calmer for a title. No text, no letters, no numbers.
```

`live` 첫 시도(쓰지 않음)

```text
Seamless looping background of a tiny late-night home shopping show heard in a small living room: soft slow bossa-like toy keyboard and marimba, slightly too cheerful and a little off, very quiet audience room tone, faint hum of a studio light. Gentle, cosy, slightly eerie. No voices.
```

`quack`

```text
One short muffled squeak of a rubber duck squeezed inside a closed mouth, followed by a tiny metallic jingle. Close, dry, comic, cute. No voices.
```

`sold`

```text
Home shopping sale jingle hit: one bright small bell, a soft cash register ding and a quick shimmer going up. Short, cute, dry. No voices.
```

`bell`

```text
Old house doorbell, two slow soft notes, ding dong, heard from inside a quiet empty room with long natural reverb. Polite, slightly eerie. No voices.
```

`c3-bare` 빈 집

```text
Edit this top-down game map. Keep the framing, every wall, every cream wall rim, every doorway, every floor and the camera exactly where they are, pixel for pixel. Everything has been sold: remove all furniture and all objects from four rooms, so that only bare walls and bare floors remain.

- Large centre living room: remove curtain, stage, ring light, camera, television, sideboard, picture frame, hooks, phone table, sofa, purple table and crate. Leave a few small pieces of pale tape as marks on the wooden floor and faint paler rectangles on the wall where things used to hang.
- Bedroom at the middle left: remove bed, wardrobe, nightstand and lamp. The wooden staircase from the attic now arrives in the bedroom through an open doorway in the back wall, exactly as wide as the staircase, steps continuing down to the bedroom floor. Keep the small window, but show a dark blue night sky with a crescent moon in it.
- Kitchen at the right: remove shelf, cups, plant, sink counter, refrigerator, dining table and plate. Faint paler shapes on the wall where they stood.
- Bathroom at the lower left: remove bathtub, washbasin, cabinet, mirror, plant and bathroom scale. Faint paler shapes on the wall where they stood.

Do not change the attic, the hall in the lower middle or the front step in the lower right. No people, no text, no letters, no numbers.
```

`c3-n*` 지금 사진

```text
Edit this sheet of four rooms. Keep the framing, the grid, the camera, every wall and every remaining object exactly where they are, pixel for pixel. Only remove these five small things and leave the clean empty spot where each was:
Top left living room: remove the small brass key with its round wooden tag from the middle hook. All three hooks stay, all empty.
Top right kitchen: remove the bottle opener from the wall hook. The hook stays, empty.
Bottom left bathroom: remove the yellow rubber duck from the rim of the bathtub. Remove the silver nail clipper from the pink soap dish. The pink dish stays, empty.
Bottom right bedroom: remove the round mint alarm clock from the nightstand. The glass of water and the books stay.
Change nothing else. No text, no letters, no numbers.
```

`c3-door`

```text
One single game prop in exactly the rendering style, camera and lighting of this map: a small closed attic door seen straight from the front, upright, filling the picture from edge to edge. A slightly crooked old dark-brown plank door inside a chubby cream wooden frame of the same cream colour as the wall rims in the map, a big round brass keyhole plate, a thin line of warm yellow light shining out under the door. Almost square proportions, a little taller than wide. Transparent background, no floor shadow, nothing else. No text, no letters, no numbers.
```

`c3-cover` 고친 표지

```text
Edit image 1. Change only the figure standing outside the dark window at the upper right: remove the tall thin bird with the top hat and the long beak, and put in its place the plump crane butler from the top right scene of image 2: round white head with a red round patch on top, short yellow beak, closed smiling eyes, black suit with bow tie, no hat, politely raising one white glove. It stands outside in the blue moonlight, dimmer than the room, smaller than the friends inside. Keep everything else in image 1 exactly as it is, pixel for pixel. No text, no letters, no numbers.
```

`live`

```text
Instrumental music loop, clear and full volume: slow late-night lounge bossa played on toy marimba, soft electric organ and brushed shaker, simple four-chord vamp in a minor key, cheerful on the surface and slightly eerie underneath, like the hold music of a tiny home shopping show at 1 a.m. Steady 84 bpm, seamless loop. No voices.
```

`c1-gate`

```text
A full-screen transition picture for a cosy mobile game, in exactly the rendering style of the two reference images: rounded chubby 3D toy objects, matte clay with a soft sheen, warm glow, soft pastel colours.

Subject: a pair of closed sliding doors of an old-fashioned small-town parlour at night, seen perfectly straight from the front, flat, no perspective. The two doors fill the whole picture from edge to edge: nothing of the wall, the floor or the ceiling is visible. Each door is a chunky rounded honey-wood frame holding large panes of frosted milky glass. Warm amber lamplight glows softly through the glass from behind, with a gentle lilac night tint at the outer edges.

Layout: the seam where the two doors meet is an exactly vertical line in the exact horizontal centre of the picture, running the full height. Left and right halves are mirror images. On each side, close to the seam and at half height, one small rounded brass pull handle. Keep everything important within the middle fifth of the width, because the sides will be cropped on phones.

No characters, no silhouettes, no text, no signs, no letters, no numbers.
```

`c2-gate`

```text
A full-screen transition picture for a cosy mobile game, in exactly the rendering style of the two reference images: rounded chubby 3D toy objects, matte clay with a soft sheen, soft pastel colours.

Subject: the closed front of one single big metal cabinet drawer, seen perfectly straight from the front, flat, no perspective, filling the whole picture from edge to edge so that nothing around it is visible. The panel is smooth, cool teal and mint painted metal with softly rounded pressed edges and four chubby round rivets near the corners. A faint cool mist and a little frost along the lower edge. In the exact centre, one wide rounded chrome pull handle, and just above it a small empty cream paper label in a rounded metal holder. Quiet dark blue-green light at the edges, a soft warm highlight in the middle.

Keep the handle and the label within the middle quarter of the width, because the sides will be cropped on phones.

No characters, no text, no letters, no numbers, the label is blank.
```

`c3-gate`

```text
A full-screen transition picture for a cosy mobile game, in exactly the rendering style of the two reference images: rounded chubby 3D toy objects, matte clay with a soft sheen, warm light, soft pastel colours.

Subject: the top of a closed cardboard parcel box seen perfectly straight from above, flat, no perspective, filling the whole picture from edge to edge so that nothing around the box is visible. Two warm honey-brown cardboard flaps meet in the middle, with slightly soft rounded edges and a gentle paper texture.

Layout: the seam where the two flaps meet is an exactly vertical line in the exact horizontal centre of the picture, running the full height, with a tiny dark gap. A strip of slightly glossy cream packing tape runs along the whole seam, centred on it. Left and right halves are close to mirror images. Stuck on the left flap near the seam, one small coral heart sticker; on the right flap near the seam, one small blank cream shipping label.

Keep the sticker and the label within the middle quarter of the width, because the sides will be cropped on phones.

No characters, no text, no letters, no numbers, no barcode, the label is blank.
```

</details>
