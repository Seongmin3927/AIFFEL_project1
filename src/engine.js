import {
  DEFAULT_CONFIG,
  getDerivedPhysics,
  getBossSpec,
  getMidBossSpec,
  getArtifactBonuses
} from "./config.js";
import { createAudioEngine } from "./audio.js";
import { createRenderer } from "./renderer.js";
import {
  getWeaponDef,
  getWeaponAttack,
  getEnhancePreview,
  attemptEnhance
} from "./enhancement.js";
import {
  loadLocalSave,
  persistLocalSave,
  exportSaveCode,
  importSaveCode
} from "./save.js";

const LOGICAL_W = 900;
const LOGICAL_H = 360;
const GROUND_Y = 292;
const MIN_PLAYER_Y = 44;
const FIXED_DT = 1 / 60;
const MAX_FRAME_DT = 0.1;

/**
 * 순수 2D 액션 무한 달리기 통합 코어 엔진 (Phase 1 주행 + Phase 2 전투/관문보스 + Phase 3 강화/세이브)
 * - 배포용 index.html은 기본 옵션만 전달해 깨끗하게 실행합니다.
 * - .sim-sandbox/ 임시 시뮬레이터는 외부에서 config 객체와 hooks를 주입해
 *   동일한 물리·전투 엔진으로 손맛을 0% 괴리로 테스트합니다.
 */
