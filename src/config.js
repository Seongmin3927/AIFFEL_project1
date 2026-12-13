/**
 * Action Runner 단일 수치 설정표 (Single Source of Truth)
 * - Phase 1 주행 물리 + Phase 2 전투/몬스터/관문 보스/속도 완급 + Phase 3 고위험 강화 기준값
 * - 모든 튜닝 가능 수치는 이 파일의 DEFAULT_CONFIG에만 정의합니다(engine.js 하드코딩 금지).
 * - 추후 원거리 무기 / 2D 도트 아티팩트 추가 시 weapons / artifacts 레지스트리를 확장합니다.
 */
export const DEFAULT_CONFIG = Object.freeze({
  // ========================
  // 1. 주행 속도 및 단순 속도 완급 조절
  // ========================
  baseSpeed: 360,             // 시작 속도 (px/s)
  maxSpeed: 860,              // 최대 속도 상한 (px/s)
  speedAccel: 8.5,            // 초당 가속도 (px/s^2)
  zoneSpeedCapBase: 620,      // 1구역 주행 속도 상한 (px/s)
  zoneSpeedCapStep: 55,       // 관문 돌파마다 증가하는 속도 상한 (px/s)
  bossPaceSpeed: 270,         // 보스전 중 트랙 감속 속도 (px/s)
  bossWarningSec: 2.0,        // 보스 진입 예고 및 감속 시간 (s)
  bossClearBoostSec: 1.8,     // 보스 격파 후 돌파 가속(무적 휴식) 시간 (s)
  bossClearBoostSpeed: 540,   // 보스 격파 직후 연출 속도 (px/s)

  // ========================
  // 2. 점프 물리
  // ========================
  jumpVelocity: 950,          // 초기 점프 속도 (px/s)
  gravityUp: 2850,            // 상승 중력 (px/s^2)
  gravityDown: 5300,          // 하강 중력 (비대칭 ~1.86배)
  fastFallGravity: 5850,      // 공중 급강하 중력
  maxJumps: 2,                // 최대 연속 점프 횟수 (2 = 더블 점프)
  doubleJumpVelocityMult: 0.935, // 2단 점프 초기 속도 배율 (높이 +30% 반영: 0.82 × √1.3)
  doubleJumpFlipSec: 0.34,    // 2단 점프 공중제비(360° 회전) 소요 시간 (s)
  airGlideEnabled: true,      // 2단 점프 후 Z(또는 좌측 터치) 길게 누름 시 공중 체공 활성화
  airGlideGravity: 260,       // 공중 체공 중 저중력 (px/s^2)
  airGlideMaxFallSpeed: 82,   // 공중 체공 중 최대 완만 하강 속도 (px/s)
  airGlideMaxSec: 1.15,       // 1회 점프당 최대 공중 체공 가능 시간 (s)
  airGlideTriggerVy: -60,     // 2단 점프 정점 부근 체공 진입 수직 속도 임계치 (px/s)

  // ========================
  // 3. 조작 민감도
  // ========================
  jumpCutMult: 0.56,          // 상승 중 키를 뗐을 때 감속 배율
  jumpBufferMs: 130,          // 착지 직전 선입력 기억 시간 (ms)
  coyoteTimeMs: 100,          // 발판 이탈 유예 시간 (ms)
  swipeDownPx: 25,            // 모바일 좌측 아래 스와이프 인식 거리 (px)
  swipeUpUltPx: 32,           // 모바일 우측 위 스와이프 필살기 인식 거리 (px)
  swipeCancelMs: 80,          // 스와이프 직전 점프 취소 허용 창 (ms)

  // ========================
  // 4. 판정 관용도 및 장애물 크기·난이도별 안전 간격
  // ========================
  hitboxInsetX: 7,            // 플레이어 히트박스 좌우 축소 (px)
  hitboxInsetY: 6,            // 플레이어 히트박스 상하 축소 (px)
  reactBufferMs: 300,         // 초반(난이도 0) 장애물 사이 반응 여유 시간 (ms)
  minReactBufferMs: 145,      // 최고 난이도 시 최소 보장 반응 여유 시간 (ms)
  extraGapFactor: 0.50,       // 초반 무작위 추가 간격 계수
  minExtraGapFactor: 0.18,    // 최고 난이도 시 무작위 추가 간격 계수 하한
  patternDifficultyTighten: 0.15, // 최고 난이도 시 복합 패턴 내부 간격 단축 비율

  // 회피 전용 장애물 크기 & 히트박스 (시뮬레이터 튜닝 대응)
  obsGroundLowW: 34,          // 낮은 지상 장애물 가로 폭 (px)
  obsGroundLowH: 50,          // 낮은 지상 장애물 세로 높이 (px)
  obsGroundLowInset: 5,       // 낮은 지상 장애물 히트박스 축소 (px)

  obsGroundHighW: 44,         // 높은 지상 장애물 가로 폭 (px)
  obsGroundHighH: 94,         // 높은 지상 장애물 세로 높이 (px)
  obsGroundHighInset: 6,      // 높은 지상 장애물 히트박스 축소 (px)

  obsAirMidW: 56,             // 공중 진자 도끼 함정 가로 폭 (px)
  obsAirMidH: 40,             // 공중 진자 도끼 함정 세로 두께 (px)
  obsAirMidClearance: 40,     // 최저점 기준 지면~바닥면 띄움 높이 (px, 숙이기 통과 유지)
  obsAirMidInset: 5,          // 공중 진자 도끼 히트박스 축소 (px)
  obsAirMidSwingAmpDeg: 38,   // 천장 진자 좌우 최대 스윙 각도 (deg — 기존 24° 대비 가로 폭 +50% 확장)
  obsAirMidSwingSpeed: 4.6,   // 천장 진자 스윙 각속도 (rad/s — 도달 시점 위상 동기화로 서서 통과 시 100% 타격)
  obsAirMidSafeMarginPx: 95,  // 초반 진자 도끼 스윙 양끝 바깥 최소 플레이 여유 공간 (px)
  obsAirMidMinSafeMarginPx: 42, // 최고 난이도 시 진자 도끼 양끝 최소 여유 공간 하한 (px)

  obsGroundWideW: 92,         // 넓은 저상 장애물 가로 폭 (px, 2단점프/풀점프 유도)
  obsGroundWideH: 38,         // 넓은 저상 장애물 세로 높이 (px)
  obsGroundWideInset: 6,      // 넓은 저상 장애물 히트박스 축소 (px)

  obsAirHighW: 68,            // 상단 천장 장애물 가로 폭 (px, 저공 통과 유도)
  obsAirHighH: 48,            // 상단 천장 장애물 세로 두께 (px)
  obsAirHighClearance: 108,   // 상단 천장 지면~바닥면 띄움 높이 (px)
  obsAirHighInset: 5,         // 상단 천장 장애물 히트박스 축소 (px)

  // 신규 기믹 장애물 1: 공중 높이 매달려 있다가 접근 시 쿵! 낙하해 숙이기 유도 (AIR_DROP)
  obsAirDropW: 64,            // 낙하 박스 가로 폭 (px)
  obsAirDropH: 46,            // 낙하 박스 세로 두께 (px)
  obsAirDropStartClearance: 175, // 초기 공중 대기 높이 (지면~바닥면 px)
  obsAirDropEndClearance: 40, // 쿵! 낙하 후 정지 높이 (지면~바닥면 px, 숙이기 통과)
  obsAirDropInset: 5,         // 낙하 박스 히트박스 축소 (px)
  obsAirDropTriggerLeadSec: 0.56, // 플레이어 도달 몇 초 전에 낙하 기믹 시작 (속도 자동 보정)
  obsAirDropWarnSec: 0.14,    // 낙하 직전 떨림·경고 예고 시간 (s)
  obsAirDropFallInitSpeed: 360, // 낙하 초기 속도 (px/s)
  obsAirDropFallGravity: 9800,  // 낙하 가속 중력 (px/s^2)

  // 신규 기믹 장애물 2: 낮게 대기하다 접근 시 쿵! 높아지는 팝업 기둥 (GROUND_POP)
  obsGroundPopW: 44,          // 솟음 기둥 가로 폭 (px)
  obsGroundPopStartH: 40,     // 초기 낮은 대기 높이 (px)
  obsGroundPopEndH: 98,       // 쿵! 상승 후 최종 높이 (px)
  obsGroundPopInset: 6,       // 솟음 기둥 히트박스 축소 (px)
  obsGroundPopTriggerLeadSec: 0.56, // 플레이어 도달 몇 초 전에 상승 기믹 시작 (속도 자동 보정)
  obsGroundPopWarnSec: 0.14,  // 상승 직전 떨림·경고 예고 시간 (s)
  obsGroundPopRiseInitSpeed: 420, // 상승 초기 속도 (px/s)
  obsGroundPopRiseAccel: 9200, // 상승 가속도 (px/s^2)

  // 장애물 종류별 출현 가중치 & 복합 배치 패턴 설정
  obsWeightLow: 25,           // 낮은 장애물 출현 비중
  obsWeightHigh: 20,          // 높은 장애물 출현 비중
  obsWeightAirMid: 16,        // 진자 도끼 공중 장애물 출현 비중
  obsWeightWide: 9,           // 넓은 저상 장애물 출현 비중
  obsWeightAirHigh: 4,        // 상단 천장 장애물 출현 비중
  obsWeightAirDrop: 13,       // 쿵! 낙하 함정 장애물 출현 비중
  obsWeightGroundPop: 13,     // 쿵! 솟음 기둥 장애물 출현 비중
  maxSameTypeRepeat: 2,       // 동일 장애물 최대 연속 중복 허용 횟수

  patternSpawnChance: 0.28,   // 단일 장애물 대신 복합 배치 패턴 출현 확률 (0~1)
  patternStepGapPx: 220,      // 계단형 / 2연속 홉 패턴 내 장애물 간격 (px)
  patternComboGapPx: 255,     // 점프↔숙이기 전환 패턴 내 장애물 간격 (px)
  patternMinStepSec: 0.56,    // 고속 주행 시에도 계단/2연속 홉 패턴 최소 보장 통과 시간 (s)
  patternMinComboSec: 0.66,   // 고속 주행 시에도 점프↔숙이기·함정 콤보 최소 보장 통과 시간 (s)
  preBossClearDistM: 20,      // 중간·스테이지 보스 진입 전 트랙 스폰 중단 안전 거리 (m)
  monsterFireObstacleClearPx: 145, // 장애물과 불꽃탄 동시 협공 방지를 위한 최소 수평 이격 거리 (px)
  patWeightStair: 19,         // 계단형 (낮음 → 높음) 비중
  patWeightJumpDuck: 18,      // 점프→숙이기 (낮음 → 진자 도끼) 비중
  patWeightDuckJump: 15,      // 숙이기→점프 (진자 도끼 → 높음) 비중
  patWeightDoubleHop: 12,     // 2연속 리듬 점프 (낮음 → 낮음) 비중
  patWeightMobCombo: 10,      // 점프 베기 콤보 (낮음 + 정점 공중 몬스터) 비중
  patWeightDropTrap: 13,      // 낙하 함정 콤보 (낮음 → 쿵! 낙하 숙이기) 비중
  patWeightPopTrap: 13,       // 솟음 함정 콤보 (진자 도끼 숙이기 → 쿵! 솟음 점프) 비중

  // ========================
  // 5. Phase 2 전투: 기본 공격(X) & 광역 검기 필살기(C)
  //    - 추후 원거리 무기 추가 시 weapons 레지스트리에 attackMode: "ranged" 무기 추가
  // ========================
  defaultWeaponId: "melee_blade",
  slashRangePx: 128,          // 근접 베기 전방 사거리 (px)
  slashHeightPx: 82,          // 근접 베기 수직 범위 (px)
  slashDurationMs: 135,       // 근접 베기 판정 유지 시간 (ms)
  slashCooldownMs: 245,       // 근접 베기 쿨타임 (ms)
  slashHitShakePx: 4,         // 타격 시 미세 화면 흔들림 (px)

  ultMaxGauge: 100,           // 필살기 최대 게이지
  ultPassivePerMeter: 0.14,   // 1m 주행당 자연 충전량
  ultGainMonsterKill: 15,     // 몬스터 처치 시 게이지 획득
  ultGainBossHit: 4.5,        // 보스 기본 공격 적중 시 게이지 획득
  ultGainCounter: 24,         // 보스 카운터 코어 격파 시 게이지 획득
  ultWaveDamageMult: 5.5,     // 광역 검기 대미지 배율 (ATK × 5.5)
  ultWaveSpeed: 880,          // 광역 검기 전진 속도 (px/s)
  ultWaveWidth: 68,           // 광역 검기 폭 (px)
  ultWaveHeight: 210,         // 광역 검기 높이 (px)

  // 무기 레지스트리 (추후 원거리 무기 추가 확장점)
  weapons: Object.freeze({
    melee_blade: Object.freeze({
      id: "melee_blade",
      name: "네온 블레이드",
      attackMode: "melee",    // "melee" | "ranged"
      atkMult: 1.0,
      cooldownMult: 1.0,
      rangePx: 128,
      spriteKey: "weapon_melee_blade"
    })
    // 추후 원거리 무기 추가 예시:
    // pulse_bow: { id: "pulse_bow", name: "펄스 보우", attackMode: "ranged", atkMult: 0.82, cooldownMult: 1.05, projectileSpeed: 820, projectileW: 26, projectileH: 10, spriteKey: "weapon_pulse_bow" }
  }),

  // ========================
  // 6. 파괴 가능 몬스터 밸런스
  // ========================
  monsterSpawnChance: 0.42,   // 일반 스폰 시 장애물 대신 몬스터 등장 확률
  monsterBaseHp: 14,          // Zone 1 기본 몬스터 체력
  monsterZoneHpScale: 1.48,   // 관문 돌파마다 몬스터 체력 배율
  monsterGoldBase: 14,        // Zone 1 기본 몬스터 골드 드롭
  monsterGoldZoneBonus: 7,    // 구역당 몬스터 골드 추가량
  monsterScoreBase: 35,       // 몬스터 처치 점수
  armoredHpMult: 2.3,         // 중갑 몬스터 체력 배율
  armoredGoldMult: 2.1,       // 중갑 몬스터 골드 배율
  airMonsterGoldMult: 1.3,    // 공중 몬스터 격추 보너스 골드 배율

  // 수직 왕복 공중 몬스터 (MONSTER_BOBBER: 바닥 직전 ↔ 점프 높이 왕복)
  monsterBobSpawnWeight: 0.34, // 몬스터 스폰 중 수직 왕복 공중 몬스터 등장 비율
  monsterBobMinClearance: 12,  // 수직 왕복 최저 높이 (바닥에서 px)
  monsterBobMaxClearance: 150, // 수직 왕복 최고 높이 (점프 높이 부근 px)
  monsterBobFreqHz: 0.85,      // 초당 왕복 주파수 (Hz)
  bobberGoldMult: 1.45,        // 왕복 몬스터 격추 보너스 골드 배율

  // 희귀 불꽃 발사 몬스터 & X 공격 방어/반사 (난이도 점진 조절)
  monsterFireChanceBase: 0.16, // 1구역 몬스터 중 불꽃 발사 개체 확률 (희귀)
  monsterFireChancePerZone: 0.05, // 관문 돌파마다 추가되는 불꽃 개체 확률
  monsterFireChanceMax: 0.38,  // 불꽃 개체 확률 상한
  monsterFireMinDistM: 40,     // 초반 적응 구간(40m 미만) 불꽃 발사 금지
  monsterFireWarnSec: 0.42,    // 불꽃 발사 전 충전·예고 시간 (s)
  monsterFireExtraSpeed: 170,  // 현재 트랙 속도 대비 불꽃 추가 전진 속도 (px/s)
  monsterFireGlobalCooldownSec: 2.2, // 화면 전체 불꽃 발사 최소 쿨타임 (난이도 안전장치)
  monsterFireParryMarginPx: 14, // X 공격으로 불꽃 방어 시 판정 관용 확장 (px)
  monsterFireParryUltGain: 8,  // 불꽃 방어/반사 성공 시 필살기 게이지 획득
  monsterFireParryScore: 25,   // 불꽃 방어/반사 성공 시 보너스 점수

  // ========================
  // 7. 중간 보스 & 스테이지 관문 보스전 (원거리↔근거리 AI + 기절 극딜타임)
  // ========================
  bossGateDistances: Object.freeze([250, 600, 1050, 1600]), // 1~4관문 출현 거리 (m)
  bossGateExtraStep: 620,     // 5관문 이후 추가 거리 간격 (m)
  bossEngageX: 262,           // 근거리(NEAR) 전면 타격선 X 좌표 (근접 베기 사거리 맞물림)
  bossFarX: 605,              // 원거리(FAR) 대치 X 좌표 (근접 미도달, 투사체·레이저 교전)
  bossMoveDurationSec: 0.44,  // 원거리↔근거리 이동 연출 시간 (s)
  bossHpTable: Object.freeze([580, 1250, 2400, 4400]), // 1~4관문 스테이지 보스 HP (방안 A: +0 기준 전 패턴 경험)
  bossHpExtraScale: 1.68,     // 5관문 이후 보스 HP 배율
  bossTimeLimitBaseSec: 38,   // 1관문 스테이지 보스 제한 시간 (s)
  bossTimeLimitStepSec: 3.0,  // 관문당 추가 제한 시간 (s)
  bossTimeLimitMaxSec: 52,    // 제한 시간 최대치 (s)
  bossGoldTable: Object.freeze([140, 300, 580, 1050]), // 1~4관문 격파 골드
  bossGoldExtraScale: 1.55,   // 5관문 이후 보스 골드 배율
  bossScoreBase: 300,         // 보스 격파 기본 점수 (× stage)

  // 중간 보스 (각 스테이지 절반 지점 등장 · 시간 초과 시 보상 없이 후퇴)
  midBossEnabled: true,
  midBossHpRatio: 0.45,       // 해당 스테이지 보스 HP 대비 중간 보스 체력 비율 (Stage 1: 261 HP)
  midBossGoldRatio: 0.45,     // 해당 스테이지 보스 골드 대비 중간 보스 보상 비율
  midBossTimeLimitSec: 24,    // 중간 보스 교전 제한 시간 (초과 시 후퇴)
  midBossClearUltBonus: 35,   // 중간 보스 격파 시 필살기 게이지 회복량
  midBossFarAttacks: 1,       // 중간 보스 원거리 페이즈 공격 횟수
  midBossNearAttacks: 2,      // 중간 보스 근거리 페이즈 공격 횟수

  // 스테이지 보스 원거리(불꽃/레이저) & 근거리(좌수/우수/양손 찍기) 패턴
  bossFarAttacksPerCycle: 2,  // 원거리 페이즈당 패턴 수 (후 근거리 돌진)
  bossNearAttacksPerCycle: 3, // 근거리 페이즈당 패턴 수 (좌수/우수/양손)
  bossAttackIntervalBase: 1.75,  // 1관문 패턴 사이 간격 (s)
  bossAttackIntervalStep: 0.14,  // 관문당 패턴 단축 (s)
  bossAttackIntervalMin: 1.05,   // 최소 패턴 간격 (s)
  bossTelegraphBaseSec: 0.72,    // 1관문 근접 예고선 시간 (s)
  bossTelegraphStepSec: 0.03,    // 관문당 예고선 단축 (s)
  bossTelegraphMinSec: 0.50,     // 최소 예고선 시간 (s)
  bossHazardActiveSec: 0.26,     // 근접 공격 실제 타격 유지 시간 (s)
  bossMeleeLungePx: 68,          // 근접 공격 타격 시 보스 전방 돌진 거리 (px — 칼/발톱 모션이 플레이어 위치까지 정확히 도달)
  bossMeleeWindupBackPx: 18,     // 근접 공격 준비(예고) 시 후방 예비동작 거리 (px)
  bossMeleeReachPx: 195,         // 근접 베기/휘두르기 전방 실제 판정·이펙트 사거리 (px)
  bossSlamActiveSec: 0.36,       // 양손 땅 찍기 지면 충격파 전진 지속 시간 (s)
  bossSlamWaveWidthPx: 142,      // 양손 땅 찍기 이동형 지면 충격파 가로 폭 (px)

  bossFireballSpeed: 540,        // 보스 소형 불꽃 투사체 전진 속도 (px/s)
  bossFireballWarnSec: 0.44,     // 소형 불꽃 원형 마법진 시전 시간 (s)
  bossFireballReflectMult: 1.85, // 보스 소형 불꽃 X 반사 시 대미지 배율 (ATK × 1.85)
  bossBigFireballWarnSec: 0.72,  // 스테이지 보스 대형 화염구 팽창 예고 시간 (s)
  bossBigFireballSpeed: 450,     // 스테이지 보스 대형 화염구 수평 직진 속도 (px/s — 반사 불가, 슬라이딩 회피)
  bossBigFireballWidthPx: 124,   // 대형 화염구 가로 폭 (px)
  bossBigFireballHeightPx: 114,  // 대형 화염구 세로 높이 (px — 보스 왕관 보석 Y=148 ~ 슬라이딩 안전선 Y=250 정확히 일치)
  bossBigFireballClearancePx: 42,// 대형 화염구 하단~지면 띄움 높이 (px — 슬라이딩 ↓ 안전 통과)
  bossBigFireballInsetXPx: 14,   // 대형 화염구 좌우 둥근 끝 판정 관용 축소 (px)
  bossBigFireballInsetYPx: 6,    // 대형 화염구 상하 판정 축소 (px -> 실제 판정 Y: 148..250)
  bossLaserChargeSec: 0.85,      // 스테이지 보스 원거리 레이저 충전 예고 시간 (s)
  bossLaserActiveSec: 0.42,      // 레이저 빔 활성 유지 시간 (s)
  bossSlamExtraWarnSec: 0.14,    // 양손 땅에 찍기 추가 예고 시간 (s)
  bossSlamHeightPx: 76,          // 양손 찍기 충격파 높이 (px — 점프/2단점프 회피)

  // 스테이지 보스 기절(그로기) 극딜타임
  bossStunHitsBase: 11.0,        // 1관문 기절 발동 필요 그로기 누적치 (베기 1회 = 1.0)
  bossStunHitsPerStage: 1.8,     // 관문당 추가 그로기 요구치
  bossStunScalePerBreak: 1.22,   // 동일 보스 2회차 기절 시 요구치 배율
  bossStunParryGain: 2.8,        // 불꽃 X 반사 적중 시 그로기 누적량
  bossStunUltGain: 3.4,          // C 광역 검기 적중 시 그로기 누적량
  bossStunDurationSec: 3.8,      // 기절 극딜타임 지속 시간 (s, 타이머 일시 정지)
  bossStunDamageMult: 1.5,       // 기절 중 받는 피해 배율 (1.5배 치명타!)

  // 저스트 패링 & 아슬아슬 회피(Near-Miss) 콤보 보너스
  nearMissMarginPx: 26,          // 아슬아슬 회피 판정 확장 여백 (px)
  justParryWindowMs: 75,         // 베기 시작 후 저스트 패링 판정 창 (ms)
  justComboDurationSec: 5.5,     // 콤보 유지 시간 (s)
  justComboMaxStacks: 10,        // 최대 콤보 스택
  justComboGoldPerStack: 0.06,   // 스택당 골드 보너스 (+6% → 최대 +60%)
  justComboStunPerStack: 0.05,   // 스택당 보스 그로기 누적 보너스 (+5% → 최대 +50%)
  justComboScoreBase: 30,        // 저스트/니어미스 발동 기본 점수 (× 스택)
  justComboUltBonus: 5,          // 저스트/니어미스 발동 시 필살기 게이지 획득량

  // ========================
  // 8. Phase 3 고위험 RPG 강화 (+5 하락 · +8 파괴 정통형)
  // ========================
  maxWeaponLevel: 15,
  destroySalvageRate: 0.25,   // 파괴 시 강화 시도 비용의 25% 파편 골드 환급
  // 인덱스 = 현재 무기 레벨(0..15)의 기본 공격력
  weaponAtkByLevel: Object.freeze([
    14, 18, 23, 29, 36,       // +0 ~ +4 (안전 구간)
    45, 57, 72,               // +5 ~ +7 (하락 구간)
    92, 118, 152, 195,        // +8 ~ +11 (파괴 구간)
    250, 320, 410, 525        // +12 ~ +15 (전설 파괴 구간)
  ]),
  // 인덱스 = 현재 레벨(0..14)에서 다음 레벨(+1..+15)로 시도할 때의 규칙
  enhanceTable: Object.freeze([
    { cost: 40,   success: 1.00, downgrade: 0.00, destroy: 0.00 }, // +0 -> +1
    { cost: 75,   success: 0.95, downgrade: 0.00, destroy: 0.00 }, // +1 -> +2
    { cost: 120,  success: 0.85, downgrade: 0.00, destroy: 0.00 }, // +2 -> +3
    { cost: 180,  success: 0.75, downgrade: 0.00, destroy: 0.00 }, // +3 -> +4
    { cost: 260,  success: 0.65, downgrade: 0.00, destroy: 0.00 }, // +4 -> +5 (마지막 안전)
    { cost: 380,  success: 0.55, downgrade: 0.30, destroy: 0.00 }, // +5 -> +6 (하락 시작)
    { cost: 540,  success: 0.48, downgrade: 0.40, destroy: 0.00 }, // +6 -> +7
    { cost: 760,  success: 0.42, downgrade: 0.50, destroy: 0.00 }, // +7 -> +8
    { cost: 1050, success: 0.36, downgrade: 0.40, destroy: 0.20 }, // +8 -> +9 (파괴 시작)
    { cost: 1450, success: 0.30, downgrade: 0.40, destroy: 0.30 }, // +9 -> +10
    { cost: 2000, success: 0.25, downgrade: 0.35, destroy: 0.40 }, // +10 -> +11
    { cost: 2700, success: 0.20, downgrade: 0.30, destroy: 0.50 }, // +11 -> +12
    { cost: 3600, success: 0.16, downgrade: 0.24, destroy: 0.60 }, // +12 -> +13
    { cost: 4800, success: 0.12, downgrade: 0.18, destroy: 0.70 }, // +13 -> +14
    { cost: 6400, success: 0.10, downgrade: 0.10, destroy: 0.80 }  // +14 -> +15
  ]),

  // ========================
  // 9. 추후 2D 도트 아티팩트 확장 레지스트리 (예약 슬롯)
  // ========================
  artifacts: Object.freeze({
    // 추후 추가 예시:
    // crimson_ring: { id: "crimson_ring", name: "진홍 반지", atkPct: 0.10, goldPct: 0, spriteKey: "artifact_crimson_ring" }
  })
});

