# 프로젝트 마스터 설계·개발 보고서 (Clean Production + On-Demand Simulator Workflow)

**문서 목적:** 본 보고서는 순수 GitHub Pages 정적 웹 기반 2D 액션 무한 달리기 게임의 확정 기획, **'임시 시뮬레이터 즉석 생성 방식'**의 기술적 리스크 검증, 배포용 게임 코드(1단계 MVP), 그리고 **Google Antigravity** 및 **Claude Code** 공용 지침·명령어를 통합한 기준 문서입니다.

---

## 1. 확정 프로젝트 명세 (Confirmed Specification)

| 영역 | 확정 내용 | 채택 이유 및 제약 조건 |
| :--- | :--- | :--- |
| **배포·저장 환경** | 순수 GitHub Pages 정적 웹 + 로컬 저장 + 텍스트 세이브 코드(3단계) | 서버 비용 0원 유지. 배포본에는 개발용 시뮬레이터 UI를 일절 포함하지 않음 |
| **경쟁 범위** | 타인 경쟁 및 컴퓨터(AI) 경쟁 전면 제거 → **순수 싱글 플레이** | 정적 웹의 치팅·동기화 한계와 AI 고무줄 보정 불쾌감 원천 차단 |
| **핵심 동기 (대안 3)** | **관문 보스(A) 중심 + 단순 속도 완급 조절(C 축소) / 도감(B) 삭제** | 1인 개발 기준 밸런스 변수를 줄여 '보스 체력 vs 강화 스펙' 균형에 집중 |
| **성장·강화** | 영구 RPG 성장 + 실패 시 수치 하락·파괴가 발생하는 **고위험-고수익 강화** | 관문 보스 돌파를 고위험 강화의 명확한 목표로 연결 |
| **플랫폼·조작** | PC(`Z` 점프, `X` 공격, `C` 필살기, `↓` 숙이기/급강하) / 모바일(좌측 탭·아래 스와이프, 우측 2단계 전투) | 한글 입력기(IME) 오작동 방지를 위해 `KeyboardEvent.code` 사용, 모바일 당겨서 새로고침 차단 |
| **조작감 튜닝 방식** | **온디맨드 임시 시뮬레이터(On-Demand Ephemeral Simulator)** | 개발자가 필요할 때 AI에게 임시 툴 생성을 지시 → 실시간 테스트 → 확정 수치만 본 게임 `src/config.js`에 반영 |

---

## 2. '온디맨드 임시 시뮬레이터' 방식의 리스크 검증 및 대체 방안

배포용 게임에서 시뮬레이터를 완전히 빼내는 방식은 보안과 코드 청결도 면에서 매우 올바른 결정입니다. 다만 AI에게 매번 임시 시뮬레이터를 만들어 달라고 요청하는 방식에는 **구조적으로 대비해야 할 3가지 기술적 취약점**이 존재합니다.

### 결함 ①: 시뮬레이션 괴리(Simulation Drift) — 임시 툴과 본 게임의 손맛 불일치

만약 본 게임이 하나의 거대한 `index.html` 파일로만 되어 있으면, AI가 임시 시뮬레이터를 만들 때 본 게임의 물리 코드를 복사해서 새로 짜게 됩니다. 이 과정에서 중력 적용 순서나 프레임 간격이 미세하게 어긋나면 **"임시 시뮬레이터에서는 점프감이 완벽했는데, 숫자를 본 게임에 옮겼더니 느낌이 다른" 시뮬레이션 괴리**가 발생합니다.

이를 막는 핵심 원리가 **ES 모듈(ES Modules, 자바스크립트 코드를 부품 파일로 쪼개어 `export`로 내보내고 `import`로 가져다 쓰는 표준 기능)**입니다 (MDN Web Docs, 2026a). 자동차 엔진을 하나만 만들어 두고, 실제 차체(`index.html`)와 테스트용 실험대(임시 시뮬레이터)가 똑같은 엔진 부품을 `import`해 공유하는 구조입니다 (MDN Web Docs, 2026b).

| 대체 방안 | 작동 구조 | 장점 | 단점 | 채택 기준 |
| :--- | :--- | :--- | :--- | :--- |
| **대안 A: 코어 모듈 분리(`config.js` + `engine.js`) 후 임시 툴이 직접 `import` (권장)** | 배포용 `index.html`은 설정(`src/config.js`)과 엔진(`src/engine.js`)만 불러와 깨끗하게 실행하고, AI가 만든 임시 시뮬레이터도 **같은 `engine.js`를 그대로 `import`**해 슬라이더만 겉에 씌움 | 임시 툴과 본 게임의 물리·판정이 **100% 동일**하여 손맛 괴리가 0%이며, 배포본에는 시뮬레이터 코드가 전혀 안 들어감 | 로컬에서 테스트할 때 파일 더블클릭(`file://`) 대신 로컬 웹 서버(`http://localhost`)로 열어야 함 | **조작감(점프·스와이프·공격 판정)의 정밀한 일치**가 최우선일 때 (본 보고서 채택) |
| **대안 B: `config.json`만 공유 + 임시 툴이 물리 로직 복제** | 본 게임은 단일 파일로 두고 설정 숫자만 JSON 파일로 분리해 임시 툴과 공유 | 파일 구조가 단순하고 수학 공식(강화 확률 등) 시뮬레이션에 편리 | 본 게임 물리 코드를 수정할 때마다 임시 툴과 동작이 어긋날 위험이 큼 | 실시간 액션보다 **확률·경제 수치 표 테스트**가 주력일 때 |
| **대안 C: 완전 독립 일회용 프로토타입 + 수동 이식** | 본 게임과 무관한 완전 독립 HTML 시뮬레이터를 AI가 즉석 제작하고, 감을 잡은 뒤 본 게임에 새로 구현 | 본 게임에 아직 없는 기능(예: 2단계 보스 패턴 아이디어)을 제약 없이 실험하기 좋음 | 기존 조작감 미세 튜닝 용도로는 불일치가 커서 부적합 | **아직 코드가 없는 신규 아이디어의 1차 개념 검증(PoC)** 단계일 때 |