export function createRunnerGame({
  canvas,
  config = Object.assign({}, DEFAULT_CONFIG),
  onHudUpdate = null,
  onStateChange = null,
  disableSave = false,
  initialDebug = false,
  hooks = {}
}) {
  const ctx = canvas.getContext("2d");
  const audio = createAudioEngine({ disablePersist: disableSave });
  const renderer = createRenderer({
    ctx,
    logicalW: LOGICAL_W,
    logicalH: LOGICAL_H,
    groundY: GROUND_Y
  });

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(LOGICAL_W * dpr);
    canvas.height = Math.floor(LOGICAL_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();

  let saveData = loadLocalSave(disableSave, config);

  let showDebug = Boolean(initialDebug);
  let inputLocked = false;
  let gameState = "TITLE"; // "TITLE" | "PLAYING" | "GAMEOVER"
  let phase = "RUNNING";   // "RUNNING" | "BOSS_WARNING" | "BOSS_FIGHT" | "BOSS_CLEAR"
  let gameOverLockout = 0;
  let gameOverReason = "";

  let elapsed = 0;
  let speed = config.baseSpeed;
  let distanceMeters = 0;
  let bonusScore = 0;
  let score = 0;
  let runGold = 0;
  let groundScroll = 0;
  let bgScroll = 0;
  let nextSpawnDist = 340;
  let currentZone = 0;
  let nextBossStage = 1;
  let midBossTriggeredForStage = false;
  let nextMidBossSpec = getMidBossSpec(1, config);
  let nextGateSpec = getBossSpec(1, config);

  let obstacles = [];
  let monsters = [];
  let waves = [];
  let projectiles = [];
  let enemyProjectiles = [];
  let particles = [];
  let popups = [];
  let airRings = [];
  let groundImpacts = [];
  let lastObstacleType = null;
  let sameTypeStreak = 0;
  let enemyFireGlobalTimer = 0;

  // 저스트 패링 & 아슬아슬 회피(Near-Miss) 콤보 + 미세 히트스톱
  let justCombo = 0;
  let justComboTimer = 0;
  let hitstopTimer = 0;

  let boss = null;
  let phaseTimer = 0;
  let bannerText = "";
  let bannerColor = "#f43f5e";
  let bannerTimer = 0;

  let shakeTimer = 0;
  let shakeIntensity = 0;

  let ultGauge = 0;
  let slashSeq = 0;
  let waveSeq = 0;
  let slashState = {
    active: false,
    id: 0,
    timer: 0,
    duration: config.slashDurationMs / 1000,
    cooldown: 0,
    box: null
  };

  let fps = 60;
  let rafId = null;

  const player = {
    x: 120,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    isDucking: false,
    isGliding: false,
    glideRemaining: config.airGlideMaxSec ?? DEFAULT_CONFIG.airGlideMaxSec,
    glideMax: config.airGlideMaxSec ?? DEFAULT_CONFIG.airGlideMaxSec,
    glideRingTimer: 0,
    slideDustTimer: 0,
    jumpsUsed: 0,
    flipTimer: 0,
    flipDuration: config.doubleJumpFlipSec ?? DEFAULT_CONFIG.doubleJumpFlipSec,
    flipAngle: 0,
    flipTrails: [],
    jumpBufferTimer: 0,
    coyoteTimer: config.coyoteTimeMs / 1000,
    jumpStartElapsed: 99,
    animTime: 0,

    getVisualBox() {
      if (this.isDucking && this.onGround) {
        return { x: this.x - 4, y: this.y - 34, w: 52, h: 34 };
      }
      return { x: this.x, y: this.y - 64, w: 44, h: 64 };
    },

    getHitbox() {
      const v = this.getVisualBox();
      const ix = Math.min(config.hitboxInsetX, v.w * 0.35);
      const iyBase = (this.isDucking && this.onGround)
        ? Math.max(2, config.hitboxInsetY - 2)
        : config.hitboxInsetY;
      const iy = Math.min(iyBase, v.h * 0.35);
      return { x: v.x + ix, y: v.y + iy, w: v.w - ix * 2, h: v.h - iy * 2 };
    }
  };

  const input = {
    jumpHeld: false,
    duckHeld: false,
    leftTouchId: null,
    leftStartY: 0,
    rightTouchId: null,
    rightStartY: 0,
    rightSwipeTriggered: false
  };

  function getActiveWeapon() {
    return getWeaponDef(saveData.equipment.weaponId, config);
  }

  function getPlayerAtk() {
    return getWeaponAttack(
      saveData.equipment.weaponId,
      saveData.equipment.weaponLevel,
      saveData.artifacts.equipped,
      config
    );
  }

  function getArtifacts() {
    return getArtifactBonuses(saveData.artifacts.equipped, config);
  }

  function notifyStateChange() {
    if (onStateChange) {
      onStateChange({
        gameState,
        phase,
        saveData: JSON.parse(JSON.stringify(saveData)),
        weaponAtk: getPlayerAtk(),
        weaponName: getActiveWeapon().name
      });
    }
  }

  function triggerShake(intensity, duration = 0.12) {
    shakeIntensity = Math.max(shakeIntensity, intensity);
    shakeTimer = Math.max(shakeTimer, duration);
  }

  function showBanner(text, color = "#f43f5e", duration = 1.8) {
    bannerText = text;
    bannerColor = color;
    bannerTimer = duration;
  }

  function spawnParticles(x, y, color, count = 10, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (70 + Math.random() * 190) * speedScale;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 45,
        size: 3 + Math.random() * 4,
        color,
        life: 0.28 + Math.random() * 0.25,
        maxLife: 0.53
      });
    }
  }

  function spawnPopup(x, y, text, color = "#f8fafc", bold = false) {
    popups.push({
      x,
      y,
      vy: -54,
      text,
      color,
      bold,
      life: 0.78,
      maxLife: 0.78
    });
  }

  function addUltGauge(amount) {
    const bonus = 1 + getArtifacts().ultGainPct;
    ultGauge = Math.min(config.ultMaxGauge, ultGauge + amount * bonus);
  }

  function addGold(amount, popupX = null, popupY = null) {
    const comboGoldBonus = justCombo * (config.justComboGoldPerStack ?? DEFAULT_CONFIG.justComboGoldPerStack);
    const finalGold = Math.max(1, Math.round(amount * (1 + getArtifacts().goldPct + comboGoldBonus)));
    runGold += finalGold;
    saveData.currency.gold += finalGold;
    if (popupX !== null && popupY !== null) {
      spawnPopup(popupX, popupY, `+${finalGold}G`, "#fde047", true);
    }
    return finalGold;
  }

  function triggerJustCombo(label, x, y, withHitstop = false) {
    const maxStacks = config.justComboMaxStacks ?? DEFAULT_CONFIG.justComboMaxStacks;
    justCombo = Math.min(maxStacks, justCombo + 1);
    justComboTimer = config.justComboDurationSec ?? DEFAULT_CONFIG.justComboDurationSec;
    bonusScore += (config.justComboScoreBase ?? DEFAULT_CONFIG.justComboScoreBase) * justCombo;
    addUltGauge(config.justComboUltBonus ?? DEFAULT_CONFIG.justComboUltBonus);
    audio.playJustBonus();
    spawnParticles(x, y, "#38bdf8", 10, 1.0);
    spawnPopup(x, y, `${label} x${justCombo}!`, "#38bdf8", true);
    if (withHitstop) {
      hitstopTimer = Math.max(hitstopTimer, 0.036);
    }
  }

  function resetRun() {
    speed = config.baseSpeed;
    distanceMeters = 0;
    bonusScore = 0;
    score = 0;
    runGold = 0;
    groundScroll = 0;
    bgScroll = 0;
    obstacles = [];
    monsters = [];
    waves = [];
    projectiles = [];
    enemyProjectiles = [];
    particles = [];
    popups = [];
    airRings = [];
    groundImpacts = [];
    lastObstacleType = null;
    sameTypeStreak = 0;
    enemyFireGlobalTimer = 0;
    boss = null;
    nextSpawnDist = 320;
    currentZone = 0;
    nextBossStage = 1;
    midBossTriggeredForStage = false;
    nextMidBossSpec = getMidBossSpec(1, config);
    nextGateSpec = getBossSpec(1, config);
    phase = "RUNNING";
    phaseTimer = 0;
    bannerText = "";
    bannerTimer = 0;
    gameOverReason = "";
    ultGauge = 0;
    justCombo = 0;
    justComboTimer = 0;
    hitstopTimer = 0;

    slashState.active = false;
    slashState.timer = 0;
    slashState.cooldown = 0;
    slashState.box = null;

    player.y = GROUND_Y;
    player.vy = 0;
    player.onGround = true;
    player.isDucking = false;
    player.isGliding = false;
    player.glideMax = config.airGlideMaxSec ?? DEFAULT_CONFIG.airGlideMaxSec;
    player.glideRemaining = player.glideMax;
    player.glideRingTimer = 0;
    player.slideDustTimer = 0;
    player.jumpsUsed = 0;
    player.flipTimer = 0;
    player.flipAngle = 0;
    player.flipTrails = [];
    player.jumpBufferTimer = 0;
    player.coyoteTimer = config.coyoteTimeMs / 1000;
    player.jumpStartElapsed = 99;
    player.animTime = 0;

    input.jumpHeld = false;
    input.duckHeld = false;
    gameState = "PLAYING";
    notifyStateChange();
  }

  function triggerJumpPress() {
    if (inputLocked) return;
    if (gameState === "TITLE") {
      resetRun();
      return;
    }
    if (gameState === "GAMEOVER") {
      if (gameOverLockout <= 0) resetRun();
      return;
    }
    input.jumpHeld = true;
    player.jumpBufferTimer = config.jumpBufferMs / 1000;
  }

  function triggerJumpRelease() {
    const wasGliding = player.isGliding;
    input.jumpHeld = false;
    player.isGliding = false;
    if (gameState === "PLAYING" && player.vy < 0 && !wasGliding) {
      player.vy *= config.jumpCutMult;
    }
  }

  function computeSlashBox() {
    const pv = player.getVisualBox();
    const weapon = getActiveWeapon();
    const range = weapon.rangePx || config.slashRangePx;
    const h = config.slashHeightPx;
    return {
      x: pv.x + pv.w - 10,
      y: pv.y + pv.h / 2 - h / 2 - 4,
      w: range,
      h
    };
  }

  function triggerAttack() {
    if (inputLocked || gameState !== "PLAYING") return;
    if (slashState.cooldown > 0) return;

    const weapon = getActiveWeapon();
    const cdSec = (config.slashCooldownMs / 1000) * (weapon.cooldownMult || 1.0);
    slashState.cooldown = cdSec;
    audio.playSlash();

    if (weapon.attackMode === "ranged") {
      // 추후 원거리 무기 추가 시 자동 작동하는 투사체 경로
      const pv = player.getVisualBox();
      projectiles.push({
        id: ++slashSeq,
        x: pv.x + pv.w + 4,
        y: pv.y + pv.h * 0.42,
        w: weapon.projectileW || 26,
        h: weapon.projectileH || 10,
        vx: weapon.projectileSpeed || 820,
        damage: getPlayerAtk()
      });
      return;
    }

    // 기본 근접 베기(KeyX)
    slashState.active = true;
    slashState.id = ++slashSeq;
    slashState.duration = config.slashDurationMs / 1000;
    slashState.timer = slashState.duration;
    slashState.box = computeSlashBox();
  }

  function triggerUltimate() {
    if (inputLocked || gameState !== "PLAYING") return;
    if (ultGauge < config.ultMaxGauge) return;

    ultGauge = 0;
    const pv = player.getVisualBox();
    const waveH = config.ultWaveHeight;
    const waveY = Math.max(20, Math.min(GROUND_Y - waveH + 14, pv.y + pv.h / 2 - waveH / 2));

    waves.push({
      id: ++waveSeq,
      x: pv.x + pv.w - 10,
      y: waveY,
      w: config.ultWaveWidth,
      h: waveH,
      vx: config.ultWaveSpeed,
      damage: Math.round(getPlayerAtk() * config.ultWaveDamageMult)
    });

    audio.playUltimate();
    triggerShake(7, 0.22);
    spawnParticles(pv.x + pv.w + 12, pv.y + pv.h / 2, "#fde047", 18, 1.3);
    spawnPopup(pv.x + pv.w + 30, pv.y - 12, "광역 검기!", "#fde047", true);
  }

  function onKeyDown(e) {
    if (inputLocked) return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
      return;
    }
    if (["ArrowDown", "ArrowUp", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === "KeyZ" && !e.repeat) {
      triggerJumpPress();
    } else if (e.code === "ArrowDown") {
      input.duckHeld = true;
    } else if (e.code === "KeyX" && !e.repeat) {
      triggerAttack();
    } else if (e.code === "KeyC" && !e.repeat) {
      triggerUltimate();
    } else if ((e.code === "Enter" || e.code === "KeyR") && gameState === "GAMEOVER" && gameOverLockout <= 0) {
      resetRun();
    }
  }

  function onKeyUp(e) {
    if (e.code === "KeyZ") triggerJumpRelease();
    else if (e.code === "ArrowDown") input.duckHeld = false;
  }

  function onTouchStart(e) {
    if (inputLocked) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const midX = rect.left + rect.width * 0.5;
    for (const touch of e.changedTouches) {
      if (touch.clientX < midX) {
        if (input.leftTouchId === null) {
          input.leftTouchId = touch.identifier;
          input.leftStartY = touch.clientY;
          triggerJumpPress();
        }
      } else {
        if (gameState !== "PLAYING") {
          triggerJumpPress();
        } else {
          const relX = (touch.clientX - rect.left) / rect.width;
          const relY = (touch.clientY - rect.top) / rect.height;
          // 우측 하단 필살기 버튼 영역 탭 시 즉시 광역 검기 발동
          if (ultGauge >= config.ultMaxGauge && relX >= 0.80 && relY >= 0.78) {
            triggerUltimate();
          } else {
            if (input.rightTouchId === null) {
              input.rightTouchId = touch.identifier;
              input.rightStartY = touch.clientY;
              input.rightSwipeTriggered = false;
            }
            triggerAttack();
          }
        }
      }
    }
  }

  function onTouchMove(e) {
    if (inputLocked) return;
    e.preventDefault();
    for (const touch of e.changedTouches) {
      if (touch.identifier === input.leftTouchId) {
        const dy = touch.clientY - input.leftStartY;
        if (dy >= config.swipeDownPx) {
          input.duckHeld = true;
          const cancelSec = config.swipeCancelMs / 1000;
          if (
            gameState === "PLAYING" &&
            !player.onGround &&
            player.jumpsUsed <= 1 &&
            player.jumpStartElapsed < cancelSec &&
            (GROUND_Y - player.y) < 52
          ) {
            player.y = GROUND_Y;
            player.vy = 0;
            player.onGround = true;
            player.jumpsUsed = 0;
            player.isDucking = true;
          }
        }
      } else if (touch.identifier === input.rightTouchId && !input.rightSwipeTriggered) {
        const dyUp = input.rightStartY - touch.clientY;
        if (dyUp >= config.swipeUpUltPx && ultGauge >= config.ultMaxGauge) {
          input.rightSwipeTriggered = true;
          triggerUltimate();
        }
      }
    }
  }

  function onTouchEnd(e) {
    e.preventDefault();
    for (const touch of e.changedTouches) {
      if (touch.identifier === input.leftTouchId) {
        input.leftTouchId = null;
        input.duckHeld = false;
        triggerJumpRelease();
      } else if (touch.identifier === input.rightTouchId) {
        input.rightTouchId = null;
        input.rightSwipeTriggered = false;
      }
    }
  }

  function getDifficultyRatio() {
    // 구역(관문 돌파)과 누적 주행 거리에 따라 0.0(초반 여유) -> 1.0(고난이도 빡빡함)으로 완만 상승
    const zoneTerm = currentZone * 0.22;
    const distTerm = Math.min(0.45, distanceMeters / 2200);
    return Math.max(0, Math.min(1, zoneTerm + distTerm));
  }

  function getAxeSwingHalfSpan() {
    const h = config.obsAirMidH ?? DEFAULT_CONFIG.obsAirMidH;
    const clearance = config.obsAirMidClearance ?? DEFAULT_CONFIG.obsAirMidClearance;
    const ampRad = ((config.obsAirMidSwingAmpDeg ?? DEFAULT_CONFIG.obsAirMidSwingAmpDeg) * Math.PI) / 180;
    const ropeLen = Math.max(40, GROUND_Y - clearance - h / 2);
    return ropeLen * Math.sin(ampRad);
  }

  function getAxeSafeMargin() {
    const diff = getDifficultyRatio();
    const maxMargin = config.obsAirMidSafeMarginPx ?? DEFAULT_CONFIG.obsAirMidSafeMarginPx;
    const minMargin = Math.min(maxMargin, config.obsAirMidMinSafeMarginPx ?? DEFAULT_CONFIG.obsAirMidMinSafeMarginPx);
    return maxMargin - diff * (maxMargin - minMargin);
  }

  function computeNextSpawnDist() {
    const derived = getDerivedPhysics(config);
    const diff = getDifficultyRatio();

    const baseReactMs = config.reactBufferMs ?? DEFAULT_CONFIG.reactBufferMs;
    const minReactMs = Math.min(baseReactMs, config.minReactBufferMs ?? DEFAULT_CONFIG.minReactBufferMs);
    const effectiveReactMs = baseReactMs - diff * (baseReactMs - minReactMs);

    const baseExtra = config.extraGapFactor ?? DEFAULT_CONFIG.extraGapFactor;
    const minExtra = Math.min(baseExtra, config.minExtraGapFactor ?? DEFAULT_CONFIG.minExtraGapFactor);
    const effectiveExtra = baseExtra - diff * (baseExtra - minExtra);

    const minSafeGap = speed * (derived.airTime + effectiveReactMs / 1000);
    const extraGap = Math.random() * speed * effectiveExtra;
    return minSafeGap + extraGap;
  }

  function getObstacleSpec(type) {
    if (type === "GROUND_LOW") {
      const w = config.obsGroundLowW ?? DEFAULT_CONFIG.obsGroundLowW;
      const h = config.obsGroundLowH ?? DEFAULT_CONFIG.obsGroundLowH;
      const inset = config.obsGroundLowInset ?? DEFAULT_CONFIG.obsGroundLowInset;
      return { type, spriteKey: "obs_ground_low", y: GROUND_Y - h, w, h, inset, color: "#f97316" };
    }
    if (type === "GROUND_HIGH") {
      const w = config.obsGroundHighW ?? DEFAULT_CONFIG.obsGroundHighW;
      const h = config.obsGroundHighH ?? DEFAULT_CONFIG.obsGroundHighH;
      const inset = config.obsGroundHighInset ?? DEFAULT_CONFIG.obsGroundHighInset;
      return { type, spriteKey: "obs_ground_high", y: GROUND_Y - h, w, h, inset, color: "#ea580c" };
    }
    if (type === "GROUND_WIDE") {
      const w = config.obsGroundWideW ?? DEFAULT_CONFIG.obsGroundWideW;
      const h = config.obsGroundWideH ?? DEFAULT_CONFIG.obsGroundWideH;
      const inset = config.obsGroundWideInset ?? DEFAULT_CONFIG.obsGroundWideInset;
      return { type, spriteKey: "obs_ground_wide", y: GROUND_Y - h, w, h, inset, color: "#f59e0b" };
    }
    if (type === "AIR_HIGH") {
      const w = config.obsAirHighW ?? DEFAULT_CONFIG.obsAirHighW;
      const h = config.obsAirHighH ?? DEFAULT_CONFIG.obsAirHighH;
      const clearance = config.obsAirHighClearance ?? DEFAULT_CONFIG.obsAirHighClearance;
      const inset = config.obsAirHighInset ?? DEFAULT_CONFIG.obsAirHighInset;
      return { type, spriteKey: "obs_air_high", y: GROUND_Y - clearance - h, w, h, inset, color: "#8b5cf6" };
    }
    if (type === "AIR_DROP") {
      const w = config.obsAirDropW ?? DEFAULT_CONFIG.obsAirDropW;
      const h = config.obsAirDropH ?? DEFAULT_CONFIG.obsAirDropH;
      const startClearance = config.obsAirDropStartClearance ?? DEFAULT_CONFIG.obsAirDropStartClearance;
      const endClearance = config.obsAirDropEndClearance ?? DEFAULT_CONFIG.obsAirDropEndClearance;
      const inset = config.obsAirDropInset ?? DEFAULT_CONFIG.obsAirDropInset;
      const startY = Math.max(8, GROUND_Y - startClearance - h);
      const targetY = Math.max(startY, GROUND_Y - endClearance - h);
      return {
        type: "AIR_DROP",
        spriteKey: "obs_air_drop",
        y: startY,
        startY,
        targetY,
        w,
        h,
        inset,
        color: "#ec4899",
        dropState: "IDLE_HIGH", // "IDLE_HIGH" | "WARNING" | "FALLING" | "LOCKED"
        dropTimer: 0,
        dropVy: 0,
        impactFlashTimer: 0
      };
    }
    if (type === "GROUND_POP") {
      const w = config.obsGroundPopW ?? DEFAULT_CONFIG.obsGroundPopW;
      const startH = config.obsGroundPopStartH ?? DEFAULT_CONFIG.obsGroundPopStartH;
      const endH = Math.max(startH, config.obsGroundPopEndH ?? DEFAULT_CONFIG.obsGroundPopEndH);
      const inset = config.obsGroundPopInset ?? DEFAULT_CONFIG.obsGroundPopInset;
      return {
        type: "GROUND_POP",
        spriteKey: "obs_ground_pop",
        y: GROUND_Y - startH,
        w,
        h: startH,
        startH,
        endH,
        inset,
        color: "#eab308",
        popState: "IDLE_LOW", // "IDLE_LOW" | "WARNING" | "RISING" | "LOCKED"
        popTimer: 0,
        popVy: 0,
        impactFlashTimer: 0
      };
    }
    const w = config.obsAirMidW ?? DEFAULT_CONFIG.obsAirMidW;
    const h = config.obsAirMidH ?? DEFAULT_CONFIG.obsAirMidH;
    const clearance = config.obsAirMidClearance ?? DEFAULT_CONFIG.obsAirMidClearance;
    const inset = config.obsAirMidInset ?? DEFAULT_CONFIG.obsAirMidInset;
    const swingAmpRad = ((config.obsAirMidSwingAmpDeg ?? DEFAULT_CONFIG.obsAirMidSwingAmpDeg) * Math.PI) / 180;
    const swingSpeed = config.obsAirMidSwingSpeed ?? DEFAULT_CONFIG.obsAirMidSwingSpeed;
    const pivotY = 0;
    const ropeLen = Math.max(40, (GROUND_Y - clearance - h / 2) - pivotY);
    return {
      type: "AIR_MID",
      spriteKey: "obs_air_mid",
      y: GROUND_Y - clearance - h,
      w,
      h,
      inset,
      color: "#6366f1",
      pivotY,
      ropeLen,
      swingAmpRad,
      swingSpeed,
      swingPhase: Math.random() * Math.PI * 2,
      swingAngle: 0,
      animTime: 0
    };
  }

  function pickWeighted(entries) {
    const valid = entries.filter((e) => e.weight > 0);
    if (valid.length === 0) return entries[0].key;
    const total = valid.reduce((sum, e) => sum + e.weight, 0);
    let r = Math.random() * total;
    for (const e of valid) {
      r -= e.weight;
      if (r <= 0) return e.key;
    }
    return valid[valid.length - 1].key;
  }

  function pickObstacleType() {
    const maxRepeat = Math.max(1, config.maxSameTypeRepeat ?? DEFAULT_CONFIG.maxSameTypeRepeat);
    const entries = [
      { key: "GROUND_LOW", weight: config.obsWeightLow ?? DEFAULT_CONFIG.obsWeightLow },
      { key: "GROUND_HIGH", weight: config.obsWeightHigh ?? DEFAULT_CONFIG.obsWeightHigh },
      { key: "AIR_MID", weight: config.obsWeightAirMid ?? DEFAULT_CONFIG.obsWeightAirMid },
      { key: "GROUND_WIDE", weight: config.obsWeightWide ?? DEFAULT_CONFIG.obsWeightWide },
      { key: "AIR_HIGH", weight: config.obsWeightAirHigh ?? DEFAULT_CONFIG.obsWeightAirHigh },
      { key: "AIR_DROP", weight: config.obsWeightAirDrop ?? DEFAULT_CONFIG.obsWeightAirDrop },
      { key: "GROUND_POP", weight: config.obsWeightGroundPop ?? DEFAULT_CONFIG.obsWeightGroundPop }
    ];

    const filtered = (lastObstacleType && sameTypeStreak >= maxRepeat)
      ? entries.filter((e) => e.key !== lastObstacleType && e.weight > 0)
      : entries;

    const chosen = pickWeighted(filtered.length > 0 ? filtered : entries);
    if (chosen === lastObstacleType) {
      sameTypeStreak += 1;
    } else {
      lastObstacleType = chosen;
      sameTypeStreak = 1;
    }
    return chosen;
  }

  function estimateArrivalTime(distPx) {
    const dist = Math.max(0, distPx);
    const v0 = Math.max(100, speed);
    const a = Math.max(0, config.speedAccel ?? DEFAULT_CONFIG.speedAccel);
    const zoneCap = Math.min(config.maxSpeed, config.zoneSpeedCapBase + currentZone * config.zoneSpeedCapStep);
    if (a <= 0.01 || v0 >= zoneCap) {
      return dist / v0;
    }
    const tToCap = (zoneCap - v0) / a;
    const dToCap = v0 * tToCap + 0.5 * a * tToCap * tToCap;
    if (dist <= dToCap) {
      return (-v0 + Math.sqrt(v0 * v0 + 2 * a * dist)) / a;
    }
    return tToCap + (dist - dToCap) / zoneCap;
  }

  function pushObstacleAt(type, xPos) {
    const spec = getObstacleSpec(type);
    const obs = Object.assign({ x: xPos, collided: false }, spec);
    if (obs.type === "AIR_MID") {
      obs.anchorX = xPos + obs.w / 2;
      // 플레이어 중심(player.x + 22) 도달 시점에 도끼가 최저점(각도 0°)을 통과하도록 위상 정밀 동기화
      const playerCenterX = player.x + 22;
      const tArrive = estimateArrivalTime(obs.anchorX - playerCenterX);
      const dirOffset = Math.random() < 0.5 ? 0 : Math.PI; // 앞→뒤 또는 뒤→앞 스윙 방향 랜덤
      obs.swingDirOffset = dirOffset;
      obs.swingPhase = dirOffset - obs.swingSpeed * tArrive;
      obs.swingAngle = Math.sin(obs.swingPhase) * obs.swingAmpRad;
      const cx = obs.anchorX + Math.sin(obs.swingAngle) * obs.ropeLen;
      const cy = obs.pivotY + Math.cos(obs.swingAngle) * obs.ropeLen;
      obs.x = cx - obs.w / 2;
      obs.y = cy - obs.h / 2;
    }
    obstacles.push(obs);
    return obs;
  }

  function spawnObstacle(forcedType = null, xOffset = 0) {
    const type = forcedType || pickObstacleType();
    if (type === "AIR_MID") {
      // 진자 도끼는 좌우 스윙 반경 + 플레이어 안전 공간만큼 앞뒤로 넉넉히 띄워 배치
      const halfSpan = getAxeSwingHalfSpan();
      const safeMargin = getAxeSafeMargin();
      const leadPad = forcedType ? halfSpan : (halfSpan + safeMargin);
      const trailPad = halfSpan + safeMargin + (config.obsAirMidW ?? DEFAULT_CONFIG.obsAirMidW) * 0.5;
      pushObstacleAt("AIR_MID", LOGICAL_W + 20 + xOffset + leadPad);
      nextSpawnDist = xOffset + leadPad + trailPad + computeNextSpawnDist();
      return;
    }
    pushObstacleAt(type, LOGICAL_W + 20 + xOffset);
    nextSpawnDist = xOffset + computeNextSpawnDist();
  }

  function syncObstacleSizes() {
    for (const o of obstacles) {
      const spec = getObstacleSpec(o.type);
      o.w = spec.w;
      o.inset = spec.inset;
      if (o.type === "AIR_DROP") {
        o.h = spec.h;
        o.startY = spec.startY;
        o.targetY = spec.targetY;
        if (o.dropState === "IDLE_HIGH" || o.dropState === "WARNING") o.y = spec.startY;
        else if (o.dropState === "LOCKED") o.y = spec.targetY;
      } else if (o.type === "GROUND_POP") {
        o.startH = spec.startH;
        o.endH = spec.endH;
        if (o.popState === "IDLE_LOW" || o.popState === "WARNING") {
          o.h = spec.startH;
          o.y = GROUND_Y - o.h;
        } else if (o.popState === "LOCKED") {
          o.h = spec.endH;
          o.y = GROUND_Y - o.h;
        }
      } else if (o.type === "AIR_MID") {
        o.h = spec.h;
        o.ropeLen = spec.ropeLen;
        o.swingAmpRad = spec.swingAmpRad;
        o.swingSpeed = spec.swingSpeed;
        const playerCenterX = player.x + 22;
        if (o.anchorX != null && o.anchorX > playerCenterX) {
          const tRemain = estimateArrivalTime(o.anchorX - playerCenterX);
          const dirOffset = o.swingDirOffset || 0;
          o.swingPhase = dirOffset - o.swingSpeed * ((o.animTime || 0) + tRemain);
        }
      } else {
        o.h = spec.h;
        o.y = spec.y;
      }
    }
  }

  function rollMonsterFireCaster(forceFire = null) {
    if (forceFire === true) return true;
    if (forceFire === false) return false;
    const minDist = config.monsterFireMinDistM ?? DEFAULT_CONFIG.monsterFireMinDistM;
    if (distanceMeters < minDist) return false;
    const base = config.monsterFireChanceBase ?? DEFAULT_CONFIG.monsterFireChanceBase;
    const perZone = config.monsterFireChancePerZone ?? DEFAULT_CONFIG.monsterFireChancePerZone;
    const maxC = config.monsterFireChanceMax ?? DEFAULT_CONFIG.monsterFireChanceMax;
    const chance = Math.min(maxC, base + currentZone * perZone);
    return Math.random() < chance;
  }

  function spawnMonster(forcedKind = null, xOffset = 0, yOverride = null, forceFire = null) {
    let kind = forcedKind;
    if (!kind) {
      const bobWeight = config.monsterBobSpawnWeight ?? DEFAULT_CONFIG.monsterBobSpawnWeight;
      const r = Math.random();
      if (r < bobWeight) kind = "MONSTER_BOBBER";
      else if (currentZone >= 1 && r > 0.78) kind = "MONSTER_ARMORED";
      else if (r > 0.56) kind = "MONSTER_AIR";
      else kind = "MONSTER_GROUND";
    }

    const zoneScale = Math.pow(config.monsterZoneHpScale, currentZone);
    const baseHp = Math.round(config.monsterBaseHp * zoneScale);
    const baseGold = config.monsterGoldBase + currentZone * config.monsterGoldZoneBonus;
    const canShootFire = rollMonsterFireCaster(forceFire);

    let mob;
    if (kind === "MONSTER_BOBBER") {
      const h = 36;
      const minClear = config.monsterBobMinClearance ?? DEFAULT_CONFIG.monsterBobMinClearance;
      const maxClear = Math.max(minClear + 20, config.monsterBobMaxClearance ?? DEFAULT_CONFIG.monsterBobMaxClearance);
      const yLow = GROUND_Y - minClear - h;
      const yHigh = Math.max(16, GROUND_Y - maxClear - h);
      const midY = (yLow + yHigh) / 2;
      const ampY = Math.max(0, (yLow - yHigh) / 2);
      const phase = Math.random() * Math.PI * 2;
      mob = {
        kind,
        spriteKey: "monster_bobber",
        x: LOGICAL_W + 24 + xOffset,
        y: yOverride !== null ? yOverride : (midY + Math.sin(phase) * ampY),
        w: 44,
        h,
        inset: 5,
        bobMidY: midY,
        bobAmpY: ampY,
        bobPhase: phase,
        hp: Math.max(1, Math.round(baseHp * 0.95)),
        maxHp: Math.max(1, Math.round(baseHp * 0.95)),
        gold: Math.round(baseGold * (config.bobberGoldMult ?? DEFAULT_CONFIG.bobberGoldMult)),
        score: config.monsterScoreBase + 20,
        ultGain: config.ultGainMonsterKill + 3,
        color: "#14b8a6",
        animTime: Math.random() * 4,
        hitFlashTimer: 0,
        lastHitSlashId: -1,
        lastHitWaveId: -1,
        canShootFire,
        fireState: "IDLE",
        fireTimer: 0,
        fireWarnSec: config.monsterFireWarnSec ?? DEFAULT_CONFIG.monsterFireWarnSec
      };
    } else if (kind === "MONSTER_AIR") {
      mob = {
        kind,
        spriteKey: "monster_air",
        x: LOGICAL_W + 24 + xOffset,
        y: yOverride !== null ? yOverride : GROUND_Y - 82,
        w: 44,
        h: 36,
        inset: 5,
        hp: Math.max(1, Math.round(baseHp * 0.9)),
        maxHp: Math.max(1, Math.round(baseHp * 0.9)),
        gold: Math.round(baseGold * config.airMonsterGoldMult),
        score: config.monsterScoreBase + 15,
        ultGain: config.ultGainMonsterKill + 2,
        color: "#d946ef",
        animTime: Math.random() * 4,
        hitFlashTimer: 0,
        lastHitSlashId: -1,
        lastHitWaveId: -1,
        canShootFire,
        fireState: "IDLE",
        fireTimer: 0,
        fireWarnSec: config.monsterFireWarnSec ?? DEFAULT_CONFIG.monsterFireWarnSec
      };
    } else if (kind === "MONSTER_ARMORED") {
      const hp = Math.round(baseHp * config.armoredHpMult);
      mob = {
        kind,
        spriteKey: "monster_armored",
        x: LOGICAL_W + 24 + xOffset,
        y: yOverride !== null ? yOverride : GROUND_Y - 62,
        w: 52,
        h: 62,
        inset: 6,
        hp,
        maxHp: hp,
        gold: Math.round(baseGold * config.armoredGoldMult),
        score: config.monsterScoreBase * 2,
        ultGain: config.ultGainMonsterKill + 7,
        color: "#e11d48",
        animTime: Math.random() * 4,
        hitFlashTimer: 0,
        lastHitSlashId: -1,
        lastHitWaveId: -1,
        canShootFire,
        fireState: "IDLE",
        fireTimer: 0,
        fireWarnSec: config.monsterFireWarnSec ?? DEFAULT_CONFIG.monsterFireWarnSec
      };
    } else {
      mob = {
        kind: "MONSTER_GROUND",
        spriteKey: "monster_ground",
        x: LOGICAL_W + 24 + xOffset,
        y: yOverride !== null ? yOverride : GROUND_Y - 46,
        w: 42,
        h: 46,
        inset: 5,
        hp: baseHp,
        maxHp: baseHp,
        gold: baseGold,
        score: config.monsterScoreBase,
        ultGain: config.ultGainMonsterKill,
        color: "#f43f5e",
        animTime: Math.random() * 4,
        hitFlashTimer: 0,
        lastHitSlashId: -1,
        lastHitWaveId: -1,
        canShootFire,
        fireState: "IDLE",
        fireTimer: 0,
        fireWarnSec: config.monsterFireWarnSec ?? DEFAULT_CONFIG.monsterFireWarnSec
      };
    }

    monsters.push(mob);
    nextSpawnDist = xOffset + computeNextSpawnDist();
  }

  function spawnPattern(forcedPattern = null) {
    const allowMobCombo = (config.monsterSpawnChance ?? DEFAULT_CONFIG.monsterSpawnChance) > 0;
    const pattern = forcedPattern || pickWeighted([
      { key: "STAIR_LOW_HIGH", weight: config.patWeightStair ?? DEFAULT_CONFIG.patWeightStair },
      { key: "JUMP_THEN_DUCK", weight: config.patWeightJumpDuck ?? DEFAULT_CONFIG.patWeightJumpDuck },
      { key: "DUCK_THEN_JUMP", weight: config.patWeightDuckJump ?? DEFAULT_CONFIG.patWeightDuckJump },
      { key: "DOUBLE_LOW_HOP", weight: config.patWeightDoubleHop ?? DEFAULT_CONFIG.patWeightDoubleHop },
      { key: "MOB_COMBO", weight: allowMobCombo ? (config.patWeightMobCombo ?? DEFAULT_CONFIG.patWeightMobCombo) : 0 },
      { key: "DROP_TRAP", weight: config.patWeightDropTrap ?? DEFAULT_CONFIG.patWeightDropTrap },
      { key: "POP_TRAP", weight: config.patWeightPopTrap ?? DEFAULT_CONFIG.patWeightPopTrap }
    ]);

    const diff = getDifficultyRatio();
    const tighten = 1 - diff * (config.patternDifficultyTighten ?? DEFAULT_CONFIG.patternDifficultyTighten);
    const minStepSec = Math.max(0.42, (config.patternMinStepSec ?? DEFAULT_CONFIG.patternMinStepSec) - diff * 0.08);
    const minComboSec = Math.max(0.50, (config.patternMinComboSec ?? DEFAULT_CONFIG.patternMinComboSec) - diff * 0.08);
    const stepGap = Math.max(
      Math.round((config.patternStepGapPx ?? DEFAULT_CONFIG.patternStepGapPx) * tighten),
      Math.round(speed * minStepSec)
    );
    const comboGap = Math.max(
      Math.round((config.patternComboGapPx ?? DEFAULT_CONFIG.patternComboGapPx) * tighten),
      Math.round(speed * minComboSec)
    );
    const axeHalfSpan = getAxeSwingHalfSpan();
    const axeMargin = getAxeSafeMargin();
    const axeComboPad = Math.round(axeHalfSpan + axeMargin * 0.55);
    const baseX = LOGICAL_W + 20;
    let totalSpan = 0;

    if (pattern === "STAIR_LOW_HIGH") {
      pushObstacleAt("GROUND_LOW", baseX);
      pushObstacleAt("GROUND_HIGH", baseX + stepGap);
      totalSpan = stepGap + (config.obsGroundHighW ?? DEFAULT_CONFIG.obsGroundHighW);
    } else if (pattern === "JUMP_THEN_DUCK") {
      // 낮은 장애물 착지 공간이 도끼 좌측 스윙 끝과 절대 겹치지 않도록 자동 확보
      const axeX = baseX + comboGap + axeComboPad;
      pushObstacleAt("GROUND_LOW", baseX);
      pushObstacleAt("AIR_MID", axeX);
      totalSpan = (axeX - baseX) + axeHalfSpan + axeMargin + (config.obsAirMidW ?? DEFAULT_CONFIG.obsAirMidW);
    } else if (pattern === "DUCK_THEN_JUMP") {
      // 도끼 앞뒤 스윙 공간을 모두 확보해 숙이기 통과 후 안전하게 점프 가능
      const axeLead = Math.round(axeHalfSpan + axeMargin * 0.5);
      const axeX = baseX + axeLead;
      const highX = axeX + comboGap + axeComboPad;
      pushObstacleAt("AIR_MID", axeX);
      pushObstacleAt("GROUND_HIGH", highX);
      totalSpan = (highX - baseX) + (config.obsGroundHighW ?? DEFAULT_CONFIG.obsGroundHighW);
    } else if (pattern === "DOUBLE_LOW_HOP") {
      pushObstacleAt("GROUND_LOW", baseX);
      pushObstacleAt("GROUND_LOW", baseX + stepGap);
      totalSpan = stepGap + (config.obsGroundLowW ?? DEFAULT_CONFIG.obsGroundLowW);
    } else if (pattern === "DROP_TRAP") {
      // 낮은 장애물 점프 직후 공중 박스가 쿵! 내려와 숙이기를 유도하는 함정 콤보
      pushObstacleAt("GROUND_LOW", baseX);
      pushObstacleAt("AIR_DROP", baseX + comboGap);
      totalSpan = comboGap + (config.obsAirDropW ?? DEFAULT_CONFIG.obsAirDropW);
    } else if (pattern === "POP_TRAP") {
      // 진자 도끼 스윙 범위 바깥으로 쿵! 솟음 기둥을 안전하게 이격 배치
      const axeLead = Math.round(axeHalfSpan + axeMargin * 0.5);
      const axeX = baseX + axeLead;
      const popX = axeX + comboGap + axeComboPad;
      pushObstacleAt("AIR_MID", axeX);
      pushObstacleAt("GROUND_POP", popX);
      totalSpan = (popX - baseX) + (config.obsGroundPopW ?? DEFAULT_CONFIG.obsGroundPopW);
    } else {
      // MOB_COMBO: 낮은 장애물 점프 직후 공중에서 X 베기로 격추하는 액션 콤보
      pushObstacleAt("GROUND_LOW", baseX);
      spawnMonster("MONSTER_AIR", Math.round(stepGap * 0.45), GROUND_Y - 122);
      totalSpan = Math.round(stepGap * 0.45) + 48;
    }

    nextSpawnDist = totalSpan + computeNextSpawnDist();
  }

  function spawnCustomSequence(items = [], gapPx = 240) {
    if (!Array.isArray(items) || items.length === 0) return;
    let offset = 0;
    for (const item of items) {
      if (item === "MONSTER_FIRE") {
        spawnMonster("MONSTER_GROUND", offset, null, true);
      } else if (item === "MONSTER_GROUND" || item === "MONSTER_AIR" || item === "MONSTER_ARMORED" || item === "MONSTER_BOBBER") {
        spawnMonster(item, offset);
      } else {
        pushObstacleAt(item, LOGICAL_W + 20 + offset);
      }
      offset += Math.max(80, Number(gapPx) || 240);
    }
    nextSpawnDist = offset + computeNextSpawnDist();
  }

  function spawnTrackEntity() {
    const patternChance = config.patternSpawnChance ?? DEFAULT_CONFIG.patternSpawnChance;
    if (Math.random() < patternChance) {
      spawnPattern();
      return;
    }
    if (Math.random() < config.monsterSpawnChance) {
      spawnMonster();
    } else {
      spawnObstacle();
    }
  }

  function startBossApproach(spec = nextGateSpec) {
    const isMid = Boolean(spec.isMidBoss);
    phase = "BOSS_WARNING";
    phaseTimer = isMid ? Math.max(1.2, config.bossWarningSec * 0.75) : config.bossWarningSec;
    // 아직 화면에 진입하지 않은 오프스크린 대기 장애물/몬스터는 즉시 정리해 보스 패턴과 겹치는 확정 사망을 차단
    obstacles = obstacles.filter((o) => {
      const leadX = o.type === "AIR_MID"
        ? ((o.anchorX ?? o.x) - getAxeSwingHalfSpan())
        : o.x;
      return leadX < LOGICAL_W - 24;
    });
    monsters = monsters.filter((m) => m.x < LOGICAL_W - 24);
    const bonusTime = isMid ? 0 : getArtifacts().bossTimeBonusSec;
    const farX = config.bossFarX ?? DEFAULT_CONFIG.bossFarX;
    const nearX = config.bossEngageX ?? DEFAULT_CONFIG.bossEngageX;
    const moveDur = config.bossMoveDurationSec ?? DEFAULT_CONFIG.bossMoveDurationSec;
    const farCount = isMid
      ? (config.midBossFarAttacks ?? DEFAULT_CONFIG.midBossFarAttacks)
      : (config.bossFarAttacksPerCycle ?? DEFAULT_CONFIG.bossFarAttacksPerCycle);

    boss = {
      stage: spec.stage,
      isMidBoss: isMid,
      name: spec.name,
      spriteKey: spec.spriteKey,
      x: LOGICAL_W + 60,
      targetX: farX,
      farX,
      nearX,
      y: GROUND_Y - (isMid ? 116 : 152),
      w: isMid ? 104 : 144,
      h: isMid ? 116 : 152,
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      rewardGold: spec.rewardGold,
      rewardScore: spec.rewardScore,
      timeRemaining: spec.timeLimitSec + bonusTime,
      timeLimit: spec.timeLimitSec + bonusTime,
      attackInterval: spec.attackInterval,
      telegraphSec: spec.telegraphSec,

      rangeMode: "FAR", // "FAR" | "MOVING_NEAR" | "NEAR" | "MOVING_FAR" | "STUNNED" | "RETREATING"
      moveStartX: LOGICAL_W + 60,
      moveTargetX: farX,
      moveTimer: 0,
      moveDuration: moveDur,
      attacksLeftInRange: farCount,
      lastMeleePattern: null,
      lastFarPattern: null,
      action: null,
      attackTimer: 0.72,

      stunGauge: 0,
      stunThreshold: spec.stunThreshold,
      stunTimer: 0,
      stunDuration: config.bossStunDurationSec ?? DEFAULT_CONFIG.bossStunDurationSec,
      stunBreakCount: 0,

      animState: "far_idle",
      animTime: 0,
      hitFlashTimer: 0,
      strikeOffsetX: 0,
      strikeOffsetY: 0,
      lastHitSlashId: -1,
      lastHitWaveId: -1
    };

    if (isMid) {
      showBanner(`⚔ STAGE ${spec.stage} MID-BOSS · ${spec.name}`, "#fb923c", phaseTimer);
    } else {
      showBanner(`⚠ STAGE ${spec.stage} GATE BOSS · ${spec.name}`, "#f43f5e", phaseTimer);
    }
    audio.playBossWarning();
  }

  function startBossMove(targetMode) {
    if (!boss) return;
    boss.action = null;
    boss.strikeOffsetX = 0;
    boss.strikeOffsetY = 0;
    boss.rangeMode = targetMode;
    boss.moveStartX = boss.x;
    boss.moveTargetX = targetMode === "MOVING_NEAR" ? (config.bossEngageX ?? DEFAULT_CONFIG.bossEngageX) : (config.bossFarX ?? DEFAULT_CONFIG.bossFarX);
    boss.moveDuration = config.bossMoveDurationSec ?? DEFAULT_CONFIG.bossMoveDurationSec;
    boss.moveTimer = boss.moveDuration;
    boss.animState = targetMode === "MOVING_NEAR" ? "dash_in" : "dash_out";
    audio.playBossDash();
  }

  function triggerBossStun() {
    if (!boss || boss.isMidBoss || boss.rangeMode === "STUNNED") return;
    boss.rangeMode = "STUNNED";
    boss.action = null;
    boss.strikeOffsetX = 0;
    boss.strikeOffsetY = 0;
    boss.stunTimer = config.bossStunDurationSec ?? DEFAULT_CONFIG.bossStunDurationSec;
    boss.stunDuration = boss.stunTimer;
    boss.stunGauge = boss.stunThreshold;
    boss.animState = "stunned";
    enemyProjectiles = []; // 기절 브레이크 시 보스 투사체 안전 정리

    audio.playBossStun();
    triggerShake(10, 0.28);
    spawnParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, "#fde047", 28, 1.5);
    spawnParticles(boss.x + boss.w / 2, boss.y + 30, "#38bdf8", 18, 1.3);
    showBanner(`⚡ BREAK! 기절 극딜타임 (피해 ${config.bossStunDamageMult}배 · 타이머 정지)`, "#fde047", 1.7);
  }

  function startBossAction(kind) {
    if (!boss) return;
    const isMid = boss.isMidBoss;
    const tele = boss.telegraphSec;

    if (kind === "MID_FIREBALL" || kind === "BOSS_FIREBALL" || kind === "BOSS_FIREBALL_SMALL") {
      const resolvedKind = isMid ? "MID_FIREBALL" : "BOSS_FIREBALL_SMALL";
      const volley = !isMid && boss.stage >= 2 ? 2 : 1;
      const warnSec = config.bossFireballWarnSec ?? DEFAULT_CONFIG.bossFireballWarnSec;
      boss.action = {
        kind: resolvedKind,
        state: "WINDUP",
        timer: warnSec,
        duration: warnSec,
        shotsRemaining: volley
      };
      boss.animState = isMid ? "fireball_cast" : "fireball_small_cast";
      audio.playFireCharge();
      return;
    }

    if (kind === "BOSS_FIREBALL_BIG") {
      const warnSec = config.bossBigFireballWarnSec ?? DEFAULT_CONFIG.bossBigFireballWarnSec;
      const bigW = config.bossBigFireballWidthPx ?? DEFAULT_CONFIG.bossBigFireballWidthPx;
      const bigH = config.bossBigFireballHeightPx ?? DEFAULT_CONFIG.bossBigFireballHeightPx;
      const bigClear = config.bossBigFireballClearancePx ?? DEFAULT_CONFIG.bossBigFireballClearancePx;
      const bigIy = config.bossBigFireballInsetYPx ?? DEFAULT_CONFIG.bossBigFireballInsetYPx;
      const safeLineY = GROUND_Y - bigClear;
      const fbTopY = safeLineY + bigIy - bigH;
      boss.action = {
        kind: "BOSS_FIREBALL_BIG",
        state: "WINDUP",
        timer: warnSec,
        duration: warnSec,
        shotsRemaining: 1,
        fbW: bigW,
        fbH: bigH,
        fbTopY,
        fbInsetY: bigIy,
        safeLineY
      };
      boss.animState = "fireball_big_cast";
      audio.playFireCharge();
      return;
    }

    if (kind === "MID_LOW_BOLT") {
      const warnSec = (config.bossFireballWarnSec ?? DEFAULT_CONFIG.bossFireballWarnSec) + 0.08;
      boss.action = {
        kind,
        state: "WINDUP",
        timer: warnSec,
        duration: warnSec,
        shotsRemaining: 1
      };
      boss.animState = "low_bolt_cast";
      audio.playFireCharge();
      return;
    }

    if (kind === "BOSS_LASER_LOW" || kind === "BOSS_LASER_HIGH") {
      const chargeSec = config.bossLaserChargeSec ?? DEFAULT_CONFIG.bossLaserChargeSec;
      const isLow = kind === "BOSS_LASER_LOW";
      boss.action = {
        kind,
        state: "WINDUP",
        timer: chargeSec,
        duration: chargeSec,
        lane: isLow ? "LASER_LOW" : "LASER_HIGH",
        y: isLow ? GROUND_Y - 46 : GROUND_Y - 94,
        h: isLow ? 46 : 52,
        nearMissClose: false
      };
      boss.animState = "laser_charge";
      audio.playLaserCharge();
      return;
    }

    if (kind === "BOTH_SLAM") {
      const slamWarn = tele + (config.bossSlamExtraWarnSec ?? DEFAULT_CONFIG.bossSlamExtraWarnSec);
      const slamH = config.bossSlamHeightPx ?? DEFAULT_CONFIG.bossSlamHeightPx;
      boss.action = {
        kind,
        state: "WINDUP",
        timer: slamWarn,
        duration: slamWarn,
        lane: "SLAM",
        y: GROUND_Y - slamH,
        h: slamH,
        nearMissClose: false
      };
      boss.animState = "slam_windup";
      audio.playDropWarn();
      return;
    }

    if (kind === "RIGHT_SWEEP" || kind === "MID_MELEE_HIGH") {
      boss.action = {
        kind,
        state: "WINDUP",
        timer: tele,
        duration: tele,
        lane: "HIGH",
        y: GROUND_Y - 92,
        h: 46,
        nearMissClose: false
      };
      boss.animState = "right_windup";
      audio.playDropWarn();
      return;
    }

    // LEFT_SWIPE 또는 MID_MELEE_LOW (좌수 하단 횡쓸기)
    boss.action = {
      kind: isMid ? "MID_MELEE_LOW" : "LEFT_SWIPE",
      state: "WINDUP",
      timer: tele,
      duration: tele,
      lane: "LOW",
      y: GROUND_Y - 40,
      h: 40,
      nearMissClose: false
    };
    boss.animState = "left_windup";
    audio.playDropWarn();
  }

  function pickAndStartBossAttack() {
    if (!boss) return;
    if (boss.rangeMode === "FAR") {
      if (boss.isMidBoss) {
        const pool = ["MID_FIREBALL", "MID_LOW_BOLT"];
        const filtered = pool.filter((k) => k !== boss.lastFarPattern);
        const chosen = filtered[Math.floor(Math.random() * filtered.length)] || "MID_FIREBALL";
        boss.lastFarPattern = chosen;
        startBossAction(chosen);
      } else {
        const pool = ["BOSS_FIREBALL_SMALL", "BOSS_FIREBALL_BIG", "BOSS_LASER_LOW", "BOSS_LASER_HIGH"];
        const filtered = pool.filter((k) => k !== boss.lastFarPattern);
        const chosen = filtered[Math.floor(Math.random() * filtered.length)] || "BOSS_FIREBALL_SMALL";
        boss.lastFarPattern = chosen;
        startBossAction(chosen);
      }
      return;
    }

    if (boss.rangeMode === "NEAR") {
      if (boss.isMidBoss) {
        const pool = ["MID_MELEE_LOW", "MID_MELEE_HIGH"];
        const filtered = pool.filter((k) => k !== boss.lastMeleePattern);
        const chosen = filtered[Math.floor(Math.random() * filtered.length)] || "MID_MELEE_LOW";
        boss.lastMeleePattern = chosen;
        startBossAction(chosen);
      } else {
        // 스테이지 보스 근거리 3종: 좌수(하단) · 우수(상단) · 양손(땅에 찍기) 무작위 번갈아 실행
        const pool = ["LEFT_SWIPE", "RIGHT_SWEEP", "BOTH_SLAM"];
        const filtered = pool.filter((k) => k !== boss.lastMeleePattern);
        const chosen = filtered[Math.floor(Math.random() * filtered.length)] || "LEFT_SWIPE";
        boss.lastMeleePattern = chosen;
        startBossAction(chosen);
      }
    }
  }

  function getObstacleHitbox(o) {
    const ix = Math.min(o.inset, o.w * 0.4);
    const iy = Math.min(o.inset, o.h * 0.4);
    return { x: o.x + ix, y: o.y + iy, w: o.w - ix * 2, h: o.h - iy * 2 };
  }

  function getMonsterHitbox(m) {
    return { x: m.x + m.inset, y: m.y + m.inset, w: m.w - m.inset * 2, h: m.h - m.inset * 2 };
  }

  function getBossHurtbox(b) {
    const ox = b.strikeOffsetX || 0;
    const oy = b.strikeOffsetY || 0;
    return { x: b.x + ox - 12, y: b.y + oy, w: b.w + 12, h: b.h };
  }

  /**
   * 보스 공격의 실제 타격 범위와 시각 이펙트·예고선이 1:1로 100% 일치하도록 계산하는 단일 진실원
   */
  function getBossHazardBox(b, act, forTelegraph = false) {
    if (!b || !act || !act.lane) return null;
    const isLaser = act.lane === "LASER_LOW" || act.lane === "LASER_HIGH";
    if (isLaser) {
      return { x: 0, y: act.y + 4, w: Math.max(40, b.x + 22), h: Math.max(12, act.h - 8) };
    }

    const reach = config.bossMeleeReachPx ?? DEFAULT_CONFIG.bossMeleeReachPx;
    const waveW = config.bossSlamWaveWidthPx ?? DEFAULT_CONFIG.bossSlamWaveWidthPx;

    if (act.lane === "SLAM") {
      const originX = Math.max(80, b.x - 16);
      if (forTelegraph || act.state !== "ACTIVE") {
        // 양손 찍기 충격파가 실제로 휩쓸고 지나갈 바닥 지형 구간
        const left = Math.max(16, originX - 240);
        return { x: left, y: act.y + 4, w: Math.max(40, originX + 18 - left), h: Math.max(12, act.h - 6) };
      }
      // ACTIVE: 보스 양손 착지 지점(originX)에서 좌측으로 쇄도하는 이동형 지면 충격파!
      const p = Math.max(0, Math.min(1, 1 - (act.timer / Math.max(0.05, act.duration))));
      const travel = originX + 36;
      const frontX = originX - p * travel;
      const backX = Math.min(originX + 20, frontX + waveW);
      const clampedLeft = Math.max(0, frontX);
      const clampedW = Math.max(12, backX - clampedLeft);
      return { x: clampedLeft, y: act.y + 4, w: clampedW, h: Math.max(12, act.h - 6) };
    }

    // 근접 베기(좌수 하단 횡쓸기 / 우수 상단 후려치기): 보스 전방 돌진 검기 사거리와 1:1 일치!
    const lungePx = config.bossMeleeLungePx ?? DEFAULT_CONFIG.bossMeleeLungePx;
    const baseRight = b.x + (forTelegraph ? -lungePx * 0.15 : (b.strikeOffsetX || 0)) + 26;
    const right = Math.max(120, baseRight);
    const left = Math.max(36, b.x - reach);
    return { x: left, y: act.y + 3, w: Math.max(40, right - left), h: Math.max(12, act.h - 6) };
  }

  function spawnGroundImpact(x, w, kind = "CRACK") {
    groundImpacts.push({
      x,
      w,
      kind, // "CRACK" | "SCORCH" | "SLASH_GOUGE"
      life: kind === "CRACK" ? 2.4 : 1.15,
      maxLife: kind === "CRACK" ? 2.4 : 1.15,
      seed: Math.random() * 100
    });
    if (groundImpacts.length > 18) groundImpacts.shift();
  }

  function checkAABB(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function damageMonster(mob, dmg, index) {
    mob.hp -= dmg;
    mob.hitFlashTimer = 0.10;
    audio.playHit();
    spawnParticles(mob.x + mob.w / 2, mob.y + mob.h / 2, "#fb7185", 7);
    spawnPopup(mob.x + mob.w / 2, mob.y - 6, `-${dmg}`, "#ffffff");
    triggerShake(config.slashHitShakePx * 0.65, 0.08);

    if (mob.hp <= 0) {
      monsters.splice(index, 1);
      bonusScore += mob.score;
      addUltGauge(mob.ultGain);
      addGold(mob.gold, mob.x + mob.w / 2, mob.y - 22);
      audio.playKillGold();
      spawnParticles(mob.x + mob.w / 2, mob.y + mob.h / 2, "#fde047", 14, 1.2);
    }
  }

  function damageBoss(rawDmg, { isCrit = false, stunGain = 1.0, fromReflect = false } = {}) {
    if (!boss || phase !== "BOSS_FIGHT" || boss.rangeMode === "RETREATING") return;

    const isStunned = boss.rangeMode === "STUNNED";
    const stunMult = isStunned ? (config.bossStunDamageMult ?? DEFAULT_CONFIG.bossStunDamageMult) : 1.0;
    const dmg = Math.max(1, Math.round(rawDmg * stunMult));
    const critDisplay = isCrit || isStunned;

    boss.hp = Math.max(0, boss.hp - dmg);
    boss.hitFlashTimer = 0.09;

    const hitX = boss.x + 18;
    const hitY = boss.y + 38 + Math.random() * 52;
    spawnParticles(hitX, hitY, critDisplay ? "#fde047" : "#fb7185", critDisplay ? 16 : 8, critDisplay ? 1.35 : 1);
    spawnPopup(
      hitX,
      hitY - 10,
      isStunned ? `BREAK! -${dmg}` : (fromReflect ? `반사! -${dmg}` : (isCrit ? `CRIT! -${dmg}` : `-${dmg}`)),
      critDisplay ? "#fde047" : "#f8fafc",
      critDisplay
    );
    triggerShake(critDisplay ? 7 : config.slashHitShakePx, critDisplay ? 0.14 : 0.08);

    // 반사탄이 원거리(FAR) 보스에게 적중하면 근거리 돌진 타이밍을 1턴 앞당김!
    if (fromReflect && boss.rangeMode === "FAR" && boss.attacksLeftInRange > 0) {
      boss.attacksLeftInRange = Math.max(0, boss.attacksLeftInRange - 1);
    }

    if (boss.hp <= 0) {
      handleBossDefeated();
      return;
    }

    // 스테이지 보스 기절(그로기) 게이지 누적
    if (!boss.isMidBoss && !isStunned && stunGain > 0) {
      const comboStunMult = 1 + justCombo * (config.justComboStunPerStack ?? DEFAULT_CONFIG.justComboStunPerStack);
      boss.stunGauge = Math.min(boss.stunThreshold, boss.stunGauge + stunGain * comboStunMult);
      if (boss.stunGauge >= boss.stunThreshold) {
        triggerBossStun();
      }
    }
  }

  function handleBossDefeated() {
    if (!boss) return;
    const defeated = boss;
    const awardedGold = addGold(defeated.rewardGold, defeated.x + 50, defeated.y + 24);
    bonusScore += defeated.rewardScore;
    enemyProjectiles = [];

    spawnParticles(defeated.x + defeated.w / 2, defeated.y + defeated.h / 2, "#fde047", 34, 1.8);
    spawnParticles(defeated.x + defeated.w / 2, defeated.y + defeated.h / 2, "#38bdf8", 24, 1.5);
    audio.playBossClear();
    triggerShake(10, 0.30);

    if (defeated.isMidBoss) {
      addUltGauge(config.midBossClearUltBonus ?? DEFAULT_CONFIG.midBossClearUltBonus);
      persistLocalSave(saveData, disableSave);
      showBanner(`MID-BOSS CLEAR!  +${awardedGold.toLocaleString()}G · ULT +${config.midBossClearUltBonus}%`, "#fb923c", 1.5);
      boss = null;
      phase = "BOSS_CLEAR";
      phaseTimer = 1.3;
      notifyStateChange();
      return;
    }

    if (defeated.stage > saveData.bossProgress.clearedStage) {
      saveData.bossProgress.clearedStage = defeated.stage;
    }
    persistLocalSave(saveData, disableSave);

    showBanner(`GATE ${defeated.stage} CLEAR!  +${awardedGold.toLocaleString()}G`, "#fde047", config.bossClearBoostSec);
    boss = null;
    phase = "BOSS_CLEAR";
    phaseTimer = config.bossClearBoostSec;
    currentZone += 1;
    nextBossStage += 1;
    midBossTriggeredForStage = false;
    nextMidBossSpec = getMidBossSpec(nextBossStage, config);
    nextGateSpec = getBossSpec(nextBossStage, config);
    notifyStateChange();
  }

  function handleGameOver(reason = "장애물에 충돌했습니다.") {
    gameState = "GAMEOVER";
    gameOverLockout = 0.28;
    gameOverReason = reason;
    audio.playGameOver();
    triggerShake(8, 0.25);

    saveData.totalRuns += 1;
    if (score > saveData.bestScore) saveData.bestScore = score;
    if (distanceMeters > saveData.bestDistance) {
      saveData.bestDistance = Number(distanceMeters.toFixed(1));
    }
    persistLocalSave(saveData, disableSave);
    notifyStateChange();
  }

  function updateParticlesAndPopups(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y += pop.vy * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }
    for (let i = airRings.length - 1; i >= 0; i--) {
      const r = airRings[i];
      r.life -= dt;
      if (r.life <= 0) airRings.splice(i, 1);
    }
    const groundDx = gameState === "PLAYING" ? speed * dt : 0;
    for (let i = groundImpacts.length - 1; i >= 0; i--) {
      const gi = groundImpacts[i];
      gi.x -= groundDx;
      gi.life -= dt;
      if (gi.life <= 0 || gi.x + gi.w < -60) groundImpacts.splice(i, 1);
    }
  }

  function update(dt) {
    elapsed += dt;
    if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);
    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - dt);
      if (shakeTimer <= 0) shakeIntensity = 0;
    }
    if (gameOverLockout > 0) gameOverLockout = Math.max(0, gameOverLockout - dt);

    updateParticlesAndPopups(dt);
    if (gameState !== "PLAYING") return;

    // 저스트 패링 미세 히트스톱 (타격감용 36ms 정지 프레임)
    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - dt);
      return;
    }

    if (justComboTimer > 0) {
      justComboTimer = Math.max(0, justComboTimer - dt);
      if (justComboTimer <= 0) justCombo = 0;
    }

    // 1. 단순 속도 완급 조절 (Phase별 목표 속도)
    const zoneCap = Math.min(config.maxSpeed, config.zoneSpeedCapBase + currentZone * config.zoneSpeedCapStep);
    if (phase === "RUNNING") {
      speed = Math.min(zoneCap, Math.max(config.baseSpeed, speed + config.speedAccel * dt));
    } else if (phase === "BOSS_WARNING") {
      speed += (config.bossPaceSpeed - speed) * Math.min(1, dt * 3.8);
    } else if (phase === "BOSS_FIGHT") {
      speed = config.bossPaceSpeed;
    } else if (phase === "BOSS_CLEAR") {
      speed += (config.bossClearBoostSpeed - speed) * Math.min(1, dt * 4.5);
    }

    const dx = speed * dt;
    groundScroll = (groundScroll + dx) % 40;
    bgScroll += dx;

    // 보스 대치 중에는 관문 앞에서 거리 고정 (돌파해야 다음 구역으로!)
    if (phase === "RUNNING" || phase === "BOSS_CLEAR") {
      const dm = dx / 36;
      distanceMeters += dm;
      addUltGauge(dm * config.ultPassivePerMeter);
    }
    score = Math.floor(distanceMeters * 10) + bonusScore;

    // 2. 플레이어 점프 / 숙이기 / 급강하 물리 (Phase 1과 100% 동일 공식)
    player.animTime += dt;
    if (player.jumpBufferTimer > 0) player.jumpBufferTimer -= dt;
    if (player.onGround) {
      player.coyoteTimer = config.coyoteTimeMs / 1000;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
      player.jumpStartElapsed += dt;
    }

    const maxJumps = Math.max(1, config.maxJumps ?? DEFAULT_CONFIG.maxJumps);
    const doubleJumpMult = config.doubleJumpVelocityMult ?? DEFAULT_CONFIG.doubleJumpVelocityMult;

    if (player.jumpBufferTimer > 0) {
      if (player.onGround || player.coyoteTimer > 0) {
        // 1단 점프
        player.vy = -Math.abs(config.jumpVelocity);
        player.onGround = false;
        player.isDucking = false;
        player.jumpsUsed = 1;
        player.coyoteTimer = 0;
        player.jumpBufferTimer = 0;
        player.jumpStartElapsed = 0;
        audio.playJump();
      } else if (player.jumpsUsed < maxJumps) {
        // 공중 2단(더블) 점프 + 360° 전방 공중제비 회전
        player.vy = -Math.abs(config.jumpVelocity) * doubleJumpMult;
        player.isDucking = false;
        player.jumpsUsed += 1;
        player.flipDuration = Math.max(0.16, config.doubleJumpFlipSec ?? DEFAULT_CONFIG.doubleJumpFlipSec);
        player.flipTimer = player.flipDuration;
        player.flipAngle = 0;
        player.jumpBufferTimer = 0;
        player.jumpStartElapsed = 0;
        audio.playDoubleJump();
        airRings.push({ x: player.x + 22, y: player.y, life: 0.26, maxLife: 0.26, color: "#7dd3fc" });
        spawnParticles(player.x + 22, player.y, "#7dd3fc", 12, 0.9);
      }
    }

    // 공중제비 잔상 감쇠 갱신
    for (let ti = player.flipTrails.length - 1; ti >= 0; ti--) {
      player.flipTrails[ti].life -= dt;
      if (player.flipTrails[ti].life <= 0) player.flipTrails.splice(ti, 1);
    }

    if (player.flipTimer > 0) {
      player.flipTimer = Math.max(0, player.flipTimer - dt);
      const p = 1 - (player.flipTimer / Math.max(0.05, player.flipDuration));
      const eased = 1 - Math.pow(1 - p, 2.1);
      player.flipAngle = eased * Math.PI * 2;
      if (player.flipTimer <= 0) {
        player.flipAngle = 0;
      } else if (player.flipTrails.length < 7 && Math.floor(p * 12) !== Math.floor(((1 - (player.flipTimer + dt) / player.flipDuration)) * 12)) {
        const pv = player.getVisualBox();
        player.flipTrails.push({
          cx: pv.x + pv.w / 2,
          cy: pv.y + pv.h / 2,
          w: pv.w,
          h: pv.h,
          angle: player.flipAngle,
          life: 0.16,
          maxLife: 0.16
        });
      }
    }

    if (!player.onGround) {
      const glideEnabled = config.airGlideEnabled ?? DEFAULT_CONFIG.airGlideEnabled;
      const glideMax = config.airGlideMaxSec ?? DEFAULT_CONFIG.airGlideMaxSec;
      const glideGravity = config.airGlideGravity ?? DEFAULT_CONFIG.airGlideGravity;
      const glideMaxFall = config.airGlideMaxFallSpeed ?? DEFAULT_CONFIG.airGlideMaxFallSpeed;
      const glideTriggerVy = config.airGlideTriggerVy ?? DEFAULT_CONFIG.airGlideTriggerVy;
      player.glideMax = glideMax;

      const canGlide = glideEnabled &&
        !input.duckHeld &&
        input.jumpHeld &&
        player.jumpsUsed >= maxJumps &&
        player.glideRemaining > 0 &&
        player.vy >= glideTriggerVy;

      if (canGlide) {
        if (!player.isGliding) {
          player.isGliding = true;
          player.glideRingTimer = 0;
          if (player.flipTimer > 0) {
            player.flipTimer = 0;
            player.flipAngle = 0;
          }
          airRings.push({ x: player.x + 22, y: player.y + 2, life: 0.28, maxLife: 0.28, color: "#38bdf8" });
        }
        player.glideRemaining = Math.max(0, player.glideRemaining - dt);
        if (player.vy > glideMaxFall) {
          player.vy = Math.max(glideMaxFall, player.vy - 3800 * dt);
        } else {
          player.vy = Math.min(glideMaxFall, player.vy + glideGravity * dt);
        }
        player.glideRingTimer -= dt;
        if (player.glideRingTimer <= 0) {
          player.glideRingTimer = 0.24;
          airRings.push({ x: player.x + 22, y: player.y + 2, life: 0.24, maxLife: 0.24, color: "#7dd3fc" });
          spawnParticles(player.x + 22, player.y, "#7dd3fc", 3, 0.45);
        }
      } else {
        player.isGliding = false;
        let g = player.vy < 0 ? config.gravityUp : config.gravityDown;
        if (input.duckHeld) {
          g = config.fastFallGravity;
          // 공중 급강하 시 빠르게 자세 복귀
          if (player.flipTimer > 0) {
            player.flipTimer = 0;
            player.flipAngle = 0;
          }
        }
        player.vy += g * dt;
      }

      player.y += player.vy * dt;

      if (player.y < MIN_PLAYER_Y) {
        player.y = MIN_PLAYER_Y;
        if (player.vy < 0) player.vy = 0;
      }

      if (player.y >= GROUND_Y) {
        player.y = GROUND_Y;
        player.vy = 0;
        player.onGround = true;
        player.isGliding = false;
        player.glideRemaining = glideMax;
        player.jumpsUsed = 0;
        player.flipTimer = 0;
        player.flipAngle = 0;
      }
    } else {
      player.isGliding = false;
      player.glideMax = config.airGlideMaxSec ?? DEFAULT_CONFIG.airGlideMaxSec;
      player.glideRemaining = player.glideMax;
    }

    player.isDucking = player.onGround && input.duckHeld;
    if (player.isDucking) {
      player.slideDustTimer -= dt;
      if (player.slideDustTimer <= 0) {
        player.slideDustTimer = 0.065;
        spawnParticles(player.x + 10, GROUND_Y - 2, "#94a3b8", 2, 0.5);
      }
    } else {
      player.slideDustTimer = 0;
    }

    // 3. 기본 근접 베기 상태 갱신
    if (slashState.cooldown > 0) slashState.cooldown = Math.max(0, slashState.cooldown - dt);
    if (slashState.active) {
      slashState.timer -= dt;
      slashState.box = computeSlashBox();
      if (slashState.timer <= 0) {
        slashState.active = false;
        slashState.box = null;
      }
    }

    // 4. Phase 전환 및 스폰 관리
    const autoSpawnEnabled = hooks.isAutoSpawnEnabled ? hooks.isAutoSpawnEnabled() : true;
    const bossEnabled = hooks.isBossEnabled ? hooks.isBossEnabled() : true;

    if (phase === "RUNNING") {
      const midEnabled = config.midBossEnabled ?? DEFAULT_CONFIG.midBossEnabled;
      const preBossClear = config.preBossClearDistM ?? DEFAULT_CONFIG.preBossClearDistM;
      const upcomingBossDist = (!midBossTriggeredForStage && midEnabled && nextMidBossSpec)
        ? nextMidBossSpec.gateDistance
        : (nextGateSpec ? nextGateSpec.gateDistance : Infinity);
      const nearBossRunway = bossEnabled && (upcomingBossDist - distanceMeters) <= preBossClear;

      if (bossEnabled && midEnabled && !midBossTriggeredForStage && distanceMeters >= nextMidBossSpec.gateDistance) {
        midBossTriggeredForStage = true;
        startBossApproach(nextMidBossSpec);
      } else if (bossEnabled && distanceMeters >= nextGateSpec.gateDistance) {
        startBossApproach(nextGateSpec);
      } else if (autoSpawnEnabled && !nearBossRunway) {
        nextSpawnDist -= dx;
        if (nextSpawnDist <= 0) spawnTrackEntity();
      }
    } else if (phase === "BOSS_WARNING") {
      phaseTimer = Math.max(0, phaseTimer - dt);
      if (boss) {
        boss.animTime += dt;
        const totalWarn = boss.isMidBoss ? Math.max(1.2, config.bossWarningSec * 0.75) : config.bossWarningSec;
        const progress = Math.min(1, 1 - (phaseTimer / totalWarn));
        const eased = 1 - Math.pow(1 - progress, 3);
        boss.x = (LOGICAL_W + 60) + (boss.targetX - (LOGICAL_W + 60)) * eased;
      }
      // 잔여 트랙 장애물·투사체가 완전히 지나간 뒤에만 보스 공격 페이즈(BOSS_FIGHT) 개시 (진자 도끼+하단 공격 확정 사망 원천 차단)
      const trackClearForBoss = obstacles.length === 0 && enemyProjectiles.length === 0;
      if (phaseTimer <= 0 && trackClearForBoss) {
        if (boss) boss.x = boss.targetX;
        phase = "BOSS_FIGHT";
      }
    } else if (phase === "BOSS_CLEAR") {
      phaseTimer -= dt;
      if (phaseTimer <= 0) {
        phase = "RUNNING";
        speed = Math.min(zoneCap, config.baseSpeed + currentZone * 35);
        nextSpawnDist = 280;
      }
    }

    // 5. 장애물 이동, 낙하/솟음/진자 기믹 갱신 및 충돌 판정 (BOSS_CLEAR 무적 연출 구간 제외)
    const pBox = player.getHitbox();
    const pFrontX = player.x + 44;
    const dropLeadSec = config.obsAirDropTriggerLeadSec ?? DEFAULT_CONFIG.obsAirDropTriggerLeadSec;
    const dropWarnSec = config.obsAirDropWarnSec ?? DEFAULT_CONFIG.obsAirDropWarnSec;
    const dropInitSpeed = config.obsAirDropFallInitSpeed ?? DEFAULT_CONFIG.obsAirDropFallInitSpeed;
    const dropGravity = config.obsAirDropFallGravity ?? DEFAULT_CONFIG.obsAirDropFallGravity;

    const popLeadSec = config.obsGroundPopTriggerLeadSec ?? DEFAULT_CONFIG.obsGroundPopTriggerLeadSec;
    const popWarnSec = config.obsGroundPopWarnSec ?? DEFAULT_CONFIG.obsGroundPopWarnSec;
    const popInitSpeed = config.obsGroundPopRiseInitSpeed ?? DEFAULT_CONFIG.obsGroundPopRiseInitSpeed;
    const popAccel = config.obsGroundPopRiseAccel ?? DEFAULT_CONFIG.obsGroundPopRiseAccel;

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];

      if (o.type === "AIR_MID") {
        // 천장 끈에 달린 도끼 추처럼 역포물선(진자 호) 앞뒤 스윙
        o.animTime = (o.animTime || 0) + dt;
        o.anchorX = (o.anchorX != null ? o.anchorX : o.x + o.w / 2) - dx;
        o.swingAngle = Math.sin((o.swingPhase || 0) + o.animTime * (o.swingSpeed || 3.0)) * (o.swingAmpRad || 0);
        const cx = o.anchorX + Math.sin(o.swingAngle) * o.ropeLen;
        const cy = (o.pivotY || 0) + Math.cos(o.swingAngle) * o.ropeLen;
        o.x = cx - o.w / 2;
        o.y = cy - o.h / 2;
      } else {
        o.x -= dx;
      }

      if (o.type === "AIR_DROP") {
        if (o.impactFlashTimer > 0) o.impactFlashTimer = Math.max(0, o.impactFlashTimer - dt);

        if (o.dropState === "IDLE_HIGH") {
          const distToPlayer = o.x - pFrontX;
          const triggerDist = Math.max(120, speed * dropLeadSec);
          if (distToPlayer <= triggerDist) {
            o.dropState = dropWarnSec > 0 ? "WARNING" : "FALLING";
            o.dropTimer = dropWarnSec;
            o.dropVy = dropInitSpeed;
            audio.playDropWarn();
          }
        } else if (o.dropState === "WARNING") {
          o.dropTimer -= dt;
          if (o.dropTimer <= 0) {
            o.dropState = "FALLING";
            o.dropVy = dropInitSpeed;
          }
        } else if (o.dropState === "FALLING") {
          o.dropVy += dropGravity * dt;
          o.y += o.dropVy * dt;
          if (o.y >= o.targetY) {
            o.y = o.targetY;
            o.dropVy = 0;
            o.dropState = "LOCKED";
            o.impactFlashTimer = 0.18;
            audio.playDropSlam();
            triggerShake(5, 0.14);
            spawnParticles(o.x + o.w / 2, o.y + o.h, "#f472b6", 12, 1.0);
            spawnPopup(o.x + o.w / 2, o.y - 6, "쿵!", "#fde047", true);
          }
        }
      } else if (o.type === "GROUND_POP") {
        if (o.impactFlashTimer > 0) o.impactFlashTimer = Math.max(0, o.impactFlashTimer - dt);

        if (o.popState === "IDLE_LOW") {
          const distToPlayer = o.x - pFrontX;
          const triggerDist = Math.max(120, speed * popLeadSec);
          if (distToPlayer <= triggerDist) {
            o.popState = popWarnSec > 0 ? "WARNING" : "RISING";
            o.popTimer = popWarnSec;
            o.popVy = popInitSpeed;
            audio.playDropWarn();
          }
        } else if (o.popState === "WARNING") {
          o.popTimer -= dt;
          if (o.popTimer <= 0) {
            o.popState = "RISING";
            o.popVy = popInitSpeed;
          }
        } else if (o.popState === "RISING") {
          o.popVy += popAccel * dt;
          o.h += o.popVy * dt;
          if (o.h >= o.endH) {
            o.h = o.endH;
            o.popVy = 0;
            o.popState = "LOCKED";
            o.impactFlashTimer = 0.18;
            audio.playDropSlam();
            triggerShake(5, 0.14);
            spawnParticles(o.x + o.w / 2, GROUND_Y - o.h, "#fde047", 12, 1.0);
            spawnPopup(o.x + o.w / 2, GROUND_Y - o.h - 10, "쿵!", "#fde047", true);
          }
          o.y = GROUND_Y - o.h;
        }
      }

      const oHb = getObstacleHitbox(o);
      if (phase !== "BOSS_CLEAR" && checkAABB(pBox, oHb)) {
        const ignoreGameOver = hooks.onCollision ? hooks.onCollision(o) === true : false;
        if (!ignoreGameOver) {
          handleGameOver(
            o.type === "AIR_DROP"
              ? "낙하 함정 박스에 충돌! 쿵! 내려올 때 숙이기(↓)로 통과하세요."
              : (o.type === "GROUND_POP"
                ? "솟음 기둥에 충돌! 쿵! 높아질 때 점프(Z / 2단 점프)로 넘으세요."
                : "장애물에 충돌했습니다.")
          );
          return;
        }
      } else if (phase !== "BOSS_CLEAR" && !o.collided && !o.nearMissAwarded) {
        const nm = config.nearMissMarginPx ?? DEFAULT_CONFIG.nearMissMarginPx;
        const nearBox = { x: pBox.x - nm, y: pBox.y - nm, w: pBox.w + nm * 2, h: pBox.h + nm * 2 };
        if (checkAABB(nearBox, oHb)) {
          o.nearMissClose = true;
        }
        if (o.nearMissClose && oHb.x + oHb.w < pBox.x) {
          o.nearMissAwarded = true;
          triggerJustCombo("NEAR MISS", player.x + 22, player.y - 74, false);
        }
      }

      const cullX = o.type === "AIR_MID" ? ((o.anchorX ?? o.x) + (o.ropeLen || 0)) : (o.x + o.w);
      if (cullX < -80) obstacles.splice(i, 1);
    }

    // 6. 몬스터 이동, 수직 왕복, 불꽃 충전·발사, 피격, 충돌 판정
    if (enemyFireGlobalTimer > 0) enemyFireGlobalTimer = Math.max(0, enemyFireGlobalTimer - dt);
    const playerAtk = getPlayerAtk();
    const bobOmega = (config.monsterBobFreqHz ?? DEFAULT_CONFIG.monsterBobFreqHz) * Math.PI * 2;
    const fireGlobalCd = config.monsterFireGlobalCooldownSec ?? DEFAULT_CONFIG.monsterFireGlobalCooldownSec;
    const fireExtraSpd = config.monsterFireExtraSpeed ?? DEFAULT_CONFIG.monsterFireExtraSpeed;

    for (let i = monsters.length - 1; i >= 0; i--) {
      const m = monsters[i];
      m.x -= dx * (m.kind === "MONSTER_AIR" || m.kind === "MONSTER_BOBBER" ? 1.06 : 1.02);
      m.animTime += dt;
      if (m.hitFlashTimer > 0) m.hitFlashTimer = Math.max(0, m.hitFlashTimer - dt);

      // 수직 왕복 공중 몬스터 (바닥 직전 ↔ 점프 높이 사인파 왕복)
      if (m.kind === "MONSTER_BOBBER") {
        const minClear = config.monsterBobMinClearance ?? DEFAULT_CONFIG.monsterBobMinClearance;
        const maxClear = Math.max(minClear + 20, config.monsterBobMaxClearance ?? DEFAULT_CONFIG.monsterBobMaxClearance);
        const yLow = GROUND_Y - minClear - m.h;
        const yHigh = Math.max(16, GROUND_Y - maxClear - m.h);
        const midY = (yLow + yHigh) / 2;
        const ampY = Math.max(0, (yLow - yHigh) / 2);
        m.y = midY + Math.sin((m.bobPhase || 0) + m.animTime * bobOmega) * ampY;
      }

      // 희귀 불꽃 발사 개체: 적정 시야 거리 진입 + 전역 쿨타임 충족 + 인접 장애물 협공 없음 확인 시 발사
      if (m.canShootFire && phase === "RUNNING") {
        const obsClearPx = config.monsterFireObstacleClearPx ?? DEFAULT_CONFIG.monsterFireObstacleClearPx;
        const hasConflictingObstacle = obstacles.some((o) => {
          const ox = o.type === "AIR_MID" ? (o.anchorX ?? o.x) : o.x;
          const ow = o.type === "AIR_MID" ? (getAxeSwingHalfSpan() * 2 + o.w) : o.w;
          const oLeft = o.type === "AIR_MID" ? (ox - getAxeSwingHalfSpan()) : ox;
          const oRight = oLeft + ow;
          return (oRight >= player.x - 10 && oLeft <= m.x + obsClearPx);
        });
        if (m.fireState === "IDLE" && enemyFireGlobalTimer <= 0 && !hasConflictingObstacle && m.x <= 720 && m.x >= 430) {
          m.fireState = "CHARGING";
          m.fireWarnSec = config.monsterFireWarnSec ?? DEFAULT_CONFIG.monsterFireWarnSec;
          m.fireTimer = m.fireWarnSec;
          enemyFireGlobalTimer = fireGlobalCd;
          audio.playFireCharge();
        } else if (m.fireState === "CHARGING") {
          m.fireTimer -= dt;
          if (m.fireTimer <= 0) {
            m.fireState = "FIRED";
            const fireY = Math.max(GROUND_Y - 108, Math.min(GROUND_Y - 40, m.y + m.h * 0.45 - 10));
            enemyProjectiles.push({
              spriteKey: "proj_monster_fire",
              x: m.x - 16,
              y: fireY,
              w: 22,
              h: 20,
              vx: speed + fireExtraSpd,
              animTime: 0
            });
            audio.playFireShoot();
            spawnParticles(m.x - 4, fireY + 10, "#fb923c", 7, 0.8);
          }
        }
      }

      const mBox = getMonsterHitbox(m);

      // 근접 베기 적중
      if (slashState.active && slashState.box && m.lastHitSlashId !== slashState.id) {
        if (checkAABB(slashState.box, mBox)) {
          m.lastHitSlashId = slashState.id;
          damageMonster(m, playerAtk, i);
          if (!monsters[i] || monsters[i] !== m) continue;
        }
      }

      // 플레이어 충돌
      if (phase !== "BOSS_CLEAR" && checkAABB(pBox, mBox)) {
        const ignoreGameOver = hooks.onCollision ? hooks.onCollision(m) === true : false;
        if (!ignoreGameOver) {
          handleGameOver("몬스터와 충돌했습니다. X 키(베기)로 처치하세요!");
          return;
        }
      }

      if (m.x + m.w < -80) monsters.splice(i, 1);
    }

    // 6-2. 몬스터·보스 원거리 투사체 이동, X 공격 방어/저스트 패링 반사 및 피격 판정
    const parryMargin = config.monsterFireParryMarginPx ?? DEFAULT_CONFIG.monsterFireParryMarginPx;
    const parryUlt = config.monsterFireParryUltGain ?? DEFAULT_CONFIG.monsterFireParryUltGain;
    const parryScore = config.monsterFireParryScore ?? DEFAULT_CONFIG.monsterFireParryScore;
    const justWindowSec = (config.justParryWindowMs ?? DEFAULT_CONFIG.justParryWindowMs) / 1000;

    for (let ei = enemyProjectiles.length - 1; ei >= 0; ei--) {
      const ep = enemyProjectiles[ei];
      ep.x -= ep.vx * dt;
      if (ep.targetY != null) {
        ep.y += (ep.targetY - ep.y) * Math.min(1, dt * 8.5);
      }
      ep.animTime += dt;

      const epIx = ep.insetX != null ? ep.insetX : (ep.inset || 0);
      const epIy = ep.insetY != null ? ep.insetY : (ep.inset || 0);
      const epHitbox = (epIx > 0 || epIy > 0)
        ? { x: ep.x + epIx, y: ep.y + epIy, w: Math.max(8, ep.w - epIx * 2), h: Math.max(8, ep.h - epIy * 2) }
        : ep;

      // X 근접 베기 방어 & 반사! (parryable !== false인 소형 불꽃탄만 반사 가능 — 대형 화염구는 반사 불가!)
      if (slashState.active && slashState.box) {
        const parryBox = {
          x: slashState.box.x - 6,
          y: slashState.box.y - parryMargin,
          w: slashState.box.w + parryMargin,
          h: slashState.box.h + parryMargin * 2
        };
        if (ep.parryable !== false && checkAABB(parryBox, epHitbox)) {
          enemyProjectiles.splice(ei, 1);
          const slashElapsed = slashState.duration - slashState.timer;
          const isJust = slashElapsed <= justWindowSec;
          const reflectMult = ep.fromBoss
            ? (config.bossFireballReflectMult ?? DEFAULT_CONFIG.bossFireballReflectMult) * (isJust ? 1.15 : 1.0)
            : (isJust ? 1.35 : 1.0);

          bonusScore += parryScore;
          addUltGauge(parryUlt);
          audio.playParry();
          triggerShake(isJust ? 6 : 4, isJust ? 0.14 : 0.10);
          spawnParticles(ep.x + ep.w / 2, ep.y + ep.h / 2, "#38bdf8", 14, 1.25);
          spawnParticles(ep.x + ep.w / 2, ep.y + ep.h / 2, "#fde047", 10, 1.1);

          if (isJust) {
            triggerJustCombo("JUST PARRY", ep.x + ep.w / 2, ep.y - 16, true);
          } else {
            spawnPopup(ep.x + ep.w / 2, ep.y - 10, "방어! 반사!", "#38bdf8", true);
          }

          projectiles.push({
            id: ++slashSeq,
            reflected: true,
            fromBossReflect: Boolean(ep.fromBoss),
            isJustReflect: isJust,
            x: ep.x + 8,
            y: ep.y,
            w: ep.w,
            h: ep.h,
            vx: 920,
            damage: Math.round(playerAtk * reflectMult)
          });
          continue;
        } else if (ep.isBigFireball && !ep.rejectNotified && checkAABB(slashState.box, epHitbox)) {
          ep.rejectNotified = true;
          spawnParticles(ep.x + 28, GROUND_Y - 56, "#fb923c", 10, 1.0);
          spawnPopup(player.x + 36, GROUND_Y - 76, "반사 불가! 슬라이딩(↓)!", "#fb7185", true);
        }
      }

      // 플레이어 피격 또는 아슬아슬 회피(Near-Miss)
      if (phase !== "BOSS_CLEAR" && checkAABB(pBox, epHitbox)) {
        const ignoreGameOver = hooks.onCollision ? hooks.onCollision(ep) === true : false;
        if (!ignoreGameOver) {
          handleGameOver(
            ep.isBigFireball
              ? "초대형 화염구에 피격! 반사·점프 불가 — 슬라이딩(↓)으로 아래를 통과하세요."
              : (ep.parryable === false
                ? "보스 하단 에너지탄에 피격! 점프(Z)로 뛰어넘으세요."
                : "소형 화염구에 피격! X 키(공격)로 방어·반사하세요.")
          );
          return;
        } else {
          enemyProjectiles.splice(ei, 1);
          continue;
        }
      } else if (phase !== "BOSS_CLEAR" && !ep.nearMissAwarded) {
        const nm = config.nearMissMarginPx ?? DEFAULT_CONFIG.nearMissMarginPx;
        const nearBox = { x: pBox.x - nm, y: pBox.y - nm, w: pBox.w + nm * 2, h: pBox.h + nm * 2 };
        if (checkAABB(nearBox, epHitbox)) ep.nearMissClose = true;
        if (ep.nearMissClose && epHitbox.x + epHitbox.w < pBox.x) {
          ep.nearMissAwarded = true;
          triggerJustCombo("NEAR MISS", player.x + 22, player.y - 74, false);
        }
      }

      if (ep.x + ep.w < -180) enemyProjectiles.splice(ei, 1);
    }

    // 7. 광역 검기(KeyC) 이동 및 관통 타격 (몬스터 + 소형 적 불꽃 소멸 + 보스 / 초대형 화염구는 슬라이딩 전용 회피)
    for (let wi = waves.length - 1; wi >= 0; wi--) {
      const w = waves[wi];
      w.x += w.vx * dt;

      for (let ei = enemyProjectiles.length - 1; ei >= 0; ei--) {
        const ep = enemyProjectiles[ei];
        if (!ep.isBigFireball && checkAABB(w, ep)) {
          spawnParticles(ep.x + ep.w / 2, ep.y + ep.h / 2, "#fde047", 8, 1.0);
          enemyProjectiles.splice(ei, 1);
        }
      }

      for (let mi = monsters.length - 1; mi >= 0; mi--) {
        const m = monsters[mi];
        if (m.lastHitWaveId !== w.id && checkAABB(w, getMonsterHitbox(m))) {
          m.lastHitWaveId = w.id;
          damageMonster(m, w.damage, mi);
        }
      }

      if (boss && phase === "BOSS_FIGHT" && boss.rangeMode !== "RETREATING") {
        if (boss.lastHitWaveId !== w.id && checkAABB(w, getBossHurtbox(boss))) {
          boss.lastHitWaveId = w.id;
          audio.playHit();
          damageBoss(w.damage, {
            isCrit: true,
            stunGain: config.bossStunUltGain ?? DEFAULT_CONFIG.bossStunUltGain
          });
        }
      }

      if (w.x > LOGICAL_W + 120) waves.splice(wi, 1);
    }

    // 8. 플레이어 투사체(원거리 무기 + 반사된 불꽃!) 이동 및 타격
    for (let pi = projectiles.length - 1; pi >= 0; pi--) {
      const p = projectiles[pi];
      p.x += p.vx * dt;
      let consumed = false;

      for (let mi = monsters.length - 1; mi >= 0; mi--) {
        const m = monsters[mi];
        if (checkAABB(p, getMonsterHitbox(m))) {
          damageMonster(m, p.damage, mi);
          consumed = true;
          break;
        }
      }

      if (!consumed && boss && phase === "BOSS_FIGHT" && boss.rangeMode !== "RETREATING") {
        if (checkAABB(p, getBossHurtbox(boss))) {
          audio.playHit();
          addUltGauge(config.ultGainBossHit);
          damageBoss(p.damage, {
            isCrit: Boolean(p.isJustReflect || p.fromBossReflect),
            stunGain: p.reflected ? (config.bossStunParryGain ?? DEFAULT_CONFIG.bossStunParryGain) : 0.85,
            fromReflect: Boolean(p.reflected)
          });
          consumed = true;
        }
      }

      if (consumed || p.x > LOGICAL_W + 80) projectiles.splice(pi, 1);
    }

    // 9. 중간 보스 & 스테이지 보스전(BOSS_FIGHT): 원거리↔근거리 AI, 패턴 모션, 기절 극딜타임
    if (boss && phase === "BOSS_FIGHT") {
      boss.animTime += dt;
      if (boss.hitFlashTimer > 0) boss.hitFlashTimer = Math.max(0, boss.hitFlashTimer - dt);

      // 9-A. 중간 보스 시간 초과 후퇴 연출
      if (boss.rangeMode === "RETREATING") {
        boss.animState = "dash_out";
        boss.x += 560 * dt;
        if (boss.x > LOGICAL_W + 80) {
          boss = null;
          phase = "RUNNING";
          nextSpawnDist = 260;
          notifyStateChange();
        }
        return;
      }

      // 9-B. 근접 베기(X) 보스 타격 (근거리 NEAR 또는 기절 STUNNED 상태 등 사거리 내 적중)
      if (slashState.active && slashState.box && boss.lastHitSlashId !== slashState.id) {
        if (checkAABB(slashState.box, getBossHurtbox(boss))) {
          boss.lastHitSlashId = slashState.id;
          audio.playHit();
          addUltGauge(config.ultGainBossHit);
          damageBoss(playerAtk, { isCrit: false, stunGain: 1.0 });
          if (!boss) return;
        }
      }

      // 9-C. 스테이지 보스 기절(그로기) 극딜타임 — 타이머 일시 정지 & 근거리 고정!
      if (boss.rangeMode === "STUNNED") {
        const nearX = config.bossEngageX ?? DEFAULT_CONFIG.bossEngageX;
        if (Math.abs(boss.x - nearX) > 1) {
          boss.x += (nearX - boss.x) * Math.min(1, dt * 13);
        }
        boss.animState = "stunned";
        boss.stunTimer -= dt;
        if (boss.stunTimer <= 0) {
          boss.stunGauge = 0;
          boss.stunBreakCount += 1;
          const scale = config.bossStunScalePerBreak ?? DEFAULT_CONFIG.bossStunScalePerBreak;
          boss.stunThreshold = Number((boss.stunThreshold * scale).toFixed(1));
          spawnPopup(boss.x + boss.w / 2, boss.y - 12, "기절 회복!", "#fb923c", true);
          startBossMove("MOVING_FAR");
        }
        return;
      }

      // 9-D. 보스 제한 시간 카운트다운 (중간 보스 = 후퇴 / 스테이지 보스 = 게임 오버)
      boss.timeRemaining -= dt;
      if (boss.timeRemaining <= 0) {
        if (boss.isMidBoss) {
          boss.rangeMode = "RETREATING";
          boss.action = null;
          enemyProjectiles = [];
          showBanner(`STAGE ${boss.stage} 중간 보스 후퇴! (보상 없음 · 주행 계속)`, "#94a3b8", 1.7);
          audio.playBossDash();
          return;
        }
        const ignoreGameOver = hooks.onCollision ? hooks.onCollision({ type: "BOSS_TIMEOUT" }) === true : false;
        if (!ignoreGameOver) {
          handleGameOver(`STAGE ${boss.stage} 관문 돌파 시간 초과! 대장간에서 무기를 강화하세요.`);
          return;
        } else {
          boss.timeRemaining = boss.timeLimit;
        }
      }

      // 9-E. 원거리 ↔ 근거리 이동 연출
      if (boss.rangeMode === "MOVING_NEAR" || boss.rangeMode === "MOVING_FAR") {
        boss.moveTimer -= dt;
        const progress = Math.min(1, 1 - (boss.moveTimer / Math.max(0.05, boss.moveDuration)));
        const eased = 1 - Math.pow(1 - progress, 3);
        boss.x = boss.moveStartX + (boss.moveTargetX - boss.moveStartX) * eased;
        if (boss.moveTimer <= 0) {
          boss.x = boss.moveTargetX;
          if (boss.rangeMode === "MOVING_NEAR") {
            boss.rangeMode = "NEAR";
            boss.animState = "near_idle";
            boss.attacksLeftInRange = boss.isMidBoss
              ? (config.midBossNearAttacks ?? DEFAULT_CONFIG.midBossNearAttacks)
              : (config.bossNearAttacksPerCycle ?? DEFAULT_CONFIG.bossNearAttacksPerCycle);
            boss.attackTimer = 0.55;
          } else {
            boss.rangeMode = "FAR";
            boss.animState = "far_idle";
            boss.attacksLeftInRange = boss.isMidBoss
              ? (config.midBossFarAttacks ?? DEFAULT_CONFIG.midBossFarAttacks)
              : (config.bossFarAttacksPerCycle ?? DEFAULT_CONFIG.bossFarAttacksPerCycle);
            boss.attackTimer = 0.65;
          }
        }
        return;
      }

      // 9-F. 현재 실행 중인 보스 패턴 모션 진행
      if (boss.action) {
        const act = boss.action;
        act.timer -= dt;

        // 1) 원거리 투사체 계열 (소형 화염구[반사 가능] / 초대형 화염구[수평 직진·슬라이딩 전용 회피] / 중간보스 하단 에너지탄)
        if (
          act.kind === "MID_FIREBALL" ||
          act.kind === "BOSS_FIREBALL" ||
          act.kind === "BOSS_FIREBALL_SMALL" ||
          act.kind === "BOSS_FIREBALL_BIG" ||
          act.kind === "MID_LOW_BOLT"
        ) {
          if (act.kind === "BOSS_FIREBALL_BIG") {
            // 보스 본체 높이를 자연스럽게 유지하면서 미세한 숨 들이쉬기(뒤로 젖힘)만 적용해 왕관 보석~슬라이딩 안전선 높이와 1:1 정렬
            const wp = Math.max(0, Math.min(1, 1 - (act.timer / Math.max(0.05, act.duration))));
            const ease = 1 - Math.pow(1 - Math.min(1, wp * 1.8), 3);
            boss.strikeOffsetY = -4 * ease;
            boss.strikeOffsetX = 10 * ease;
          }
          if (act.timer <= 0) {
            const isBolt = act.kind === "MID_LOW_BOLT";
            const isBig = act.kind === "BOSS_FIREBALL_BIG";
            if (isBig) {
              const bigW = config.bossBigFireballWidthPx ?? DEFAULT_CONFIG.bossBigFireballWidthPx;
              const bigH = config.bossBigFireballHeightPx ?? DEFAULT_CONFIG.bossBigFireballHeightPx;
              const bigClear = config.bossBigFireballClearancePx ?? DEFAULT_CONFIG.bossBigFireballClearancePx;
              const bigIx = config.bossBigFireballInsetXPx ?? DEFAULT_CONFIG.bossBigFireballInsetXPx;
              const bigIy = config.bossBigFireballInsetYPx ?? DEFAULT_CONFIG.bossBigFireballInsetYPx;
              const bigSpd = config.bossBigFireballSpeed ?? DEFAULT_CONFIG.bossBigFireballSpeed;
              // 왕관 보석(Y≈148)~슬라이딩 안전선(Y=250) 생성 높이 그대로 좌측 화면 끝까지 수평 직진!
              const fixedY = GROUND_Y - bigClear + bigIy - bigH;
              const launchX = boss.x - bigW * 0.78;
              enemyProjectiles.push({
                spriteKey: "proj_boss_fire_big",
                isBigFireball: true,
                parryable: false,
                fromBoss: true,
                x: launchX,
                y: fixedY,
                w: bigW,
                h: bigH,
                insetX: bigIx,
                insetY: bigIy,
                vx: bigSpd,
                animTime: 0
              });
              audio.playBossSlam();
              triggerShake(7, 0.20);
              spawnParticles(boss.x - 20, fixedY + bigH * 0.5, "#fb923c", 20, 1.35);
            } else {
              const projSpeed = (config.bossFireballSpeed ?? DEFAULT_CONFIG.bossFireballSpeed) * (isBolt ? 1.06 : 1.0);
              const fireY = isBolt
                ? (GROUND_Y - 30)
                : (boss.isMidBoss ? (GROUND_Y - 66) : (GROUND_Y - 56));
              const startX = boss.isMidBoss ? (boss.x - 24) : (boss.x - 22);
              enemyProjectiles.push({
                spriteKey: isBolt ? "proj_boss_bolt" : "proj_monster_fire",
                parryable: !isBolt,
                fromBoss: true,
                x: startX,
                y: fireY,
                w: isBolt ? 30 : 24,
                h: isBolt ? 22 : 22,
                vx: projSpeed,
                animTime: 0
              });
              audio.playFireShoot();
              spawnParticles(startX + 10, fireY + 10, isBolt ? "#c084fc" : "#fb923c", 10, 0.95);
            }

            act.shotsRemaining -= 1;
            if (act.shotsRemaining > 0) {
              act.timer = 0.42;
              act.duration = 0.42;
            } else {
              boss.action = null;
              boss.animState = "far_idle";
              boss.attacksLeftInRange -= 1;
              boss.attackTimer = boss.attackInterval;
            }
          }
          return;
        }

        // 2) 스테이지 보스 원거리 레이저 / 근거리 좌수·우수·양손 찍기
        const isLaser = act.kind === "BOSS_LASER_LOW" || act.kind === "BOSS_LASER_HIGH";
        const isSlam = act.kind === "BOTH_SLAM";
        const isMelee = act.lane === "LOW" || act.lane === "HIGH";
        const lungePx = config.bossMeleeLungePx ?? DEFAULT_CONFIG.bossMeleeLungePx;
        const windupBackPx = config.bossMeleeWindupBackPx ?? DEFAULT_CONFIG.bossMeleeWindupBackPx;

        if (act.state === "WINDUP") {
          const wp = Math.max(0, Math.min(1, 1 - (act.timer / Math.max(0.05, act.duration))));
          if (isMelee) {
            boss.strikeOffsetX = windupBackPx * Math.sin(wp * Math.PI * 0.5);
            boss.strikeOffsetY = 0;
          } else if (isSlam) {
            boss.strikeOffsetX = 8 * Math.sin(wp * Math.PI * 0.5);
            boss.strikeOffsetY = -16 * Math.sin(wp * Math.PI * 0.5);
          } else {
            boss.strikeOffsetX *= Math.max(0, 1 - dt * 10);
            boss.strikeOffsetY *= Math.max(0, 1 - dt * 10);
          }
        }

        if (act.state === "WINDUP" && act.timer <= 0) {
          act.state = "ACTIVE";
          act.duration = isLaser
            ? (config.bossLaserActiveSec ?? DEFAULT_CONFIG.bossLaserActiveSec)
            : (isSlam
              ? (config.bossSlamActiveSec ?? DEFAULT_CONFIG.bossSlamActiveSec)
              : (config.bossHazardActiveSec ?? DEFAULT_CONFIG.bossHazardActiveSec));
          act.timer = act.duration;
          act.terrainTick = 0;

          if (isLaser) {
            boss.animState = "laser_fire";
            audio.playLaserFire();
            triggerShake(6, 0.24);
          } else if (isSlam) {
            boss.animState = "slam_strike";
            boss.strikeOffsetX = -30;
            boss.strikeOffsetY = 6;
            audio.playBossSlam();
            triggerShake(10, 0.28);
            const smashX = boss.x - 18;
            spawnGroundImpact(smashX - 46, 92, "CRACK");
            spawnParticles(smashX, GROUND_Y - 4, "#fb923c", 18, 1.45);
            spawnParticles(smashX, GROUND_Y - 2, "#94a3b8", 14, 1.3); // 깨진 돌 파편
            spawnPopup(smashX - 10, GROUND_Y - 82, "콰앙!", "#fde047", true);
          } else if (act.kind === "RIGHT_SWEEP" || act.kind === "MID_MELEE_HIGH") {
            boss.animState = "right_strike";
            boss.strikeOffsetX = -lungePx;
            boss.strikeOffsetY = 0;
            audio.playSlash();
            triggerShake(5, 0.14);
            spawnParticles(boss.x - lungePx - 20, act.y + act.h * 0.5, "#c084fc", 12, 1.1);
          } else {
            boss.animState = "left_strike";
            boss.strikeOffsetX = -lungePx;
            boss.strikeOffsetY = 2;
            audio.playSlash();
            triggerShake(5, 0.14);
            const hb = getBossHazardBox(boss, act, false);
            if (hb) {
              spawnGroundImpact(hb.x + 12, Math.max(60, hb.w - 20), "SLASH_GOUGE");
              spawnParticles(hb.x + hb.w * 0.45, GROUND_Y - 4, "#fde047", 14, 1.15);
              spawnParticles(hb.x + hb.w * 0.35, GROUND_Y - 2, "#94a3b8", 10, 1.0);
            }
          }
        } else if (act.state === "ACTIVE") {
          const ap = Math.max(0, Math.min(1, 1 - (act.timer / Math.max(0.05, act.duration))));
          if (isMelee) {
            // 초반 55%는 최대 전방 돌진 유지, 후반에 부드럽게 복귀
            const hold = ap < 0.55 ? 1 : (1 - (ap - 0.55) / 0.45) * 0.65;
            boss.strikeOffsetX = -lungePx * hold;
            boss.strikeOffsetY = act.lane === "LOW" ? 2 * hold : 0;
          } else if (isSlam) {
            boss.strikeOffsetX = -30 * (1 - ap * 0.65);
            boss.strikeOffsetY = 6 * (1 - ap);
          }

          const hazardBox = getBossHazardBox(boss, act, false);

          // 주변 지형 피격 연출 (충격파 이동 중 바닥 균열·돌 파편 / 하단 레이저 바닥 그을음·스파크)
          act.terrainTick = (act.terrainTick || 0) - dt;
          if (act.terrainTick <= 0 && hazardBox) {
            if (isSlam) {
              act.terrainTick = 0.075;
              const frontX = hazardBox.x + 18;
              spawnGroundImpact(frontX - 24, 58, "CRACK");
              spawnParticles(frontX, GROUND_Y - 4, "#94a3b8", 6, 1.2);
              spawnParticles(frontX, GROUND_Y - 6, "#fb923c", 5, 1.0);
            } else if (act.kind === "BOSS_LASER_LOW") {
              act.terrainTick = 0.06;
              const sx = 30 + Math.random() * Math.max(80, hazardBox.w - 60);
              spawnGroundImpact(sx - 28, 64, "SCORCH");
              spawnParticles(sx, GROUND_Y - 2, "#fb7185", 4, 0.9);
            }
          }

          if (hazardBox && checkAABB(pBox, hazardBox)) {
            const ignoreGameOver = hooks.onCollision ? hooks.onCollision({ type: "BOSS_HAZARD", kind: act.kind, lane: act.lane }) === true : false;
            if (!ignoreGameOver) {
              const tip = isSlam
                ? "보스 양손 찍기 충격파에 피격! 2단 점프(Z → Z)로 피하세요."
                : (act.kind === "BOSS_LASER_LOW"
                  ? "보스 하단 레이저에 피격! 2단 점프 후 Z 꾹(공중 체공)으로 피하세요."
                  : (act.lane === "HIGH" || act.lane === "LASER_HIGH"
                    ? "보스 상단 공격/레이저에 피격! 슬라이딩(↓)으로 피하세요."
                    : "보스 하단 공격에 피격! 점프(Z)로 뛰어넘으세요."));
              handleGameOver(tip);
              return;
            }
          } else if (hazardBox) {
            const nm = config.nearMissMarginPx ?? DEFAULT_CONFIG.nearMissMarginPx;
            const nearBox = { x: pBox.x - nm, y: pBox.y - nm, w: pBox.w + nm * 2, h: pBox.h + nm * 2 };
            if (checkAABB(nearBox, hazardBox)) act.nearMissClose = true;
          }

          if (act.timer <= 0) {
            if (act.nearMissClose) {
              triggerJustCombo("NEAR MISS", player.x + 22, player.y - 74, false);
            }
            boss.action = null;
            boss.animState = boss.rangeMode === "NEAR" ? "near_idle" : "far_idle";
            boss.attacksLeftInRange -= 1;
            boss.attackTimer = boss.attackInterval;
          }
        }
      } else {
        // 다음 공격 또는 거리 전환 대기 (돌진 오프셋 부드럽게 0으로 복귀)
        boss.strikeOffsetX = (boss.strikeOffsetX || 0) * Math.max(0, 1 - dt * 12);
        boss.strikeOffsetY = (boss.strikeOffsetY || 0) * Math.max(0, 1 - dt * 12);
        boss.animState = boss.rangeMode === "NEAR" ? "near_idle" : "far_idle";
        boss.attackTimer -= dt;
        if (boss.attackTimer <= 0) {
          // 장애물 또는 접근 중인 투사체가 남아 있으면 겹침 방지를 위해 잠시 대기
          const hasApproachingProj = enemyProjectiles.some((ep) => ep.x + ep.w > player.x - 12);
          if (obstacles.length > 0 || hasApproachingProj) {
            boss.attackTimer = 0.14;
          } else if (boss.attacksLeftInRange <= 0) {
            startBossMove(boss.rangeMode === "FAR" ? "MOVING_NEAR" : "MOVING_FAR");
          } else {
            pickAndStartBossAttack();
          }
        }
      }
    }
  }

  function render() {
    const weapon = getActiveWeapon();
    renderer.renderFrame({
      gameState,
      phase,
      elapsed,
      zoneIndex: currentZone,
      groundScroll,
      bgScroll,
      obstacles,
      monsters,
      boss,
      player,
      playerVy: player.vy,
      slashState,
      waves,
      projectiles,
      enemyProjectiles,
      particles,
      popups,
      airRings,
      groundImpacts,
      ultGauge,
      ultMaxGauge: config.ultMaxGauge,
      justCombo,
      justComboTimer,
      justComboDuration: config.justComboDurationSec ?? DEFAULT_CONFIG.justComboDurationSec,
      justComboGoldBonusPct: Math.round(justCombo * (config.justComboGoldPerStack ?? DEFAULT_CONFIG.justComboGoldPerStack) * 100),
      justComboStunBonusPct: Math.round(justCombo * (config.justComboStunPerStack ?? DEFAULT_CONFIG.justComboStunPerStack) * 100),
      distanceMeters,
      nextGateDistance: !midBossTriggeredForStage && (config.midBossEnabled ?? DEFAULT_CONFIG.midBossEnabled)
        ? nextMidBossSpec.gateDistance
        : (nextGateSpec ? nextGateSpec.gateDistance : null),
      nextGateIsMid: !midBossTriggeredForStage && (config.midBossEnabled ?? DEFAULT_CONFIG.midBossEnabled),
      nextBossStage,
      bannerText,
      bannerColor,
      bannerTimer,
      shakeTimer,
      shakeIntensity,
      showDebug,
      fps,
      derived: getDerivedPhysics(config),
      getObstacleHitbox,
      getMonsterHitbox,
      getBossHazardBox,
      getBossHurtbox,
      weaponName: weapon.name,
      weaponLevel: saveData.equipment.weaponLevel,
      weaponAtk: getPlayerAtk(),
      gold: saveData.currency.gold,
      runGold,
      score,
      bestScore: saveData.bestScore,
      clearedStage: saveData.bossProgress.clearedStage,
      gameOverReason
    });
  }

  let lastTime = performance.now();
  let accumulator = 0;
  let fpsFrames = 0;
  let fpsTimer = 0;

  function loop(now) {
    let frameDt = (now - lastTime) / 1000;
    lastTime = now;
    if (frameDt > MAX_FRAME_DT) frameDt = MAX_FRAME_DT;

    const timeScale = hooks.getTimeScale ? hooks.getTimeScale() : 1.0;
    accumulator += frameDt * timeScale;

    while (accumulator >= FIXED_DT) {
      update(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    fpsFrames += 1;
    fpsTimer += frameDt;
    if (fpsTimer >= 0.5) {
      fps = Math.round(fpsFrames / fpsTimer);
      fpsFrames = 0;
      fpsTimer = 0;
    }

    if (onHudUpdate) {
      onHudUpdate({
        gameState,
        phase,
        score,
        bestScore: saveData.bestScore,
        distanceMeters,
        speed: Math.round(speed),
        gold: saveData.currency.gold,
        runGold,
        weaponName: getActiveWeapon().name,
        weaponLevel: saveData.equipment.weaponLevel,
        weaponAtk: getPlayerAtk(),
        ultPercent: Math.floor((ultGauge / config.ultMaxGauge) * 100),
        clearedStage: saveData.bossProgress.clearedStage
      });
    }

    render();
    rafId = requestAnimationFrame(loop);
  }

  function onMouseDown(e) {
    if (inputLocked || e.button !== 0) return;
    if (gameState !== "PLAYING") {
      triggerJumpPress();
    }
  }

  function start() {
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("mousedown", onMouseDown);
    canvas.addEventListener("touchstart", onTouchStart, { passive: false });
    canvas.addEventListener("touchmove", onTouchMove, { passive: false });
    canvas.addEventListener("touchend", onTouchEnd, { passive: false });
    canvas.addEventListener("touchcancel", onTouchEnd, { passive: false });
    lastTime = performance.now();
    notifyStateChange();
    rafId = requestAnimationFrame(loop);
  }

  function destroy() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resizeCanvas);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    canvas.removeEventListener("mousedown", onMouseDown);
    canvas.removeEventListener("touchstart", onTouchStart);
    canvas.removeEventListener("touchmove", onTouchMove);
    canvas.removeEventListener("touchend", onTouchEnd);
    canvas.removeEventListener("touchcancel", onTouchEnd);
  }

  // Phase 3 대장간 고위험 강화 API (TITLE / GAMEOVER 상태에서만 호출 가능)
  function getForgeStatus() {
    const weapon = getActiveWeapon();
    const preview = getEnhancePreview(
      saveData.equipment.weaponId,
      saveData.equipment.weaponLevel,
      saveData.artifacts.equipped,
      config
    );
    return {
      canForge: gameState !== "PLAYING",
      gold: saveData.currency.gold,
      weaponId: weapon.id,
      weaponName: weapon.name,
      maxWeaponLevelEver: saveData.equipment.maxWeaponLevel,
      destroyedCount: saveData.equipment.destroyedCount,
      clearedStage: saveData.bossProgress.clearedStage,
      preview
    };
  }

  function performEnhance() {
    if (gameState === "PLAYING") {
      return { ok: false, reason: "IN_RUN" };
    }
    const res = attemptEnhance({
      gold: saveData.currency.gold,
      weaponLevel: saveData.equipment.weaponLevel,
      cfg: config
    });
    if (!res.ok) return res;

    saveData.currency.gold = res.newGold;
    saveData.equipment.weaponLevel = res.newLevel;
    if (res.newLevel > saveData.equipment.maxWeaponLevel) {
      saveData.equipment.maxWeaponLevel = res.newLevel;
    }
    if (res.outcome === "DESTROY") {
      saveData.equipment.destroyedCount += 1;
      audio.playEnhanceDestroy();
    } else if (res.outcome === "SUCCESS") {
      audio.playEnhanceSuccess();
    } else if (res.outcome === "DOWNGRADE") {
      audio.playEnhanceDowngrade();
    } else {
      audio.playEnhanceFail();
    }

    persistLocalSave(saveData, disableSave);
    notifyStateChange();
    return Object.assign({}, res, { forgeStatus: getForgeStatus() });
  }

  // Phase 3 체크섬 세이브 코드 내보내기 / 불러오기 API
  function getExportCode() {
    return exportSaveCode(saveData, config);
  }

  function applyImportCode(codeStr) {
    if (gameState === "PLAYING") {
      return { ok: false, error: "주행 중에는 세이브 코드를 불러올 수 없습니다." };
    }
    const result = importSaveCode(codeStr, config);
    if (!result.ok) return result;
    saveData = result.data;
    persistLocalSave(saveData, disableSave);
    notifyStateChange();
    return { ok: true, saveData: JSON.parse(JSON.stringify(saveData)) };
  }

  return {
    start,
    destroy,
    resetRun,
    spawnObstacle,
    syncObstacleSizes,
    spawnMonster,
    spawnPattern,
    spawnCustomSequence,
    triggerBossNow: (stage = nextBossStage) => {
      if (gameState !== "PLAYING") resetRun();
      obstacles = [];
      monsters = [];
      enemyProjectiles = [];
      startBossApproach(getBossSpec(stage, config));
    },
    triggerMidBossNow: (stage = nextBossStage) => {
      if (gameState !== "PLAYING") resetRun();
      obstacles = [];
      monsters = [];
      enemyProjectiles = [];
      midBossTriggeredForStage = true;
      startBossApproach(getMidBossSpec(stage, config));
    },
    forceBossRange: (mode) => {
      if (!boss || phase !== "BOSS_FIGHT") return;
      if (mode === "NEAR") startBossMove("MOVING_NEAR");
      else if (mode === "FAR") startBossMove("MOVING_FAR");
    },
    forceBossPattern: (kind) => {
      if (!boss) return;
      if (phase === "BOSS_WARNING") {
        phase = "BOSS_FIGHT";
        boss.x = boss.targetX;
      }
      if (boss.rangeMode === "STUNNED") {
        boss.rangeMode = "NEAR";
        boss.stunTimer = 0;
      }
      const nearKinds = ["LEFT_SWIPE", "RIGHT_SWEEP", "BOTH_SLAM", "MID_MELEE_LOW", "MID_MELEE_HIGH"];
      const wantsNear = nearKinds.includes(kind);
      boss.rangeMode = wantsNear ? "NEAR" : "FAR";
      boss.x = wantsNear ? (config.bossEngageX ?? DEFAULT_CONFIG.bossEngageX) : (config.bossFarX ?? DEFAULT_CONFIG.bossFarX);
      startBossAction(kind);
    },
    forceBossStun: () => {
      if (!boss || boss.isMidBoss) return;
      if (phase === "BOSS_WARNING") {
        phase = "BOSS_FIGHT";
        boss.x = boss.nearX;
      }
      triggerBossStun();
    },
    fillUltGauge: () => {
      ultGauge = config.ultMaxGauge;
    },
    setSandboxWeaponLevel: (lv) => {
      if (!disableSave) return; // 배포본(disableSave=false)에서는 절대 수정 불가
      saveData.equipment.weaponLevel = Math.max(0, Math.min(config.maxWeaponLevel, Math.floor(lv || 0)));
      notifyStateChange();
    },
    clearObstacles: () => { obstacles = []; monsters = []; enemyProjectiles = []; },
    spawnFireMonster: (kind = "MONSTER_GROUND") => {
      enemyFireGlobalTimer = 0;
      spawnMonster(kind, 0, null, true);
    },
    setDebug: (flag) => { showDebug = Boolean(flag); },
    setInputLocked: (flag) => { inputLocked = Boolean(flag); },
    toggleMute: () => audio.toggleMuted(),
    isMuted: () => audio.isMuted(),
    getForgeStatus,
    performEnhance,
    getExportCode,
    applyImportCode,
    resetBest: () => {
      saveData.bestScore = 0;
      saveData.bestDistance = 0;
      persistLocalSave(saveData, disableSave);
      notifyStateChange();
    },
    getState: () => ({
      gameState,
      phase,
      speed,
      score,
      distanceMeters,
      gold: saveData.currency.gold,
      weaponLevel: saveData.equipment.weaponLevel,
      weaponAtk: getPlayerAtk(),
      ultGauge,
      playerY: player.y,
      playerHeight: Math.max(0, GROUND_Y - player.y),
      playerVy: player.vy,
      onGround: player.onGround,
      jumpsUsed: player.jumpsUsed,
      isDucking: player.isDucking,
      obstacleCount: obstacles.length,
      monsterCount: monsters.length,
      justCombo,
      difficultyRatio: Number(getDifficultyRatio().toFixed(2)),
      boss: boss ? {
        stage: boss.stage,
        isMidBoss: boss.isMidBoss,
        name: boss.name,
        rangeMode: boss.rangeMode,
        animState: boss.animState,
        hp: boss.hp,
        maxHp: boss.maxHp,
        stunGauge: Number(boss.stunGauge.toFixed(1)),
        stunThreshold: boss.stunThreshold,
        stunTimer: Number(boss.stunTimer.toFixed(2)),
        timeRemaining: Number(boss.timeRemaining.toFixed(2))
      } : null
    })
  };
}
