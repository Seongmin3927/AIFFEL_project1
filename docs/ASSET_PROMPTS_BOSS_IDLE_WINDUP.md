# 스테이지 1 보스 3/4 좌측 대기 · 좌수/우수 구분 준비 모션 프롬프트 (Nano Banana 3)

현재 [renderer.js](file:///c:/Users/wblud/Desktop/아이펠%20게임%20만들기%20과제/src/renderer.js)에는 기존 13개 모션의 **왕관 폭·두개골 중심 좌표 1:1 비율 정규화(`poseMetrics`)**를 이미 적용해, 모션 전환 시 보스 크기가 들쭉날쭉하거나 머리가 좌우로 튀는 현상을 즉시 보정해 두었습니다.

여기에 더해 아래 4개 핵심 포즈를 **동일한 3/4 좌측 방향 + 동일한 두개골·왕관 스케일**로 완벽 통일해 교체하기 위한 `4×1` 전용 프롬프트입니다.
- **Col 1 (`far_idle`):** 정면을 보던 기존 대기를 다른 공격 모션과 동일한 **3/4 좌측 방향 부유 대기**로 교체
- **Col 2 (`near_idle`):** 근거리 교전 시 `left_windup`과 겹치지 않는 **전용 3/4 좌측 근접 대치 자세**
- **Col 3 (`left_windup`):** 몸을 낮추고 왼팔 해골 발톱을 하단 뒤로 확 젖힌 **하단 횡쓸기 전용 준비 모션**
- **Col 4 (`right_windup`):** 상체를 세우고 오른팔 해골 발톱을 왕관 위 상단 뒤로 치켜든 **상단 후려치기 전용 준비 모션** (Col 3와 실루엣이 180° 다르게 명확히 구분!)

---

## 1. Nano Banana 3 생성 방법

1. **참조 이미지 첨부 (필수):** [`assets/sprites/boss_stage_1.png`](../assets/sprites/boss_stage_1.png)
2. **비율 권장:** 가로형 `16:9` 또는 `21:9`
3. **저장 경로:** **`assets/raw/asset7.png`** 로 저장한 뒤 알려주시면, 크로마키·디스필·왕관 기준 픽셀 크기 정규화 후 `boss_stage_1.png`에 병합·적용해 드리겠습니다.

---

## 2. Nano Banana 3 복사용 프롬프트 (Copy-Paste)

```text
Using the attached 32-bit dark-medieval pixel-art crowned skull smoke-beast boss sprite sheet as the STRICT visual reference, generate a clean 4-column by 1-row (4x1 horizontal strip) 2D pixel-art IDLE & WINDUP MOTION PATCH SHEET of the EXACT SAME boss character.

STRICT IDENTITY, FACING ANGLE & SCALE LOCK (CRITICAL):
- Exact same boss character: bleached skull head with articulated jaw, corroded ancient tarnished gold crown with small blue gem on top, bony skeletal arms and clawed hands, dark indigo-black swirling smoke/miasma floating torso tapering to a shadowy tail, crisp 1px dark charcoal pixel outlines, 32-bit pixel shading.
- FACING DIRECTION (ALL 4 FRAMES): Body, smoke torso, golden crown, and skull head MUST ALL be angled cleanly in 3/4 profile facing to the LEFT toward the player (matching the 3/4 left-facing angle of the boss's attack frames — NEVER staring dead-straight front-on at the camera!).
- IDENTICAL SCALE LOCK (ALL 4 FRAMES): The skull head height and golden crown width MUST remain 100% IDENTICAL across all 4 frames in the row (same pixel scale, same baseline, zero zooming in or out between frames!).
- NO weapons/swords, NO slash arcs, NO text, NO numbers, NO grid lines, NO floor shadows.
- Solid flat pure chroma-key magenta background (#FF00FF) filling every empty pixel with generous empty space separating the 4 frames. NEVER use pink or magenta inside any glow or aura.

ROW 1 (4 FRAMES — 3/4 LEFT IDLE + CLOSE-COMBAT IDLE + UNMISTAKABLY DIFFERENT LEFT-LOW & RIGHT-HIGH WINDUPS):
- Col 1 (far_idle — 3/4 Left-Facing Menacing Floating Idle): Boss floating calmly in mid-air angled 3/4 to the LEFT (skull and crown turned slightly left watching the player, jaw slightly parted), both skeletal arms hanging relaxed yet menacingly curved slightly forward-down at its sides, dark-violet smoke body swirling smoothly to a pointed tail below.
- Col 2 (near_idle — 3/4 Left-Facing Aggressive Close-Combat Stance): Same 3/4 LEFT angle and exact skull/crown size, hunched slightly forward into a tense predator combat stance — both skeletal claws raised defensively near chest height with bony fingers curled ready to strike (clearly distinct from the calm Col 1 idle and distinct from the Col 3 & Col 4 windups!).
- Col 3 (left_windup — DISTINCT Low Left-Hand Windup): Boss crouched LOW toward the ground facing 3/4 LEFT, coiling its near/left skeletal arm and splayed claw FAR BACK AND LOW behind its lower smoky hip/waist (like pulling back for an explosive low floor-raking swipe!), skull lowered with fierce snarl, subtle warm amber-orange tension glint on the coiled low left claw tips (NO slash arc, NO pink glow).
- Col 4 (right_windup — DISTINCT High Right-Hand Windup, COMPLETELY OPPOSITE SILHOUETTE FROM COL 3): Boss rising TALL and UPRIGHT facing 3/4 LEFT, pulling its far/right skeletal arm HIGH UP AND BACK behind its golden crown (like cocking a high whip overhead for an upper horizontal sweep!) while its near/left arm drops lower out of the way, subtle icy-cyan tension glint on the high raised right claw tips (NO slash arc, NO pink glow).
```