---

### 결함 ②: 임시 시뮬레이터 파일의 GitHub Pages 오배포(Accidental Push) 리스크

개발 중 AI가 임시 파일(`sim-jump.html`, `test-boss.html`)을 프로젝트 폴더 안에 계속 만들다 보면, `git add .` 명령어 한 번에 임시 파일까지 전부 GitHub 원격 저장소(GitHub Pages)에 올라가 배포 환경이 지저분해질 수 있습니다.

Git은 프로젝트 루트의 **`.gitignore`** 파일에 적힌 폴더나 파일을 아예 관리 대상에서 빼 버립니다 (Git, n.d.). 내 컴퓨터 작업 폴더(Working Directory) 안에 있더라도 추적 안 함(`Untracked`) 상태로 격리되어 Staging Area나 GitHub 원격 저장소(Remote Repository)로 넘어가지 않습니다.

| 대체 방안 | 관리 방식 | 장점 | 단점 | 채택 기준 |
| :--- | :--- | :--- | :--- | :--- |
| **대안 A: `.sim-sandbox/` 전용 폴더 + `.gitignore` 영구 차단 (권장)** | 모든 임시 시뮬레이터를 무조건 `.sim-sandbox/` 폴더 안에만 만들게 강제하고, `.gitignore`에 `.sim-sandbox/`를 등록 (Git, n.d.) | 실수로 `git add .`를 쳐도 임시 툴이 절대 GitHub Pages에 올라가지 않으며, 튜닝 도중 잠시 보관해 두었다가 다시 열어볼 수 있음 | 다른 PC로 저장소를 복제(`git clone`)할 때 과거 임시 툴은 따라오지 않음(어차피 즉석 재생성 가능) | **배포 안전성과 개발 편의성의 균형**을 맞출 때 (본 보고서 채택) |
| **대안 B: 튜닝 종료 즉시 파일 삭제(Zero-Residue)** | 임시 파일을 만들고 수치 확정 직후 AI가 해당 임시 파일을 즉시 삭제 | 로컬 폴더에도 흔적이 전혀 남지 않음 | 10분 뒤에 수치를 살짝 다시 만지고 싶을 때 매번 툴을 처음부터 다시 만들어야 함 | 임시 파일을 로컬에조차 단 1개도 남겨 두기 싫을 때 |
| **대안 C: 저장소 외부 폴더(`../runner-sims/`) 분리** | Git 프로젝트 폴더 바깥에 임시 툴을 생성 | Git 오배포 위험 0% | 로컬 웹 서버 보안상 상위 폴더의 `src/engine.js`를 `import`하기 까다로움 | 독립 실행형(대안 C) 아이디어 실험만 할 때 |

---

### 결함 ③: ES 모듈 로컬 파일(`file://`) 실행 시 CORS 차단 리스크

대안 A처럼 `index.html`이 `src/engine.js`를 ES 모듈(`type="module"`)로 불러오면, **GitHub Pages(`https://`)에서는 아무 문제 없이 실행**되지만 내 컴퓨터 탐색기에서 `index.html`을 그대로 더블클릭(`file://...`)해 열면 브라우저의 **CORS(Cross-Origin Resource Sharing, 웹페이지가 허가 없이 내 컴퓨터의 다른 로컬 파일을 몰래 읽지 못하도록 막는 보안 규칙)** 때문에 화면이 멈춥니다 (MDN Web Docs, 2026b).

| 대체 방안 | 실행 방식 | 장점 | 단점 | 채택 기준 |
| :--- | :--- | :--- | :--- | :--- |
| **대안 A: 에이전트 자동 로컬 서버 실행 규칙화 (권장)** | 임시 시뮬레이터를 만들 때 Antigravity나 Claude Code가 `python -m http.server 8080` 또는 `npx serve .`를 띄우고 `http://localhost:8080/.sim-sandbox/...` 주소를 바로 열어 주게 지침에 고정 | CORS 오류 0%, GitHub Pages와 똑같은 HTTP 환경에서 100% 동일하게 테스트 가능 | 테스트 시 터미널에서 로컬 서버 1줄 실행 필요(AI가 자동 처리) | **Antigravity·Claude Code와 함께 개발하는 현재 환경** (본 보고서 채택) |
| **대안 B: 빌드 번들러(Vite 등) 도입** | 개발 시 Vite 개발 서버를 쓰고 배포 시 하나로 합침 | 대규모 프로젝트에 최적, 자동 새로고침 지원 | `node_modules`와 빌드 설정이 추가되어 '가벼운 순수 정적 웹' 장점이 희석됨 | 3단계 이후 파일이 20개 이상으로 크게 불어났을 때 고려 |

---

## 3. 프로젝트 폴더 구조 및 에이전트 협업 아키텍처

배포용 게임 파일과 임시 시뮬레이터, 그리고 두 AI 에이전트의 지침·커스텀 명령어를 아래처럼 깔끔하게 분리합니다.

```text
action-runner-mvp/
├── .gitignore                        # .sim-sandbox/ 격리 (GitHub Pages 오배포 원천 차단)
├── AGENTS.md                         # [정본] Antigravity & Claude Code 공통 규칙
├── CLAUDE.md                         # Claude Code 진입점 (@AGENTS.md 임포트)
├── .claude/
│   └── commands/
│       ├── make-sim.md               # Claude Code 커스텀 명령어: /make-sim [주제]
│       └── apply-sim.md              # Claude Code 커스텀 명령어: /apply-sim [JSON]
├── .agent/
│   ├── rules/
│   │   └── project-rules.md          # Google Antigravity 상시 규칙 (Always On)
│   └── workflows/
│       ├── make-sim.md               # Antigravity 슬래시 워크플로우: /make-sim
│       └── apply-sim.md              # Antigravity 슬래시 워크플로우: /apply-sim
├── index.html                        # [순수 배포본] 시뮬레이터 코드 0줄! GitHub Pages 진입점
├── src/
│   ├── config.js                     # [단일 설정표] 모든 조작감 수치 & 파생 물리 공식
│   └── engine.js                     # [순수 게임 엔진] 배포본과 임시 시뮬레이터가 함께 import
└── .sim-sandbox/                     # [Git 무시 폴더] 개발자가 요청할 때만 임시 시뮬레이터가 생성되는 공간
    └── (예: sim-jump.html)           # 튜닝 완료 후 삭제하거나 그대로 두어도 배포본에 영향 없음
```

