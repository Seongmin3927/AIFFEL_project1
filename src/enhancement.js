import { DEFAULT_CONFIG, getArtifactBonuses } from "./config.js";

/**
 * 순수 RPG 고위험 강화 계산 모듈 (+5 하락 · +8 파괴 정통형)
 * - 부작용 없는 순수 함수로 작성되어 본 게임과 .sim-sandbox/ 몬테카를로 시뮬레이터가
 *   100% 동일한 확률·비용·공격력 공식을 공유합니다.
 */

export function getWeaponDef(weaponId, cfg = DEFAULT_CONFIG) {
  const weapons = cfg.weapons || DEFAULT_CONFIG.weapons;
  return weapons[weaponId] || weapons[cfg.defaultWeaponId] || Object.values(weapons)[0];
}

export function getWeaponAttack(weaponId, level, equippedArtifacts = [], cfg = DEFAULT_CONFIG) {
  const clamped = Math.max(0, Math.min(cfg.maxWeaponLevel, Math.floor(level || 0)));
  const baseAtk = cfg.weaponAtkByLevel[clamped] ?? cfg.weaponAtkByLevel[0];
  const weaponDef = getWeaponDef(weaponId, cfg);
  const weaponMult = weaponDef ? (weaponDef.atkMult || 1.0) : 1.0;
  const artifactBonuses = getArtifactBonuses(equippedArtifacts, cfg);
  return Math.max(1, Math.round(baseAtk * weaponMult * (1 + artifactBonuses.atkPct)));
}

export function getEnhancePreview(weaponId, level, equippedArtifacts = [], cfg = DEFAULT_CONFIG) {
  const currentLevel = Math.max(0, Math.min(cfg.maxWeaponLevel, Math.floor(level || 0)));
  const currentAtk = getWeaponAttack(weaponId, currentLevel, equippedArtifacts, cfg);

  if (currentLevel >= cfg.maxWeaponLevel) {
    return {
      isMax: true,
      currentLevel,
      nextLevel: currentLevel,
      currentAtk,
      nextAtk: currentAtk,
      atkGain: 0,
      cost: 0,
      successRate: 0,
      stayRate: 0,
      downgradeRate: 0,
      destroyRate: 0,
      salvageGold: 0,
      riskTier: "MAX",
      riskLabel: "최대 강화 달성"
    };
  }

  const row = cfg.enhanceTable[currentLevel];
  const stayRate = Math.max(0, Number((1 - row.success - row.downgrade - row.destroy).toFixed(4)));
  const nextAtk = getWeaponAttack(weaponId, currentLevel + 1, equippedArtifacts, cfg);
  const salvageGold = Math.round(row.cost * cfg.destroySalvageRate);

  let riskTier = "SAFE";
  let riskLabel = "안전 구간 (실패 시 유지)";
  if (row.destroy > 0) {
    riskTier = "DESTROY";
    riskLabel = "고위험 파괴 구간 (실패 시 하락 또는 +0 파괴)";
  } else if (row.downgrade > 0) {
    riskTier = "DOWNGRADE";
    riskLabel = "하락 구간 (실패 시 -1 하락 위험)";
  }

  return {
    isMax: false,
    currentLevel,
    nextLevel: currentLevel + 1,
    currentAtk,
    nextAtk,
    atkGain: nextAtk - currentAtk,
    cost: row.cost,
    successRate: row.success,
    stayRate,
    downgradeRate: row.downgrade,
    destroyRate: row.destroy,
    salvageGold,
    riskTier,
    riskLabel
  };
}

/**
 * 1회 무기 강화를 실행하고 결과를 반환합니다. (rng 주입 가능)
 */
export function attemptEnhance({
  gold,
  weaponLevel,
  cfg = DEFAULT_CONFIG,
  rng = Math.random
}) {
  const level = Math.max(0, Math.min(cfg.maxWeaponLevel, Math.floor(weaponLevel || 0)));
  if (level >= cfg.maxWeaponLevel) {
    return { ok: false, reason: "MAX_LEVEL", outcome: "NONE", prevLevel: level, newLevel: level, newGold: gold, cost: 0, salvageGold: 0 };
  }

  const row = cfg.enhanceTable[level];
  if (gold < row.cost) {
    return { ok: false, reason: "INSUFFICIENT_GOLD", outcome: "NONE", prevLevel: level, newLevel: level, newGold: gold, cost: row.cost, salvageGold: 0 };
  }

  let newGold = gold - row.cost;
  const roll = rng();

  if (roll < row.success) {
    return {
      ok: true,
      outcome: "SUCCESS",
      prevLevel: level,
      newLevel: level + 1,
      newGold,
      cost: row.cost,
      salvageGold: 0
    };
  }

  if (roll < row.success + row.destroy) {
    const salvageGold = Math.round(row.cost * cfg.destroySalvageRate);
    newGold += salvageGold;
    return {
      ok: true,
      outcome: "DESTROY",
      prevLevel: level,
      newLevel: 0,
      newGold,
      cost: row.cost,
      salvageGold
    };
  }

  if (roll < row.success + row.destroy + row.downgrade) {
    return {
      ok: true,
      outcome: "DOWNGRADE",
      prevLevel: level,
      newLevel: Math.max(0, level - 1),
      newGold,
      cost: row.cost,
      salvageGold: 0
    };
  }

  return {
    ok: true,
    outcome: "STAY",
    prevLevel: level,
    newLevel: level,
    newGold,
    cost: row.cost,
    salvageGold: 0
  };
}
