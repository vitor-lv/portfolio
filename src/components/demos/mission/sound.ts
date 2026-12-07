/**
 * Sons da comemoração, sintetizados na hora com Web Audio (sem arquivos de áudio).
 * O navegador só libera som depois de um toque: `unlock()` é chamado nos cliques e,
 * antes disso, todos os sons ficam mudos.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

export function setMuted(value: boolean) {
  muted = value;
}

/** Cria o áudio no primeiro toque */
export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
}

/**
 * Se a pessoa já interagiu com a página (senha, idioma, outra demo), o navegador permite som
 * mesmo sem um clique agora: a animação que começa no scroll já sai com áudio.
 */
export function unlockIfAllowed() {
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (activation?.hasBeenActive) unlock();
}

/** Libera o som no primeiro toque ou tecla em qualquer lugar da página (o Safari exige isso) */
export function listenForGesture() {
  const events = ["pointerdown", "keydown", "touchend"] as const;
  const once = () => {
    unlock();
    events.forEach((e) => document.removeEventListener(e, once, true));
  };
  events.forEach((e) => document.addEventListener(e, once, { capture: true, passive: true }));
  return () => events.forEach((e) => document.removeEventListener(e, once, true));
}

function ready() {
  return !muted && ctx && master && ctx.state === "running" ? { ctx, out: master } : null;
}

/** Uma nota com ataque rápido e queda suave */
function note(freq: number, start: number, dur: number, type: OscillatorType, vol: number, glideTo?: number) {
  const a = ready();
  if (!a) return;
  const t = a.ctx.currentTime + start;
  const osc = a.ctx.createOscillator();
  const env = a.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + dur * 0.6);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env).connect(a.out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** Chiado agudo e curto, como papel picado no ar */
function shimmer(start: number, dur: number, vol: number) {
  const a = ready();
  if (!a) return;
  const t = a.ctx.currentTime + start;
  const buf = a.ctx.createBuffer(1, Math.round(a.ctx.sampleRate * dur), a.ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = a.ctx.createBufferSource();
  const hp = a.ctx.createBiquadFilter();
  const env = a.ctx.createGain();
  src.buffer = buf;
  hp.type = "highpass";
  hp.frequency.value = 5000;
  env.gain.setValueAtTime(vol, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(hp).connect(env).connect(a.out);
  src.start(t);
}

/** Check estourando: duas bolhas subindo */
export function pop() {
  note(620, 0, 0.14, "sine", 0.5, 980);
  note(930, 0.07, 0.2, "sine", 0.4, 1480);
}

/** Tique da moeda rolando */
export function tick() {
  note(1500, 0, 0.035, "triangle", 0.12);
}

/** Moeda chegando: o "plim" de duas notas */
export function coin() {
  note(988, 0, 0.09, "square", 0.16);
  note(1319, 0.08, 0.45, "square", 0.14);
  note(1319, 0.08, 0.5, "sine", 0.22);
}

/** Cada passo contado sobe um semitom */
export function step(n: number) {
  note(660 * Math.pow(2, n / 12), 0, 0.07, "triangle", 0.16);
}

/** Fanfarra: arpejo subindo e um acorde que fica no ar */
export function fanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    note(f, i * 0.09, 0.32, "triangle", 0.3);
    note(f * 2, i * 0.09, 0.18, "sine", 0.08);
  });
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f) => note(f, 0.4, 1.3, "triangle", 0.12));
  note(1568, 0.4, 1.1, "sine", 0.1);
  shimmer(0.36, 0.9, 0.12);
}

/** Canhões de confete */
export function confetti() {
  shimmer(0, 0.6, 0.18);
  note(180, 0, 0.18, "sine", 0.35, 70);
}
