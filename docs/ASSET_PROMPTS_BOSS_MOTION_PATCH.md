# 스테이지 보스 & 중간 보스 공격 모션 정밀 보강 프롬프트 (Nano Banana 3)

현재 게임 코드에는 **1) 중복 내장 세로/가로 검기 제거, 2) 바닥 찍기 준비 모션 대검 제거, 3) 소형(원형 마법진·반사 가능) vs 대형(입 화염구·반사 불가) 화염구 패턴 분리, 4) 중간 보스 하단 에너지탄 검끝 충전 & 근접 판정 1:1 정렬**이 모두 즉시 적용 완료되어 있습니다.

여기에 더해 **좌수/우수 각각의 타격 범위에 완벽히 어울리는 전용 자세, 손 원형 마법진 시전 자세, 무기 없는 양손 바닥 찍기 준비 자세, 대형 화염구 전용 도트 VFX, 중간 보스 상·하단 분리 검격 모션**을 100% 일관된 화풍으로 뽑기 위한 2개의 참조 고정 프롬프트입니다.

---

## 프롬프트 A: 스테이지 1 최종 보스 모션 & 대형 화염구 패치 (`4×2` 시트)

- **참조 이미지 첨부 (필수):** [`assets/sprites/boss_stage_1.png`](../assets/sprites/boss_stage_1.png)
- **비율 권장:** `16:9` 가로형
- **저장 경로:** **`assets/raw/asset5_boss.png`**

```text
Using the attached 32-bit dark-medieval pixel-art boss sprite sheet as the STRICT visual reference, generate a clean 4-column by 2-row (4x2) 2D pixel-art BOSS MOTION & VFX PATCH SHEET for the EXACT SAME crowned skull-head black-violet smoke beast boss.

STRICT IDENTITY & TECHNICAL LOCK (MUST MATCH REFERENCE 100%):
- Exact same boss character: bleached human-like skull head with articulated jaw, corroded ancient tarnished gold crown with small blue gem on top, skeletal bony arms/hands/claws, swirling dark indigo-black smoke/miasma floating torso tapering to a shadowy tail, crisp 1px dark charcoal pixel outlines, 32-bit pixel shading, facing LEFT.
- Solid flat pure chroma-key magenta background (#FF00FF) filling every empty pixel.
- CRITICAL VFX RULES:
  - DO NOT draw any cyan/blue slash arcs or curved wind trails on the Row 1 melee poses! (Game engine overlays separate high-res slash VFX cleanly — zero baked arcs!).
  - NEVER give the boss a sword, dagger, or weapon in ANY frame! This boss fights strictly with bare skeletal claws, jaws, and arcane fire!
  - NEVER use pink or magenta inside flames/magic circles (use pure white-gold, bright amber-orange, crimson-red, and dark charcoal so chroma-keying is 100% clean).
- NO text, NO numbers, NO labels, NO grid lines, NO borders. Generous empty #FF00FF space separating all 8 cells in 4 columns x 2 rows.

ROW 1 (4 FRAMES — DISTINCT LEFT-HAND LOW SWIPE & RIGHT-HAND HIGH SWEEP, ZERO BAKED SLASH ARCS):
- Row 1 Col 1 (left_windup — Low Swipe Windup): Boss crouching/leaning LOW near ground level, coiling its near/left skeletal arm and claw far BACK and LOW near its lower flank, bony fingers spread wide poised to rake the floor. NO slash arc.
- Row 1 Col 2 (left_strike — Low Ground-Level Claw Swipe): Boss lunging LOW and forward to the LEFT, extending its massive skeletal left claw straight out horizontally along LOW ground height (raking low across floor level), skull snarling aggressively forward-low. ZERO cyan/blue slash arc drawn!
- Row 1 Col 3 (right_windup — High Overhead Sweep Windup): Boss rising tall and upright, raising its right skeletal arm HIGH up and BACK above shoulder/crown height, claw poised high to whip across upper air. NO slash arc.
- Row 1 Col 4 (right_strike — High Upper-Level Horizontal Sweep): Boss upright and twisted to the LEFT, whipping its skeletal right arm straight across horizontally at UPPER head/shoulder height (clearly leaving open lower space below its torso so a sliding player fits underneath!). ZERO cyan/blue slash arc drawn!

ROW 2 (4 FRAMES — HAND MAGIC CIRCLE CAST + BARE-HAND SLAM WINDUP + GIANT FIREBALL VFX + MAGIC CIRCLE VFX):
- Row 2 Col 1 (fireball_small_cast — Hand Circular Magic Circle Cast): Boss floating upright facing LEFT with skull mouth CLOSED, extending its skeletal left palm forward to the LEFT with a glowing vertical circular fiery golden-orange arcane magic rune circle conjured right in front of its open palm (charging a small parryable fireball!).
- Row 2 Col 2 (slam_windup — Both Bare Fists Raised Overhead, ZERO SWORD!): Boss surging slightly upward in fury with BOTH bare bony skeletal fists/claws raised HIGH above its golden crown (ABSOLUTELY NO SWORD, NO DAGGER, NO WEAPON!), subtle crackling amber-orange impact energy glowing around both clenched skeletal fists right before smashing the ground!
- Row 2 Col 3 (vfx_fireball_big — Giant Un-Parryable Mouth Fireball Projectile ONLY, NO BOSS): Isolated massive raging pixel-art fireball flying to the LEFT, matching the exact huge blazing fireball held in the boss's mouth. Large fiery white-yellow molten core surrounded by churning amber-orange and crimson-red pixel flames on the left, tapering into a fierce thick flame tail and embers trailing to the right.
- Row 2 Col 4 (vfx_magic_circle — Standalone Arcane Fire Magic Circle ONLY, NO BOSS): Isolated crisp pixel-art circular magical summoning seal seen face-on (or slightly angled perspective), glowing white-gold inner 6-pointed star runes inside concentric fiery amber-orange arcane rings (no boss, no pink tones).
```

