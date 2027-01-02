import { $, $$, fine, reduced, store } from './env';
import { lang, setLang, tr } from './lang';

const root = document.documentElement;

if (lang === 'en') setLang('en');
$('#lang').addEventListener('click', () => setLang(lang === 'es' ? 'en' : 'es'));

// Tema: un cuadrado que se expande desde el botón
const themeBtn = $('#theme');
themeBtn.addEventListener('click', () => {
  const apply = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store('theme', root.dataset.theme);
  };
  if (reduced || !document.startViewTransition) return apply();
  const r = themeBtn.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const size = Math.max(x, innerWidth - x, y, innerHeight - y) + 10;
  const square = (s: number) =>
    `polygon(${x - s}px ${y - s}px, ${x + s}px ${y - s}px, ${x + s}px ${y + s}px, ${x - s}px ${y + s}px)`;
  document.startViewTransition(apply).ready.then(() =>
    root.animate({ clipPath: [square(0), square(size)] }, { duration: 750, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' }),
  );
});

const fs = $('#fs');
if (!document.fullscreenEnabled) fs.hidden = true;
fs.addEventListener('click', () => {
  (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen()).catch(() => {});
});

const burger = $('#burger');
const menu = $('#menu');
const toggleMenu = (open: boolean) => {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
};
burger.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => toggleMenu(false));
addEventListener('keydown', (e) => e.key === 'Escape' && toggleMenu(false));

// Sección activa
const spy = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) $$('a', menu).forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));
    }),
  { rootMargin: '-45% 0px -50% 0px' },
);
$$('main section[id]').forEach((s) => spy.observe(s));

// Aparición por barrido y contadores
const reveal = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      el.classList.add('in');
      el.addEventListener('transitionend', function end(ev) {
        if (ev.target !== el || ev.propertyName !== 'clip-path') return;
        el.classList.add('done');
        el.removeEventListener('transitionend', end);
      });
      reveal.unobserve(e.target);
      const num = e.target.querySelector<HTMLElement>('[data-count]');
      if (!num || reduced) return;
      const end = Number(num.dataset.count);
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - start) / 1400));
        num.textContent = `${Math.round(end * (1 - (1 - p) ** 4))}+`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }),
  { threshold: 0, rootMargin: '0px 0px -8% 0px' },
);
$$('.reveal').forEach((el) => reveal.observe(el));

// Texto que se descifra en el hero
const rotator = $('#rotator');
const words = ['C# / .NET', 'ASP.NET Core', 'React', 'Node.js', 'TypeScript', 'Python', 'Docker', 'Astro'];
if (!reduced) {
  let w = 0;
  const glyphs = '<>/{}[]#=+*01';
  let heroOn = true;
  new IntersectionObserver(([e]) => (heroOn = e!.isIntersecting)).observe(rotator);
  setInterval(() => {
    if (!heroOn || document.hidden) return;
    const next = words[(w = (w + 1) % words.length)]!;
    let f = 0;
    const id = setInterval(() => {
      f++;
      rotator.textContent = [...next].map((c, i) => (i < f / 2 ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
      if (f / 2 >= next.length) clearInterval(id);
    }, 30);
  }, 2600);
}

// Marquesina que acelera con el scroll + barra de progreso
const marquee = $('#marquee');
let x = 0;
let boost = 0;
let lastY = scrollY;
let dir = 1;
const progress = $('.progress');
let maxScroll = 1;
new ResizeObserver(() => (maxScroll = Math.max(1, root.scrollHeight - innerHeight))).observe(document.body);
const onScroll = () => {
  const d = scrollY - lastY;
  if (d) dir = Math.sign(d);
  boost = Math.min(30, boost + Math.abs(d) * 0.12);
  lastY = scrollY;
  progress.style.transform = `scaleX(${scrollY / maxScroll})`;
};
addEventListener('scroll', onScroll, { passive: true });
if (!reduced) {
  let half = 0;
  let running = 0;
  new ResizeObserver(() => (half = marquee.scrollWidth / 2)).observe(marquee);
  const loop = () => {
    x -= (0.6 + boost) * dir;
    boost *= 0.92;
    if (half) x = ((x % half) - half) % half;
    marquee.style.transform = `translate3d(${x}px,0,0)`;
    running = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(running);
    if (e!.isIntersecting) running = requestAnimationFrame(loop);
  }).observe(marquee.parentElement!);
}

// Tecnologías: el relleno entra desde el lado por donde llega el cursor
const tip = $('#tip');
const edge = (el: HTMLElement, e: PointerEvent) => {
  const r = el.getBoundingClientRect();
  const dx = (e.clientX - r.left) / r.width - 0.5;
  const dy = (e.clientY - r.top) / r.height - 0.5;
  return Math.abs(dx) > Math.abs(dy) ? `translate(${Math.sign(dx) * 101}%,0)` : `translate(0,${Math.sign(dy) * 101}%)`;
};
$$('.tile').forEach((tile) => {
  const fill = $('.fill', tile);
  const bubble = $('.tile-tip', tile);
  const describe = () => {
    tip.dataset.i18n = tile.dataset.tip;
    tip.textContent = tr(tile.dataset.tip!);
    bubble.style.setProperty('--tip-x', '0px');
    const r = bubble.getBoundingClientRect();
    const pad = 12;
    const shift = r.left < pad ? pad - r.left : r.right > innerWidth - pad ? innerWidth - pad - r.right : 0;
    if (shift) bubble.style.setProperty('--tip-x', `${Math.round(shift)}px`);
  };
  tile.addEventListener('focus', describe);
  tile.addEventListener('click', describe);
  tile.addEventListener('pointerenter', (e) => {
    describe();
    if (e.pointerType !== 'mouse') return;
    fill.style.transition = 'none';
    fill.style.transform = edge(tile, e);
    void fill.offsetWidth;
    fill.style.transition = '';
    fill.style.transform = 'translate(0,0)';
  });
  tile.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') fill.style.transform = edge(tile, e);
  });
});

if (fine && !reduced) {
  // Mira táctica que invierte colores
  const cursor = $('.cursor');
  root.classList.add('has-cursor');
  let mx = -100, my = -100, raf = 0, fireTimer = 0;
  const paintCursor = () => {
    raf = 0;
    cursor.style.transform = `translate3d(${mx}px,${my}px,0)`;
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') {
      cursor.classList.remove('on');
      return;
    }
    mx = e.clientX;
    my = e.clientY;
    cursor.classList.add('on');
    if (!raf) raf = requestAnimationFrame(paintCursor);
  }, { passive: true });
  addEventListener('pointerover', (e) => {
    cursor.classList.toggle('hot', !!(e.target as Element).closest('a,button:not(:disabled),.tile,.service,.s3d,.disc,[role="button"],[role="separator"],summary,input'));
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    clearTimeout(fireTimer);
    cursor.classList.add('fire');
    fireTimer = window.setTimeout(() => cursor.classList.remove('fire'), 110);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('on'));
  addEventListener('blur', () => cursor.classList.remove('on'));

  $$('.magnetic').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.2}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
    });
    b.addEventListener('pointerleave', () => (b.style.translate = ''));
  });

  // Avatar en capas: profundidad según el cursor
  const hero = $('#inicio');
  const stage = $('#avatar');
  hero.addEventListener('pointermove', (e) => {
    stage.style.setProperty('--px', String(e.clientX / innerWidth - 0.5));
    stage.style.setProperty('--py', String(e.clientY / innerHeight - 0.5));
  });
  hero.addEventListener('pointerleave', () => {
    stage.style.setProperty('--px', '0');
    stage.style.setProperty('--py', '0');
  });
}
