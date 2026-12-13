/**
 * 외부 음원 파일 없이 동작하는 경량 Web Audio API 효과음 엔진
 * - GitHub Pages 정적 배포 환경에서 즉시 로드되며 음소거 설정을 지원합니다.
 */
const MUTE_KEY = "action_runner_muted_v1";

export function createAudioEngine({ disablePersist = false } = {}) {
  let ctx = null;
  let muted = false;

  if (!disablePersist) {
    try {
      muted = localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      muted = false;
    }
  }

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone({
    type = "triangle",
    freqStart = 440,
    freqEnd = 440,
    duration = 0.1,
    gain = 0.12,
    delay = 0
  }) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freqStart), now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise({ duration = 0.09, gain = 0.1, filterFreq = 1600, delay = 0 }) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const sampleCount = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, sampleCount, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const src = audio.createBufferSource();
    src.buffer = buffer;

    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);

    const g = audio.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(audio.destination);
    src.start(now);
  }

  return {
    isMuted: () => muted,
    setMuted: (flag) => {
      muted = Boolean(flag);
      if (!disablePersist) {
        try {
          localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
        } catch {
          // ignore
        }
      }
    },
    toggleMuted() {
      this.setMuted(!muted);
      return muted;
    },

    playJump() {
      playTone({ type: "triangle", freqStart: 240, freqEnd: 560, duration: 0.11, gain: 0.10 });
    },
    playDoubleJump() {
      playTone({ type: "triangle", freqStart: 380, freqEnd: 780, duration: 0.11, gain: 0.10 });
      playTone({ type: "sine", freqStart: 560, freqEnd: 940, duration: 0.09, gain: 0.07, delay: 0.03 });
    },
    playDropWarn() {
      playTone({ type: "square", freqStart: 640, freqEnd: 420, duration: 0.06, gain: 0.06 });
    },
    playDropSlam() {
      playNoise({ duration: 0.11, gain: 0.15, filterFreq: 480 });
      playTone({ type: "triangle", freqStart: 155, freqEnd: 46, duration: 0.17, gain: 0.18 });
      playTone({ type: "square", freqStart: 95, freqEnd: 42, duration: 0.13, gain: 0.08 });
    },
    playFireCharge() {
      playTone({ type: "sine", freqStart: 320, freqEnd: 680, duration: 0.16, gain: 0.06 });
    },
    playFireShoot() {
      playNoise({ duration: 0.10, gain: 0.10, filterFreq: 1300 });
      playTone({ type: "sawtooth", freqStart: 420, freqEnd: 150, duration: 0.11, gain: 0.08 });
    },
    playParry() {
      playTone({ type: "triangle", freqStart: 880, freqEnd: 1560, duration: 0.10, gain: 0.13 });
      playTone({ type: "sine", freqStart: 1320, freqEnd: 1760, duration: 0.13, gain: 0.10, delay: 0.03 });
    },
    playJustBonus() {
      playTone({ type: "sine", freqStart: 1046, freqEnd: 1568, duration: 0.09, gain: 0.09 });
      playTone({ type: "triangle", freqStart: 1318, freqEnd: 2093, duration: 0.12, gain: 0.08, delay: 0.04 });
    },
    playLaserCharge() {
      playTone({ type: "sawtooth", freqStart: 180, freqEnd: 740, duration: 0.45, gain: 0.07 });
    },
    playLaserFire() {
      playNoise({ duration: 0.36, gain: 0.15, filterFreq: 1600 });
      playTone({ type: "sawtooth", freqStart: 560, freqEnd: 190, duration: 0.36, gain: 0.12 });
    },
    playBossSlam() {
      playNoise({ duration: 0.18, gain: 0.18, filterFreq: 380 });
      playTone({ type: "triangle", freqStart: 140, freqEnd: 38, duration: 0.26, gain: 0.20 });
    },
    playBossStun() {
      playNoise({ duration: 0.16, gain: 0.14, filterFreq: 2400 });
      playTone({ type: "sawtooth", freqStart: 784, freqEnd: 392, duration: 0.22, gain: 0.13 });
      playTone({ type: "triangle", freqStart: 523, freqEnd: 1046, duration: 0.26, gain: 0.13, delay: 0.08 });
      playTone({ type: "sine", freqStart: 1046, freqEnd: 1568, duration: 0.28, gain: 0.11, delay: 0.15 });
    },
    playBossDash() {
      playNoise({ duration: 0.12, gain: 0.09, filterFreq: 1100 });
      playTone({ type: "triangle", freqStart: 220, freqEnd: 130, duration: 0.12, gain: 0.08 });
    },
    playSlash() {
      playNoise({ duration: 0.08, gain: 0.11, filterFreq: 2200 });
      playTone({ type: "sawtooth", freqStart: 520, freqEnd: 170, duration: 0.08, gain: 0.07 });
    },
    playHit() {
      playTone({ type: "square", freqStart: 190, freqEnd: 75, duration: 0.08, gain: 0.11 });
    },
    playCounter() {
      playTone({ type: "triangle", freqStart: 520, freqEnd: 1040, duration: 0.14, gain: 0.13 });
      playTone({ type: "sine", freqStart: 780, freqEnd: 1320, duration: 0.16, gain: 0.10, delay: 0.05 });
    },
    playKillGold() {
      playTone({ type: "sine", freqStart: 720, freqEnd: 980, duration: 0.07, gain: 0.08 });
      playTone({ type: "sine", freqStart: 980, freqEnd: 1310, duration: 0.10, gain: 0.08, delay: 0.055 });
    },
    playUltimate() {
      playNoise({ duration: 0.24, gain: 0.14, filterFreq: 1100 });
      playTone({ type: "sawtooth", freqStart: 220, freqEnd: 660, duration: 0.24, gain: 0.11 });
      playTone({ type: "triangle", freqStart: 440, freqEnd: 880, duration: 0.26, gain: 0.09, delay: 0.04 });
    },
    playBossWarning() {
      playTone({ type: "sawtooth", freqStart: 320, freqEnd: 240, duration: 0.20, gain: 0.10 });
      playTone({ type: "sawtooth", freqStart: 320, freqEnd: 240, duration: 0.20, gain: 0.10, delay: 0.28 });
    },
    playBossClear() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((f, idx) => {
        playTone({ type: "triangle", freqStart: f, freqEnd: f * 1.03, duration: 0.16, gain: 0.11, delay: idx * 0.08 });
      });
    },
    playGameOver() {
      playTone({ type: "sawtooth", freqStart: 260, freqEnd: 90, duration: 0.32, gain: 0.12 });
      playTone({ type: "square", freqStart: 160, freqEnd: 65, duration: 0.28, gain: 0.09, delay: 0.14 });
    },
    playEnhanceSuccess() {
      playTone({ type: "triangle", freqStart: 587, freqEnd: 880, duration: 0.12, gain: 0.12 });
      playTone({ type: "triangle", freqStart: 880, freqEnd: 1174, duration: 0.20, gain: 0.12, delay: 0.09 });
    },
    playEnhanceFail() {
      playTone({ type: "triangle", freqStart: 280, freqEnd: 200, duration: 0.14, gain: 0.10 });
    },
    playEnhanceDowngrade() {
      playTone({ type: "sawtooth", freqStart: 340, freqEnd: 140, duration: 0.22, gain: 0.11 });
    },
    playEnhanceDestroy() {
      playNoise({ duration: 0.30, gain: 0.16, filterFreq: 900 });
      playTone({ type: "sawtooth", freqStart: 220, freqEnd: 55, duration: 0.34, gain: 0.13 });
    }
  };
}