---

## 4. Google Antigravity & Claude Code 공용 지침 및 즉석 시뮬레이터 명령어

Claude Code는 `.claude/commands/` 폴더의 마크다운 파일로 `$ARGUMENTS` 인자를 받는 커스텀 슬래시 명령어를 지원하며 (Codeflow Studio, n.d.; 갓대희, n.d.; Cubic, 2026), Google Antigravity는 `.agent/rules/` 상시 규칙과 `.agent/workflows/` 커스텀 워크플로우를 사용합니다 (Atamel, 2025; 어쩐지 오늘은, 2025). 아래 파일들을 프로젝트에 그대로 생성해 두면, 개발자가 "점프 민감도 테스트하고 싶어"라고 요청하는 순간 두 에이전트가 일관된 규격으로 임시 시뮬레이터를 뽑아 줍니다.

### 4-1. 공용 규칙 정본 (`AGENTS.md`)

```markdown
# Action Runner Web Game - Shared Agent Rules (Single Source of Truth)

## 1. Project Identity & Hard Constraints
- Target Platform: Pure static GitHub Pages (NO backend server, NO external DB).
- Mode: Single-player only (NO PvP, NO AI rival racer).
- Core Design (Alternative 3): Action Endless Runner + Gate Bosses + Simple Speed Pacing + High-Risk RPG Enhancement (downgrade/destroy on fail). No Codex/Milestone UI.
- Controls:
  - PC (MUST use `KeyboardEvent.code`, NEVER `event.key` for Korean IME safety): `KeyZ` (Jump), `KeyX` (Attack - Stage 2), `KeyC` (Ultimate - Stage 2), `ArrowDown` (Duck/Fast-Fall).
  - Mobile: Left 50% tap (Jump) + swipe down (Duck/Fast-Fall); Right 50% (Combat - Stage 2). MUST block pull-to-refresh (`overscroll-behavior: none`, `touch-action: none`).

## 2. Clean Production Rule (STRICT)
- NEVER add tuning sliders, simulator UI, god-mode toggles, or cheat buttons inside `index.html` or any deployed production UI.
- `index.html` MUST remain a clean player-facing game that imports `DEFAULT_CONFIG` from `./src/config.js` and `createRunnerGame` from `./src/engine.js`.
- Every tunable gameplay number MUST live inside `src/config.js` (`DEFAULT_CONFIG`), NEVER hardcoded inside `src/engine.js`.

## 3. On-Demand Ephemeral Simulator Protocol
Whenever the developer asks to test, tune, or simulate game feel, input sensitivity, or a new mechanic:
1. DO NOT edit `index.html` to add debug panels.
2. Create a standalone, temporary HTML simulator inside `.sim-sandbox/` (which is git-ignored via `.gitignore`), e.g. `.sim-sandbox/sim-<topic>.html`.
3. Import the REAL `./../src/config.js` and `./../src/engine.js` via ES Modules so physics and hitboxes match production 100% (preventing Simulation Drift).
4. Pass `disableSave: true` to `createRunnerGame` so testing never overwrites the developer's real `localStorage` high score.
5. Build focused sliders, live derived-physics readouts, obstacle/scenario test buttons, and a "Copy Tuned JSON" button strictly for the requested topic.
6. Serve the project over a local HTTP server (`python -m http.server 8080` or `npx serve .`) so ES Modules avoid `file://` CORS blocks, and give the developer the exact `http://localhost:8080/.sim-sandbox/...` URL.
7. Once the developer returns the finalized JSON (or confirms values), update ONLY `src/config.js` (`DEFAULT_CONFIG`), verify `index.html` has zero console errors, and ask whether to delete or keep the temporary file in `.sim-sandbox/`.
```

### 4-2. Claude Code 진입점 및 커스텀 명령어

#### `CLAUDE.md`
```markdown
@AGENTS.md

## Claude Code Role
- Focus on clean ES Module architecture (`src/config.js`, `src/engine.js`), precise physics/probability math, generating focused temporary simulators in `.sim-sandbox/`, and cleanly applying finalized tuning JSON back to `src/config.js`.
- Always verify via `git status` that `.sim-sandbox/` remains untracked/ignored before finishing a task.
```

#### `.claude/commands/make-sim.md` *(실행: `/make-sim 점프 높이와 모바일 스와이프 민감도`)*
```markdown
---
description: Create an on-demand temporary tuning simulator in .sim-sandbox/ for a specific gameplay feel or feature
argument-hint: [테스트하거나 조절할 조작감/요소 설명]
---
Read `AGENTS.md`, `src/config.js`, and `src/engine.js`.

Target tuning topic: $ARGUMENTS

Execute the On-Demand Ephemeral Simulator Protocol:
1. Do NOT add any simulator UI to `index.html`.
2. Ensure `.gitignore` contains `.sim-sandbox/`.
3. Create a focused temporary simulator HTML file at `.sim-sandbox/sim-custom.html` (or a descriptive filename) that imports `DEFAULT_CONFIG`, `getDerivedPhysics` from `../src/config.js` and `createRunnerGame` from `../src/engine.js`.
4. Include ONLY the sliders, toggles (e.g., godMode, timeScale, showDebug), and targeted spawn/test buttons relevant to `$ARGUMENTS`, plus a live derived-physics readout and a one-click "Copy Tuned JSON" button.
5. Pass `disableSave: true` so local high scores remain untouched.
6. Provide the local HTTP server command (e.g., `python -m http.server 8080`) and the exact URL to test it immediately.
```

#### `.claude/commands/apply-sim.md` *(실행: `/apply-sim { ...복사한 JSON... }`)*
```markdown
---
description: Apply finalized tuning JSON from a temporary simulator to src/config.js and verify clean production state
argument-hint: [확정된 JSON 수치]
---
Read `AGENTS.md` and `src/config.js`.

