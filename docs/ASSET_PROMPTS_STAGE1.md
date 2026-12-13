# Action Runner — Stage 1 중세 판타지 2D 도트 에셋 마스터 프롬프트 팩 (Nano Banana 3용)

> **목표 품질:** Google Play Store 출시 기준 인디 픽셀아트 액션 게임 (*Skul: The Hero Slayer* · *Dead Cells* 급 고대비 실루엣·질감 완성도)
> **세계관 (Stage 1):** 숲속에 방치되어 돌이 부식되고 짙은 이끼와 덩굴이 덮인 고대 중세 석조 성채 내부
> **엔진 연동:** 모든 프레임 크기와 애니메이션 상태(`animState`)는 `src/renderer.js`의 `SPRITE_MANIFEST` 및 발밑 중앙(Bottom-Center) 앵커 규격에 1:1 매칭됩니다.

---

## 0. 마스터 스타일 앵커 (Master Style Block — 모든 프롬프트 공통 화풍 통일 규칙)

아래 스타일 블록은 모든 캐릭터·몬스터·보스·장애물 프롬프트에 이미 통합되어 있습니다. 추후 새 에셋을 직접 뽑으실 때도 이 블록을 반드시 유지하면 화풍 이탈을 막을 수 있습니다.

```text
[STYLE ANCHOR]
Commercial-grade 32-bit 2D pixel art game asset for a dark medieval fantasy side-scrolling action runner, inspired by Skul: The Hero Slayer and Dead Cells. Strict flat orthographic 2D side-view profile (zero 3D perspective distortion). Crisp pixel-locked cluster shading, clean dark warm-charcoal 1px outlines, high-contrast silhouette readable on mobile screens. Atmospheric color palette: weathered limestone grey, deep emerald forest moss, tarnished antique gold, bone ivory, ember orange, and cursed twilight violet. Top-left soft emerald-gold forest light with subtle rim highlights. No blurry anti-aliasing, no smooth airbrush gradients, no text, no watermark.
```

> **배경 제거 팁:** 스프라이트 시트 생성 시 배경은 **`flat solid bright magenta (#FF00FF) chroma-key background with zero shadows on the background`**로 통일해 두었습니다. 생성 후 크로마키 1클릭으로 깨끗한 투명 PNG로 변환할 수 있습니다.

---

## 1. Stage 1 배경 (3단 패럴랙스) & 바닥 타일셋

### 1-1. 원경 배경 — 부서진 아치 너머 숲속 고성 (`bg_stage1_far.png`, 16:9 가로 심리스 루프)
```text
Seamless horizontally tileable 2D pixel art far background layer for a medieval fantasy side-scrolling runner game (aspect ratio 16:9). Interior of an ancient abandoned stone castle deep inside a dense forest. Tall broken Gothic stone arches revealing misty emerald woodland trees and diagonal shafts of pale golden sunlight filtering through dust motes. Eroded mossy stone walls, distant crumbling battlements, deep atmospheric blue-green shadows for strong foreground readability. Commercial 32-bit indie pixel art style, crisp pixel clusters, muted low-contrast background values so foreground characters pop clearly. Zero characters, zero UI, no text, seamless left-to-right loopable edges.
```

### 1-2. 중경 배경 — 이끼 낀 석조 기둥과 덩굴 회랑 (`bg_stage1_mid.png`, 16:9 심리스 루프, 투명 배경)
```text
Seamless horizontally tileable 2D pixel art midground parallax layer on a flat solid bright magenta (#FF00FF) chroma-key background (aspect ratio 16:9). Corroded medieval castle stone pillars, crumbling carved archways, thick hanging forest ivy vines, velvet green moss patches, cracked ancient tapestries, and rusted iron wall sconces with tiny flickering ember flames. Crisp 32-bit pixel art matching dark medieval fantasy aesthetic, clean silhouette edges, lower-mid contrast so players and obstacles remain clearly visible in front. No characters, no floor, no text.
```

### 1-3. 바닥 타일셋 — 부식된 이끼 석판 바닥 (`tile_stage1_ground.png`, 가로 심리스 루프)
```text
Seamless horizontally tileable 2D pixel art side-scrolling ground floor strip for a ruined forest castle interior, on a flat solid bright magenta (#FF00FF) chroma-key background. Top walking surface is flat, crisp, and clearly defined: cracked weathered medieval limestone flagstones with emerald moss growing between crevices, tangled tree roots beneath the stone edge, and dark earthy stone subsoil underneath. Commercial 32-bit pixel art, crisp 1px dark outlines, high visual clarity along the top collision line. No characters, no perspective skew, no text.
```

