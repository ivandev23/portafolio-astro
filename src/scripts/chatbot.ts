import { $, $$, reduced } from './env';
import { tr } from './lang';

type BotState = 'idle' | 'thinking' | 'idea' | 'sad';

const THINK_MS = 2000;
const CHAR_MS = 42;
const IMAGE_DELAY_MS = 1000;
const MAX_FAQ_USES = 3;

const root = $('#chatbot');
const toggle = $<HTMLButtonElement>('#cbToggle');
const panel = $('#cbPanel');
const closeBtn = $<HTMLButtonElement>('#cbClose');
const expandBtn = $<HTMLButtonElement>('#cbExpand');
const resetBtn = $<HTMLButtonElement>('#cbReset');
const messages = $('#cbMessages');
const leftCol = $('.cb-left');
const faqsBox = $('#cbFaqs');
const faqResize = $('#cbFaqResize');
const faqList = $('#cbFaqList');
const faqButtons = $$<HTMLButtonElement>('.cb-faq-btn');
const badge = $('#cbBadge');
const stageLabel = $('#cbStageLabel');
const progress = $('#cbProgress');
const burst = $('#cbBurst');
const lightbox = $<HTMLDialogElement>('#cbLightbox');
const lightboxWrap = $('.cb-lightbox-wrap', lightbox);
const lightboxImg = $<HTMLImageElement>('#cbLightboxImg');
const lightboxTitle = $('#cbLightboxTitle');
const lightboxClose = $<HTMLButtonElement>('#cbLightboxClose');
const letterSoundUrl = root.dataset.sound!;
const btnSoundUrl = root.dataset.btnSound!;
const replySoundUrl = root.dataset.replySound!;

let state: BotState = 'idle';
let replyTimer = 0;
let typingTimer = 0;
let imageTimer = 0;
let thinkingBubble: HTMLElement | null = null;
let autoScroll = true;

// Audio Web API compartido para reproducir efectos sin cortes ni retardo
let audioCtx: AudioContext | null = null;

function ensureAudioContext(): AudioContext | null {
  if (!audioCtx && 'AudioContext' in window) {
    audioCtx = new AudioContext();
  }
  if (audioCtx?.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function createSound(url: string, volume: number) {
  let buffer: AudioBuffer | null = null;
  let loading: Promise<void> | null = null;

  const prepare = (): void => {
    const ctx = ensureAudioContext();
    if (!url || !ctx || buffer || loading) return;
    loading = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((raw) => ctx.decodeAudioData(raw))
      .then((decoded) => {
        buffer = decoded;
      })
      .catch(() => {
        loading = null;
      });
  };

  const play = (): void => {
    if (!url) return;
    const ctx = ensureAudioContext();
    if (ctx && buffer) {
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = buffer;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      return;
    }
    const fallback = new Audio(url);
    fallback.volume = volume;
    fallback.play().catch(() => {});
  };

  return { prepare, play };
}

const letterSound = createSound(letterSoundUrl, 0.35);
const buttonSound = createSound(btnSoundUrl, 0.45);
const replySound = createSound(replySoundUrl, 0.45);

const prepareSounds = (): void => {
  buttonSound.prepare();
  letterSound.prepare();
  replySound.prepare();
};

function playLetterSound(): void {
  if (!root.classList.contains('open')) return;
  letterSound.play();
}

const statusKey = (s: BotState): string =>
  s === 'thinking'
    ? 'bot.statusThinking'
    : s === 'idea'
      ? 'bot.statusIdea'
      : s === 'sad'
        ? 'bot.statusSad'
        : 'bot.statusIdle';

function setState(next: BotState): void {
  state = next;
  root.dataset.state = next;
  const label = tr(statusKey(next));
  badge.textContent = label;
  stageLabel.textContent = label;

  progress.classList.remove('run');
  if (next === 'thinking') {
    void progress.offsetWidth;
    progress.classList.add('run');
  }
  if (next === 'idea') {
    burst.classList.remove('pop');
    void burst.offsetWidth;
    burst.classList.add('pop');
  }
}

function setBusy(busy: boolean, activeBtn?: HTMLButtonElement): void {
  faqButtons.forEach((btn) => {
    const locked = Number(btn.dataset.uses || 0) >= MAX_FAQ_USES;
    btn.classList.toggle('is-locked', locked && !(busy && btn === activeBtn));
    btn.disabled = busy || locked;
    btn.classList.toggle('is-active', busy && btn === activeBtn);
  });
}

const isNearBottom = (): boolean => messages.scrollHeight - messages.scrollTop - messages.clientHeight < 8;

function scrollBottom(force = false): void {
  if (force || autoScroll) {
    messages.scrollTop = messages.scrollHeight;
  }
}

messages.addEventListener('wheel', (e) => {
  if (e.deltaY < 0) autoScroll = false;
}, { passive: true });
messages.addEventListener('scroll', () => {
  autoScroll = isNearBottom();
}, { passive: true });

let zoomScale = 1;
let panX = 0;
let panY = 0;
let panDrag: { startX: number; startY: number; baseX: number; baseY: number } | null = null;
let lightboxBaseTitle = '';

function applyLightboxZoom(): void {
  const maxX = ((zoomScale - 1) * lightboxWrap.clientWidth) / 2;
  const maxY = ((zoomScale - 1) * lightboxWrap.clientHeight) / 2;
  panX = Math.max(-maxX, Math.min(maxX, panX));
  panY = Math.max(-maxY, Math.min(maxY, panY));
  lightboxImg.style.transform = `translate3d(${panX}px,${panY}px,0) scale(${zoomScale})`;
  lightboxWrap.classList.toggle('is-zoomed', zoomScale > 1.01);
  lightboxTitle.textContent = zoomScale > 1.01 ? `${lightboxBaseTitle} · ${zoomScale.toFixed(1)}×` : lightboxBaseTitle;
}

function resetLightboxZoom(): void {
  zoomScale = 1;
  panX = 0;
  panY = 0;
  panDrag = null;
  lightboxWrap.classList.remove('is-dragging');
  applyLightboxZoom();
}

function openLightbox(imageUrl: string, altText: string, titleText: string): void {
  lightboxBaseTitle = titleText;
  lightboxImg.src = imageUrl;
  lightboxImg.alt = altText;
  resetLightboxZoom();
  lightbox.showModal();
}

lightboxWrap.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const rect = lightboxWrap.getBoundingClientRect();
    const prev = zoomScale;
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    const next = Math.max(1, Math.min(4, prev * factor));
    zoomScale = next < 1.03 ? 1 : next;
    if (zoomScale === 1) {
      panX = 0;
      panY = 0;
    } else {
      const ox = e.clientX - (rect.left + rect.width / 2);
      const oy = e.clientY - (rect.top + rect.height / 2);
      const ratio = zoomScale / prev;
      panX = ox - (ox - panX) * ratio;
      panY = oy - (oy - panY) * ratio;
    }
    applyLightboxZoom();
  },
  { passive: false },
);