Finalized values: $ARGUMENTS

1. Update ONLY `DEFAULT_CONFIG` in `src/config.js` with the provided valid numeric values (ignore unknown keys).
2. Show a concise Before vs After table comparing old values, new values, and recalculated derived physics (`maxJumpHeight`, `airTime`, `minSafeGapAtBase`).
3. Confirm `index.html` contains zero simulator UI and run `git status` to verify `.sim-sandbox/` is ignored.
4. Ask the developer if they want `.sim-sandbox/` cleaned up now.
```

### 4-3. Google Antigravity 규칙 및 커스텀 워크플로우

#### `.agent/rules/project-rules.md`
```markdown
---
activation: always_on
---
# Antigravity Workspace Rules

Always read and strictly follow `/AGENTS.md` before planning or editing any file.

## Antigravity Specific Role
- Never pollute `index.html` with developer tuning panels.
- Whenever creating a temporary simulator in `.sim-sandbox/`, automatically start a local static HTTP server (`python -m http.server 8080` or `npx serve .`), open the simulator URL in the Browser Subagent to verify zero console errors and live slider responsiveness, and hand the live `localhost` link to the developer for hands-on tuning.
```

#### `.agent/workflows/make-sim.md` *(실행: `/make-sim`)*
```markdown
---
description: Generate a temporary tuning simulator in .sim-sandbox/ on demand and launch it on localhost for live feel testing
---
1. Read `AGENTS.md`, `src/config.js`, and `src/engine.js`.
2. Identify the exact gameplay feel, input sensitivity, or mechanic the developer asked to test.
3. Verify `.sim-sandbox/` is listed in `.gitignore`.
4. Create a clean, single-purpose temporary simulator file inside `.sim-sandbox/` (e.g., `.sim-sandbox/sim-feel.html`) that imports the real `../src/config.js` and `../src/engine.js` with `disableSave: true`.
5. Add focused sliders, live physics readouts, scenario test triggers (godMode, timeScale, forced obstacle spawn), and a "Copy Tuned JSON" button.
6. Start a local static server on port 8080 and verify the temporary simulator in the Browser Subagent (zero console errors, sliders immediately alter gameplay).
7. Output the exact `http://localhost:8080/.sim-sandbox/<filename>` URL so the developer can immediately test and tune by hand.
```

#### `.agent/workflows/apply-sim.md` *(실행: `/apply-sim`)*
```markdown
---
description: Apply developer-approved JSON values from the temporary simulator into src/config.js and verify clean production index.html
---
1. Read `src/config.js` and compare it with the finalized JSON values provided by the developer.
2. Apply the updated defaults to `DEFAULT_CONFIG` in `src/config.js`.
3. Open the clean production `http://localhost:8080/index.html` in the Browser Subagent to verify the updated feel runs with zero console errors and zero developer UI visible.
4. Check `git status` to ensure `.sim-sandbox/` is not staged or tracked, and summarize the Before/After diff table.
```

### 4-4. 개발자가 실전에서 바로 복사해 쓰는 명령어 모음

| 상황 | 추천 도구 | 그대로 복사해 입력할 명령어 |
| :--- | :--- | :--- |
| **1. 프로젝트 초기 세팅 (순수 배포본 + 에이전트 규칙 생성)** | **Claude Code** | `보고서 4~5장의 내용대로 .gitignore, AGENTS.md, CLAUDE.md, .claude/commands/make-sim.md, .claude/commands/apply-sim.md, .agent/rules/project-rules.md, .agent/workflows/make-sim.md, .agent/workflows/apply-sim.md, src/config.js, src/engine.js, index.html 파일을 생성해줘. 생성 후 index.html에 시뮬레이터 UI가 전혀 없는지, git status에서 .sim-sandbox/가 무시되는지 확인해줘.` |
| **2. 점프·중력 조작감 임시 시뮬레이터 즉석 요청** | **Antigravity** *(또는 Claude Code)* | `/make-sim 점프 힘(jumpVelocity), 상승/하강 중력, 점프 컷 배율, 선입력 버퍼(jumpBufferMs)를 실시간으로 조절하면서 무적 모드와 슬로우모션으로 착지 손맛을 테스트할 수 있는 임시 시뮬레이터를 .sim-sandbox/에 만들어 주고 localhost로 띄워줘.` |
| **3. 모바일 스와이프 민감도 전용 임시 툴 요청** | **Antigravity** | `/make-sim 모바일 아래 스와이프 거리(swipeDownPx)와 스와이프 점프취소 시간(swipeCancelMs)을 조절하고, 공중 장애물(AIR_MID)만 1.5초 간격으로 계속 소환해서 숙이기 반응성을 집중 테스트하는 임시 시뮬레이터를 만들어줘.` |
| **4. 2단계 신규 아이디어(근접 공격) 선행 시뮬레이션 요청** | **Antigravity** *(또는 Claude Code)* | `/make-sim 아직 본 게임에 넣기 전인데, X키 근접 베기 공격의 사거리(px), 판정 지속 시간(ms), 쿨타임(ms)을 슬라이더로 조절하며 파괴 가능한 적 상자를 베는 느낌을 미리 시험해 볼 수 있는 임시 시뮬레이터를 .sim-sandbox/에 만들어줘.` |
| **5. 찾은 최적 수치를 본 게임에 반영** | **Claude Code** *(또는 Antigravity)* | `/apply-sim { "jumpVelocity": 710, "gravityUp": 2050, "gravityDown": 3000, "jumpCutMult": 0.44, "jumpBufferMs": 130 }` |

---

## 5. 1단계 MVP 순수 배포용 코드 (시뮬레이터 0줄 — GitHub Pages 즉시 배포)

아래 4개 파일만 프로젝트에 저장하면 **배포본(`index.html`)은 일반 플레이어에게 깔끔한 게임 화면만 보여 주면서도**, 개발자가 `/make-sim`을 외치는 순간 Antigravity와 Claude Code가 똑같은 `src/config.js`와 `src/engine.js`를 불러와 오차 0%의 임시 시뮬레이터를 즉석에서 조립할 수 있습니다.

### 5-1. `.gitignore`

```gitignore
# 개발 중 AI가 즉석 생성하는 임시 시뮬레이터 격리 (GitHub Pages 오배포 차단)
.sim-sandbox/
*.sim.html
.DS_Store
```

### 5-2. `src/config.js` *(단일 수치 설정표 + 파생 물리 자동 계산)*

```javascript
/**
 * 1단계 MVP 게임의 모든 조작감·물리 기준값 (단일 진실 공급원)
 * - 임시 시뮬레이터에서 찾은 최적값은 이 파일의 DEFAULT_CONFIG에만 반영합니다.
 */