---

## 2. 플레이어 캐릭터 — 숲속 고성의 방랑 룬 기사 (`player`, 64×64 스프라이트 시트)

> `src/renderer.js` 연동 상태: `idle` / `run` / `jump` / `double_jump` / `fall` / `duck` / `attack` / `ultimate` (오른쪽 바라보기)

```text
2D pixel art character sprite sheet for a medieval fantasy action runner protagonist, strict side-view facing RIGHT, on a flat solid bright magenta (#FF00FF) chroma-key background. Character design: agile hooded wandering knight wearing weathered silver-slate breastplate, tattered deep-teal cloak with tarnished gold clasp, leather boots, carrying a glowing cyan-runed longsword. Commercial 32-bit indie pixel art (Skul: The Hero Slayer / Dead Cells quality), crisp 1px dark outlines, vibrant rim lighting, grounded bottom-center alignment in every cell.
Arrange neatly in an evenly spaced 4-column by 4-row grid (equal square cells, zero overlap, zero grid lines, no text labels):
- Row 1 (4 frames): Dynamic forward running cycle with flowing teal cloak and sword held ready.
- Row 2 (4 frames): Frame 1 jump upward launch; Frame 2 & Frame 3 tucked mid-air forward somersault spin (360-degree acrobatic front-flip with flowing teal cloak swirl and glowing cyan rune air-ring below boots); Frame 4 low aerodynamic duck/slide pose hugging the ground.
- Row 3 (4 frames): Crisp horizontal melee sword slash combo (windup, wide bright steel-cyan cleave arc, follow-through, recovery).
- Row 4 (4 frames): Ultimate skill casting pose (two-handed overhead sword glow -> unleashing massive luminous rune wave -> heroic finish -> idle combat stance).
```

---

## 3. Stage 1 기믹 장애물 7종 시트 (`obstacles_stage1.png`)

> 현재 엔진에 구현된 **장애물 7종**을 중세 이끼 성채 테마로 100% 매칭 (`GROUND_LOW`, `GROUND_HIGH`, `GROUND_WIDE`, `AIR_HIGH`, `AIR_MID` 진자 도끼, `AIR_DROP` 쿵! 낙하 석관, `GROUND_POP` 쿵! 솟음 피스톤)

```text
2D pixel art obstacle asset sheet for a ruined mossy medieval castle side-scrolling runner game, strict flat side-view orthographic angle, on a flat solid bright magenta (#FF00FF) chroma-key background. Commercial 32-bit pixel art, crisp 1px dark outlines, weathered corroded stone, emerald moss, rusted iron, and glowing hazard runes for instant gameplay readability. Zero overlap, evenly spaced with generous margin, no text labels:
1. Low Ground Barricade (GROUND_LOW): Cracked mossy stone plinth topped with jagged rusted iron spikes, compact square silhouette.
2. Tall Ruin Pillar (GROUND_HIGH): Towering fractured Gothic stone obelisk wrapped in dark thorny vines and warning amber cracks.
3. Wide Floor Spike Trap (GROUND_WIDE): Wide weathered iron dungeon grate studded with gleaming serrated steel spikes and glowing amber hazard tips.
4. Hanging Ruin Chandelier (AIR_HIGH): Heavy corroded iron Gothic beam-chandelier suspended by twin chains from above, flickering pale violet candles.
5. Swinging Pendulum Executioner Axe (AIR_MID): Massive double-bladed corroded iron crescent guillotine axe head mounted on a heavy steel shaft with ceiling pivot bracket, metallic gleaming edges with dark crimson rust stains.
6. Falling Rune Crusher Block (AIR_DROP — 2 states side-by-side): (a) Suspended heavy stone-and-iron portcullis block hung on twin iron chains, carved with a glowing magenta-gold downward chevron rune; (b) Impact-locked state with bright glowing golden shockwave cracks along its bottom edge.
7. Pop-up Ruin Piston Pillar (GROUND_POP — 2 states side-by-side): (a) Compact low mossy stone floor mechanism carved with a glowing upward amber chevron rune; (b) Fully extended tall segmented iron-and-stone mechanical spike pillar bursting upward with glowing golden joints.
```

---