lightboxWrap.addEventListener('pointerdown', (e) => {
  if (zoomScale <= 1 || (e.target as Element).closest('button')) return;
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  panDrag = { startX: e.clientX, startY: e.clientY, baseX: panX, baseY: panY };
  lightboxWrap.classList.add('is-dragging');
  lightboxWrap.setPointerCapture(e.pointerId);
});
lightboxWrap.addEventListener('pointermove', (e) => {
  if (!panDrag) return;
  panX = panDrag.baseX + (e.clientX - panDrag.startX);
  panY = panDrag.baseY + (e.clientY - panDrag.startY);
  applyLightboxZoom();
});
const endPanDrag = () => {
  if (!panDrag) return;
  panDrag = null;
  lightboxWrap.classList.remove('is-dragging');
};
lightboxWrap.addEventListener('pointerup', endPanDrag);
lightboxWrap.addEventListener('pointercancel', endPanDrag);
lightboxWrap.addEventListener('dblclick', (e) => {
  if ((e.target as Element).closest('button')) return;
  if (zoomScale > 1.01) resetLightboxZoom();
  else {
    zoomScale = 2;
    applyLightboxZoom();
  }
});
lightbox.addEventListener('close', resetLightboxZoom);

function addBubble(kind: 'user' | 'bot', key: string, extraClass = ''): HTMLElement {
  const el = document.createElement('div');
  el.className = `cb-msg cb-msg-${kind} ${extraClass}`.trim();
  const p = document.createElement('p');
  p.dataset.i18n = key;
  p.textContent = tr(key);
  el.appendChild(p);
  messages.appendChild(el);
  scrollBottom();
  return el;
}

function stopTyping(): void {
  clearTimeout(typingTimer);
  typingTimer = 0;
  $$('.cb-caret', messages).forEach((c) => c.remove());
}