/**
 * 기본 물리 수치가 바뀔 때마다 최대 점프 높이, 체공 시간, 최소 안전 간격을 자동 재계산합니다.
 */
export function getDerivedPhysics(cfg = DEFAULT_CONFIG) {
  const v0 = Math.abs(cfg.jumpVelocity);
  const gUp = Math.max(100, cfg.gravityUp);
  const gDown = Math.max(100, cfg.gravityDown);

  const tUp = v0 / gUp;
  const maxJumpHeight = (v0 * v0) / (2 * gUp);
  const tDown = Math.sqrt((2 * maxJumpHeight) / gDown);
  const airTime = tUp + tDown;
  const minSafeGapAtBase = cfg.baseSpeed * (airTime + cfg.reactBufferMs / 1000);

  return { tUp, tDown, airTime, maxJumpHeight, minSafeGapAtBase };
}

/**
 * 관문 번호(1-based)에 해당하는 보스 출현 거리, HP, 제한 시간, 보상 골드, 패턴 속도를 계산합니다.
 */
export function getBossSpec(stage, cfg = DEFAULT_CONFIG) {
  const idx = Math.max(0, stage - 1);

  let gateDistance;
  if (idx < cfg.bossGateDistances.length) {
    gateDistance = cfg.bossGateDistances[idx];
  } else {
    const last = cfg.bossGateDistances[cfg.bossGateDistances.length - 1];
    gateDistance = last + (idx - cfg.bossGateDistances.length + 1) * cfg.bossGateExtraStep;
  }

  let maxHp;
  if (idx < cfg.bossHpTable.length) {
    maxHp = cfg.bossHpTable[idx];
  } else {
    const lastHp = cfg.bossHpTable[cfg.bossHpTable.length - 1];
    maxHp = Math.round(lastHp * Math.pow(cfg.bossHpExtraScale, idx - cfg.bossHpTable.length + 1));
  }

  let rewardGold;
  if (idx < cfg.bossGoldTable.length) {
    rewardGold = cfg.bossGoldTable[idx];
  } else {
    const lastGold = cfg.bossGoldTable[cfg.bossGoldTable.length - 1];
    rewardGold = Math.round(lastGold * Math.pow(cfg.bossGoldExtraScale, idx - cfg.bossGoldTable.length + 1));
  }

  const timeLimitSec = Math.min(
    cfg.bossTimeLimitMaxSec,
    cfg.bossTimeLimitBaseSec + idx * cfg.bossTimeLimitStepSec
  );

  const attackInterval = Math.max(
    cfg.bossAttackIntervalMin,
    cfg.bossAttackIntervalBase - idx * cfg.bossAttackIntervalStep
  );

  const telegraphSec = Math.max(
    cfg.bossTelegraphMinSec,
    cfg.bossTelegraphBaseSec - idx * cfg.bossTelegraphStepSec
  );

  const bossNames = [
    "IRON GATEKEEPER",
    "EMBER SENTINEL",
    "ABYSSAL WARDEN",
    "CRIMSON OVERLORD"
  ];
  const name = bossNames[idx % bossNames.length] + (idx >= bossNames.length ? ` MK-${Math.floor(idx / bossNames.length) + 1}` : "");

  return {
    stage,
    isMidBoss: false,
    name,
    spriteKey: `boss_stage_${(idx % 4) + 1}`,
    gateDistance,
    maxHp,
    rewardGold,
    rewardScore: cfg.bossScoreBase * stage,
    timeLimitSec,
    attackInterval,
    telegraphSec,
    stunThreshold: cfg.bossStunHitsBase + idx * cfg.bossStunHitsPerStage
  };
}