## 4. Stage 1 일반 몬스터 4종 + 불꽃 변종 시트 (`monsters_stage1.png`)

> `src/renderer.js` 연동: `monster_ground`, `monster_air`, `monster_bobber`(수직 왕복), `monster_armored` + 희귀 불꽃 발사 개체 (모두 **왼쪽 바라보기**)

```text
2D pixel art enemy monster sprite sheet for a ruined mossy medieval castle action runner, strict flat side-view facing LEFT, on a flat solid bright magenta (#FF00FF) chroma-key background. Commercial 32-bit pixel art (Dead Cells / Skul quality), crisp dark outlines, bold readable silhouettes with glowing eyes so players instantly distinguish killable monsters from stone obstacles. Evenly spaced 4 rows, zero overlap, no text:
- Row 1 (MONSTER_GROUND — 3 frames: run1, run2, hit): Moss-covered skeletal foot soldier charging left with a rusted jagged short sword and glowing crimson eyes.
- Row 2 (MONSTER_AIR — 3 frames: flap1, flap2, hit): Weathered stone-winged gargoyle bat swooping left with glowing magenta eyes and cracked bat wings.
- Row 3 (MONSTER_BOBBER — 3 frames: rise, descend, hit): Eerie floating spectral wisp-skull wreathed in bright teal-cyan ghost flames and jagged bone wings, designed to oscillate up and down from floor to ceiling.
- Row 4 (MONSTER_ARMORED & FLAME CASTER — 3 sprites): (1) Heavy rusted ironplate skeleton sentinel with horned helmet and tower shield; (2) Rare Flame-Caster Skeleton Mage wrapped in a fiery orange ember aura, raising a charred staff with a blazing orange fireball charging at its tip; (3) Hit-flash reaction frame.
```

---

## 5. Stage 1 중간 보스 — 해골 기사 (`midboss_stage_1`, 128×128 스프라이트 시트)

> **컨셉:** 숲속 부식된 고성을 수호하는 기동형 **해골 기사(Vanguard Skeleton Knight)** — 원거리 불꽃탄/하단 검기탄 + 근거리 돌진 하단·상단 베기 모션 완벽 대응 (왼쪽 바라보기)

```text
2D pixel art mid-boss character sprite sheet for a dark medieval fantasy side-scrolling action runner, strict flat side-view facing LEFT, on a flat solid bright magenta (#FF00FF) chroma-key background.
Boss design: "Vanguard Skeleton Knight" — an imposing, agile undead knight standing tall in heavily corroded dark iron plate armor draped with a tattered mossy forest-green and charcoal knight's surcoat. Beneath a cracked medieval greathelm/sallet visor sits a grim bleached skull with fierce burning amber-orange eye flames. Wields a massive notched cursed greatsword with glowing ember runes along the blade and a battered kite shield on the off-hand.
Commercial 32-bit indie pixel art (Skul: The Hero Slayer / Blasphemous stylized clarity), crisp 1px dark outlines, high-contrast metallic sheen, emerald moss details on pauldrons, grounded bottom-center alignment in every equal cell, zero grid lines, no text labels.
Arrange neatly in a 4-column by 3-row sprite grid:
- Row 1 (Ranged & Mobility): [1] Far combat idle stance holding greatsword diagonally; [2] Ranged casting pose raising flaming sword tip to launch a cursed fireball; [3] Aggressive forward dash-in lunge (cape streaming back); [4] Agile backward leap retreat (step-back).
- Row 2 (Close Melee Motions): [5] Low horizontal sweep windup (sword pulled low behind back, glowing orange); [6] Low sweeping cleave strike extending far left; [7] High overhead slash windup (sword raised high above head, glowing violet); [8] High downward-horizontal cleave strike.
- Row 3 (Reactions & Defeat): [9] Heavy hit-flinch frame with bright impact highlight; [10] Guard/parry stance; [11] Armor shattering defeat pose; [12] Crumbled skull-and-sword defeat silhouette.
```

---

## 6. Stage 1 최종 보스 — 부식된 황금 왕관을 쓴 해골·연기 마수 (`boss_stage_1`, 192×192 스프라이트 시트)

> **컨셉:** 해골 머리 + 소용돌이치는 저주받은 연기 몸체 + **부식된 고대 황금 왕관**을 쓴 압도적인 초자연 마수 군주!
> **엔진 1:1 모션 매칭:** 원거리 불꽃 발사 · 원거리 대형 코어 레이저 충전/발사 · 근거리 **좌수 하단 횡쓸기** · **우수 상단 후려치기** · **양손 땅에 찍기** · **기절(그로기) 무릎 꿇기 극딜 모션** 전체 포함!

