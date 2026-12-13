# 플레이어 모션 보강 에셋 프롬프트 (Nano Banana 3 · 기존 캐릭터 일관성 유지용)

기존에 생성된 방랑 룬 기사([player.png](../assets/sprites/player.png))와 **100% 동일한 캐릭터·화풍·팔레트**를 유지하면서 아래 3가지 신규/개선 모션만 정확히 뽑기 위한 **참조 이미지 고정(Image-Reference) 패치 시트 프롬프트**입니다.

- **개선 대상 1 — 자연스러운 4프레임 좌우 교차 달리기 (절뚝임 제거):** 상체·망토·룬 검 높이는 안정적으로 유지하고, **근경 다리(밝은 강철)**와 **원경 다리(어두운 음영 강철)**가 Contact → Passing → 반대 Contact → 반대 Passing 순서로 명확히 교차하는 정통 횡스크롤 런 사이클.
- **개선 대상 2 — 뒤로 누운 축구 태클형 슬라이딩 (2프레임):** 앞으로 웅크리는 자세 대신, 상체를 뒤로 약 35° 젖히고 한쪽 다리를 지면과 평행하게 앞으로 쭉 뻗어 미끄러지는 저자세 태클 슬라이딩.
- **개선 대상 3 — 2단 점프 후 Z 꾹 공중 체공/활공 (2프레임):** 망토가 바람을 머금고 위·뒤로 크게 부풀어 오르며 천천히 하강하는 공중 부유 모션.

---

## 1. Nano Banana 3 사용 방법 (일관성 100% 유지 팁)

1. **참조 이미지 첨부 (필수):** Nano Banana 3 입력창에 기존 **[`assets/sprites/player.png`](../assets/sprites/player.png)** (또는 `assets/raw/game assets.png`)를 이미지 첨부로 함께 올립니다.
2. 아래 **영문 프롬프트 전체**를 그대로 복사해 붙여넣어 생성합니다.
3. 마음에 드는 결과 이미지를 **`assets/raw/player_motion_patch.png`** 이름으로 저장한 뒤 채팅으로 **"패치 에셋 넣었어, 적용해줘"**라고 알려주시면, 크로마키·디스필·정렬 후 기존 `assets/sprites/player.png`에 자동 병합해 드립니다.

---

## 2. Nano Banana 3 복사용 프롬프트 (Copy-Paste)

```text
Using the attached pixel-art character sprite sheet as the STRICT visual reference, generate a clean 4-column by 2-row (4x2) 2D pixel-art sprite motion patch sheet of the EXACT SAME hooded medieval wandering rune knight character.

STRICT IDENTITY & STYLE LOCK (MUST MATCH REFERENCE 100%):
- Exact same character proportions (compact heroic 32-bit dark-fantasy side-scroller pixel art), exact same dark teal-blue tattered hood and cloak, shadowed face with pale glowing eyes inside hood, weathered steel plate chest armor, pauldrons, leather belt, armored boots, and glowing cyan rune-etched broadsword held in the hand.
- Exact same crisp 1px dark charcoal pixel outlines, 32-bit dithering/shading quality, and side-profile orientation facing RIGHT.
- Solid flat pure chroma-key magenta background (#FF00FF) filling every empty pixel.
- NO text, NO labels, NO numbers, NO grid lines, NO borders, NO cast shadows on the floor, NO pink/magenta glow inside any VFX.
- Keep generous empty #FF00FF spacing between all 8 sprites arranged cleanly in 4 columns x 2 rows (each sprite aligned to the same pixel scale).

ROW 1 (4 FRAMES — TRUE ALTERNATING LEFT/RIGHT STRIDE RUN CYCLE, NO LIMPING):
Keep the upper body (hooded head, steel chestplate, forward-leaning torso, dark-teal cloak flowing right-to-left behind, and glowing cyan rune sword held steady at the right side) consistent in height and posture across all 4 frames, while ONLY the legs execute a crisp, unmistakable alternating left-and-right side-scroller running cycle. Clearly shade the near-side armored leg in BRIGHTER steel and the far-side armored leg in DARKER shaded steel so left/right alternation reads clearly:
- Row 1 Col 1 (Right-Leg Forward Contact): Bright near-side right leg striding far forward heel-first, dark far-side left leg kicked far back off the ground.
- Row 1 Col 2 (Passing A): Bright near-side right leg planted straight down directly beneath the hips, dark far-side left knee lifting forward crossing behind it.
- Row 1 Col 3 (Left-Leg Forward Contact — exact opposite stride of Col 1): Dark far-side left leg striding far forward heel-first, bright near-side right leg pushed far back behind the body.
- Row 1 Col 4 (Passing B — exact opposite of Col 2): Dark far-side left leg planted straight down directly beneath the hips, bright near-side right knee lifting forward crossing in front.

ROW 2 (4 FRAMES — BACKWARD SOCCER SLIDE-TACKLE [2 FRAMES] + AIR-GLIDE HOVER [2 FRAMES]):
- Row 2 Col 1 (Backward Soccer Slide-Tackle Frame 1): Low-profile baseball/soccer slide-tackle pose sliding fast to the RIGHT (NOT crouching forward!). Torso reclined BACKWARD ~35 degrees low to the ground, near-side armored leg extended straight forward kicking low just above ground level, far-side knee tucked beneath hip, rear hand skimming behind for balance, tattered teal cloak flattened trailing behind along the ground, glowing cyan sword held low and angled back safely. Total sprite height must be ~50% of standing height so it clearly passes beneath low hazards.
- Row 2 Col 2 (Backward Soccer Slide-Tackle Frame 2): Same low backward-reclined slide-tackle pose with slight secondary motion — cloak tail rippling slightly higher, front sliding boot angled slightly forward, tiny crisp grey-white pixel dust puffs right behind the heel (no magenta tint).
- Row 2 Col 3 (Mid-Air Glide / Slow-Fall Hover Frame 1): Knight suspended upright in mid-air gently descending (double-jump hold float pose). Both armored legs relaxed and dangling slightly back in mid-air, dark-teal cloak billowing WIDE upward and backward like a wind-filled glider wing catching arcane updraft, right hand holding the glowing cyan rune sword diagonally forward radiating crisp pale-cyan pixel wind sparks beneath the boots.
- Row 2 Col 4 (Mid-Air Glide / Slow-Fall Hover Frame 2): Same mid-air upright hovering pose with smooth animation variation — billowing cloak crest fluttering slightly differently, boots gently shifted, cyan wind wisps swirling softly beneath the feet.
```

---

## 3. 검수 체크리스트 (생성 후 확인 포인트)
1. **1행 4프레임 달리기:** `Col 1`(밝은 다리 앞)과 `Col 3`(어두운 다리 앞)이 확연히 반대 다리로 교차되어 절뚝임이 없는가?
2. **2행 1~2열 슬라이딩:** 앞으로 숙인 자세가 아니라 **상체가 뒤로 누워 발을 앞으로 쭉 뻗은 축구 태클 슬라이딩** 자세이며 높이가 서 있을 때의 절반 수준인가?
3. **2행 3~4열 공중 체공:** 망토가 낙하산/날개처럼 위로 부풀며 공중에 천천히 떠 있는 실루엣인가?
4. **배경색:** 빈 영역 전체가 균일한 `#FF00FF` 마젠타 단색이며 격자선·영문 라벨 텍스트가 없는가?
