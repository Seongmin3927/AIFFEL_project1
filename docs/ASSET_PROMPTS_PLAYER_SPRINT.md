# 플레이어 고속 전력 질주(양손 검 베기 준비 자세) 프롬프트 (Nano Banana 3)

기존 [player.png](../assets/sprites/player.png)의 캐릭터 디자인(청록 후드·망토·강철 판금 갑옷·빛나는 시안 룬 대검)과 **100% 동일한 정체성·화풍**을 유지하면서, 느긋한 조깅/걷기 느낌을 완전히 없애고 **상체를 앞으로 강하게 숙인 채 양손으로 칼을 뒤로 빼고 전력 질주(베기 준비 자세)**하는 `4×1` 전용 달리기 스트립을 생성하기 위한 프롬프트입니다.

> 슬라이딩(5행 1~2열)과 공중 체공(5행 3~4열)은 이미 완벽히 적용되어 있으므로, **오직 달리기 4프레임(1행 `4×1`)만** 고해상도로 집중 생성하여 기존 `player.png`의 1행만 정밀 교체합니다.

---

## 1. Nano Banana 3 생성 방법

1. **참조 이미지 첨부 (필수):** Nano Banana 3 입력창에 **[`assets/sprites/player.png`](../assets/sprites/player.png)** (또는 `assets/raw/asset2.png`)를 이미지 첨부로 함께 올립니다.
2. 아래 **영문 프롬프트 전체**를 그대로 복사해 생성합니다. (가로형 비율 `16:9` 또는 `21:9` 권장)
3. 결과 이미지를 **`assets/raw/asset3.png`** 로 저장한 뒤 **"에셋 넣었어, 적용해줘"**라고 알려주시면, 크로마키·디스필·비율 통일 후 기존 `assets/sprites/player.png`의 **1행 달리기 모션만** 깔끔하게 교체·적용합니다.

---

## 2. Nano Banana 3 복사용 프롬프트 (Copy-Paste)

```text
Using the attached pixel-art knight sprite sheet as the STRICT visual reference, generate a clean 4-column by 1-row (4x1 horizontal strip) 2D pixel-art SPRINT / FULL-SPEED DASH animation sheet of the EXACT SAME hooded medieval wandering rune knight character.

STRICT IDENTITY & STYLE LOCK (MUST MATCH REFERENCE 100%):
- Exact same character design: compact heroic 32-bit dark-fantasy side-scroller pixel art, exact same tattered dark teal-blue hood and cloak, shadowed face with pale glowing eyes under the hood, weathered steel plate armor, shoulder pauldrons, layered steel hip faulds, brown leather belt, armored greaves/boots, and glowing cyan rune-etched broadsword.
- Exact same crisp 1px dark charcoal pixel outlines, 32-bit pixel shading, and strict side-profile orientation facing RIGHT.
- Solid flat pure chroma-key magenta background (#FF00FF) filling every empty pixel.
- NO text, NO numbers, NO labels, NO grid lines, NO cast floor shadows, NO dust clouds, NO pink/magenta glow inside VFX.
- Place 4 equally spaced sprites in ONE horizontal row (4x1) with generous empty #FF00FF space between each frame, all at the exact same pixel scale and baseline.

UPPER BODY POSE — AGGRESSIVE FORWARD SPRINT & TWO-HANDED SLASH-READY STANCE (NOT WALKING OR JOGGING!):
- The knight is sprinting at FULL SPEED like an anime/arcade action-runner swordsman (e.g. Dead Cells / Ninja Gaiden / classic action platformer dash).
- TORSO LEAN: Upper body leaned sharply FORWARD (~28 to 35 degrees forward pitch), hooded head tucked low and thrust forward with intense focus.
- TWO-HANDED SWORD READY STANCE (CRITICAL): BOTH gauntleted hands grip the hilt of the glowing cyan rune broadsword together low near the rear hip/waist, holding the blade swept DIAGONALLY BACKWARD behind the knight's body (coiled and ready to unleash an instant forward slash — NEVER pointing the sword casually forward!).
- CLOAK: The tattered dark-teal cloak streams nearly HORIZONTAL straight backward behind the shoulders from high-speed wind drag, fluttering slightly across the 4 frames.
- Keep the upper torso angle, hooded head, and two-handed rear-swept sword position rock-steady with only a subtle 2px athletic sprint bob across all 4 frames.

LOWER BODY — WIDE HIGH-SPEED ALTERNATING SPRINT CYCLE (4 FRAMES, CLEAR LEFT/RIGHT ALTERNATION, ZERO LIMPING):
Use unmistakable value contrast between the BRIGHTER steel near-side leg and DARKER shadowed steel far-side leg so left/right alternation looks explosive and fast at 60fps:
- Frame 1 (Col 1 — Right-Leg Full Drive / Contact): Bright near-side right leg lunged sharply forward with knee bent ready to strike ground, dark far-side left leg stretched far backward pushing off high off the ground (wide athletic sprint scissor!).
- Frame 2 (Col 2 — Low Compression / Passing A): Bright near-side right foot planted firmly beneath the leaning torso pushing hard, dark far-side left knee whipping rapidly forward tucked high under the waist (body dips 2px lower).
- Frame 3 (Col 3 — Left-Leg Full Drive / Contact — exact mirror stride of Frame 1): Dark far-side left leg lunged sharply forward reaching ahead, bright near-side right leg kicked far backward high behind the body (wide athletic sprint scissor!).
- Frame 4 (Col 4 — Low Compression / Passing B — exact mirror of Frame 2): Dark far-side left foot planted firmly beneath the leaning torso pushing hard, bright near-side right knee whipping rapidly forward tucked high under the waist (body dips 2px lower).
```

---

## 3. 검수 체크리스트 (생성 후 확인 포인트)
1. **전방 숙임 각도:** 상체가 서서 걷는 느낌이 아니라 **앞으로 30° 가까이 기울어져 질주하는 역동적 실루엣**인가?
2. **양손 검 파지:** 검을 앞으로 내밀지 않고 **두 손으로 손잡이를 쥐어 허리 뒤쪽으로 비스듬히 빼 둔 베기 준비 자세**인가?
3. **좌우 다리 교차:** 1번 프레임(밝은 다리 앞)과 3번 프레임(어두운 다리 앞)의 보폭이 넓고 확실히 반대 다리로 교차하는가?
4. **배경색 & 깔끔함:** 빈 영역 전체가 균일한 `#FF00FF` 마젠타 단색이며 글자·격자선이 없는가?
