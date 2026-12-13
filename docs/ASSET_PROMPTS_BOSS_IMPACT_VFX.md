# 보스 타격 이펙트 & 주변 지형 파괴 VFX 에셋 프롬프트 (Nano Banana 3)

보스의 근접 베기·양손 땅 찍기 모션과 **1:1로 일치하는 타격 범위 이펙트** 및 **바닥 석재 파괴 연출**을 32비트 도트 아트 품질로 끌어올리기 위한 **2×2 (4종) 전용 VFX 패치 시트 프롬프트**입니다.

> 현재 코드([renderer.js](../src/renderer.js))에는 이미 1:1 동기화된 절차적(Canvas) 참격파·지진 충격파·바닥 균열이 즉시 작동하고 있으며, 아래 4종 도트 에셋 슬롯(`vfx_boss_slash_low`, `vfx_boss_slash_high`, `vfx_boss_slam_wave`, `vfx_ground_crack`)도 미리 연결되어 있습니다. 에셋을 생성해 넣어 주시면 즉시 32비트 픽셀 아트 VFX로 업그레이드됩니다.

---

## 1. 포함되는 4종 에셋 구성 (`2×2` 그리드)

| 위치 | 파일명 | 용도 및 시각 효과 |
| :---: | :--- | :--- |
| **1행 좌측** | `vfx_boss_slash_low.png` | **하단 횡쓸기 참격파:** 좌측으로 뻗어 나가는 저공 초승달 검기 + 바닥 돌을 긁으며 튀는 황금 스파크 (`LEFT_SWIPE`, `MID_MELEE_LOW`) |
| **1행 우측** | `vfx_boss_slash_high.png` | **상단 후려치기 참격파:** 좌측으로 휘두르는 날카로운 상단 보라·시안 풍압 초승달 참격파 (`RIGHT_SWEEP`, `MID_MELEE_HIGH`) |
| **2행 좌측** | `vfx_boss_slam_wave.png` | **양손 땅 찍기 지형 파괴 충격파:** 깨진 성벽 바닥 돌기둥이 좌측 선두로 치솟으며 쇄도하는 주황·황금 지진 충격파 (`BOTH_SLAM`) |
| **2행 우측** | `vfx_ground_crack.png` | **바닥 석재 균열 크레이터 데칼:** 이끼 낀 석재 바닥(`tile_stage1_ground.png`) 위에 겹쳐져 스크롤되는 부서진 돌 균열 + 붉은 잔광 + 잔돌 파편 |

---

## 2. Nano Banana 3 생성 방법

1. **참조 이미지 첨부 (권장):** 기존 **[`assets/bg/tile_stage1_ground.png`](../assets/bg/tile_stage1_ground.png)** 와 **[`assets/sprites/boss_stage_1.png`](../assets/sprites/boss_stage_1.png)** (또는 `assets/raw/game assets.png`)를 참조 이미지로 첨부하면 성벽 바닥 돌 질감과 보스 색감이 100% 일치합니다.
2. 아래 **영문 프롬프트 전체**를 복사해 `16:9` 가로 비율로 생성하세요.
3. 결과 이미지를 **`assets/raw/boss_vfx.png`** 로 저장하고 알려주시면 크로마키·디스필·자동 분할 후 `assets/vfx/`와 `src/renderer.js`에 바로 적용해 드립니다.

---

## 3. Nano Banana 3 복사용 프롬프트 (Copy-Paste)

```text
Using the attached 32-bit dark-medieval pixel art boss and mossy cobblestone floor tiles as the STRICT style and color reference, generate a clean 2-column by 2-row (2x2) 2D pixel-art BOSS COMBAT IMPACT & TERRAIN DESTRUCTION VFX sprite sheet.

STRICT STYLE & TECHNICAL RULES:
- 32-bit dark-fantasy side-scroller pixel art matching crisp 1px dark charcoal outlines, weathered grey-green mossy castle stonework, icy-cyan slash glow, and fiery amber-orange impact embers.
- ALL attack waves MUST face and travel to the LEFT (leading razor edge / tallest spike crest on the LEFT, trailing dissipating energy on the RIGHT).
- Solid flat pure chroma-key magenta background (#FF00FF) filling every empty pixel across the entire image.
- CRITICAL COLOR RULE: NEVER use magenta, hot pink, or purple-pink tones inside any glow or flame (use icy-cyan, white-gold, fiery amber-orange, deep indigo-blue, and dark charcoal grey stone so chroma-keying is 100% clean!).
- NO text, NO numbers, NO labels, NO borders, NO grid lines, NO characters or bosses — ONLY the 4 isolated VFX elements with generous empty #FF00FF space separating all 4 quadrants.

TOP-LEFT QUADRANT (vfx_boss_slash_low — Low Ground-Scraping Slash Wave):
- Wide horizontal low-profile crescent slash wave sweeping fast to the LEFT (aspect ratio ~3.5:1 wide and sleek).
- Razor-sharp glowing white-cyan leading crescent edge on the left tapering into icy-blue and warm amber trailing wind streaks on the right, with tiny crisp fiery sparks and tiny grey stone pebbles skimming along the flat bottom edge as if scraping cobblestones.

TOP-RIGHT QUADRANT (vfx_boss_slash_high — High Overhead Crescent Slash Wave):
- Wide curved horizontal-diagonal upper slash wave sweeping fast to the LEFT (aspect ratio ~3:1).
- Fierce electric icy-cyan and deep royal-indigo curved blade arc with bright white leading razor edge on the left and sharp wind-slash speed trails fading cleanly to the right (pure aerial slash, no rocks).

BOTTOM-LEFT QUADRANT (vfx_boss_slam_wave — Seismic Ground-Slam Terrain Shockwave):
- Explosive wide surging ground shockwave ripping to the LEFT across shattered stone terrain (aspect ratio ~2.2:1).
- Leading left crest bursts violently upward with jagged broken dark-grey castle cobblestone rock spikes, mossy stone chunks flying up, fiery amber-orange seismic energy cracks erupting from the flat bottom baseline, and crisp dusty grey pixel shock-rings trailing behind to the right.

BOTTOM-RIGHT QUADRANT (vfx_ground_crack — Shattered Cobblestone Floor Impact Crater Decal):
- Wide shallow side-scroller perspective shattered stone floor fissure decal (aspect ratio ~3.5:1, flat along the ground plane) designed to sit seamlessly on top of mossy medieval cobblestone tiles.
- Jagged dark charcoal fracture lines radiating across cracked weathered grey stone slabs, subtle glowing molten amber-orange ember glow deep inside the central fracture, and a few tiny scattered loose rock chips along the edge.
```
