/**
 * 2D 도트(픽셀 아트) 에셋 완전 연동형 Canvas 2D 렌더러
 *
 * - 상대 경로(./assets/...) 규격으로 GitHub Pages 하위 경로 배포 100% 호환
 * - imageSmoothingEnabled = false로 고해상도/모바일에서도 선명한 픽셀 유지
 * - 각 이미지가 로드되기 전이나 미등록 상태에서는 도형 폴백 렌더러로 안전 표시
 */

export const SPRITE_MANIFEST = {
  // 1. Stage 1 배경 (3단 패럴랙스) & 바닥 타일
  bg_stage1_far:      { src: "./assets/bg/bg_stage1_far.png" },
  bg_stage1_mid:      { src: "./assets/bg/bg_stage1_mid.png" },
  tile_stage1_ground: { src: "./assets/bg/tile_stage1_ground.png" },

  // 2. 플레이어 방랑 룬 기사 (384×480, 4×5 셀 = 96×96 — 고속 전력 질주 · 축구 태클 슬라이딩 · 공중 체공 포함)
  player: {
    src: "./assets/sprites/player.png?v=3",
    frameW: 96,
    frameH: 96,
    fps: 13,
    hasCustomSlideSprite: true,
    frames: {
      idle:        [[3, 3]],
      run:         [[0, 0], [0, 1], [0, 2], [0, 3]],
      jump:        [[1, 0]],
      double_jump: [[1, 1], [1, 2]],
      glide:       [[4, 2], [4, 3]],
      fall:        [[1, 0]],
      duck:        [[4, 0], [4, 1]],
      attack:      [[2, 0], [2, 1], [2, 2], [2, 3]],
      ultimate:    [[3, 0], [3, 1], [3, 2], [3, 3]]
    }
  },

  // 3. Stage 1 장애물 7종 (단일 이미지)
  obs_ground_low:      { src: "./assets/sprites/obs_ground_low.png" },
  obs_ground_high:     { src: "./assets/sprites/obs_ground_high.png" },
  obs_ground_wide:     { src: "./assets/sprites/obs_ground_wide.png" },
  obs_air_high:        { src: "./assets/sprites/obs_air_high.png" },
  obs_air_mid:         { src: "./assets/sprites/obs_air_mid.png" },
  obs_air_drop:        { src: "./assets/sprites/obs_air_drop.png" },
  obs_ground_pop_low:  { src: "./assets/sprites/obs_ground_pop_low.png" },
  obs_ground_pop_high: { src: "./assets/sprites/obs_ground_pop_high.png" },

  // 4. 일반 몬스터 4종 + 희귀 불꽃 마법사 (왼쪽 방향 통일)
  monster_ground: {
    src: "./assets/sprites/monster_ground.png",
    frameW: 84,
    frameH: 84,
    fps: 8,
    frames: { run: [[0, 0], [0, 1]], hit: [[0, 2]] }
  },
  monster_air: {
    src: "./assets/sprites/monster_air.png",
    frameW: 92,
    frameH: 76,
    fps: 10,
    frames: { run: [[0, 0], [0, 1]], hit: [[0, 2]] }
  },
  monster_bobber: {
    src: "./assets/sprites/monster_bobber.png",
    frameW: 76,
    frameH: 76,
    fps: 8,
    frames: { run: [[0, 0], [0, 1], [0, 2]], hit: [[0, 2]] }
  },
  monster_armored: {
    src: "./assets/sprites/monster_armored.png",
    frameW: 88,
    frameH: 88,
    fps: 6,
    frames: { run: [[0, 0]], hit: [[0, 0]] }
  },
  monster_flame: {
    src: "./assets/sprites/monster_flame.png",
    frameW: 96,
    frameH: 88,
    fps: 7,
    frames: { run: [[0, 0]], charge: [[0, 1]], cast: [[0, 2]], hit: [[0, 1]] }
  },

  // 5. Stage 1 중간 보스 — 해골 기사 (608×544, 4×4 셀 = 152×136 — 상/하단 분리 검격 · 검끝 보라 에너지탄 포함)
  midboss_stage_1: {
    src: "./assets/sprites/midboss_stage_1.png?v=3",
    frameW: 152,
    frameH: 136,
    fps: 8,
    hasCustomLowBoltSprite: true,
    poseMetrics: {
      far_idle:      { scale: 1.00, ox: 0 },
      fireball_cast: { scale: 1.04, ox: -8 },
      low_bolt_cast: { scale: 1.08, ox: -6 },
      dash_in:       { scale: 1.04, ox: 0 },
      dash_out:      { scale: 1.00, ox: 0 },
      near_idle:     { scale: 1.00, ox: 0 },
      left_windup:   { scale: 1.08, ox: 6 },
      left_strike:   { scale: 1.08, ox: -6 },
      right_windup:  { scale: 1.00, ox: 2 },
      right_strike:  { scale: 1.09, ox: -8 },
      slam_windup:   { scale: 1.00, ox: 2 },
      slam_strike:   { scale: 1.09, ox: -8 },
      hit:           { scale: 1.00, ox: 0 }
    },
    frames: {
      far_idle:      [[0, 0]],
      fireball_cast: [[0, 1]],
      low_bolt_cast: [[3, 1]],
      dash_in:       [[0, 2]],
      dash_out:      [[0, 3]],
      near_idle:     [[1, 0]],
      left_windup:   [[3, 0]],
      left_strike:   [[1, 1]],
      right_windup:  [[1, 2]],
      right_strike:  [[1, 3]],
      slam_windup:   [[1, 2]],
      slam_strike:   [[1, 3]],
      hit:           [[2, 2]]
    }
  },

  // 6. Stage 1 최종 보스 — 부식된 황금 왕관 해골·연기 마수 (736×624, 4×4 셀 = 184×156 — 3/4 좌측 대기 · 좌/우수 준비 구분 · 순수 포효 시전 · 전 모션 크기 통일)
  boss_stage_1: {
    src: "./assets/sprites/boss_stage_1.png?v=5",
    frameW: 184,
    frameH: 156,
    fps: 7,
    hasCustomMagicCastSprite: true,
    poseMetrics: {
      far_idle:            { scale: 1.06, ox: 20 },
      fireball_cast:       { scale: 1.02, ox: -16 },
      fireball_small_cast: { scale: 1.02, ox: -16 },
      fireball_big_cast:   { scale: 1.04, ox: 27 },
      laser_charge:        { scale: 1.04, ox: -16 },
      laser_fire:          { scale: 0.96, ox: -12 },
      dash_in:             { scale: 1.06, ox: 18 },
      dash_out:            { scale: 1.06, ox: 20 },
      near_idle:           { scale: 1.06, ox: 18 },
      left_windup:         { scale: 1.06, ox: 28 },
      left_strike:         { scale: 1.02, ox: 14 },
      right_windup:        { scale: 1.06, ox: 19 },
      right_strike:        { scale: 1.02, ox: -6 },
      slam_windup:         { scale: 1.13, ox: 4 },
      slam_strike:         { scale: 0.96, ox: 16 },
      stunned:             { scale: 1.08, ox: 8 },
      hit:                 { scale: 0.89, ox: 6 }
    },
    frames: {
      far_idle:            [[0, 0]],
      fireball_cast:       [[3, 0]],
      fireball_small_cast: [[3, 0]],
      fireball_big_cast:   [[0, 1]],
      laser_charge:        [[0, 2]],
      laser_fire:          [[0, 3]],
      dash_in:             [[3, 1]],
      dash_out:            [[0, 0]],
      near_idle:           [[3, 1]],
      left_windup:         [[1, 0]],
      left_strike:         [[1, 1]],
      right_windup:        [[1, 2]],
      right_strike:        [[1, 3]],
      slam_windup:         [[2, 0]],
      slam_strike:         [[2, 1]],
      stunned:             [[2, 2]],
      hit:                 [[2, 3]]
    }
  },

  // 7. 전투 VFX & 투사체 (+ 보스 타격/지형 파괴/대형 화염구/마법진 VFX)
  vfx_ult_wave:        { src: "./assets/vfx/vfx_ult_wave.png" },
  vfx_fireball:        { src: "./assets/vfx/vfx_fireball.png" },
  vfx_fireball_big:    { src: "./assets/vfx/vfx_fireball_big.png?v=2" },
  vfx_magic_circle:    { src: "./assets/vfx/vfx_magic_circle.png" },
  vfx_parry_orb:       { src: "./assets/vfx/vfx_parry_orb.png" },
  vfx_low_bolt:        { src: "./assets/vfx/vfx_low_bolt.png" },
  vfx_laser_beam:      { src: "./assets/vfx/vfx_laser_beam.png" },
  vfx_air_ring:        { src: "./assets/vfx/vfx_air_ring.png" },
  vfx_boss_slash_low:  { src: "./assets/vfx/vfx_boss_slash_low.png" },
  vfx_boss_slash_high: { src: "./assets/vfx/vfx_boss_slash_high.png" },
  vfx_boss_slam_wave:  { src: "./assets/vfx/vfx_boss_slam_wave.png" },
  vfx_ground_crack:    { src: "./assets/vfx/vfx_ground_crack.png" }
};

const ZONE_THEMES = [
  { name: "ZONE 1 · ANCIENT FOREST CASTLE", skyTop: "#071316", skyBottom: "#142c28", grid: "#1e3a34", line: "#4ade80", tint: null },
  { name: "ZONE 2 · EMBER FOUNDRY",         skyTop: "#13070b", skyBottom: "#2a1215", grid: "#3f1d24", line: "#fb923c", tint: "rgba(154, 52, 18, 0.24)" },
  { name: "ZONE 3 · VIOLET ABYSS",          skyTop: "#090418", skyBottom: "#1e103d", grid: "#311b5e", line: "#c084fc", tint: "rgba(88, 28, 135, 0.28)" },
  { name: "ZONE 4 · CRIMSON CITADEL",       skyTop: "#140409", skyBottom: "#300a14", grid: "#4c1424", line: "#fb7185", tint: "rgba(159, 18, 57, 0.28)" }
];

