import { $, reduced } from './env';
import { tr } from './lang';

const disc = $<HTMLButtonElement>('#disc');
const art = $('#discArt');
const audio = $<HTMLAudioElement>('#audio');
const status = $('#discStatus');
const canvas = $<HTMLCanvasElement>('#viz');
const g = canvas.getContext('2d')!;
audio.volume = 0.65;

let angle = 0;
let speed = reduced ? 0 : 0.15;
let onScreen = false;
let raf = 0;
let last = 0;
let analyser: AnalyserNode | null = null;
let ctx: AudioContext | null = null;
let color = '';
let dirty = true;
new MutationObserver(() => ((color = ''), (dirty = true))).observe(document.documentElement, { attributeFilter: ['data-theme'] });
let data = new Uint8Array(0);

function connect(): void {
  if (ctx) return void ctx.resume();
  ctx = new AudioContext();
  analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  data = new Uint8Array(analyser.frequencyBinCount);
  ctx.createMediaElementSource(audio).connect(analyser);
  analyser.connect(ctx.destination);
}

function sync(): void {
  dirty = true;
  const playing = !audio.paused;
  disc.setAttribute('aria-pressed', String(playing));
  status.dataset.i18n = playing ? 'blue.discPlaying' : 'blue.discIdle';
  status.textContent = tr(status.dataset.i18n);
}
audio.addEventListener('play', sync);
audio.addEventListener('pause', sync);

function toggle(): void {
  if (!audio.paused) return audio.pause();
  connect();
  audio.play().catch(sync);
}

// Barras cuadradas alrededor del disco, al ritmo del audio
function bars(): void {
  const c = canvas.width / 2;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = color ||= getComputedStyle(canvas).color;
  if (analyser && !audio.paused) analyser.getByteFrequencyData(data);
  const n = 72;
  for (let i = 0; i < n; i++) {
    const bin = i < n / 2 ? i : n - i;
    const level = !audio.paused && data.length ? data[bin + 2]! / 255 : 0;
    g.save();
    g.translate(c, c);
    g.rotate((i / n) * Math.PI * 2);
    g.fillRect(-3, -(c * 0.79) - 6 - level * c * 0.18, 6, 6 + level * c * 0.18);
    g.restore();
  }
}

let drag: { a: number; moved: number } | null = null;

function frame(now: number): void {
  const dt = Math.min(50, now - (last || now));
  last = now;
  if (!drag) {
    const goal = reduced ? 0 : audio.paused ? 0.15 : 1.2;
    speed += (goal - speed) * 0.04;
    angle += speed * dt * 0.12;
  }
  art.style.rotate = `${angle}deg`;
  if (dirty || !audio.paused) {
    bars();
    dirty = false;
  }
  raf = onScreen ? requestAnimationFrame(frame) : 0;
}

new IntersectionObserver(([e]) => {
  onScreen = e!.isIntersecting;
  if (onScreen && !raf) {
    last = 0;
    raf = requestAnimationFrame(frame);
  }
}).observe(disc);

// Girar el disco con el puntero adelanta o atrasa la canción
const pointerAngle = (e: PointerEvent) => {
  const r = disc.getBoundingClientRect();
  return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
};
disc.addEventListener('pointerdown', (e) => {
  drag = { a: pointerAngle(e), moved: 0 };
  disc.setPointerCapture(e.pointerId);
});
disc.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const a = pointerAngle(e);
  const d = ((a - drag.a + 540) % 360) - 180;
  drag.a = a;
  drag.moved += Math.abs(d);
  angle += d;
  if (drag.moved > 5 && Number.isFinite(audio.duration)) {
    audio.currentTime = (audio.currentTime + d / 120 + audio.duration) % audio.duration;
  }
});
let scratched = false;
disc.addEventListener('pointerup', () => {
  scratched = !!drag && drag.moved > 5;
  drag = null;
});
disc.addEventListener('pointercancel', () => (drag = null));
disc.addEventListener('click', () => {
  if (!scratched) toggle();
  scratched = false;
});
document.addEventListener('visibilitychange', () => document.hidden && audio.pause());
