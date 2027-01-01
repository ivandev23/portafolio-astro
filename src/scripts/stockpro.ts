import { $, $$, fine, reduced } from './env';
import { tr } from './lang';

const stage = $('#spDemo');
const tabs = $$('.sp-tab');
const play = $('#spPlay');
const DUR = [10, 12, 12, 13, 13, 11, 9];
const cache = new Map<string, Promise<string>>();

let index = 0;
let svg: SVGSVGElement | null = null;
let visible = false;
let hovering = false;
let paused = reduced;
let raf = 0;

const load = (url: string) => {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p;
};

function tick(): void {
  raf = 0;
  if (!svg || paused || hovering || !visible || reduced) return;
  const p = svg.getCurrentTime() / DUR[index]!;
  if (p >= 1) return void show(index + 1);
  $('i', tabs[index]!).style.transform = `scaleX(${p})`;
  raf = requestAnimationFrame(tick);
}

function sync(): void {
  play.classList.toggle('paused', paused);
  const label = $('span', play);
  label.dataset.i18n = paused ? 'sp.play' : 'sp.pause';
  label.textContent = tr(label.dataset.i18n);
  if (!svg) return;
  if (visible && !hovering && !paused) {
    svg.unpauseAnimations();
    if (!raf) raf = requestAnimationFrame(tick);
  } else svg.pauseAnimations();
}

async function show(i: number): Promise<void> {
  index = (i + tabs.length) % tabs.length;
  const wanted = index;
  tabs.forEach((t, k) => {
    t.setAttribute('aria-selected', String(k === wanted));
    $('i', t).style.transform = '';
  });
  try {
    const markup = await load(tabs[wanted]!.dataset.demo!);
    if (wanted !== index) return;
    stage.innerHTML = markup;
    svg = stage.querySelector('svg');
    svg?.setCurrentTime(reduced ? DUR[wanted]! * 0.6 : 0);
    if (reduced) svg?.pauseAnimations();
    else sync();
  } catch {
    stage.textContent = tr('sp.error');
  }
}

tabs.forEach((t, i) => t.addEventListener('click', () => {
  paused = reduced;
  sync();
  void show(i);
}));
play.addEventListener('click', () => {
  paused = !paused;
  sync();
});
if (reduced) play.hidden = true;
if (fine) {
  stage.addEventListener('pointerenter', () => { hovering = true; sync(); });
  stage.addEventListener('pointerleave', () => { hovering = false; sync(); });
}
let started = false;
new IntersectionObserver(([e]) => {
  visible = e!.isIntersecting;
  if (visible && !started) {
    started = true;
    void show(0);
  } else sync();
}, { rootMargin: '100px' }).observe(stage);