---

## 프롬프트 B: 스테이지 1 중간 보스(해골 기사) 모션 패치 (`4×1` 시트)

중간 보스 역시 기존 시트에서 `상단 베기`가 아래로 찍는 모션이었고 `하단 에너지탄`이 손 화염구 모션을 공유하던 문제를 완전히 해결하는 `4×1` 패치 프롬프트입니다.

- **참조 이미지 첨부 (필수):** [`assets/sprites/midboss_stage_1.png`](../assets/sprites/midboss_stage_1.png)
- **비율 권장:** `16:9` 또는 `21:9` 가로형
- **저장 경로:** **`assets/raw/asset6_midboss.png`**

```text
Using the attached 32-bit dark-medieval pixel-art skeleton knight mid-boss sprite sheet as the STRICT visual reference, generate a clean 4-column by 1-row (4x1 horizontal strip) 2D pixel-art ATTACK MOTION PATCH SHEET of the EXACT SAME undead skeleton knight.

STRICT IDENTITY & TECHNICAL LOCK (MUST MATCH REFERENCE 100%):
- Exact same undead skeleton knight: weathered skull face with dark eye sockets, dented dark iron-grey mossy medieval plate armor, tattered olive-brown waist tabard and dark cape, heavy steel medieval broadsword/greatsword with bronze crossguard, crisp 1px dark charcoal outlines, facing LEFT.
- Solid flat pure chroma-key magenta background (#FF00FF) filling every empty pixel.
- CRITICAL RULE: DO NOT draw any cyan/blue slash arcs or wind trails on the sword strikes! (Engine renders separate high-res slash VFX cleanly — zero duplicate arcs!).
- NO text, NO labels, NO grid lines, NO cast shadows. 4 equally spaced frames in ONE clean horizontal row.

ROW 1 (4 FRAMES — MATCHED LOW SWEEP, HIGH HORIZONTAL SWEEP, AND LOW DARK-BOLT CAST):
- Col 1 (mid_left_windup — Low Underhand Slash Windup): Knight bending knees low in a wide athletic stance, pulling the heavy steel broadsword BACK and LOW near his right hip poised for a low ground sweep.
- Col 2 (mid_left_strike — Low Horizontal Floor-Level Sword Slash): Knight lunging low forward to the LEFT, swinging the full steel broadsword horizontally straight out to the LEFT at LOW knee/shin height parallel to the floor (clean intact silver steel blade, ZERO blue/cyan slash arc!).
- Col 3 (mid_right_strike — High Horizontal Chest/Head-Level Sword Sweep): Knight standing tall lunging forward to the LEFT, swinging the full steel broadsword horizontally straight out to the LEFT at HIGH shoulder/head height parallel to the ground (NOT chopping downward to the floor! Clearly leaves lower space underneath for a sliding player! Clean intact steel blade, ZERO blue/cyan slash arc!).
- Col 4 (mid_low_bolt_cast — Low Ground Purple Energy Bolt Cast): Knight crouched low thrusting his steel broadsword tip forward-downward close to the ground on the LEFT, channeling a bright glowing deep-violet/indigo arcane energy orb right at the sword tip (visually distinct from his high orange hand-fireball!).
```

---

## 적용 방법
1. **스테이지 보스 패치** 이미지를 **`assets/raw/asset5_boss.png`** 로 저장
2. *(선택 또는 함께)* **중간 보스 패치** 이미지를 **`assets/raw/asset6_midboss.png`** 로 저장
3. 저장 후 **"에셋 넣었어, 적용해줘"**라고 알려주시면 크로마키·디스필·비율 통일 후 `boss_stage_1.png`, `midboss_stage_1.png`, `assets/vfx/`에 자동 병합·검증해 드리겠습니다!