export function getWeaponVisualTier(level) {
  if (level >= 12) return { index: 3, name: "OVERDRIVE", blade: "#f472b6", glow: "#fde047", trail: "rgba(244, 114, 182, 0.45)" };
  if (level >= 8)  return { index: 2, name: "CRIMSON",   blade: "#fb7185", glow: "#c084fc", trail: "rgba(251, 113, 133, 0.42)" };
  if (level >= 5)  return { index: 1, name: "RADIANT",   blade: "#facc15", glow: "#fb923c", trail: "rgba(250, 204, 21, 0.38)" };
  return { index: 0, name: "STEEL", blade: "#38bdf8", glow: "#7dd3fc", trail: "rgba(56, 189, 248, 0.32)" };
}

function resolveAssetUrl(src) {
  if (!src) return src;
  if (src.startsWith("./")) {
    return new URL("../" + src.slice(2), import.meta.url).href;
  }
  return src;
}

export function createRenderer({ ctx, logicalW, logicalH, groundY }) {
  const spriteCache = new Map();

  function preloadSprites() {
    for (const [key, def] of Object.entries(SPRITE_MANIFEST)) {
      if (!def || !def.src) continue;
      const img = new Image();
      img.src = resolveAssetUrl(def.src);
      spriteCache.set(key, { img, def, loaded: false });
      img.onload = () => {
        const entry = spriteCache.get(key);
        if (entry) entry.loaded = true;
      };
    }
  }
  preloadSprites();

  function getLoadedAsset(key) {
    // Stage 2+ 보스도 아직 전용 시트가 없으면 Stage 1 보스 시트를 기본 에셋으로 활용
    let entry = spriteCache.get(key);
    if (!entry && key && key.startsWith("boss_stage_")) entry = spriteCache.get("boss_stage_1");
    if (!entry && key && key.startsWith("midboss_stage_")) entry = spriteCache.get("midboss_stage_1");
    return entry && entry.loaded ? entry : null;
  }

  /**
   * 스프라이트 시트의 특정 상태(animState) 프레임 1장을 픽셀 퍼펙트로 렌더링
   */
  function drawSheetCell(entry, animState, animTime, drawX, drawY, drawW, drawH, frameOverride = null) {
    const { img, def } = entry;
    const seq = (def.frames && def.frames[animState]) || (def.frames && Object.values(def.frames)[0]) || [[0, 0]];
    const idx = frameOverride !== null
      ? Math.max(0, Math.min(seq.length - 1, frameOverride))
      : Math.floor(Math.max(0, animTime) * (def.fps || 8)) % seq.length;
    const [row, col] = seq[idx];

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      img,
      col * def.frameW,
      row * def.frameH,
      def.frameW,
      def.frameH,
      Math.round(drawX),
      Math.round(drawY),
      Math.round(drawW),
      Math.round(drawH)
    );
    ctx.restore();
  }

  function drawTiledLayer(img, scrollPx, y, drawH, overlap = 0) {
    const aspect = img.width / Math.max(1, img.height);
    const tileW = Math.max(32, Math.round(drawH * aspect));
    const offset = ((scrollPx % tileW) + tileW) % tileW;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let x = -offset; x < logicalW + tileW; x += tileW - overlap) {
      ctx.drawImage(img, Math.floor(x), Math.floor(y), tileW, Math.ceil(drawH));
    }
    ctx.restore();
  }

  function drawBackground(state) {
    const theme = ZONE_THEMES[state.zoneIndex % ZONE_THEMES.length];

    // 1. 원경 배경 (숲속 부식 고성 내부)
    const farAsset = getLoadedAsset("bg_stage1_far");
    if (farAsset) {
      drawTiledLayer(farAsset.img, state.bgScroll * 0.16, 0, groundY + 4, 2);
      // 전경 캐릭터·장애물 가독성을 위한 은은한 대기 명암 보정
      ctx.fillStyle = "rgba(4, 10, 18, 0.34)";
      ctx.fillRect(0, 0, logicalW, groundY);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, theme.skyTop);
      sky.addColorStop(1, theme.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, logicalW, groundY);
    }

    // 2. 중경 패럴랙스 (이끼 낀 석조 아치 기둥 & 횃불)
    const midAsset = getLoadedAsset("bg_stage1_mid");
    if (midAsset) {
      drawTiledLayer(midAsset.img, state.bgScroll * 0.42, 0, groundY + 2, 0);
    }

    // 구역별 분위기 틴트 (Zone 2 화염, Zone 3 심연, Zone 4 진홍)
    if (theme.tint) {
      ctx.fillStyle = theme.tint;
      ctx.fillRect(0, 0, logicalW, groundY);
    }

    // 보스 경고/전투 시 배경 긴장감 틴트
    if (state.phase === "BOSS_WARNING" || state.phase === "BOSS_FIGHT") {
      const pulse = 0.09 + Math.sin(state.elapsed * 8) * 0.04;
      ctx.fillStyle = `rgba(225, 29, 72, ${pulse.toFixed(3)})`;
      ctx.fillRect(0, 0, logicalW, groundY);
    }

    // 3. 바닥 타일셋 (부식된 이끼 석판 바닥)
    const groundAsset = getLoadedAsset("tile_stage1_ground");
    if (groundAsset) {
      drawTiledLayer(groundAsset.img, state.bgScroll, groundY - 6, logicalH - groundY + 10, 2);
      // 하단 HUD 가독성용 하단 그라데이션 음영
      const hudShade = ctx.createLinearGradient(0, groundY + 8, 0, logicalH);
      hudShade.addColorStop(0, "rgba(2, 6, 23, 0.18)");
      hudShade.addColorStop(1, "rgba(2, 6, 23, 0.78)");
      ctx.fillStyle = hudShade;
      ctx.fillRect(0, groundY + 6, logicalW, logicalH - groundY - 6);
    } else {
      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, groundY, logicalW, logicalH - groundY);
      ctx.strokeStyle = state.phase === "BOSS_FIGHT" ? "#f43f5e" : theme.line;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(logicalW, groundY);
      ctx.stroke();
    }

    // 구역 라벨
    ctx.fillStyle = "rgba(226, 232, 240, 0.8)";
    ctx.font = "bold 11px monospace";
    ctx.fillText(theme.name, 14, 22);
  }

  function drawObstacles(obstacles, showDebug, getObstacleHitbox) {
    for (const o of obstacles) {
      ctx.save();

      // 1) 진자 처형 도끼 (AIR_MID): 천장 피벗에서 역포물선 호로 앞뒤 스윙
      if (o.type === "AIR_MID") {
        const pivotX = o.anchorX != null ? o.anchorX : (o.x + o.w / 2);
        const pivotY = o.pivotY || 0;
        const ropeLen = o.ropeLen || Math.max(40, (o.y + o.h / 2) - pivotY);
        const ampRad = o.swingAmpRad || 0;
        const angle = o.swingAngle || 0;

        // 스윙 궤적 점선 호
        if (ampRad > 0.01) {
          ctx.save();
          ctx.strokeStyle = "rgba(226, 232, 240, 0.25)";
          ctx.setLineDash([4, 5]);
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(pivotX, pivotY, ropeLen, Math.PI / 2 - ampRad, Math.PI / 2 + ampRad);
          ctx.stroke();
          ctx.restore();
        }

        const axeAsset = getLoadedAsset("obs_air_mid");
        if (axeAsset) {
          ctx.save();
          ctx.translate(pivotX, pivotY);
          ctx.rotate(-angle);
          const drawH = ropeLen + o.h * 0.65;
          const drawW = Math.round(drawH * (axeAsset.img.width / axeAsset.img.height));
          if (o.collided) ctx.globalAlpha = 0.55;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(axeAsset.img, Math.round(-drawW / 2), 0, drawW, Math.round(drawH));
          ctx.restore();
        } else {
          const cx = o.x + o.w / 2;
          const cy = o.y + o.h / 2;
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(pivotX, 6);
          ctx.lineTo(cx, cy);
          ctx.stroke();
          ctx.translate(cx, cy);
          ctx.rotate(-angle);
          ctx.fillStyle = o.collided ? "#64748b" : o.color;
          ctx.fillRect(-o.w / 2, -o.h / 2, o.w, o.h);
        }

        ctx.restore();
        if (showDebug) {
          const hb = getObstacleHitbox(o);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
        }
        continue;
      }

      // 2) 쿵! 낙하 함정 (AIR_DROP)
      if (o.type === "AIR_DROP") {
        const isWarn = o.dropState === "WARNING";
        const isFall = o.dropState === "FALLING";
        const isLocked = o.dropState === "LOCKED";
        const jitterX = isWarn ? Math.sin((o.dropTimer || 0) * 95) * 3.5 : 0;
        const drawX = o.x + jitterX;

        if (!isLocked && o.targetY != null) {
          ctx.save();
          ctx.strokeStyle = isWarn || isFall ? "rgba(250, 204, 21, 0.72)" : "rgba(244, 114, 182, 0.28)";
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = isWarn || isFall ? 1.8 : 1.2;
          ctx.strokeRect(o.x + 2, o.targetY, o.w - 4, o.h);
          ctx.restore();
        }

        // 천장 철제 체인
        ctx.strokeStyle = isWarn ? "#fde047" : (isLocked ? "#fb7185" : "#94a3b8");
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(drawX + o.w * 0.5, 0);
        ctx.lineTo(drawX + o.w * 0.5, Math.max(0, o.y + 4));
        ctx.stroke();

        const dropAsset = getLoadedAsset("obs_air_drop");
        if (dropAsset) {
          if (o.collided) ctx.globalAlpha = 0.55;
          if (isWarn || (o.impactFlashTimer || 0) > 0) {
            ctx.shadowColor = "#fde047";
            ctx.shadowBlur = 16;
          }
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(dropAsset.img, Math.round(drawX - 4), Math.round(o.y - 4), Math.round(o.w + 8), Math.round(o.h + 8));
        } else {
          ctx.fillStyle = o.collided ? "#64748b" : o.color;
          ctx.fillRect(drawX, o.y, o.w, o.h);
        }

        if ((o.impactFlashTimer || 0) > 0) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(drawX - 10, o.y + o.h + 2);
          ctx.lineTo(drawX + o.w + 10, o.y + o.h + 2);
          ctx.stroke();
        }

        ctx.restore();
        if (showDebug) {
          const hb = getObstacleHitbox(o);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
        }
        continue;
      }

      // 3) 쿵! 솟음 기둥 (GROUND_POP)
      if (o.type === "GROUND_POP") {
        const isWarn = o.popState === "WARNING";
        const isRise = o.popState === "RISING";
        const isLocked = o.popState === "LOCKED";
        const jitterX = isWarn ? Math.sin((o.popTimer || 0) * 95) * 3.5 : 0;
        const drawX = o.x + jitterX;

        if (!isLocked && o.endH != null) {
          ctx.save();
          ctx.strokeStyle = isWarn || isRise ? "rgba(250, 204, 21, 0.72)" : "rgba(250, 204, 21, 0.25)";
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = isWarn || isRise ? 1.8 : 1.2;
          ctx.strokeRect(o.x + 2, groundY - o.endH, o.w - 4, o.endH);
          ctx.restore();
        }

        const popAsset = getLoadedAsset((isRise || isLocked) ? "obs_ground_pop_high" : "obs_ground_pop_low");
        if (popAsset) {
          if (o.collided) ctx.globalAlpha = 0.55;
          if (isWarn || (o.impactFlashTimer || 0) > 0) {
            ctx.shadowColor = "#fde047";
            ctx.shadowBlur = 16;
          }
          ctx.imageSmoothingEnabled = false;
          if (isRise || isLocked) {
            // 솟아오르는 높이에 맞춰 바닥에서 자연스럽게 솟음 연출
            const ratio = Math.min(1, o.h / Math.max(1, o.endH));
            const srcH = Math.max(1, Math.round(popAsset.img.height * ratio));
            ctx.drawImage(
              popAsset.img,
              0, 0, popAsset.img.width, srcH,
              Math.round(drawX - 4), Math.round(o.y - 2), Math.round(o.w + 8), Math.round(o.h + 4)
            );
          } else {
            ctx.drawImage(popAsset.img, Math.round(drawX - 4), Math.round(o.y - 2), Math.round(o.w + 8), Math.round(o.h + 4));
          }
        } else {
          ctx.fillStyle = o.collided ? "#64748b" : o.color;
          ctx.fillRect(drawX, o.y, o.w, o.h);
        }

        if ((o.impactFlashTimer || 0) > 0) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(drawX - 10, o.y - 2);
          ctx.lineTo(drawX + o.w + 10, o.y - 2);
          ctx.stroke();
        }

        ctx.restore();
        if (showDebug) {
          const hb = getObstacleHitbox(o);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
        }
        continue;
      }

      // 4) 일반 장애물 4종 (GROUND_LOW, GROUND_HIGH, GROUND_WIDE, AIR_HIGH)
      const assetKey = o.spriteKey || "obs_ground_low";
      const asset = getLoadedAsset(assetKey);
      if (asset) {
        if (o.collided) ctx.globalAlpha = 0.55;
        ctx.imageSmoothingEnabled = false;
        if (o.type === "AIR_HIGH") {
          // 샹들리에는 천장까지 체인이 닿도록 상단 여백 포함 배치
          const drawH = o.y + o.h;
          const drawW = Math.max(o.w + 14, Math.round(drawH * (asset.img.width / asset.img.height)));
          ctx.drawImage(asset.img, Math.round(o.x + o.w / 2 - drawW / 2), 0, drawW, Math.round(drawH + 4));
        } else {
          const padX = o.type === "GROUND_LOW" ? 10 : 6;
          ctx.drawImage(asset.img, Math.round(o.x - padX), Math.round(o.y - 4), Math.round(o.w + padX * 2), Math.round(o.h + 6));
        }
      } else {
        ctx.fillStyle = o.collided ? "#64748b" : o.color;
        ctx.fillRect(o.x, o.y, o.w, o.h);
      }

      ctx.restore();

      if (showDebug) {
        const hb = getObstacleHitbox(o);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
      }
    }
  }

  function drawMonsters(monsters, showDebug, getMonsterHitbox) {
    for (const m of monsters) {
      // 희귀 불꽃 발사 지상/중갑 개체는 화염 해골 마법사 스프라이트 사용!
      const useFlameSprite = m.canShootFire && (m.kind === "MONSTER_GROUND" || m.kind === "MONSTER_ARMORED");
      const spriteKey = useFlameSprite ? "monster_flame" : m.spriteKey;
      const asset = getLoadedAsset(spriteKey);

      const animState = m.hitFlashTimer > 0
        ? "hit"
        : (useFlameSprite && m.fireState === "CHARGING" ? "charge" : (useFlameSprite && m.fireState === "FIRED" ? "cast" : "run"));

      const bob = m.kind === "MONSTER_AIR" ? Math.sin(m.animTime * 11) * 4 : 0;
      const drawYBase = m.y + bob;

      if (asset) {
        ctx.save();
        if (m.canShootFire) {
          ctx.shadowColor = "#fb923c";
          ctx.shadowBlur = m.fireState === "CHARGING" ? 18 : 10;
        }
        if (m.hitFlashTimer > 0) {
          ctx.filter = "brightness(2.3)";
        }

        const scaleW = m.kind === "MONSTER_ARMORED" ? m.w + 26 : (m.kind === "MONSTER_AIR" ? m.w + 24 : m.w + 22);
        const scaleH = Math.round(scaleW * (asset.def.frameH / asset.def.frameW));
        const dx = m.x + m.w / 2 - scaleW / 2;
        const dy = (m.kind === "MONSTER_AIR" || m.kind === "MONSTER_BOBBER")
          ? (drawYBase + m.h / 2 - scaleH / 2)
          : (m.y + m.h - scaleH + 3);

        drawSheetCell(asset, animState, m.animTime, dx, dy, scaleW, scaleH);
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = m.hitFlashTimer > 0 ? "#ffffff" : m.color;
        ctx.fillRect(m.x, drawYBase, m.w, m.h);
        ctx.restore();
      }

      // 불꽃 충전 구체 예고 (모든 불꽃 개체 공통 가독성 강화)
      if (m.fireState === "CHARGING") {
        const chargeRatio = Math.max(0, 1 - (m.fireTimer / (m.fireWarnSec || 0.42)));
        const r = 5 + chargeRatio * 9;
        const ox = m.x - 6;
        const oy = drawYBase + m.h * 0.46;
        ctx.save();
        ctx.fillStyle = "rgba(249, 115, 22, 0.45)";
        ctx.beginPath();
        ctx.arc(ox, oy, r * 1.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(ox, oy, r * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 체력 바 (체력이 깎였거나 중갑 몬스터일 때 표시)
      if (m.hp < m.maxHp || m.kind === "MONSTER_ARMORED") {
        const ratio = Math.max(0, m.hp / m.maxHp);
        ctx.fillStyle = "rgba(2, 6, 23, 0.85)";
        ctx.fillRect(m.x, drawYBase - 14, m.w, 6);
        ctx.fillStyle = "#f43f5e";
        ctx.fillRect(m.x + 1, drawYBase - 13, (m.w - 2) * ratio, 4);
      }

      if (showDebug) {
        const hb = getMonsterHitbox(m);
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
      }
    }
  }

  function drawGroundImpacts(groundImpacts = []) {
    if (!groundImpacts || groundImpacts.length === 0) return;
    const crackAsset = getLoadedAsset("vfx_ground_crack");
    for (const gi of groundImpacts) {
      const ratio = Math.max(0, Math.min(1, gi.life / Math.max(0.1, gi.maxLife)));
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.45);
      if (gi.kind === "CRACK") {
        if (crackAsset) {
          const ch = Math.max(26, Math.min(40, Math.round(gi.w * (crackAsset.img.height / crackAsset.img.width))));
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(crackAsset.img, Math.round(gi.x - 10), Math.round(groundY - ch * 0.42), Math.round(gi.w + 20), ch);
        } else {
          // 부서진 석재 균열 + 틈새 붉은 잔광 (타일 바닥과 자연스럽게 밀착)
          const cx = gi.x + gi.w * 0.5;
          ctx.fillStyle = "rgba(10, 12, 20, 0.72)";
          ctx.beginPath();
          ctx.ellipse(cx, groundY + 4, gi.w * 0.46, 7, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#090d16";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(gi.x + 6, groundY + 2);
          ctx.lineTo(gi.x + gi.w * 0.32, groundY + 8);
          ctx.lineTo(gi.x + gi.w * 0.52, groundY + 1);
          ctx.lineTo(gi.x + gi.w * 0.76, groundY + 9);
          ctx.lineTo(gi.x + gi.w - 6, groundY + 3);
          ctx.stroke();

          ctx.strokeStyle = `rgba(251, 146, 60, ${(0.75 * ratio).toFixed(2)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(gi.x + 10, groundY + 3);
          ctx.lineTo(gi.x + gi.w * 0.32, groundY + 7);
          ctx.lineTo(gi.x + gi.w * 0.52, groundY + 2);
          ctx.lineTo(gi.x + gi.w * 0.74, groundY + 8);
          ctx.stroke();
        }
      } else if (gi.kind === "SCORCH") {
        const g = ctx.createLinearGradient(gi.x, groundY, gi.x + gi.w, groundY);
        g.addColorStop(0, "rgba(244, 63, 94, 0)");
        g.addColorStop(0.5, `rgba(251, 113, 133, ${(0.62 * ratio).toFixed(2)})`);
        g.addColorStop(1, "rgba(244, 63, 94, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(gi.x, groundY - 2, gi.w, 6);
      } else {
        // SLASH_GOUGE: 하단 검기가 바닥을 긁고 지나간 파인 자국
        ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(gi.x, groundY + 2);
        ctx.lineTo(gi.x + gi.w, groundY + 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(125, 211, 252, ${(0.75 * ratio).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(gi.x + 6, groundY + 1);
        ctx.lineTo(gi.x + gi.w - 6, groundY + 1);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawBoss(boss, showDebug, getBossHazardBox, getBossHurtbox) {
    if (!boss) return;

    const act = boss.action;
    const isStun = boss.rangeMode === "STUNNED";
    const isMid = boss.isMidBoss;
    const isLaserAct = Boolean(act && (act.lane === "LASER_LOW" || act.lane === "LASER_HIGH"));
    const isLowLaser = Boolean(act && act.lane === "LASER_LOW");
    const strikeOx = boss.strikeOffsetX || 0;
    const strikeOy = boss.strikeOffsetY || 0;

    // 보스 스프라이트 위치 및 전 모션 두개골·왕관 비율 1:1 정규화(poseMetrics) + 하단 레이저 딥 + 근접 돌진 오프셋
    const bossAsset = getLoadedAsset(boss.spriteKey);
    const spriteAnim = boss.hitFlashTimer > 0 ? "hit" : (boss.animState || "far_idle");
    const pm = (bossAsset && bossAsset.def.poseMetrics && bossAsset.def.poseMetrics[spriteAnim]) || { scale: 1, ox: 0 };
    const baseDrawW = isMid ? 168 : 212;
    const drawW = Math.round(baseDrawW * pm.scale);
    const drawH = bossAsset ? Math.round(drawW * (bossAsset.def.frameH / bossAsset.def.frameW)) : boss.h;
    let laserDipY = 0;
    if (!isMid && isLowLaser) {
      if (act.state === "WINDUP") {
        const p = Math.max(0, Math.min(1, 1 - (act.timer / Math.max(0.05, act.duration))));
        const dipEase = 1 - Math.pow(1 - Math.min(1, p * 2.1), 3);
        laserDipY = Math.round(dipEase * 44);
      } else if (act.state === "ACTIVE") {
        laserDipY = 44;
      }
    }
    const hover = isStun
      ? 6
      : (isLaserAct || strikeOy !== 0 ? 0 : Math.sin(boss.animTime * (isMid ? 6.0 : 3.8)) * (isMid ? 2 : 5));
    const drawX = Math.round(boss.x + strikeOx + boss.w / 2 - drawW / 2 - (isMid ? 10 : 14) + (pm.ox || 0));
    const drawY = groundY - drawH + 4 + hover + laserDipY + strikeOy;
    const bossScale = bossAsset ? (drawW / bossAsset.def.frameW) : 1;
    // boss_stage_1.png [0,2]/[0,3] 해골 입 중앙(발사구) X/Y 좌표
    const muzzleX = bossAsset && !isMid
      ? Math.round(drawX + 74 * bossScale)
      : Math.round(boss.x + strikeOx + 14);

    // 1. 보스 공격 예고선 (실제 타격 범위 getBossHazardBox와 1:1 일치!)
    if (act && act.lane && act.state === "WINDUP") {
      const teleBox = getBossHazardBox
        ? getBossHazardBox(boss, act, true)
        : { x: 0, y: act.y, w: boss.x + 22, h: act.h };
      if (teleBox) {
        ctx.save();
        const isLaser = act.lane === "LASER_LOW" || act.lane === "LASER_HIGH";
        const isSlam = act.lane === "SLAM";
        const isHigh = act.lane === "HIGH" || act.lane === "LASER_HIGH";
        const progress = Math.max(0, Math.min(1, 1 - (act.timer / Math.max(0.05, act.duration))));
        const blink = 0.20 + Math.abs(Math.sin(progress * Math.PI * 6)) * 0.28;
        const fillCol = isSlam
          ? `rgba(244, 63, 94, ${blink.toFixed(3)})`
          : (isHigh ? `rgba(192, 132, 252, ${blink.toFixed(3)})` : `rgba(249, 115, 22, ${blink.toFixed(3)})`);
        const strokeCol = isSlam ? "#fde047" : (isHigh ? "#d8b4fe" : "#fb923c");
        const boxW = isLaser ? Math.max(40, muzzleX + 10 - teleBox.x) : teleBox.w;

        ctx.fillStyle = fillCol;
        ctx.fillRect(teleBox.x, teleBox.y, boxW, teleBox.h);

        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = isLaser ? 2.5 : 2;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(teleBox.x, teleBox.y, boxW, teleBox.h);
        ctx.setLineDash([]);

        let warnLabel = "⚠ 하단 공격 — 점프(Z)!";
        if (act.kind === "BOSS_LASER_LOW") warnLabel = "⚡ 하단 대형 레이저 — 2단 점프 후 Z 꾹(체공)!";
        else if (act.kind === "BOSS_LASER_HIGH") warnLabel = "⚡ 상단 대형 레이저 — 슬라이딩(↓)!";
        else if (act.kind === "BOTH_SLAM") warnLabel = "💥 양손 땅 찍기 충격파 — 2단 점프(Z → Z)!";
        else if (act.kind === "LEFT_SWIPE") warnLabel = "⚠ 좌수 하단 베기 — 점프(Z)!";
        else if (act.kind === "RIGHT_SWEEP") warnLabel = "⚠ 우수 상단 후려치기 — 슬라이딩(↓)!";
        else if (isHigh) warnLabel = "⚠ 상단 베기 — 슬라이딩(↓)!";

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText(warnLabel, Math.max(16, teleBox.x + 8), teleBox.y + teleBox.h / 2 + 4);
        ctx.restore();
      }
    }

    // 2. 보스 도트 스프라이트 렌더링 (해골 기사 중간보스 / 부식 왕관 해골·연기 최종보스)
    if (bossAsset) {
      ctx.save();
      if (laserDipY > 2) {
        // 하단 레이저 발사 시 보스 하단 연기 꼬리가 지면 아래로 튀어나오지 않도록 깔끔하게 클리핑
        ctx.beginPath();
        ctx.rect(0, 0, logicalW, groundY + 4);
        ctx.clip();
      }
      if (isStun) {
        ctx.shadowColor = "#fde047";
        ctx.shadowBlur = 18;
      } else if (spriteAnim === "left_windup" || spriteAnim === "fireball_cast" || spriteAnim === "fireball_small_cast" || spriteAnim === "fireball_big_cast") {
        ctx.shadowColor = spriteAnim === "fireball_big_cast" ? "#f43f5e" : "#fb923c";
        ctx.shadowBlur = spriteAnim === "fireball_big_cast" ? 22 : 16;
      } else if (spriteAnim === "right_windup" || spriteAnim === "laser_charge" || spriteAnim === "low_bolt_cast") {
        ctx.shadowColor = "#c084fc";
        ctx.shadowBlur = 18;
      } else if (spriteAnim === "slam_windup") {
        ctx.shadowColor = "#f43f5e";
        ctx.shadowBlur = 20;
      }
      if (boss.hitFlashTimer > 0) {
        ctx.filter = "brightness(1.9)";
      }

      // 최종 보스 laser_charge / laser_fire 셀 좌측의 끊긴 레이저 꼬리(0..64px)를 제거하고 입·얼굴·폭발광만 그려 실제 연속 빔과 100% 결합
      const clipStub = !isMid && (spriteAnim === "laser_charge" || spriteAnim === "laser_fire");
      if (clipStub) {
        const { img, def } = bossAsset;
        const seq = (def.frames && def.frames[spriteAnim]) || [[0, 0]];
        const [row, col] = seq[0];
        const stubPx = 64;
        const sx = col * def.frameW + stubPx;
        const sy = row * def.frameH;
        const sw = def.frameW - stubPx;
        const sh = def.frameH;
        const destX = Math.round(drawX + stubPx * bossScale);
        const destW = Math.round(sw * bossScale);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, sx, sy, sw, sh, destX, Math.round(drawY), destW, Math.round(drawH));
      } else {
        drawSheetCell(bossAsset, spriteAnim, boss.animTime, drawX, drawY, drawW, drawH);
      }
      ctx.restore();

      // 하단 레이저 자세 중 바닥에 감기는 어두운 연기 오라
      if (laserDipY > 6) {
        ctx.save();
        ctx.fillStyle = "rgba(30, 14, 52, 0.58)";
        ctx.beginPath();
        ctx.ellipse(boss.x + strikeOx + boss.w * 0.52, groundY + 1, 56, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else {
      ctx.save();
      ctx.fillStyle = isStun ? "#422006" : (isMid ? "#431407" : "#1e1b4b");
      ctx.fillRect(boss.x + strikeOx, boss.y + hover + laserDipY + strikeOy, boss.w, boss.h);
      ctx.restore();
    }

    // 2-0. 원거리 시전 오라: 최종 보스 소형 화염구 원형 마법진 / 초대형 화염구 팽창 예고 / 중간 보스 하단 에너지탄 검끝 충전
    if (act && act.state === "WINDUP") {
      const wp = Math.max(0, Math.min(1, 1 - (act.timer / Math.max(0.05, act.duration))));
      if (!isMid && act.kind === "BOSS_FIREBALL_BIG") {
        // 보스 왕관 보석(Y≈148) ~ 슬라이딩 안전선(Y=250) 범위 그대로 입 앞에서 팽창 후 동일 Y축으로 수평 직진!
        const bigW = act.fbW || 124;
        const bigH = act.fbH || 114;
        const bigIy = act.fbInsetY != null ? act.fbInsetY : 6;
        const safeLineY = act.safeLineY != null ? act.safeLineY : (groundY - 42);
        const fixedTopY = act.fbTopY != null ? act.fbTopY : (safeLineY + bigIy - bigH);
        const hitTopY = fixedTopY + bigIy;
        const cy = fixedTopY + bigH / 2;
        const mouthX = Math.round(drawX + 65 * bossScale);
        const launchCenterX = boss.x - bigW * 0.28;
        const easeOut = 1 - Math.pow(1 - wp, 2.2);
        const cx = Math.round(mouthX - 18 + (launchCenterX - (mouthX - 18)) * easeOut);
        const grow = 0.28 + 0.72 * easeOut;
        const bigFireAsset = getLoadedAsset("vfx_fireball_big") || getLoadedAsset("vfx_fireball");
        const curH = Math.round((bigH + 4) * grow);
        const fbAspect = (bigFireAsset && bigFireAsset.img.naturalHeight > 0)
          ? (bigFireAsset.img.naturalWidth / bigFireAsset.img.naturalHeight)
          : 1.73;
        const curW = Math.round(curH * fbAspect);

        ctx.save();
        // 왕관 보석 ~ 슬라이딩 안전선 수평 예고 레인
        const blink = 0.16 + Math.abs(Math.sin(wp * Math.PI * 5)) * 0.20;
        ctx.fillStyle = `rgba(244, 63, 94, ${blink.toFixed(3)})`;
        ctx.fillRect(0, hitTopY, Math.max(40, boss.x - 16), safeLineY - hitTopY);
        ctx.strokeStyle = "#fb7185";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(0, hitTopY, Math.max(40, boss.x - 16), safeLineY - hitTopY);
        ctx.setLineDash([]);

        ctx.fillStyle = "#fde047";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText("☄️ 대형 화염구 — 슬라이딩(↓)으로 통과! (반사불가)", 20, cy + 5);

        // 보스의 벌어진 입에서 튀어나와 정확히 발사 크기(왕관 보석~슬라이딩선)까지 팽창하는 화염구
        const coronaR = Math.round((bigH * 0.56) * grow);
        const corona = ctx.createRadialGradient(cx, cy, Math.max(4, coronaR * 0.18), cx, cy, coronaR);
        corona.addColorStop(0, "rgba(255, 255, 255, 0.94)");
        corona.addColorStop(0.42, "rgba(251, 146, 60, 0.78)");
        corona.addColorStop(0.8, "rgba(225, 29, 72, 0.42)");
        corona.addColorStop(1, "rgba(225, 29, 72, 0)");
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(cx, cy, coronaR, 0, Math.PI * 2);
        ctx.fill();

        if (bigFireAsset) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(bigFireAsset.img, Math.round(cx - curW * 0.30), Math.round(cy - curH / 2), curW, curH);
        }
        ctx.restore();
      } else if (!isMid && act.kind === "BOSS_FIREBALL_SMALL") {
        // boss_stage_1 [3,0] 전용 수직 원형 마법진 시전 스프라이트가 이미 손 앞 마법진을 포함하므로, 부드러운 회전 잔광만 은은하게 추가
        const hasBuiltinMagic = Boolean(bossAsset && bossAsset.def.hasCustomMagicCastSprite);
        const mx = Math.round(drawX + 18);
        const my = Math.round(groundY - 76);
        const mr = hasBuiltinMagic ? (18 + wp * 12) : (16 + wp * 14);
        const magicAsset = getLoadedAsset("vfx_magic_circle");
        ctx.save();
        if (hasBuiltinMagic) {
          ctx.globalAlpha = 0.34 + wp * 0.28;
          const glow = ctx.createRadialGradient(mx, my, 4, mx, my, mr * 1.45);
          glow.addColorStop(0, "rgba(255, 250, 200, 0.85)");
          glow.addColorStop(0.55, "rgba(251, 146, 60, 0.45)");
          glow.addColorStop(1, "rgba(249, 115, 22, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(mx, my, mr * 1.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.translate(mx, my);
          ctx.rotate(boss.animTime * 4.2);
          if (magicAsset) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(magicAsset.img, -mr, -mr, mr * 2, mr * 2);
          } else {
            ctx.strokeStyle = "#fb923c";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, 0, mr, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        ctx.restore();
      } else if (isMid && act.kind === "MID_LOW_BOLT") {
        const hasBuiltinBolt = Boolean(bossAsset && bossAsset.def.hasCustomLowBoltSprite);
        const bx = Math.round(drawX + 20);
        const by = Math.round(groundY - 18);
        const br = (hasBuiltinBolt ? 16 : 10) + wp * 12;
        ctx.save();
        ctx.globalAlpha = hasBuiltinBolt ? 0.55 : 0.9;
        const g = ctx.createRadialGradient(bx, by, 2, bx, by, br);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.45, "#c084fc");
        g.addColorStop(1, "rgba(126, 34, 206, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2-1. 근접 베기(하단/상단) 및 양손 찍기 지면 충격파 이펙트 — getBossHazardBox와 1:1 완전 일치!
    if (act && act.state === "ACTIVE" && !isLaserAct) {
      const hb = getBossHazardBox ? getBossHazardBox(boss, act, false) : { x: 60, y: act.y, w: 180, h: act.h };
      if (hb) {
        const ap = Math.max(0, Math.min(1, 1 - (act.timer / Math.max(0.05, act.duration))));
        const fade = Math.max(0.25, 1 - Math.pow(ap, 2.2));
        ctx.save();

        if (act.lane === "SLAM") {
          // 양손 땅 찍기: 좌측으로 쇄도하는 지면 파괴 충격파 & 돌기둥 분출!
          const slamAsset = getLoadedAsset("vfx_boss_slam_wave");
          if (slamAsset) {
            ctx.globalAlpha = Math.min(1, fade * 1.15);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(slamAsset.img, Math.round(hb.x - 10), Math.round(hb.y - 12), Math.round(hb.w + 28), Math.round(hb.h + 20));
          } else {
            ctx.globalAlpha = Math.min(1, fade * 1.1);
            // 충격파 바닥 광채
            const baseGrad = ctx.createLinearGradient(hb.x, hb.y, hb.x, hb.y + hb.h);
            baseGrad.addColorStop(0, "rgba(253, 224, 71, 0.15)");
            baseGrad.addColorStop(0.55, "rgba(249, 115, 22, 0.78)");
            baseGrad.addColorStop(1, "rgba(225, 29, 72, 0.92)");
            ctx.fillStyle = baseGrad;

            // 좌측 선두가 높고 날카롭게 치솟는 톱니형 암석·충격파 실루엣
            ctx.beginPath();
            ctx.moveTo(hb.x, hb.y + hb.h);
            ctx.lineTo(hb.x + hb.w * 0.14, hb.y + 4);
            ctx.lineTo(hb.x + hb.w * 0.28, hb.y + hb.h * 0.42);
            ctx.lineTo(hb.x + hb.w * 0.46, hb.y + 10);
            ctx.lineTo(hb.x + hb.w * 0.64, hb.y + hb.h * 0.48);
            ctx.lineTo(hb.x + hb.w * 0.80, hb.y + 18);
            ctx.lineTo(hb.x + hb.w, hb.y + hb.h);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = "#fef08a";
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // 선두 돌파 충격 파동 호
            ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(hb.x + 28, hb.y + hb.h, Math.min(hb.h, 58), Math.PI, Math.PI * 1.48);
            ctx.stroke();
          }
        } else if (act.lane === "HIGH") {
          // 상단 후려치기: 보스 칼/발톱에서 뻗어나가는 상단 초승달 참격파 (하단 슬라이딩 안전 공간 명확!)
          const highAsset = getLoadedAsset("vfx_boss_slash_high");
          if (highAsset) {
            ctx.globalAlpha = Math.min(1, fade * 1.1);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(highAsset.img, Math.round(hb.x - 10), Math.round(hb.y - 14), Math.round(hb.w + 22), Math.round(hb.h + 22));
          } else {
            ctx.globalAlpha = fade;
            const g = ctx.createLinearGradient(hb.x, hb.y, hb.x + hb.w, hb.y);
            g.addColorStop(0, "rgba(245, 208, 254, 0.95)");
            g.addColorStop(0.45, "rgba(168, 85, 247, 0.86)");
            g.addColorStop(1, "rgba(56, 189, 248, 0.25)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(hb.x + hb.w, hb.y + hb.h * 0.15);
            ctx.quadraticCurveTo(hb.x + hb.w * 0.35, hb.y - 8, hb.x, hb.y + hb.h * 0.5);
            ctx.quadraticCurveTo(hb.x + hb.w * 0.35, hb.y + hb.h + 6, hb.x + hb.w, hb.y + hb.h * 0.85);
            ctx.quadraticCurveTo(hb.x + hb.w * 0.55, hb.y + hb.h * 0.5, hb.x + hb.w, hb.y + hb.h * 0.15);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = "#f5d0fe";
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }
        } else {
          // 하단 횡쓸기: 바닥을 긁으며 전방으로 뻗는 저공 초승달 검기파
          const lowAsset = getLoadedAsset("vfx_boss_slash_low");
          if (lowAsset) {
            ctx.globalAlpha = Math.min(1, fade * 1.1);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(lowAsset.img, Math.round(hb.x - 10), Math.round(hb.y - 18), Math.round(hb.w + 22), Math.round(hb.h + 22));
          } else {
            ctx.globalAlpha = fade;
            const g = ctx.createLinearGradient(hb.x, hb.y, hb.x + hb.w, hb.y);
            g.addColorStop(0, "rgba(254, 240, 138, 0.96)");
            g.addColorStop(0.42, "rgba(56, 189, 248, 0.88)");
            g.addColorStop(1, "rgba(249, 115, 22, 0.25)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(hb.x + hb.w, hb.y + hb.h * 0.18);
            ctx.quadraticCurveTo(hb.x + hb.w * 0.36, hb.y - 6, hb.x, hb.y + hb.h * 0.62);
            ctx.quadraticCurveTo(hb.x + hb.w * 0.42, hb.y + hb.h + 4, hb.x + hb.w, hb.y + hb.h * 0.92);
            ctx.quadraticCurveTo(hb.x + hb.w * 0.52, hb.y + hb.h * 0.58, hb.x + hb.w, hb.y + hb.h * 0.18);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = "#e0f2fe";
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    // 2-2. 최종 보스 원거리 레이저(충전 조준선 + 입~좌측 끝 무끊김 연속 빔)
    if (isLaserAct && act) {
      const beamMidY = act.y + act.h / 2;
      ctx.save();
      if (act.state === "WINDUP") {
        const progress = Math.max(0, Math.min(1, 1 - (act.timer / Math.max(0.05, act.duration))));
        // 보스 입에서 화면 좌측 끝(x=0)까지 끊김 없이 이어지는 조준 레이저
        ctx.strokeStyle = `rgba(244, 63, 94, ${(0.35 + progress * 0.55).toFixed(2)})`;
        ctx.lineWidth = 3 + progress * 5;
        ctx.beginPath();
        ctx.moveTo(0, beamMidY);
        ctx.lineTo(muzzleX + 6, beamMidY);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.45 + progress * 0.55).toFixed(2)})`;
        ctx.lineWidth = 1 + progress * 2.5;
        ctx.beginPath();
        ctx.moveTo(0, beamMidY);
        ctx.lineTo(muzzleX + 6, beamMidY);
        ctx.stroke();

        // 보스 입 앞 에너지 응축 코어
        const orbR = 8 + progress * 16;
        const orbGrad = ctx.createRadialGradient(muzzleX + 4, beamMidY, 2, muzzleX + 4, beamMidY, orbR);
        orbGrad.addColorStop(0, "#ffffff");
        orbGrad.addColorStop(0.45, "#fb7185");
        orbGrad.addColorStop(1, "rgba(244, 63, 94, 0)");
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(muzzleX + 4, beamMidY, orbR, 0, Math.PI * 2);
        ctx.fill();
      } else if (act.state === "ACTIVE") {
        const pulse = 0.92 + Math.sin(boss.animTime * 48) * 0.08;
        const beamRightX = muzzleX + 18;
        const beamH = Math.round((act.h + 26) * pulse);
        const beamTopY = Math.round(beamMidY - beamH / 2);

        // 외곽 글로우 레이어 (x=0부터 보스 입까지 100% 연속 보장)
        const outerGrad = ctx.createLinearGradient(0, beamTopY, 0, beamTopY + beamH);
        outerGrad.addColorStop(0, "rgba(244, 63, 94, 0)");
        outerGrad.addColorStop(0.22, "rgba(251, 113, 133, 0.72)");
        outerGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.95)");
        outerGrad.addColorStop(0.78, "rgba(251, 113, 133, 0.72)");
        outerGrad.addColorStop(1, "rgba(244, 63, 94, 0)");
        ctx.fillStyle = outerGrad;
        ctx.fillRect(0, beamTopY, beamRightX, beamH);

        // 픽셀 레이저 본체: 좌측 캡을 화면 밖(-36px)으로 밀어 화면 좌측 끝까지 두껍게 관통, 우측 폭발구 캡을 보스 입(beamRightX)에 밀착!
        const laserAsset = getLoadedAsset("vfx_laser_beam");
        if (laserAsset) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(laserAsset.img, -36, beamTopY, beamRightX + 48, beamH);
        }

        // 중앙 고휘도 화이트 코어 + 보스 입구 머즐 플래시
        ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
        ctx.fillRect(0, Math.round(beamMidY - 7 * pulse), beamRightX - 4, Math.round(14 * pulse));

        const flashR = 28 * pulse;
        const flashGrad = ctx.createRadialGradient(muzzleX + 6, beamMidY, 4, muzzleX + 6, beamMidY, flashR);
        flashGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
        flashGrad.addColorStop(0.45, "rgba(251, 113, 133, 0.85)");
        flashGrad.addColorStop(1, "rgba(244, 63, 94, 0)");
        ctx.fillStyle = flashGrad;
        ctx.beginPath();
        ctx.arc(muzzleX + 6, beamMidY, flashR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 기절 중 머리 위 회전 별 + 극딜타임 배지
    if (isStun) {
      ctx.save();
      const headX = boss.x + boss.w / 2;
      const headY = boss.y + 38;
      for (let s = 0; s < 3; s++) {
        const ang = boss.animTime * 5.4 + (s * Math.PI * 2) / 3;
        const sx = headX + Math.cos(ang) * 38;
        const sy = headY + Math.sin(ang) * 9;
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`⚡ 기절 극딜! (${boss.stunTimer.toFixed(1)}s)`, headX, headY - 16);
      ctx.textAlign = "left";
      ctx.restore();
    }

    // 3. 보스 상단 통합 HUD (HP 바 + 스테이지 보스 기절 게이지 바 + 제한 시간)
    ctx.save();
    const barW = 440;
    const barX = (logicalW - barW) / 2;
    const barY = 12;
    const boxH = isMid ? 46 : 60;
    const hpRatio = Math.max(0, boss.hp / boss.maxHp);

    ctx.fillStyle = "rgba(2, 6, 23, 0.88)";
    ctx.fillRect(barX - 10, barY - 6, barW + 20, boxH);
    ctx.strokeStyle = isStun ? "#fde047" : (isMid ? "#fb923c" : "#f43f5e");
    ctx.lineWidth = isStun ? 2.2 : 1.5;
    ctx.strokeRect(barX - 10, barY - 6, barW + 20, boxH);

    const rangeTag = isStun
      ? "⚡ STUNNED"
      : (boss.rangeMode === "NEAR" || boss.rangeMode === "MOVING_NEAR" ? "근거리" : "원거리");
    ctx.fillStyle = isStun ? "#fde047" : (isMid ? "#fdba74" : "#f8fafc");
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(
      `${isMid ? `MID-BOSS ${boss.stage}` : `STAGE ${boss.stage} BOSS`} · ${boss.name} [${rangeTag}]`,
      barX,
      barY + 8
    );

    ctx.textAlign = "right";
    if (isStun) {
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`⏸ PAUSED (${boss.timeRemaining.toFixed(1)}s)`, barX + barW, barY + 8);
    } else {
      ctx.fillStyle = boss.timeRemaining <= 4.0 ? "#fb7185" : "#fde047";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`⏱ ${Math.max(0, boss.timeRemaining).toFixed(1)}s`, barX + barW, barY + 8);
    }
    ctx.textAlign = "left";

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(barX, barY + 15, barW, 14);
    const hpGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    if (isMid) {
      hpGrad.addColorStop(0, "#ea580c");
      hpGrad.addColorStop(1, "#facc15");
    } else {
      hpGrad.addColorStop(0, "#f43f5e");
      hpGrad.addColorStop(1, "#fb923c");
    }
    ctx.fillStyle = hpGrad;
    ctx.fillRect(barX, barY + 15, barW * hpRatio, 14);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${Math.ceil(boss.hp)} / ${boss.maxHp}`, barX + barW / 2, barY + 26);

    if (!isMid) {
      const stunRatio = isStun
        ? Math.max(0, boss.stunTimer / Math.max(0.1, boss.stunDuration))
        : Math.min(1, boss.stunGauge / Math.max(1, boss.stunThreshold));
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(barX, barY + 34, barW, 11);
      ctx.fillStyle = isStun ? "#38bdf8" : "#facc15";
      ctx.fillRect(barX, barY + 34, barW * stunRatio, 11);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY + 34, barW, 11);

      ctx.fillStyle = isStun ? "#020617" : "#f8fafc";
      ctx.font = "bold 9px monospace";
      ctx.fillText(
        isStun
          ? `⚡ STUN BREAK 극딜타임 ${boss.stunTimer.toFixed(1)}s (피해 1.5x)`
          : `STUN GAUGE ${Math.floor(stunRatio * 100)}%`,
        barX + barW / 2,
        barY + 43
      );
    }

    ctx.textAlign = "left";
    ctx.restore();

    if (showDebug) {
      const hurt = getBossHurtbox ? getBossHurtbox(boss) : { x: boss.x - 10, y: boss.y, w: boss.w + 10, h: boss.h };
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 2;
      ctx.strokeRect(hurt.x, hurt.y, hurt.w, hurt.h);
      if (act && act.state === "ACTIVE" && getBossHazardBox) {
        const activeHb = getBossHazardBox(boss, act, false);
        if (activeHb) {
          ctx.save();
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 3]);
          ctx.strokeRect(activeHb.x, activeHb.y, activeHb.w, activeHb.h);
          ctx.restore();
        }
      }
    }
  }

  function drawPlayer(player, weaponLevel, slashState, showDebug) {
    const pv = player.getVisualBox();
    const tier = getWeaponVisualTier(weaponLevel);
    const isFlipping = (player.flipTimer || 0) > 0;
    const playerAsset = getLoadedAsset("player");

    // 더블 점프 공중제비 회전 잔상
    if (player.flipTrails && player.flipTrails.length > 0) {
      for (const tr of player.flipTrails) {
        const alpha = Math.max(0, (tr.life / tr.maxLife) * 0.34);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(tr.cx, tr.cy);
        ctx.rotate(tr.angle);
        if (playerAsset) {
          drawSheetCell(playerAsset, "double_jump", 0, -40, -40, 80, 80, 0);
        } else {
          ctx.scale(0.92, 0.84);
          ctx.fillStyle = tier.glow || "#7dd3fc";
          ctx.fillRect(-tr.w / 2, -tr.h / 2, tr.w, tr.h);
        }
        ctx.restore();
      }
    }

    const isGliding = Boolean(player.isGliding && !player.onGround);
    const animState = slashState.active
      ? "attack"
      : (isGliding
        ? "glide"
        : (isFlipping ? "double_jump" : (!player.onGround ? (player.vy < 0 ? "jump" : "fall") : (player.isDucking ? "duck" : "run"))));

    // 공중 체공(2단 점프 후 Z 홀드) 상승 기류 오라 & 남은 체공 게이지
    if (isGliding) {
      ctx.save();
      const gx = pv.x + pv.w / 2;
      const gy = pv.y + pv.h + 4;
      const pulse = 0.78 + Math.sin((player.animTime || 0) * 18) * 0.22;
      const auraGrad = ctx.createRadialGradient(gx, gy - 4, 2, gx, gy - 4, 34);
      auraGrad.addColorStop(0, `rgba(125, 211, 252, ${(0.55 * pulse).toFixed(2)})`);
      auraGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.ellipse(gx, gy - 4, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // 체공 잔여 시간 미니 바
      const glideRatio = Math.max(0, Math.min(1, (player.glideRemaining || 0) / Math.max(0.1, player.glideMax || 1.15)));
      ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
      ctx.fillRect(gx - 20, gy + 5, 40, 5);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(gx - 19, gy + 6, Math.round(38 * glideRatio), 3);
      ctx.restore();
    }

    if (playerAsset) {
      ctx.save();
      const drawW = 86;
      const drawH = 86;
      const glideBob = isGliding ? Math.sin((player.animTime || 0) * 16) * 2.5 : 0;
      const glideOffsetY = isGliding ? 6 : 0;
      const dx = pv.x + pv.w / 2 - drawW / 2 + 4;
      const dy = pv.y + pv.h - drawH + 3 + glideOffsetY + glideBob;

      if (isFlipping) {
        const cx = pv.x + pv.w / 2;
        const cy = pv.y + pv.h / 2;
        ctx.translate(cx, cy);
        ctx.rotate(player.flipAngle || 0);
        ctx.translate(-cx, -cy);
      } else if (player.isDucking && player.onGround && !playerAsset.def.hasCustomSlideSprite) {
        // 전용 축구 태클 슬라이딩 스프라이트 적용 전까지 뒤로 젖혀 미끄러지는 임시 슬라이딩 연출
        const pivotX = pv.x + pv.w * 0.5;
        const pivotY = pv.y + pv.h;
        ctx.translate(pivotX, pivotY);
        ctx.rotate(-0.24);
        ctx.translate(-pivotX, -pivotY);
      }

      if (weaponLevel >= 5 || isFlipping || isGliding) {
        ctx.shadowColor = isGliding ? "#38bdf8" : (isFlipping ? "#7dd3fc" : tier.glow);
        ctx.shadowBlur = isGliding ? 14 : (weaponLevel >= 8 ? 16 : 10);
      }

      // 공격 모션은 slashState 진행도에 맞춰 0..3 프레임을 정확히 동기화!
      let frameOverride = null;
      if (slashState.active) {
        const prog = Math.max(0, Math.min(0.99, 1 - slashState.timer / Math.max(0.01, slashState.duration)));
        frameOverride = Math.floor(prog * 4);
      }
      drawSheetCell(playerAsset, animState, player.animTime || 0, dx, dy, drawW, drawH, frameOverride);
      ctx.restore();
    } else {
      ctx.save();
      const cx = pv.x + pv.w / 2;
      const cy = pv.y + pv.h / 2;
      if (isFlipping) {
        ctx.translate(cx, cy);
        ctx.rotate(player.flipAngle || 0);
        ctx.scale(0.92, 0.84);
        ctx.translate(-cx, -cy);
      }
      ctx.fillStyle = player.isDucking ? "#0284c7" : "#38bdf8";
      ctx.fillRect(pv.x, pv.y, pv.w, pv.h);
      ctx.restore();
    }

    // 근접 베기(KeyX) 초승달 검기 아크 이펙트 (강화 등급 색상 오라 강화)
    if (slashState.active && slashState.box) {
      const sb = slashState.box;
      const progress = 1 - (slashState.timer / slashState.duration);
      const alpha = Math.max(0.15, 1 - progress * 0.82);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = tier.blade;
      ctx.shadowColor = tier.glow;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 7 * (1 - progress * 0.45);

      const cx = sb.x + 14;
      const cy = sb.y + sb.h / 2;
      const radius = Math.min(sb.w - 8, sb.h * 0.92);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();

      ctx.fillStyle = tier.trail;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.lineTo(cx, cy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (showDebug) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sb.x, sb.y, sb.w, sb.h);
      }
    }

    if (showDebug) {
      const ph = player.getHitbox();
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(pv.x, pv.y, pv.w, pv.h);
      ctx.setLineDash([]);
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2;
      ctx.strokeRect(ph.x, ph.y, ph.w, ph.h);
      ctx.restore();
    }
  }

  function drawProjectilesAndWaves(waves, projectiles, enemyProjectiles, weaponLevel, showDebug) {
    const tier = getWeaponVisualTier(weaponLevel);
    const ultAsset = getLoadedAsset("vfx_ult_wave");
    const fireAsset = getLoadedAsset("vfx_fireball");
    const bigFireAsset = getLoadedAsset("vfx_fireball_big");
    const parryAsset = getLoadedAsset("vfx_parry_orb");
    const boltAsset = getLoadedAsset("vfx_low_bolt");

    // 필살기 광역 검기(KeyC)
    for (const w of waves) {
      ctx.save();
      ctx.shadowColor = tier.glow;
      ctx.shadowBlur = 22;
      if (ultAsset) {
        // 가로형 검기를 수직 광역 검기로 90도 회전해 전체 높이를 시원하게 관통!
        const cx = w.x + w.w / 2;
        const cy = w.y + w.h / 2;
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 2);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(ultAsset.img, -w.h / 2, -w.w * 0.72, w.h, w.w * 1.44);
      } else {
        ctx.fillStyle = tier.blade;
        ctx.fillRect(w.x, w.y, w.w, w.h);
      }
      ctx.restore();
    }

    // 플레이어 투사체 (원거리 무기 + 반사된 저스트 패링 구체!)
    for (const p of projectiles) {
      ctx.save();
      if (p.reflected && parryAsset) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(parryAsset.img, Math.round(p.x - 10), Math.round(p.y - 10), p.w + 20, p.h + 20);
      } else {
        ctx.fillStyle = p.reflected ? "#38bdf8" : tier.blade;
        ctx.shadowColor = p.reflected ? "#fde047" : tier.glow;
        ctx.shadowBlur = 12;
        ctx.fillRect(p.x, p.y, p.w, p.h);
      }
      ctx.restore();
    }

    // 몬스터·보스 원거리 투사체 (소형 불꽃 = X반사 가능 / 대형 화염구·하단 보라 탄 = 반사 불가, 점프 회피!)
    for (const ep of enemyProjectiles || []) {
      const cx = ep.x + ep.w / 2;
      const cy = ep.y + ep.h / 2;
      const isBig = Boolean(ep.isBigFireball);
      const isBolt = !isBig && ep.parryable === false;
      ctx.save();
      if (isBig) {
        const pulse = 0.96 + Math.sin(ep.animTime * 20) * 0.04;
        // 생성 높이 그대로 수평 직진하는 초대형 화염구 (반사·점프 불가, 오직 슬라이딩 ↓ 전용 회피!)
        const coronaR = (Math.max(ep.w, ep.h) * 0.58) * pulse;
        const corona = ctx.createRadialGradient(cx, cy, ep.h * 0.14, cx, cy, coronaR);
        corona.addColorStop(0, "rgba(255, 255, 255, 0.94)");
        corona.addColorStop(0.45, "rgba(251, 146, 60, 0.72)");
        corona.addColorStop(0.8, "rgba(225, 29, 72, 0.38)");
        corona.addColorStop(1, "rgba(225, 29, 72, 0)");
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(cx, cy, coronaR, 0, Math.PI * 2);
        ctx.fill();

        const useBigImg = bigFireAsset || fireAsset;
        if (useBigImg) {
          ctx.imageSmoothingEnabled = false;
          const dh = Math.round((ep.h + 4) * pulse);
          const fbAspect = (useBigImg.img.naturalHeight > 0)
            ? (useBigImg.img.naturalWidth / useBigImg.img.naturalHeight)
            : 1.73;
          const dw = Math.round(dh * fbAspect);
          ctx.drawImage(useBigImg.img, Math.round(ep.x + 2), Math.round(cy - dh / 2), dw, dh);
        } else {
          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.arc(cx, cy, ep.h * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (isBolt && boltAsset) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(boltAsset.img, Math.round(ep.x - 10), Math.round(ep.y - 6), ep.w + 34, ep.h + 12);
      } else if (!isBolt && fireAsset) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(fireAsset.img, Math.round(ep.x - 8), Math.round(ep.y - 8), ep.w + 28, ep.h + 16);
      } else {
        ctx.fillStyle = isBolt ? "#a855f7" : "#f97316";
        ctx.fillRect(ep.x, ep.y, ep.w, ep.h);
      }

      ctx.fillStyle = isBig ? "#fde047" : (isBolt ? "#e9d5ff" : "#fde047");
      ctx.font = isBig ? "bold 11px monospace" : "bold 10px monospace";
      ctx.textAlign = "center";
      if (isBig) {
        ctx.fillText("↓ 슬라이딩! (반사불가)", cx, ep.y - 6);
      } else {
        ctx.fillText(isBolt ? "점프!" : "X반사", cx, ep.y - 7);
      }
      ctx.textAlign = "left";
      ctx.restore();

      if (showDebug) {
        const ix = ep.insetX != null ? ep.insetX : (ep.inset || 0);
        const iy = ep.insetY != null ? ep.insetY : (ep.inset || 0);
        ctx.strokeStyle = isBig ? "#f43f5e" : (isBolt ? "#c084fc" : "#fb923c");
        ctx.lineWidth = isBig ? 2 : 1.5;
        ctx.strokeRect(ep.x + ix, ep.y + iy, Math.max(8, ep.w - ix * 2), Math.max(8, ep.h - iy * 2));
      }
    }
  }

  function drawParticlesAndPopups(particles, popups, airRings = []) {
    const ringAsset = getLoadedAsset("vfx_air_ring");
    for (const r of airRings) {
      const progress = 1 - (r.life / r.maxLife);
      const alpha = Math.max(0, 1 - progress);
      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      if (ringAsset) {
        const rw = 44 + progress * 44;
        const rh = 18 + progress * 14;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(ringAsset.img, Math.round(r.x - rw / 2), Math.round(r.y - rh / 2), Math.round(rw), Math.round(rh));
      } else {
        ctx.strokeStyle = r.color || "#7dd3fc";
        ctx.lineWidth = 2.5 * (1 - progress * 0.5);
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, 14 + progress * 24, 4 + progress * 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const pt of particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = alpha;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    for (const pop of popups) {
      const alpha = Math.max(0, pop.life / pop.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = pop.bold ? "bold 15px sans-serif" : "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#020617";
      ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  function drawInCanvasHud(state) {
    ctx.save();

    // 1. 필살기 게이지 (좌측 하단)
    const gx = 16;
    const gy = groundY + 18;
    const gw = 210;
    const gh = 16;
    const ratio = Math.min(1, state.ultGauge / state.ultMaxGauge);
    const ultReady = ratio >= 1;

    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = ultReady ? "#fde047" : "#475569";
    ctx.lineWidth = ultReady ? 2 : 1;
    ctx.strokeRect(gx, gy, gw, gh);

    const barGrad = ctx.createLinearGradient(gx, 0, gx + gw, 0);
    barGrad.addColorStop(0, ultReady ? "#facc15" : "#0284c7");
    barGrad.addColorStop(1, ultReady ? "#fb7185" : "#38bdf8");
    ctx.fillStyle = barGrad;
    ctx.fillRect(gx + 1, gy + 1, (gw - 2) * ratio, gh - 2);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 11px monospace";
    ctx.fillText(
      ultReady ? "ULT READY! [C] 광역 검기" : `ULT ${Math.floor(ratio * 100)}% [C]`,
      gx + 8,
      gy + 12
    );

    // 2. 다음 중간 보스 / 관문까지 남은 거리 (하단 중앙)
    if (state.phase === "RUNNING" && state.nextGateDistance != null) {
      const remain = Math.max(0, state.nextGateDistance - state.distanceMeters);
      ctx.textAlign = "center";
      ctx.fillStyle = remain <= 40 ? "#fb7185" : (state.nextGateIsMid ? "#fdba74" : "#e2e8f0");
      ctx.font = "bold 12px monospace";
      const label = state.nextGateIsMid
        ? `NEXT MID-BOSS: ${remain.toFixed(0)}m (STAGE ${state.nextBossStage})`
        : `NEXT GATE: ${remain.toFixed(0)}m (STAGE ${state.nextBossStage})`;
      ctx.fillText(label, logicalW / 2, groundY + 30);
      ctx.textAlign = "left";
    }

    // 2-2. 저스트 패링 & 니어미스 콤보 HUD (우측 상단)
    if (state.justCombo > 0 && state.justComboTimer > 0) {
      const cw = 188;
      const cx = logicalW - cw - 14;
      const cy = 12;
      const comboRatio = Math.max(0, Math.min(1, state.justComboTimer / Math.max(0.1, state.justComboDuration)));

      ctx.fillStyle = "rgba(2, 6, 23, 0.86)";
      ctx.fillRect(cx, cy, cw, 38);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx, cy, cw, 38);

      ctx.fillStyle = "#fde047";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`🔥 JUST COMBO x${state.justCombo}`, cx + 8, cy + 15);
      ctx.fillStyle = "#bae6fd";
      ctx.font = "10px monospace";
      ctx.fillText(`GOLD +${state.justComboGoldBonusPct}% · STUN +${state.justComboStunBonusPct}%`, cx + 8, cy + 28);

      ctx.fillStyle = "#1e293b";
      ctx.fillRect(cx + 4, cy + 32, cw - 8, 3);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(cx + 4, cy + 32, (cw - 8) * comboRatio, 3);
    }

    // 3. 보스 접근 경고 배너 / 돌파 성공 배너
    if (state.bannerTimer > 0 && state.bannerText) {
      ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
      ctx.fillRect(0, logicalH * 0.34, logicalW, 56);
      ctx.strokeStyle = state.bannerColor || "#f43f5e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, logicalH * 0.34);
      ctx.lineTo(logicalW, logicalH * 0.34);
      ctx.moveTo(0, logicalH * 0.34 + 56);
      ctx.lineTo(logicalW, logicalH * 0.34 + 56);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = state.bannerColor || "#f43f5e";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText(state.bannerText, logicalW / 2, logicalH * 0.34 + 35);
      ctx.textAlign = "left";
    }

    // 4. 모바일 필살기 발동 가이드 (게이지 100%일 때 우측 하단)
    if (state.gameState === "PLAYING" && ultReady) {
      const pulse = 0.78 + Math.sin(state.elapsed * 10) * 0.22;
      ctx.fillStyle = `rgba(250, 204, 21, ${(0.24 * pulse).toFixed(3)})`;
      ctx.fillRect(logicalW - 154, groundY + 12, 138, 30);
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(logicalW - 154, groundY + 12, 138, 30);
      ctx.fillStyle = "#fef9c3";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⚡ 광역 검기 [C]", logicalW - 85, groundY + 31);
      ctx.textAlign = "left";
    }

    ctx.restore();
  }

  function drawOverlays(state, derived) {
    if (state.showDebug) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
      ctx.fillRect(10, 32, 340, 74);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "12px monospace";
      ctx.fillText(`FPS: ${state.fps} | PHASE: ${state.phase} | VY: ${Math.round(state.playerVy)}`, 18, 50);
      ctx.fillText(`MAX_H: ${derived.maxJumpHeight.toFixed(1)}px | AIR_T: ${(derived.airTime * 1000).toFixed(0)}ms`, 18, 70);
      ctx.fillText(`GREEN=Player WHITE=Obs YELLOW=Mob RED=Boss`, 18, 90);
    }

    if (state.gameState === "TITLE" || state.gameState === "GAMEOVER") {
      ctx.fillStyle = "rgba(2, 6, 23, 0.68)";
      ctx.fillRect(0, 0, logicalW, logicalH);
      ctx.textAlign = "center";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText(
        state.gameState === "TITLE" ? "ACTION RUNNER" : "GAME OVER",
        logicalW / 2,
        logicalH / 2 - 44
      );

      if (state.gameState === "TITLE") {
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 14px sans-serif";
        ctx.fillText(
          `장착 무기: ${state.weaponName} +${state.weaponLevel} (ATK ${state.weaponAtk})  |  보유 골드: ${state.gold.toLocaleString()}G`,
          logicalW / 2,
          logicalH / 2 - 12
        );
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "14px sans-serif";
        ctx.fillText("PC: Z 점프(2단 · 꾹 체공) · ↓ 슬라이딩 · X 베기/반사 · C 광역 검기", logicalW / 2, logicalH / 2 + 18);
        ctx.fillText("Z 키 또는 화면 터치로 출격! (상단 '대장간'에서 무기 강화 가능)", logicalW / 2, logicalH / 2 + 44);
      } else {
        if (state.gameOverReason) {
          ctx.fillStyle = "#fb7185";
          ctx.font = "bold 15px sans-serif";
          ctx.fillText(state.gameOverReason, logicalW / 2, logicalH / 2 - 14);
        }
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "14px sans-serif";
        ctx.fillText(
          `점수: ${state.score.toLocaleString()}  |  거리: ${state.distanceMeters.toFixed(1)}m  |  획득 골드: +${state.runGold.toLocaleString()}G`,
          logicalW / 2,
          logicalH / 2 + 16
        );
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 14px sans-serif";
        ctx.fillText(
          `총 보유 골드: ${state.gold.toLocaleString()}G  |  최고 기록: ${state.bestScore.toLocaleString()}  |  돌파 관문: ${state.clearedStage}`,
          logicalW / 2,
          logicalH / 2 + 42
        );
        ctx.fillStyle = "#94a3b8";
        ctx.font = "13px sans-serif";
        ctx.fillText("다시 시작: Z / Enter / 화면 터치  ·  강화: 상단 '대장간' 버튼", logicalW / 2, logicalH / 2 + 72);
      }
      ctx.textAlign = "left";
    }
  }

  function renderFrame(state) {
    ctx.save();
    if (state.shakeTimer > 0 && state.shakeIntensity > 0) {
      const sx = (Math.random() * 2 - 1) * state.shakeIntensity;
      const sy = (Math.random() * 2 - 1) * state.shakeIntensity;
      ctx.translate(sx, sy);
    }

    drawBackground(state);
    drawGroundImpacts(state.groundImpacts);
    drawObstacles(state.obstacles, state.showDebug, state.getObstacleHitbox);
    drawMonsters(state.monsters, state.showDebug, state.getMonsterHitbox);
    drawBoss(state.boss, state.showDebug, state.getBossHazardBox, state.getBossHurtbox);
    drawPlayer(state.player, state.weaponLevel, state.slashState, state.showDebug);
    drawProjectilesAndWaves(state.waves, state.projectiles, state.enemyProjectiles, state.weaponLevel, state.showDebug);
    drawParticlesAndPopups(state.particles, state.popups, state.airRings);
    drawInCanvasHud(state);
    drawOverlays(state, state.derived);

    ctx.restore();
  }

  return {
    renderFrame,
    preloadSprites
  };
}