export const DEFAULT_CONFIG = Object.freeze({
  // 속도 곡선
  baseSpeed: 360,         // 시작 속도 (px/s)
  maxSpeed: 860,          // 최대 속도 상한 (px/s)
  speedAccel: 8.5,        // 초당 가속도 (px/s^2)

  // 점프 물리
  jumpVelocity: 670,      // 초기 점프 속도 (px/s)
  gravityUp: 1950,        // 상승 중력 (px/s^2)
  gravityDown: 2850,      // 하강 중력 (비대칭 ~1.46배)
  fastFallGravity: 5600,  // 공중 급강하 중력

  // 조작 민감도
  jumpCutMult: 0.48,      // 상승 중 키를 뗐을 때 감속 배율
  jumpBufferMs: 120,      // 착지 직전 선입력 기억 시간 (ms)
  coyoteTimeMs: 100,      // 발판 이탈 유예 시간 (2~3단계 확장용, ms)
  swipeDownPx: 25,        // 모바일 아래 스와이프 인식 거리 (px)
  swipeCancelMs: 80,      // 스와이프 직전 점프 취소 허용 창 (ms)

  // 판정 관용도 및 장애물 안전 간격
  hitboxInsetX: 7,        // 플레이어 히트박스 좌우 축소 (px)
  hitboxInsetY: 6,        // 플레이어 히트박스 상하 축소 (px)
  reactBufferMs: 280,     // 장애물 사이 최소 반응 여유 시간 (ms)
  extraGapFactor: 0.45    // 무작위 추가 간격 계수
});

/**
 * 기본 물리 수치가 바뀔 때마다 최대 점프 높이, 체공 시간, 최소 안전 간격을 자동 재계산합니다.
 * - 임시 시뮬레이터에서 슬라이더를 실시간으로 움직여도 장애물 간격의 공정성이 유지됩니다.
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
```

### 5-3. `src/engine.js` *(배포본·임시 시뮬레이터 공용 순수 게임 엔진)*

```javascript
import { DEFAULT_CONFIG, getDerivedPhysics } from "./config.js";

const LOGICAL_W = 900;
const LOGICAL_H = 360;
const GROUND_Y = 292;
const FIXED_DT = 1 / 60;
const MAX_FRAME_DT = 0.1;
const SAVE_KEY = "action_runner_save_v1";

/**
 * 순수 2D 액션 무한 달리기 1단계 코어 엔진
 * - 배포용 index.html은 기본 옵션만 전달해 깨끗하게 실행합니다.
 * - .sim-sandbox/ 임시 시뮬레이터는 외부에서 config 객체와 hooks를 주입해
 *   동일한 물리 엔진으로 조작감을 실시간 테스트합니다(의존성 주입 구조).
 */