```text
2D pixel art Stage 1 Final Boss sprite sheet for a dark medieval fantasy side-scrolling action runner, strict flat side-view facing LEFT, on a flat solid bright magenta (#FF00FF) chroma-key background.
Boss design: "Crowned Miasma Skull-Beast" — a haunting, surreal, towering dark-fantasy eldritch monarch guarding an ancient overgrown forest castle. Its head is a stark, weathered, bone-white uncanny skull with an elongated shadowed jaw and hollow abyssal eye sockets glowing with eerie pale violet-gold embers. Perched crookedly atop the skull is a massive, ornate, heavily corroded ancient golden crown encrusted with tarnished bronze oxidation, verdigris patina, chipped prongs, and creeping emerald castle moss. Instead of flesh, its entire colossal body consists of billowing, swirling, dense dark-violet and charcoal-black ethereal smoke and cursed shadow-mist flecked with floating golden ash and tattered phantom ribbons. Flanking its smoky torso are TWO huge, distinct, articulated spectral-bone and condensed-smoke clawed arms (clearly readable Left Arm and Right Arm) capable of independent sweeping and ground-slamming attacks, plus an eerie swirling vortex core inside its smoky chest.
Commercial 32-bit indie pixel art (Dead Cells / Skul / dark gothic fantasy masterpiece), razor-sharp pixel clusters, dramatic rim lighting in sickly gold and twilight violet, terrifying yet iconic Play Store showcase silhouette. Grounded bottom-center alignment in every equal cell, zero grid lines, no text labels.
Arrange neatly in a 4-column by 3-row sprite grid:
- Row 1 (Ranged Phase — FAR): [1] Floating ominous far-idle stance with billowing smoke torso and glowing corroded crown; [2] Fireball cast pose thrusting glowing skeletal palm forward with blazing orange ember core; [3] Laser charge pose spreading both spectral arms wide as chest smoke parts to reveal a blinding crimson-gold energy vortex; [4] Full laser firing pose recoiling slightly with radiant chest core open.
- Row 2 (Melee Phase — NEAR Articulated Arms): [5] Left-Arm Swipe windup (front left smoke-claw pulled far back glowing fiery orange); [6] Left-Arm Low Swipe lunging low across ground level; [7] Right-Arm Sweep windup (upper right smoke-claw raised high overhead glowing bright purple); [8] Right-Arm High Sweep slashing across mid-upper height.
- Row 3 (Both-Hand Slam & Stunned Groggy Burst): [9] Both-Hand Slam windup (BOTH massive spectral arms raised high above the corroded crown, glowing blazing crimson-gold); [10] Both-Hand Ground Slam smashing both giant claws down onto the floor with cracking shockwave aura; [11] STUNNED / GROGGY burst pose (smoke torso collapsed low to the ground, corroded golden crown tilted crookedly, skull bowed weakly, both clawed arms hanging limp, tiny golden dizzy embers orbiting above the crown); [12] Heavy hit-flash recoil frame.
```

---

## 7. 핵심 전투 이펙트 & 투사체 시트 (`vfx_combat_stage1.png`)

> 배경 제거 용이성을 위해 **순수 검은 배경 (`#000000`)**으로 생성 후 Canvas `globalCompositeOperation = "lighter"` (Additive 블렌딩) 또는 알파 추출에 최적화!

```text
2D pixel art combat VFX and projectile sprite sheet for a dark medieval fantasy action runner, rendered on a pure flat solid black (#000000) background for clean additive blending. Commercial 32-bit pixel art, vibrant luminous pixel clusters, crisp dynamic motion smears, evenly spaced with zero overlap and no text:
1. Melee Sword Slash Arc (3 frames): Dynamic crescent steel-cyan sword cleave swipe (startup, peak radiant crescent, fading spark trail).
2. Ultimate Wide Sword Wave (2 frames): Massive towering vertical crescent rune energy wave blazing in bright cyan, white-hot core, and golden lightning sparks.
3. Boss & Monster Fireball (2 frames): Blazing orange-crimson cursed fireball with flickering trailing flame tail (parryable).
4. Reflected Just-Parry Counter Orb (2 frames): Brilliant electric cyan-and-gold inverted energy fireball sparkling with shockwave rings.
5. Mid-Boss Low Energy Bolt (2 frames): Sleek jagged dark-violet ground-skimming spear projectile.
6. Stage Boss Giant Laser Beam Segments (3 tiles: muzzle burst, loopable middle beam, impact cap): Blinding white-hot core wrapped in pulsing crimson-magenta and violet eldritch energy rings.
```

