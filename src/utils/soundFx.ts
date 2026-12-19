/** Web Audio API 기반 우주 신스 효과음 모듈 */
let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

function getContext(): AudioContext | null {
  if (!soundEnabled || typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, endFreq: number, duration: number, type: OscillatorType, volume = 0.08): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

/** UI 탭 클릭음 */
export function sfxTap(): void {
  playTone(540, 680, 0.055, "sine", 0.05);
}

/** 건물 건설/업그레이드음 */
export function sfxBuild(): void {
  playTone(180, 95, 0.14, "triangle", 0.11);
  setTimeout(() => playTone(360, 520, 0.12, "sine", 0.06), 45);
}

/** 연구 전진음 */
export function sfxResearch(): void {
  playTone(420, 640, 0.11, "sine", 0.07);
  setTimeout(() => playTone(640, 920, 0.16, "sine", 0.06), 70);
}

/** 연방 결성/승점 팡파레 */
export function sfxFederation(): void {
  const notes = [392, 494, 587, 784];
  notes.forEach((n, idx) => {
    setTimeout(() => playTone(n, n * 1.02, 0.22, "triangle", 0.07), idx * 65);
  });
}

/** 오토마 턴 알림음 */
export function sfxAutoma(): void {
  playTone(300, 220, 0.1, "sawtooth", 0.03);
  setTimeout(() => playTone(260, 340, 0.1, "sine", 0.04), 80);
}

/** 경고/에러음 */
export function sfxError(): void {
  playTone(170, 120, 0.14, "sawtooth", 0.05);
}
