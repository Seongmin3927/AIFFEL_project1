import { DEFAULT_CONFIG } from "./config.js";

/**
 * 로컬 저장(localStorage) + 체크섬(Checksum) 보호 텍스트 세이브 코드 모듈
 * - 코드 포맷: AR1-<Base64URL Payload>-<8HEX Checksum>
 * - 1글자라도 변조·오타가 발생하면 체크섬 검증에서 즉시 차단됩니다.
 */

export const SAVE_KEY = "action_runner_save_v1";
const CODE_PREFIX = "AR1";
const CHECKSUM_SALT = "AR_STATIC_GHPAGES_SALT_2026_V1";

export function createDefaultSave(cfg = DEFAULT_CONFIG) {
  return {
    version: 2,
    bestScore: 0,
    bestDistance: 0,
    totalRuns: 0,
    currency: { gold: 0 },
    equipment: {
      weaponId: cfg.defaultWeaponId || "melee_blade",
      weaponLevel: 0,
      maxWeaponLevel: 0,
      destroyedCount: 0
    },
    bossProgress: { clearedStage: 0 },
    artifacts: { owned: [], equipped: [] }
  };
}

function clampInt(value, min, max, fallback = 0) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function clampFloat(value, min, max, fallback = 0) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Number(n.toFixed(1))));
}

export function sanitizeSaveData(raw, cfg = DEFAULT_CONFIG) {
  const base = createDefaultSave(cfg);
  if (!raw || typeof raw !== "object") return base;

  const weapons = cfg.weapons || DEFAULT_CONFIG.weapons;
  const rawWeaponId = raw.equipment && typeof raw.equipment.weaponId === "string"
    ? raw.equipment.weaponId
    : base.equipment.weaponId;
  const validWeaponId = weapons[rawWeaponId] ? rawWeaponId : base.equipment.weaponId;

  const weaponLevel = clampInt(raw.equipment?.weaponLevel, 0, cfg.maxWeaponLevel, 0);
  const maxWeaponLevel = Math.max(
    weaponLevel,
    clampInt(raw.equipment?.maxWeaponLevel, 0, cfg.maxWeaponLevel, weaponLevel)
  );

  const validArtifacts = cfg.artifacts || {};
  const owned = Array.isArray(raw.artifacts?.owned)
    ? raw.artifacts.owned.filter((id) => typeof id === "string" && Boolean(validArtifacts[id]))
    : [];
  const equipped = Array.isArray(raw.artifacts?.equipped)
    ? raw.artifacts.equipped.filter((id) => owned.includes(id))
    : [];

  return {
    version: 2,
    bestScore: clampInt(raw.bestScore, 0, 999999999, 0),
    bestDistance: clampFloat(raw.bestDistance, 0, 9999999, 0),
    totalRuns: clampInt(raw.totalRuns, 0, 9999999, 0),
    currency: {
      gold: clampInt(raw.currency?.gold, 0, 999999999, 0)
    },
    equipment: {
      weaponId: validWeaponId,
      weaponLevel,
      maxWeaponLevel,
      destroyedCount: clampInt(raw.equipment?.destroyedCount, 0, 999999, 0)
    },
    bossProgress: {
      clearedStage: clampInt(raw.bossProgress?.clearedStage, 0, 9999, 0)
    },
    artifacts: {
      owned,
      equipped
    }
  };
}

export function loadLocalSave(disableSave = false, cfg = DEFAULT_CONFIG) {
  if (disableSave) return createDefaultSave(cfg);
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultSave(cfg);
    return sanitizeSaveData(JSON.parse(raw), cfg);
  } catch {
    return createDefaultSave(cfg);
  }
}

export function persistLocalSave(data, disableSave = false) {
  if (disableSave) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // 프라이빗 모드 등 저장 제한 환경에서는 무시
  }
}

/**
 * 32-bit FNV-1a + Murmur-style avalanche 해시 (8자리 대문자 Hex)
 */