export function createRunnerGame({
  canvas,
  config = Object.assign({}, DEFAULT_CONFIG),
  onHudUpdate = null,
  disableSave = false,
  initialDebug = false,
  hooks = {}
}) {
  const ctx = canvas.getContext("2d");

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(LOGICAL_W * dpr);
    canvas.height = Math.floor(LOGICAL_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();

  function createDefaultSave() {
    return {
      version: 1,
      bestScore: 0,
      bestDistance: 0,
      totalRuns: 0,
      currency: { gold: 0 },             // 3단계 예약
      equipment: { weaponLevel: 0 },     // 3단계 예약
      bossProgress: { clearedStage: 0 }  // 2단계 대안 3 관문 보스 예약
    };
  }

  function loadSave() {
    if (disableSave) return createDefaultSave();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultSave();
      return Object.assign(createDefaultSave(), JSON.parse(raw));
    } catch {
      return createDefaultSave();
    }
  }

  function persistSave(data) {
    if (disableSave) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // 프라이빗 모드 등 저장 제한 환경에서는 무시
    }
  }

  const saveData = loadSave();

  let showDebug = Boolean(initialDebug);
  let gameState = "TITLE"; // "TITLE" | "PLAYING" | "GAMEOVER"
  let gameOverLockout = 0;

  let speed = config.baseSpeed;
  let distanceMeters = 0;
  let score = 0;
  let groundScroll = 0;
  let nextSpawnDist = 340;
  let obstacles = [];

  let fps = 60;
  let reservedNotice = "";
  let reservedNoticeTimer = 0;
  let rafId = null;

  const player = {
    x: 120,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    isDucking: false,
    jumpBufferTimer: 0,
    coyoteTimer: config.coyoteTimeMs / 1000,
    jumpStartElapsed: 99,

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
    leftStartY: 0
  };

  function resetRun() {
    speed = config.baseSpeed;
    distanceMeters = 0;
    score = 0;
    groundScroll = 0;
    obstacles = [];
    nextSpawnDist = 320;

    player.y = GROUND_Y;
    player.vy = 0;
    player.onGround = true;
    player.isDucking = false;
    player.jumpBufferTimer = 0;
    player.coyoteTimer = config.coyoteTimeMs / 1000;
    player.jumpStartElapsed = 99;

    input.jumpHeld = false;
    input.duckHeld = false;
    gameState = "PLAYING";
  }

  function triggerJumpPress() {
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
    input.jumpHeld = false;
    if (gameState === "PLAYING" && player.vy < 0) {
      player.vy *= config.jumpCutMult;
    }
  }

  function triggerReservedSlot(label) {
    reservedNotice = label;
    reservedNoticeTimer = 1.0;
  }

  function onKeyDown(e) {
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
      triggerReservedSlot("2단계 예약 슬롯: 공격 (KeyX)");
    } else if (e.code === "KeyC" && !e.repeat) {
      triggerReservedSlot("2단계 예약 슬롯: 필살기 (KeyC)");
    } else if ((e.code === "Enter" || e.code === "KeyR") && gameState === "GAMEOVER" && gameOverLockout <= 0) {
      resetRun();
    }
  }

  function onKeyUp(e) {
    if (e.code === "KeyZ") triggerJumpRelease();
    else if (e.code === "ArrowDown") input.duckHeld = false;
  }

  function onTouchStart(e) {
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
        if (gameState !== "PLAYING") triggerJumpPress();
        else triggerReservedSlot("2단계 예약 영역: 우측 터치(공격)");
      }
    }
  }

  function onTouchMove(e) {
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
            player.jumpStartElapsed < cancelSec &&
            (GROUND_Y - player.y) < 52
          ) {
            player.y = GROUND_Y;
            player.vy = 0;
            player.onGround = true;
            player.isDucking = true;
          }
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
      }
    }
  }

  function spawnObstacle(forcedType = null) {
    let type = forcedType;
    if (!type) {
      const roll = Math.random();
      type = roll < 0.40 ? "GROUND_LOW" : roll < 0.72 ? "GROUND_HIGH" : "AIR_MID";
    }

    let obs;
    if (type === "GROUND_LOW") {
      obs = { type, x: LOGICAL_W + 20, y: GROUND_Y - 42, w: 34, h: 42, inset: 5, color: "#f97316", collided: false };
    } else if (type === "GROUND_HIGH") {
      obs = { type, x: LOGICAL_W + 20, y: GROUND_Y - 72, w: 40, h: 72, inset: 6, color: "#ef4444", collided: false };
    } else {
      obs = { type: "AIR_MID", x: LOGICAL_W + 20, y: GROUND_Y - 72, w: 56, h: 32, inset: 5, color: "#a855f7", collided: false };
    }
    obstacles.push(obs);

    const derived = getDerivedPhysics(config);
    const minSafeGap = speed * (derived.airTime + config.reactBufferMs / 1000);
    const extraGap = Math.random() * speed * config.extraGapFactor;
    nextSpawnDist = minSafeGap + extraGap;
  }

  function getObstacleHitbox(o) {
    return { x: o.x + o.inset, y: o.y + o.inset, w: o.w - o.inset * 2, h: o.h - o.inset * 2 };
  }

  function checkAABB(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function handleGameOver() {
    gameState = "GAMEOVER";
    gameOverLockout = 0.25;
    saveData.totalRuns += 1;
    if (score > saveData.bestScore) saveData.bestScore = score;
    if (distanceMeters > saveData.bestDistance) {
      saveData.bestDistance = Number(distanceMeters.toFixed(1));
    }
    persistSave(saveData);
  }

  function update(dt) {
    if (reservedNoticeTimer > 0) reservedNoticeTimer = Math.max(0, reservedNoticeTimer - dt);
    if (gameOverLockout > 0) gameOverLockout = Math.max(0, gameOverLockout - dt);
    if (gameState !== "PLAYING") return;

    speed = Math.min(config.maxSpeed, Math.max(config.baseSpeed, speed + config.speedAccel * dt));
    const dx = speed * dt;
    groundScroll = (groundScroll + dx) % 40;

    distanceMeters += dx / 36;
    score = Math.floor(distanceMeters * 10);

    if (player.jumpBufferTimer > 0) player.jumpBufferTimer -= dt;
    if (player.onGround) {
      player.coyoteTimer = config.coyoteTimeMs / 1000;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
      player.jumpStartElapsed += dt;
    }

    if (player.jumpBufferTimer > 0 && (player.onGround || player.coyoteTimer > 0)) {
      player.vy = -Math.abs(config.jumpVelocity);
      player.onGround = false;
      player.isDucking = false;
      player.coyoteTimer = 0;
      player.jumpBufferTimer = 0;
      player.jumpStartElapsed = 0;
    }

    if (!player.onGround) {
      let g = player.vy < 0 ? config.gravityUp : config.gravityDown;
      if (input.duckHeld) g = config.fastFallGravity;
      player.vy += g * dt;
      player.y += player.vy * dt;

      if (player.y >= GROUND_Y) {
        player.y = GROUND_Y;
        player.vy = 0;
        player.onGround = true;
      }
    }

    player.isDucking = player.onGround && input.duckHeld;

    const autoSpawnEnabled = hooks.isAutoSpawnEnabled ? hooks.isAutoSpawnEnabled() : true;
    if (autoSpawnEnabled) {
      nextSpawnDist -= dx;
      if (nextSpawnDist <= 0) spawnObstacle();
    }

    const pBox = player.getHitbox();
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.x -= dx;

      if (checkAABB(pBox, getObstacleHitbox(o))) {
        const ignoreGameOver = hooks.onCollision ? hooks.onCollision(o) === true : false;
        if (!ignoreGameOver) {
          handleGameOver();
          return;
        }
      }

      if (o.x + o.w < -60) obstacles.splice(i, 1);
    }
  }

  function render() {
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // 바닥
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(LOGICAL_W, GROUND_Y);
    ctx.stroke();

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let x = -groundScroll; x < LOGICAL_W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x - 16, LOGICAL_H);
      ctx.stroke();
    }

    // 장애물
    for (const o of obstacles) {
      ctx.fillStyle = o.collided ? "#64748b" : o.color;
      ctx.fillRect(o.x, o.y, o.w, o.h);
      if (showDebug) {
        const hb = getObstacleHitbox(o);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
      }
    }

    // 플레이어
    const pv = player.getVisualBox();
    ctx.fillStyle = player.isDucking ? "#0ea5e9" : "#38bdf8";
    ctx.fillRect(pv.x, pv.y, pv.w, pv.h);
    ctx.fillStyle = "#020617";
    ctx.fillRect(pv.x + pv.w - 14, pv.y + 8, 6, 6);

    // 임시 시뮬레이터에서 initialDebug=true로 켠 경우에만 히트박스 표시
    if (showDebug) {
      const ph = player.getHitbox();
      const derived = getDerivedPhysics(config);
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(pv.x, pv.y, pv.w, pv.h);
      ctx.setLineDash([]);
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2;
      ctx.strokeRect(ph.x, ph.y, ph.w, ph.h);
      ctx.restore();

      ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
      ctx.fillRect(10, 10, 300, 74);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "12px monospace";
      ctx.fillText(`FPS: ${fps} | VY: ${Math.round(player.vy)} | OBS: ${obstacles.length}`, 18, 28);
      ctx.fillText(`MAX_H: ${derived.maxJumpHeight.toFixed(1)}px | AIR_T: ${(derived.airTime * 1000).toFixed(0)}ms`, 18, 48);
      ctx.fillText(`GREEN=Player AABB | WHITE=Obs AABB`, 18, 68);
    }

    if (reservedNoticeTimer > 0) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.9)";
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(reservedNotice, LOGICAL_W - 16, 28);
      ctx.textAlign = "left";
    }

    if (gameState === "TITLE" || gameState === "GAMEOVER") {
      ctx.fillStyle = "rgba(2, 6, 23, 0.65)";
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.textAlign = "center";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(
        gameState === "TITLE" ? "ACTION RUNNER" : "GAME OVER",
        LOGICAL_W / 2,
        LOGICAL_H / 2 - 20
      );
      ctx.fillStyle = "#94a3b8";
      ctx.font = "15px sans-serif";
      if (gameState === "TITLE") {
        ctx.fillText("PC: Z 키로 시작 / 모바일: 왼쪽 화면 탭으로 시작", LOGICAL_W / 2, LOGICAL_H / 2 + 14);
        ctx.fillText("보라색 공중 장애물은 숙이기(↓ / 아래 스와이프)로 피하세요", LOGICAL_W / 2, LOGICAL_H / 2 + 40);
      } else {
        ctx.fillText(`점수: ${score}  |  거리: ${distanceMeters.toFixed(1)}m  |  최고 기록: ${saveData.bestScore}`, LOGICAL_W / 2, LOGICAL_H / 2 + 14);
        ctx.fillText("다시 시작: Z / Enter 또는 화면 터치", LOGICAL_W / 2, LOGICAL_H / 2 + 42);
      }
      ctx.textAlign = "left";
    }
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
        score,
        bestScore: saveData.bestScore,
        distanceMeters,
        speed: Math.round(speed)
      });
    }

    render();
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("touchstart", onTouchStart, { passive: false });
    canvas.addEventListener("touchmove", onTouchMove, { passive: false });
    canvas.addEventListener("touchend", onTouchEnd, { passive: false });
    canvas.addEventListener("touchcancel", onTouchEnd, { passive: false });
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function destroy() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resizeCanvas);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    canvas.removeEventListener("touchstart", onTouchStart);
    canvas.removeEventListener("touchmove", onTouchMove);
    canvas.removeEventListener("touchend", onTouchEnd);
    canvas.removeEventListener("touchcancel", onTouchEnd);
  }

  return {
    start,
    destroy,
    resetRun,
    spawnObstacle,
    clearObstacles: () => { obstacles = []; },
    setDebug: (flag) => { showDebug = Boolean(flag); },
    resetBest: () => {
      saveData.bestScore = 0;
      saveData.bestDistance = 0;
      persistSave(saveData);
    },
    getState: () => ({ gameState, speed, score, distanceMeters, obstacleCount: obstacles.length })
  };
}
```

### 5-4. `index.html` *(순수 배포용 게임 화면 — 시뮬레이터·치트 코드 0줄)*

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Action Runner</title>
  <style>
    :root {
      --bg: #0f172a;
      --panel: #1e293b;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
    }

    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }

    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans KR", sans-serif;
      overflow: hidden;
      overscroll-behavior: none;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }

    .app {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      padding: 12px;
      gap: 10px;
    }

    .topbar {
      width: 100%;
      max-width: 900px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 8px 14px;
      font-size: 13px;
    }

    .stats {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      font-variant-numeric: tabular-nums;
    }

    .stats strong { color: var(--accent); }

    button {
      background: #0f172a;
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 5px 10px;
      font-size: 12px;
      cursor: pointer;
    }

    .stage-wrap {
      width: 100%;
      max-width: 900px;
      aspect-ratio: 900 / 360;
      background: #020617;
      border: 2px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }

    .footer-help {
      width: 100%;
      max-width: 900px;
      font-size: 12px;
      color: var(--muted);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 6px;
      padding: 0 4px;
    }

    kbd {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 1px 5px;
      color: var(--text);
      font-size: 11px;
    }
  </style>
</head>
<body>
  <div class="app">
    <div class="topbar">
      <div class="stats">
        <span>SCORE <strong id="uiScore">0</strong></span>
        <span>BEST <strong id="uiBest">0</strong></span>
        <span>DIST <strong id="uiDist">0.0m</strong></span>
        <span>SPEED <strong id="uiSpeed">360</strong> px/s</span>
      </div>
      <button id="btnResetBest" type="button">기록 초기화</button>
    </div>

    <div class="stage-wrap">
      <canvas id="gameCanvas" aria-label="액션 무한 달리기 게임 화면"></canvas>
    </div>

    <div class="footer-help">
      <span>PC: <kbd>Z</kbd> 점프 · <kbd>↓</kbd> 숙이기/급강하 · <kbd>X</kbd> 공격(예정) · <kbd>C</kbd> 필살기(예정)</span>
      <span>모바일: 왼쪽 탭=점프 · 왼쪽 아래 스와이프=숙이기/급강하</span>
    </div>
  </div>

  <script type="module">
    import { DEFAULT_CONFIG } from "./src/config.js";
    import { createRunnerGame } from "./src/engine.js";

    const uiScore = document.getElementById("uiScore");
    const uiBest = document.getElementById("uiBest");
    const uiDist = document.getElementById("uiDist");
    const uiSpeed = document.getElementById("uiSpeed");

    const game = createRunnerGame({
      canvas: document.getElementById("gameCanvas"),
      config: Object.assign({}, DEFAULT_CONFIG),
      initialDebug: false,
      onHudUpdate: ({ score, bestScore, distanceMeters, speed }) => {
        uiScore.textContent = String(score);
        uiBest.textContent = String(bestScore);
        uiDist.textContent = distanceMeters.toFixed(1) + "m";
        uiSpeed.textContent = String(speed);
      }
    });

    document.getElementById("btnResetBest").addEventListener("click", () => {
      game.resetBest();
    });

    game.start();
  </script>
</body>
</html>
```