/**
 * 각 구역 절반 지점에 출현하는 중간 보스 스펙을 계산합니다.
 */
export function getMidBossSpec(stage, cfg = DEFAULT_CONFIG) {
  const stageSpec = getBossSpec(stage, cfg);
  const prevGate = stage <= 1 ? 0 : getBossSpec(stage - 1, cfg).gateDistance;
  const triggerDistance = Math.round((prevGate + stageSpec.gateDistance) * 0.5);
  const idx = Math.max(0, stage - 1);

  const midNames = [
    "VANGUARD KNIGHT",
    "SCORCH STALKER",
    "VOID LANCER",
    "SCARLET EXECUTIONER"
  ];
  const name = midNames[idx % midNames.length] + (idx >= midNames.length ? ` MK-${Math.floor(idx / midNames.length) + 1}` : "");

  return {
    stage,
    isMidBoss: true,
    name,
    spriteKey: `midboss_stage_${(idx % 4) + 1}`,
    gateDistance: triggerDistance,
    maxHp: Math.max(50, Math.round(stageSpec.maxHp * (cfg.midBossHpRatio ?? DEFAULT_CONFIG.midBossHpRatio))),
    rewardGold: Math.max(40, Math.round(stageSpec.rewardGold * (cfg.midBossGoldRatio ?? DEFAULT_CONFIG.midBossGoldRatio))),
    rewardScore: Math.round(stageSpec.rewardScore * 0.5),
    timeLimitSec: cfg.midBossTimeLimitSec ?? DEFAULT_CONFIG.midBossTimeLimitSec,
    attackInterval: Math.max(1.0, stageSpec.attackInterval * 0.92),
    telegraphSec: Math.max(0.50, stageSpec.telegraphSec),
    stunThreshold: 9999 // 중간 보스는 짧은 기동전, 스테이지 보스 전용 기절 극딜타임 강조
  };
}

/**
 * 장착된 아티팩트 ID 배열로부터 총 패시브 보정치를 합산합니다 (추후 확장용).
 */
export function getArtifactBonuses(equippedIds = [], cfg = DEFAULT_CONFIG) {
  let atkPct = 0;
  let goldPct = 0;
  let ultGainPct = 0;
  let bossTimeBonusSec = 0;

  if (Array.isArray(equippedIds) && cfg.artifacts) {
    for (const id of equippedIds) {
      const a = cfg.artifacts[id];
      if (!a) continue;
      atkPct += a.atkPct || 0;
      goldPct += a.goldPct || 0;
      ultGainPct += a.ultGainPct || 0;
      bossTimeBonusSec += a.bossTimeBonusSec || 0;
    }
  }

  return { atkPct, goldPct, ultGainPct, bossTimeBonusSec };
}