function computeChecksum(payloadStr) {
  const input = `${CODE_PREFIX}|${payloadStr}|${CHECKSUM_SALT}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // avalanche mixing
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
}

function encodeBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = typeof btoa === "function"
    ? btoa(binary)
    : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeBase64Url(b64url) {
  if (!/^[A-Za-z0-9\-_]+$/.test(b64url)) {
    throw new Error("INVALID_B64");
  }
  const padLen = (4 - (b64url.length % 4)) % 4;
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);
  let bytes;
  if (typeof atob === "function") {
    const binary = atob(b64);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
  } else {
    bytes = new Uint8Array(Buffer.from(b64, "base64"));
  }
  return new TextDecoder().decode(bytes);
}

/**
 * 세이브 데이터를 체크섬 포함 텍스트 코드로 인코딩합니다.
 */
export function exportSaveCode(saveData, cfg = DEFAULT_CONFIG) {
  const clean = sanitizeSaveData(saveData, cfg);
  const compact = {
    v: clean.version,
    bs: clean.bestScore,
    bd: clean.bestDistance,
    tr: clean.totalRuns,
    g: clean.currency.gold,
    wi: clean.equipment.weaponId,
    wl: clean.equipment.weaponLevel,
    wm: clean.equipment.maxWeaponLevel,
    dc: clean.equipment.destroyedCount,
    cs: clean.bossProgress.clearedStage,
    ao: clean.artifacts.owned,
    ae: clean.artifacts.equipped
  };
  const payload = encodeBase64Url(JSON.stringify(compact));
  const checksum = computeChecksum(payload);
  return `${CODE_PREFIX}-${payload}-${checksum}`;
}

/**
 * 체크섬 포함 텍스트 세이브 코드를 검증하고 복원합니다.
 */
export function importSaveCode(codeStr, cfg = DEFAULT_CONFIG) {
  if (typeof codeStr !== "string") {
    return { ok: false, error: "세이브 코드를 입력해 주세요." };
  }
  const trimmed = codeStr.trim();
  const parts = trimmed.split("-");
  if (parts.length !== 3 || parts[0] !== CODE_PREFIX) {
    return { ok: false, error: "세이브 코드 형식이 올바르지 않습니다. (AR1-...)" };
  }

  const [, payload, providedChecksum] = parts;
  if (!payload || !/^[0-9A-F]{8}$/i.test(providedChecksum)) {
    return { ok: false, error: "체크섬 형식이 올바르지 않습니다." };
  }

  const expectedChecksum = computeChecksum(payload);
  if (providedChecksum.toUpperCase() !== expectedChecksum) {
    return { ok: false, error: "유효하지 않거나 변조된 세이브 코드입니다. (체크섬 불일치)" };
  }

  try {
    const jsonStr = decodeBase64Url(payload);
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "세이브 데이터를 해석할 수 없습니다." };
    }

    const expanded = {
      version: parsed.v ?? 2,
      bestScore: parsed.bs ?? 0,
      bestDistance: parsed.bd ?? 0,
      totalRuns: parsed.tr ?? 0,
      currency: { gold: parsed.g ?? 0 },
      equipment: {
        weaponId: parsed.wi ?? cfg.defaultWeaponId,
        weaponLevel: parsed.wl ?? 0,
        maxWeaponLevel: parsed.wm ?? 0,
        destroyedCount: parsed.dc ?? 0
      },
      bossProgress: { clearedStage: parsed.cs ?? 0 },
      artifacts: {
        owned: Array.isArray(parsed.ao) ? parsed.ao : [],
        equipped: Array.isArray(parsed.ae) ? parsed.ae : []
      }
    };

    const data = sanitizeSaveData(expanded, cfg);
    return { ok: true, data };
  } catch {
    return { ok: false, error: "세이브 코드 복호화에 실패했습니다." };
  }
}