function attachImage(el: HTMLElement, imageUrl: string, altText: string, titleText: string): void {
  const media = document.createElement('div');
  media.className = 'cb-media';
  const loader = document.createElement('span');
  loader.className = 'cb-media-loader';
  loader.setAttribute('aria-hidden', 'true');
  loader.innerHTML = '<i></i>';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'cb-media-btn';
  btn.setAttribute('aria-label', tr('bot.zoomImage'));
  btn.dataset.i18nLabel = 'bot.zoomImage';

  const zoom = document.createElement('span');
  zoom.className = 'cb-media-zoom';
  zoom.setAttribute('aria-hidden', 'true');
  zoom.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 3H3v5M21 8V3h-5M3 16v5h5M16 21h5v-5"/></svg>';

  const img = document.createElement('img');
  img.alt = altText;
  img.decoding = 'async';

  const started = performance.now();
  const reveal = () => {
    const delay = reduced ? 0 : Math.max(0, 380 - (performance.now() - started));
    window.setTimeout(() => {
      if (!media.isConnected) return;
      media.classList.add('is-loaded');
      scrollBottom();
    }, delay);
  };

  img.addEventListener('load', reveal, { once: true });
  img.addEventListener('error', () => media.remove(), { once: true });
  img.src = imageUrl;
  if (img.complete && img.naturalWidth > 0) reveal();

  btn.addEventListener('click', () => openLightbox(imageUrl, altText, titleText));
  btn.append(img, zoom);
  media.append(loader, btn);
  el.appendChild(media);
  scrollBottom();
}

function clearImageTimer(): void {
  clearTimeout(imageTimer);
  imageTimer = 0;
}

function addTypedBubble(key: string, imageUrl?: string, imageTitle = ''): void {
  stopTyping();
  clearImageTimer();
  autoScroll = true;
  if (reduced) {
    const el = addBubble('bot', key, 'is-answer');
    if (imageUrl) {
      imageTimer = window.setTimeout(() => {
        imageTimer = 0;
        if (el.isConnected) attachImage(el, imageUrl, tr(key), imageTitle || tr(key));
      }, IMAGE_DELAY_MS);
    }
    return;
  }

  const text = tr(key);
  const el = document.createElement('div');
  el.className = 'cb-msg cb-msg-bot is-answer';
  const p = document.createElement('p');
  p.dataset.i18n = key;
  const caret = document.createElement('span');
  caret.className = 'cb-caret';
  caret.setAttribute('aria-hidden', 'true');
  p.appendChild(caret);
  el.appendChild(p);
  messages.appendChild(el);
  scrollBottom(true);

  const tokens = text.split(/(\s+)/);
  let tIdx = 0;
  let cIdx = 0;
  let wordEl: HTMLSpanElement | null = null;

  const step = () => {
    if (tIdx >= tokens.length) {
      caret.remove();
      typingTimer = 0;
      if (imageUrl) {
        imageTimer = window.setTimeout(() => {
          imageTimer = 0;
          if (el.isConnected) attachImage(el, imageUrl, text, imageTitle || text);
        }, IMAGE_DELAY_MS);
      }
      return;
    }

    const token = tokens[tIdx]!;
    if (!token) {
      tIdx++;
      cIdx = 0;
      wordEl = null;
      typingTimer = window.setTimeout(step, 0);
      return;
    }

    if (/^\s+$/.test(token)) {
      p.insertBefore(document.createTextNode(token), caret);
      tIdx++;
      cIdx = 0;
      wordEl = null;
      scrollBottom();
      typingTimer = window.setTimeout(step, CHAR_MS * 0.6);
      return;
    }

    const chars = [...token];
    if (!wordEl) {
      wordEl = document.createElement('span');
      wordEl.className = 'cb-word';
      p.insertBefore(wordEl, caret);
    }

    const span = document.createElement('span');
    span.className = 'cb-char';
    span.textContent = chars[cIdx]!;
    wordEl.appendChild(span);
    playLetterSound();
    scrollBottom();

    cIdx++;
    if (cIdx >= chars.length) {
      tIdx++;
      cIdx = 0;
      wordEl = null;
    }
    typingTimer = window.setTimeout(step, CHAR_MS);
  };

  step();
}

function addThinkingBubble(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'cb-msg cb-msg-bot cb-msg-thinking';
  const dots = document.createElement('span');
  dots.className = 'cb-dots';
  dots.innerHTML = '<i></i><i></i><i></i>';
  const p = document.createElement('p');
  p.dataset.i18n = 'bot.thinkingMsg';
  p.textContent = tr('bot.thinkingMsg');
  el.append(dots, p);
  messages.appendChild(el);
  scrollBottom();
  return el;
}

function clearThinking(): void {
  clearTimeout(replyTimer);
  replyTimer = 0;
  thinkingBubble?.remove();
  thinkingBubble = null;
}