---

## 6. 향후 처리 과제 및 미확정 전제 조건 (Backlog & TBD)

### 6-1. 단계별 마일스톤

1. **Phase 1 (현재 — 주행 코어 완성 및 임시 시뮬레이터로 손맛 확정)**
   * 위 4개 파일과 에이전트 지침 파일을 저장소에 생성하고 로컬 서버(`python -m http.server 8080`) 및 GitHub Pages에서 동작 확인.
   * `/make-sim`으로 점프·중력·모바일 스와이프 임시 시뮬레이터를 띄워 최적 수치를 찾은 뒤 `/apply-sim`으로 `src/config.js`에 반영.
2. **Phase 2 (전투 `X·C` 및 관문 보스 — 대안 3 반영)**
   * 공격(`X`), 필살기(`C`), 부술 수 있는 적, 거리별 관문 보스 + 단순 속도 완급 조절 추가.
   * 본 게임 반영 전 `.sim-sandbox/`에 공격 사거리·보스 체력 임시 시뮬레이터를 먼저 띄워 전투 리듬 검증.
3. **Phase 3 (고위험 RPG 강화 + 세이브 코드 백업)**
   * 골드 드롭, 무기 강화(하락·파괴 로직), 체크섬(Checksum, 데이터 변조 여부 확인 번호) 포함 텍스트 세이브 코드 구현.
   * `.sim-sandbox/`에 강화 1,000회 모의실험(몬테카를로) 임시 시뮬레이터를 만들어 평균 파괴 횟수와 기대 골드 밸런스를 먼저 확정.