---

## 8. [추가 확정 ①] 무기 강화 4단계 외형 + 대장간 모루 & `+8` 파괴 연출 에셋

> `src/renderer.js` `getWeaponVisualTier(level)` 4단계(`+0~+4` / `+5~+7` / `+8~+11` / `+12~+15`) 및 Phase 3 고위험 대장간 모달과 1:1 매칭!

### 8-1. 무기 4단계 진화 + `+8` 파괴 검 아이콘 시트 (`weapons_enhance_tiers.png`)
```text
2D pixel art medieval fantasy weapon evolution icon sheet (5 distinct swords arranged horizontally with generous spacing) on a flat solid bright magenta (#FF00FF) chroma-key background. Commercial 32-bit indie pixel art (Skul / Dead Cells quality), crisp 1px dark outlines, high-contrast metallic shading, vertical upright orientation, zero text labels:
1. Tier 1 (+0 ~ +4 NEON / Steel): Weathered knight's iron longsword with simple leather grip and faint sky-blue etched edge rune.
2. Tier 2 (+5 ~ +7 RADIANT / Golden): Gleaming ornate paladin greatsword forged in polished gold and ivory steel with radiant warm amber light aura.
3. Tier 3 (+8 ~ +11 CRIMSON / Cursed): Jagged dark-obsidian and crimson demon-slayer blade wrapped in crackling violet-crimson cursed flames and glowing ruby crossguard.
4. Tier 4 (+12 ~ +15 OVERDRIVE / Celestial): Mythic prismatic-gold and radiant magenta-white relic greatsword levitating with arcane halo rings and dazzling starlight sparks.
5. DESTROYED BLADE (+8 Fail Shatter): Dramatically shattered, cracked sword blade broken into jagged glowing red-hot fragments scattering grey ash and dying embers, symbolizing catastrophic enhancement destruction.
```

### 8-2. 대장간 모달 배경 일러스트 — 부식된 고성 지하 대장간 (`ui_forge_bg.png`, 4:3 비율)
```text
2D pixel art interior illustration of an ancient medieval stone blacksmith forge tucked inside a mossy ruined forest castle (aspect ratio 4:3). Heavy iron anvil centered in lower foreground with glowing molten forge hearth behind it, warm orange firelight contrasting against cool damp mossy stone bricks and hanging chains. Scattered hammers, tongs, and rising golden ember sparks. Commercial 32-bit dark fantasy pixel art, atmospheric depth, darker upper-center area designed to sit cleanly behind game enhancement UI text. No characters, no text, no watermark.
```

---

## 9. [추가 확정 ②] 중세 판타지 9-Slice 게임 UI 킷 & HUD 프레임 (`ui_medieval_kit.png`)

> `index.html`의 상단 HUD, 보스 체력/그로기 바, 필살기 룬 게이지, 대장간·세이브 모달을 Google Play Store 상용 퀄리티로 격상시키는 통합 픽셀 UI 킷!

```text
2D pixel art medieval dark-fantasy game UI kit sprite sheet on a flat solid bright magenta (#FF00FF) chroma-key background. Commercial 32-bit indie RPG pixel art, weathered mossy stone, riveted dark iron, and tarnished antique gold trim, crisp 1px dark outlines, neatly separated with generous margins and ZERO text or numbers:
1. 9-Slice Modal Window Frame (Large): Ornate carved stone and corroded gold rectangular panel frame with riveted corner filigree and tiny creeping moss accents.
2. Boss HP Bar Frame & Fill: Wide gothic iron-and-crimson health bar frame with skull end-caps, plus a separate slim golden Groggy/Stun bar frame beneath it.
3. Ultimate Rune Gauge Frame: Compact glowing cyan-iron bar frame with a circular rune crystal socket on the left end.
4. Interactive Buttons (3 states): Medieval bevelled iron-and-gold rectangular button in (a) normal slate-iron, (b) glowing gold-highlighted enhance ready state, and (c) crimson high-risk destroy danger button state.
5. Crisp 24x24 HUD Icons Row: Gleaming medieval gold coin, blacksmith anvil & hammer icon, wax-sealed parchment scroll (save code icon), brass horn/bell (sound on & crossed mute), tiny golden crown (best score), and small crimson skull (destroy count).
```

