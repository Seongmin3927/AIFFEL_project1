# 대형 화염구(왕관 보석~슬라이딩 안전선 높이) & 순수 포효 시전 에셋 프롬프트 (Nano Banana 3)

대형 화염구의 Y축 크기를 **보스의 왕관 보석 높이(`Y = 148`)에서 플레이어 슬라이딩 통과 안전선(`Y = 250`, 지면 띄움 `42px`)까지 = 약 `102~114px` 높이**로 정밀 조정했습니다.

현재 기존 `vfx_fireball_big.png`(`160×94`)로도 이미 선명하게 작동하지만, **보스 시전 자세(`[0,1]`)에 내장된 작은 화염구가 팽창 화염구와 겹치지 않는 순수 포효 시전 모션 + 왕관~바닥 여유 높이(`~114px`)에 맞춘 고밀도 대형 화염구**로 업그레이드하고 싶을 때 사용하는 `2×1` 프롬프트입니다.

---

## 1. 구성 (`2×1` 가로 시트)
- **좌측 (`vfx_fireball_big.png` 교체용):** 좌측을 향해 수평 직진하는 **균형 잡힌 대형 화염구** (둥근 백열·황금·주황 화염구 본체 + 우측으로 길게 뻗는 거친 진홍 불꽃 꼬리, `~190×114` 비율).
- **우측 (`boss_stage_1` `fireball_big_cast` 교체용):** 기존 `[0,1]`에 붙어 있던 작은 내장 화염구 없이, **왕관 쓴 해골 턱을 크게 벌려 입안 깊은 곳에서 뜨거운 황금·주황 화염광이 뿜어져 나오는 순수 포효 시전 포즈** (엔진이 입 앞에서 대형 화염구를 자연스럽게 팽창시켜 그대로 수평 발사!).

---

## 2. Nano Banana 3 생성 방법
1. **참조 이미지 첨부 (필수):** [`assets/sprites/boss_stage_1.png`](../assets/sprites/boss_stage_1.png) (`16:9` 가로형 권장)
2. 아래 영문 프롬프트를 복사해 생성한 뒤 **`assets/raw/asset8.png`** 로 저장하고 알려주시면 크로마키·디스필·왕관 폭 통일 후 즉시 적용해 드리겠습니다.

---

## 3. Nano Banana 3 복사용 프롬프트 (Copy-Paste)

```text
Using the attached 32-bit dark-medieval pixel-art crowned skull smoke-beast boss sprite sheet as the STRICT visual reference, generate a clean 2-column by 1-row (2x1 horizontal) 2D pixel-art GIANT MOUTH FIREBALL & ROARING CAST PATCH SHEET.

STRICT STYLE & TECHNICAL RULES:
- 32-bit dark-fantasy side-scroller pixel art matching crisp 1px dark charcoal outlines and 32-bit shading.
- Solid flat pure chroma-key magenta background (#FF00FF) filling every empty pixel across the entire image.
- CRITICAL COLOR RULE: NEVER use pink, rose, or magenta tones inside any flame or glow (strictly use pure white-yellow molten core, bright gold, fiery amber-orange, deep crimson-red, and dark charcoal smoke wisps so chroma-keying is 100% clean!).
- NO text, NO labels, NO numbers, NO borders, NO grid lines. Generous empty #FF00FF space separating the Left and Right halves.

LEFT HALF (vfx_fireball_big — PROPORTIONATE LARGE MOUTH FIREBALL PROJECTILE ONLY, NO BOSS):
- Fierce, detailed pixel-art large fireball flying straight horizontally to the LEFT (overall aspect ratio ~1.65:1, sized proportionately to span from the boss's crown gem down to just above a sliding player).
- Crisp round blinding white-gold molten fireball sphere on the LEFT wrapped in swirling amber-orange fire rings, tapering cleanly into jagged crimson-orange flame tongues and glowing pixel embers trailing horizontally to the RIGHT.

RIGHT HALF (boss fireball_big_cast — CLEAN ROARING JAW CHARGE POSE, NO FLOATING FIREBALL OUTSIDE MOUTH):
- The EXACT SAME crowned skull smoke-beast boss from the reference sheet, angled 3/4 facing LEFT, matching the EXACT same skull head height and golden crown width.
- Boss hovering at normal combat height with its skeletal jaw hinged WIDE OPEN roaring intensely toward the LEFT, bright glowing golden-orange firelight illuminating strictly INSIDE the open skull mouth and hollow eye sockets, both bony clawed arms drawn slightly back channeling fiery pressure — DO NOT draw any fireball floating outside the mouth (the game engine smoothly inflates and fires the large fireball straight horizontally from its open jaws!).
```