### 6-2. Phase 2 착수 전 개발자가 결정할 미확정 사항 (TBD)

1. **2단계 기본 공격(`X`) 및 필살기(`C`) 형태:** (A) 근접 베기 + 광역 검기 / (B) 원거리 투사체 + 관통 레이저 / (C) 근접 베기 + 무적 돌진기
2. **관문 보스전 진행 방식(대안 3):** (A) 제한 시간 내 격파 실패 시 게임 오버 / (B) 탄막 회피·체력(HP) 전투 / (C) 일정 타격 시 후퇴·보상형
3. **고위험 강화(3-B) 하락·파괴 구간:** (A) +5 하락·+8 파괴 정통형 / (B) +4 하락·+6 파괴 빠른 순환형 / (C) 파괴 대신 +0 초기화·기본 무기 유지형
4. **시각 테마 방향:** (A) 레트로 픽셀 아트 스프라이트 / (B) 코드 렌더링 네온 벡터 도형 / (C) Phase 3 완료 후 아트 일괄 교체

---

### 참고 문헌

* Atamel, M. (2025, November 25). *Customize Google Antigravity with rules and workflows*. Mete Atamel Blog (Section: Workspace rules and workflows `.agent/rules/`, `.agent/workflows/`). https://atamel.dev/posts/2025/11-25_customize_antigravity_rules_workflows/
* Codeflow Studio. (n.d.). *Custom Slash Commands*. GitHub Repository `claude-code-chat` (File: `docs/custom-slash-commands.md`, Sections: Creating Custom Commands, `$ARGUMENTS` placeholder). https://github.com/codeflow-studio/claude-code-chat/blob/main/docs/custom-slash-commands.md
* Cubic. (2026, October 16). *Claude Code commands: built-in and custom slash commands*. Cubic Blog (Section: How slash commands work). https://www.cubic.dev/blog/claude-code-slash-commands
* Git. (n.d.). *gitignore Documentation*. Git SCM (Section: Description — intentionally untracked files). https://git-scm.com/docs/gitignore
* MDN Web Docs. (2026a, October 19). *JavaScript modules*. Mozilla Developer Network (Sections: Exporting module features, Importing features into your script). https://developer.mozilla.org/ko/docs/Web/JavaScript/Guide/Modules
* MDN Web Docs. (2026b, November 9). *JavaScript modules*. Mozilla Developer Network (Sections: Strict mode & module scope, Named exports and imports). https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules
* 갓대희. (n.d.). *Claude Code 공식문서 리뷰-참고자료(Reference)[3] : 슬래시 명령어*. Tistory (섹션: 커스텀 슬래시 명령 만들기 `.claude/commands/`, 인자 `$ARGUMENTS`). https://goddaehee.tistory.com/487
* 어쩐지 오늘은 (zzsza). (2025, December 8). *Google Antigravity 사용법*. GitHub Pages Blog (섹션: `.agent/workflows` 워크플로우 생성 및 실행). https://zzsza.github.io/ai/2025/12/08/how-to-use-antigravity/