---

## 10. [추가 확정 ③] 추후 확장용 2D 도트 아티팩트 6종 + 원거리 무기 세트

> `src/config.js`의 `artifacts` & `weapons` (`attackMode: "ranged"`) 확장 슬롯과 1:1 매칭!

### 10-1. 2D 도트 아티팩트 아이콘 6종 (`artifacts_icons.png`, 32×32 셀 3×2 그리드)
```text
2D pixel art medieval fantasy RPG artifact icon sheet arranged in a clean 3-column by 2-row grid (equal square cells, no grid lines, no text) on a flat solid bright magenta (#FF00FF) chroma-key background. Commercial 32-bit pixel art matching mossy ruined castle palette, bold readable silhouettes with glowing magical accents:
1. Crimson Signet Ring (ATK +10%): Tarnished silver ring set with a pulsing blood-red ruby.
2. Mossy Clover Chalice (GOLD +20%): Ancient corroded golden goblet overflowing with glittering coins and emerald moss.
3. Sapphire Chrono Hourglass (BOSS TIME +2s): Cracked brass hourglass filled with luminous cyan glowing sand.
4. Stormfeather Amulet (ULT GAIN +20%): Winged bronze pendant crackling with bright sky-blue lightning sparks.
5. Iron Aegis Crest (PARRY WINDOW UP): Miniature knight's heater shield gleaming with a radiant golden cross rune.
6. Shattered Crown Shard (CRIT / STUN +15%): Broken fragment of a corroded golden royal crown emitting dark-violet miasma wisps.
```

### 10-2. 추후 추가용 원거리 무기 2종 & 투사체 (`weapons_ranged_ext.png`)
```text
2D pixel art medieval fantasy ranged weapons and projectiles sheet, strict flat side-view facing RIGHT, on a flat solid bright magenta (#FF00FF) chroma-key background. Commercial 32-bit indie pixel art, crisp 1px dark outlines, matching dark mossy forest castle aesthetic, evenly spaced with zero text:
1. Elven Moss-Rune Recurve Bow (2 states: idle bow, fully drawn bow with glowing cyan arrow) + glowing cyan energy arrow projectile.
2. Heavy Castle Siege Crossbow (2 states: loaded iron-and-oak crossbow, firing flash) + blazing ember-tipped heavy steel bolt projectile.
3. Piercing Rune Laser Arrow (for future ranged Ultimate C): Long radiant white-and-cyan runic spear beam with trailing geometric energy rings.
```

---

## 11. [추가 확정 ⑤] 타격감 마이크로 VFX 시트 (`vfx_micro_juice.png`)

> `src/renderer.js`의 `airRings`, `JUST PARRY!`, `NEAR MISS!`, `"쿵!"` 충격파, 골드 드롭, 기절 별 연출을 완성하는 초경량 픽셀 이펙트 시트 (**순수 검은 배경 `#000000`**)!

```text
2D pixel art micro-VFX and feedback icon sprite sheet for a fast-paced medieval fantasy action runner, rendered on a pure flat solid black (#000000) background for clean additive blending. Commercial 32-bit pixel art, snappy high-contrast animation frames, evenly spaced rows with zero overlap and zero text:
- Row 1 (Double-Jump Somersault Air-Ring — 4 frames): Expanding horizontal glowing cyan magic rune shockwave circle bursting downward beneath boots as the knight front-flips in mid-air.
- Row 2 (Just Parry Golden Shield Burst — 4 frames): Crisp luminous cyan-and-gold hexagonal ward flash exploding into sharp diagonal spark rays on a timed fireball deflection.
- Row 3 (Slam Impact Stone Rubble & Dust — 4 frames): Heavy billowing grey-brown castle dust cloud and flying mossy stone shards erupting horizontally from a loud ground slam ("쿵!").
- Row 4 (Spinning Pixel Gold Coin — 4 frames): Crisp medieval embossed gold coin rotating 360 degrees with bright white specular glint.
- Row 5 (Boss Stun Orbiting Embers & Sparks — 4 frames): Bright twinkling 4-point golden dizzy stars and electric yellow break sparks for a stunned boss.
```