function setOpen(open: boolean): void {
  root.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  panel.setAttribute('aria-hidden', String(!open));
  panel.inert = !open;
  toggle.setAttribute('aria-label', tr(open ? 'bot.close' : 'bot.open'));
  toggle.dataset.i18nLabel = open ? 'bot.close' : 'bot.open';
  if (open) prepareSounds();
}

function clampFaqHeight(nextH: number): number {
  const maxH = Math.max(70, leftCol.clientHeight - 110);
  return Math.max(0, Math.min(maxH, Math.round(nextH)));
}

function setFaqHeight(nextH: number): void {
  faqsBox.style.setProperty('--cb-faq-h', `${clampFaqHeight(nextH)}px`);
}

let faqDrag: { startY: number; startH: number } | null = null;
faqResize.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  e.preventDefault();
  faqDrag = { startY: e.clientY, startH: faqList.getBoundingClientRect().height };
  root.classList.add('resizing');
  faqResize.setPointerCapture(e.pointerId);
});
faqResize.addEventListener('pointermove', (e) => {
  if (!faqDrag) return;
  setFaqHeight(faqDrag.startH + (faqDrag.startY - e.clientY));
});
const endFaqDrag = () => {
  if (!faqDrag) return;
  faqDrag = null;
  root.classList.remove('resizing');
};
faqResize.addEventListener('pointerup', endFaqDrag);
faqResize.addEventListener('pointercancel', endFaqDrag);
faqResize.addEventListener('dblclick', () => faqsBox.style.removeProperty('--cb-faq-h'));
faqResize.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
  e.preventDefault();
  const delta = e.key === 'ArrowUp' ? 24 : -24;
  setFaqHeight(faqList.getBoundingClientRect().height + delta);
});

function setExpanded(expanded: boolean): void {
  root.classList.toggle('expanded', expanded);
  expandBtn.setAttribute('aria-pressed', String(expanded));
  const key = expanded ? 'bot.collapse' : 'bot.expand';
  expandBtn.setAttribute('aria-label', tr(key));
  expandBtn.title = tr(key);
  expandBtn.dataset.i18nLabel = key;
  if (faqsBox.style.getPropertyValue('--cb-faq-h')) {
    requestAnimationFrame(() => setFaqHeight(faqList.getBoundingClientRect().height));
  }
}

function resetChat(): void {
  clearThinking();
  stopTyping();
  clearImageTimer();
  autoScroll = true;
  faqButtons.forEach((btn) => {
    delete btn.dataset.uses;
    btn.classList.remove('is-locked');
  });
  setBusy(false);
  messages.replaceChildren();
  addBubble('bot', 'bot.welcome');
  setState('idle');
}

function askFaq(btn: HTMLButtonElement): void {
  if (replyTimer) return;
  const uses = Number(btn.dataset.uses || 0);
  if (uses >= MAX_FAQ_USES) return;
  btn.dataset.uses = String(uses + 1);
  prepareSounds();
  stopTyping();
  clearImageTimer();
  autoScroll = true;
  const qKey = btn.dataset.q!;
  const aKey = btn.dataset.a!;
  const imageUrl = btn.dataset.image;
  const reaction = btn.dataset.reaction === 'sad' ? 'sad' : 'idea';

  addBubble('user', qKey);
  thinkingBubble = addThinkingBubble();
  setBusy(true, btn);
  setState('thinking');

  replyTimer = window.setTimeout(() => {
    clearThinking();
    setBusy(false);
    setState(reaction);
    if (root.classList.contains('open')) replySound.play();
    addTypedBubble(aKey, imageUrl, tr(qKey));
  }, THINK_MS);
}

root.addEventListener('pointerenter', prepareSounds, { once: true, passive: true });
root.addEventListener('click', (e) => {
  const btn = (e.target as Element).closest('button');
  if (btn && !btn.disabled) buttonSound.play();
}, true);
toggle.addEventListener('click', () => setOpen(!root.classList.contains('open')));
closeBtn.addEventListener('click', () => setOpen(false));
expandBtn.addEventListener('click', () => setExpanded(!root.classList.contains('expanded')));
resetBtn.addEventListener('click', resetChat);
lightboxClose.addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (e) => e.target === lightbox && lightbox.close());
faqButtons.forEach((btn) => btn.addEventListener('click', () => askFaq(btn)));

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && root.classList.contains('open') && !lightbox.open) setOpen(false);
});

document.addEventListener('langchange', () => {
  stopTyping();
  const label = tr(statusKey(state));
  badge.textContent = label;
  stageLabel.textContent = label;
  expandBtn.title = tr(root.classList.contains('expanded') ? 'bot.collapse' : 'bot.expand');
});

setState('idle');
