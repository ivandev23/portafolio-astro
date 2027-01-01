import { $, $$, reduced } from './env';

const stage = $('#s3d');
const slides = $$('.slide', stage);
const infos = $$('.info');
const ticks = $('#ticks');

let visible = slides.map((_, i) => i); // índices que pasan el filtro
let pos = 0; // posición continua
let target = 0;
let raf = 0;
let active = -1;

let width = 0;
const measure = () => (width = slides[visible[0]!]!.offsetWidth);
const clamp = (v: number) => Math.max(0, Math.min(visible.length - 1, v));

function paint(): void {
  const w = width || measure();
  visible.forEach((index, k) => {
    const s = slides[index]!;
    const d = k - pos;
    const a = Math.abs(d);
    const side = Math.max(-1, Math.min(1, d));
    const x = side * w * 0.62 + (d - side) * w * 0.24;
    const z = -Math.min(a, 1) * 260 - Math.max(0, a - 1) * 90;
    s.style.transform = `translate(-50%,-50%) translate3d(${x}px,0,${z}px) rotateY(${side * -52}deg)`;
    s.style.zIndex = String(100 - Math.round(a * 10));
    s.style.visibility = a > 4 ? 'hidden' : '';
    s.style.setProperty('--shade', String(Math.min(0.75, a * 0.38)));
  });
  const now = visible[Math.round(clamp(pos))]!;
  if (now !== active) {
    active = now;
    infos.forEach((el, i) => {
      el.classList.toggle('on', i === now);
      el.inert = i !== now;
    });
    slides.forEach((el, i) => el.classList.toggle('on', i === now));
    $$('button', ticks).forEach((b, k) => b.setAttribute('aria-current', String(visible[k] === now)));
  }
}

function animate(): void {
  pos += (target - pos) * (reduced ? 1 : 0.11);
  if (Math.abs(target - pos) < 0.001) pos = target;
  paint();
  raf = pos === target ? 0 : requestAnimationFrame(animate);
}

function go(k: number): void {
  target = clamp(k);
  if (!raf) raf = requestAnimationFrame(animate);
}

function filter(cat: string): void {
  visible = [];
  slides.forEach((s, i) => {
    const show = cat === 'all' || s.dataset.cats!.split(' ').includes(cat);
    s.hidden = !show;
    if (show) visible.push(i);
  });
  ticks.replaceChildren(
    ...visible.map((index, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', slides[index]!.querySelector('img')!.alt);
      b.addEventListener('click', () => go(k));
      return b;
    }),
  );
  // Reparte las tarjetas desde un extremo
  pos = reduced ? 0 : Math.min(3, visible.length - 1);
  active = -1;
  target = 0;
  paint();
  go(0);
}

$$('.filter').forEach((b) =>
  b.addEventListener('click', () => {
    $$('.filter').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    filter(b.dataset.filter!);
  }),
);
$('#prev').addEventListener('click', () => go(Math.round(target) - 1));
$('#next').addEventListener('click', () => go(Math.round(target) + 1));
stage.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') go(Math.round(target) - 1);
  else if (e.key === 'ArrowRight') go(Math.round(target) + 1);
  else if (e.key === 'Enter') openPreview(visible[Math.round(target)]!);
  else return;
  e.preventDefault();
});

// Solo el desplazamiento horizontal (o con Shift) mueve el slider; el vertical sigue haciendo scroll
stage.addEventListener(
  'wheel',
  (e) => {
    const d = e.shiftKey ? e.deltaY || e.deltaX : Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (!d) return;
    e.preventDefault();
    go(target + d / 220);
    clearTimeout(snap);
    snap = window.setTimeout(() => go(Math.round(target)), 140);
  },
  { passive: false },
);
let snap = 0;

// Arrastre con inercia
let drag: { x: number; pos: number; moved: number; lastX: number; v: number; t: number; hit: number } | null = null;
stage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  const slide = (e.target as Element).closest<HTMLElement>('.slide');
  drag = { x: e.clientX, pos, moved: 0, lastX: e.clientX, v: 0, t: e.timeStamp, hit: slide ? slides.indexOf(slide) : -1 };
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', (e) => {
  if (!drag) return tilt(e);
  const unit = width * 0.5;
  drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x));
  drag.v = (drag.lastX - e.clientX) / Math.max(1, e.timeStamp - drag.t);
  drag.lastX = e.clientX;
  drag.t = e.timeStamp;
  pos = target = clamp(drag.pos - (e.clientX - drag.x) / unit);
  paint();
});
const release = (e: PointerEvent) => {
  if (!drag) return;
  const { moved, v, hit } = drag;
  drag = null;
  if (moved < 6 && e.type === 'pointerup' && hit >= 0) {
    const k = visible.indexOf(hit);
    if (hit === active) openPreview(hit);
    else go(k);
  } else go(Math.round(target + Math.max(-3, Math.min(3, v * 1.4))));
};
stage.addEventListener('pointerup', release);
stage.addEventListener('pointercancel', release);

// Inclinación de la tarjeta central
function tilt(e: PointerEvent): void {
  if (reduced || e.pointerType !== 'mouse') return;
  const r = stage.getBoundingClientRect();
  stage.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
  stage.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 12}deg`);
}
stage.addEventListener('pointerleave', () => {
  stage.style.setProperty('--ry', '0deg');
  stage.style.setProperty('--rx', '0deg');
});

// Vista previa
const dialog = $<HTMLDialogElement>('#preview');
const frame = $<HTMLIFrameElement>('#previewFrame');
const shot = $<HTMLImageElement>('#previewImg');
function openPreview(index: number): void {
  const s = slides[index]!;
  const live = s.dataset.embed === 'true';
  $('#previewTitle').textContent = infos[index]!.querySelector('h3')!.textContent;
  $<HTMLAnchorElement>('#previewLink').href = s.dataset.url!;
  frame.hidden = !live;
  shot.hidden = live;
  if (live) frame.src = s.dataset.url!;
  else shot.src = s.querySelector('img')!.src;
  dialog.showModal();
}
infos.forEach((info, i) => $('.preview-open', info).addEventListener('click', () => openPreview(i)));
$('#previewClose').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
dialog.addEventListener('close', () => frame.removeAttribute('src'));

addEventListener('resize', () => {
  measure();
  paint();
});
filter('all');
