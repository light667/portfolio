import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import WeightName, { HEAVY } from './WeightName';
import { clamp, prefersReducedMotion, seeded, smooth } from '../lib/corpus';

const SKY = [74, 144, 240];
const DUSK = [24, 58, 118];
const NIGHT = [11, 15, 22];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const DOTS = 2100;
// Length of the hero's exit, in screens of scroll.
const EXIT = 1.05;

// Where the browser draws the baseline of the DOM letters, from the top of the stage.
const baselineOf = (ctx, letter, rect, top) => {
  const m = ctx.measureText(letter.textContent);
  return rect.top - top + (rect.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
};

// Fills the shapes of the DOM letters with exactly `count` points.
const sampleLetters = (letters, box, count) => {
  const previous = letters.map((el) => el.style.fontWeight);
  letters.forEach((el) => (el.style.fontWeight = HEAVY));
  const style = getComputedStyle(letters[0]);
  const size = parseFloat(style.fontSize);
  const rects = letters.map((el) => el.getBoundingClientRect());
  letters.forEach((el, i) => (el.style.fontWeight = previous[i]));

  const off = document.createElement('canvas');
  off.width = Math.ceil(box.width);
  off.height = Math.ceil(box.height);
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.font = `${HEAVY} ${size}px ${style.fontFamily}`;
  letters.forEach((el, i) => {
    ctx.fillText(el.textContent, rects[i].left - box.left, baselineOf(ctx, el, rects[i], box.top));
  });
  const { data } = ctx.getImageData(0, 0, off.width, off.height);
  // Regular halftone: the tightest hexagonal grid that fits `count` dots; spare dots hide behind others.
  const grid = (step) => {
    const inside = [];
    const rowStep = step * 0.866;
    for (let row = 0, y = 0; y < off.height; row += 1, y = row * rowStep) {
      for (let x = row % 2 ? step / 2 : 0; x < off.width; x += step) {
        if (data[(Math.floor(y) * off.width + Math.floor(x)) * 4 + 3] > 128) inside.push([x, y]);
      }
    }
    return inside;
  };
  let low = 2;
  let high = 60;
  for (let i = 0; i < 14; i += 1) {
    const mid = (low + high) / 2;
    if (grid(mid).length > count) low = mid;
    else high = mid;
  }
  const points = grid(high);
  const random = seeded(11);
  while (points.length < count) points.push(points[Math.floor(random() * points.length)] ?? [0, 0]);
  return { points, radius: high * 0.42 };
};

// The hero. On scroll the letters of the name break into sparks, the sky turns to night
// and `children` (the next section) rises over the same stage.
const Scene = ({ children }) => {
  const { t } = useTranslation();
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const solidRef = useRef(null);
  const weightsRef = useRef(null);
  const drawnRef = useRef(false);
  const nameRef = useRef(null);
  const photoRef = useRef(null);
  const introRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const letters = [...nameRef.current.querySelectorAll('[data-letter]')];
    const reduced = prefersReducedMotion();
    let width = 0;
    let height = 0;
    let radius = 0;
    let sparks = null;
    let shown = -1;
    let last = 0;
    let frame = 0;
    let solid = null;

    const goal = () => {
      const p = clamp(window.scrollY / (window.innerHeight * EXIT));
      return reduced ? (p < 0.4 ? 0 : 1) : p;
    };

    const measure = () => {
      const box = stage.getBoundingClientRect();
      width = box.width;
      height = box.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sparks = null;
    };

    const prepare = () => {
      const letterDots = sampleLetters(letters, stage.getBoundingClientRect(), DOTS);
      radius = letterDots.radius;
      const random = seeded(5);
      // Sparks open out from the middle of the name, some much further than others.
      sparks = letterDots.points.map(([x, y]) => {
        const reach = 0.35 + random() ** 2 * 1.5;
        return {
          x,
          y,
          dx: (x - width / 2) * reach + (random() - 0.5) * width * 0.3,
          dy: (y - height * 0.3) * reach + (random() - 0.35) * height * 0.7,
          delay: random() * 0.35,
          size: 0.12 + random() * 0.4,
        };
      });
    };

    const draw = (p) => {
      ctx.clearRect(0, 0, width, height);
      if (reduced || p < 0.03 || p > 0.86) return;
      if (!sparks) prepare();
      ctx.fillStyle = `rgba(255,255,255,${smooth(0.04, 0.13, p) * (1 - smooth(0.46, 0.84, p))})`;
      ctx.beginPath();
      const fly = smooth(0.14, 0.9, p);
      for (const q of sparks) {
        const e = smooth(q.delay * 0.6, 1, fly);
        const r = radius * (1 + (q.size - 1) * smooth(0, 0.45, e));
        const x = q.x + q.dx * e;
        const y = q.y + q.dy * e;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 6.2832);
      }
      ctx.fill();
    };

    const paint = (p) => {
      const c = p < 0.32 ? mix(SKY, DUSK, smooth(0.08, 0.32, p)) : mix(DUSK, NIGHT, smooth(0.3, 0.62, p));
      stage.style.backgroundColor = `rgb(${c.join(',')})`;
      nameRef.current.style.opacity = 1 - smooth(0.05, 0.13, p);
      solid?.setProgress(p);
      const leave = smooth(0.08, 0.5, p);
      photoRef.current.style.transform = `translate3d(0, calc((105% + 200px) * ${leave}), 0)`;
      photoRef.current.style.visibility = leave === 1 ? 'hidden' : 'visible';
      const intro = 1 - smooth(0.04, 0.2, p);
      introRef.current.style.opacity = intro;
      introRef.current.style.visibility = intro ? 'visible' : 'hidden';
      draw(p);
    };

    const tick = (now) => {
      const dt = Math.max(0, now - last);
      last = now;
      const target = goal();
      shown = shown < 0 || reduced ? target : shown + (target - shown) * (1 - Math.exp(-dt / 90));
      if (Math.abs(target - shown) < 0.0006) shown = target;
      paint(shown);
      frame = shown !== target ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const refresh = () => {
      measure();
      solid?.resize();
      wake();
    };

    measure();
    paint(goal());
    wake();
    document.fonts?.ready.then(refresh);
    const ro = new ResizeObserver(refresh);
    ro.observe(stage);
    window.addEventListener('scroll', wake, { passive: true });

    // The solid letters come after everything else; the flat ones stay for reduced motion,
    // data saving or no WebGL.
    let alive = true;
    const flat = () => {
      drawnRef.current = false;
      nameRef.current?.style.removeProperty('visibility');
      solid?.dispose();
      solid = null;
      solidRef.current?.style.setProperty('opacity', 0);
      paint(goal());
    };
    const rise = async () => {
      try {
        const [{ createLetters3d }] = await Promise.all([import('../lib/letters3d'), document.fonts?.ready]);
        if (!alive) return;
        const layout = () => {
          const style = getComputedStyle(letters[0]);
          ctx.save();
          ctx.font = `${HEAVY} ${style.fontSize} ${style.fontFamily}`;
          const box = stage.getBoundingClientRect();
          const first = letters[0].getBoundingClientRect();
          const end = letters[letters.length - 1].getBoundingClientRect().right;
          const baseline = baselineOf(ctx, letters[0], first, box.top);
          ctx.restore();
          return { size: parseFloat(style.fontSize), spacing: parseFloat(style.letterSpacing) || 0, center: (first.left + end) / 2 - box.left, baseline };
        };
        solid = createLetters3d({
          canvas: solidRef.current,
          stage,
          letters,
          weights: weightsRef.current,
          layout,
          onReady: () => {
            nameRef.current.style.visibility = 'hidden';
            drawnRef.current = true;
            letters.forEach((el) => (el.style.fontWeight = HEAVY));
          },
          onLost: flat,
        });
        solid.setProgress(goal());
      } catch {
        flat();
      }
    };
    const wanted = !reduced && !navigator.connection?.saveData;
    const timer = wanted ? setTimeout(rise, 900) : 0;
    return () => {
      alive = false;
      clearTimeout(timer);
      solid?.dispose();
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('scroll', wake);
    };
  }, []);

  return (
    <div id="top" className="relative bg-night">
      <section ref={stageRef} className="sticky top-0 h-[100svh] min-h-[560px] overflow-clip bg-sky text-ink">
        <h1 className="sr-only">{t('hero.h1')}</h1>

        <div ref={nameRef} className="absolute inset-x-0 top-0 pt-[72px] md:pt-[6svh]">
          <WeightName weightsRef={weightsRef} drawnRef={drawnRef} className="-ml-[0.02em] leading-[0.92] tracking-[-0.05em] text-white" style={{ fontSize: 'min(39.5vw, 74svh)' }} />
        </div>

        <canvas ref={solidRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />

        <div className="pointer-events-none absolute inset-x-0 bottom-[188px] top-[calc(72px+19vw)] flex items-end justify-center md:bottom-0 md:top-auto md:h-[64svh]">
          <img
            ref={photoRef}
            src="/portrait.webp"
            alt={t('hero.photo_alt')}
            width="716"
            height="942"
            fetchpriority="high"
            draggable="false"
            className="block h-full w-auto max-w-[88vw] select-none object-contain object-bottom"
          />
        </div>

        <div ref={introRef} className="absolute inset-x-0 bottom-0 bg-night text-mist md:bg-transparent md:text-ink">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-5 pb-7 pt-6 sm:px-8 md:flex-row md:items-end md:justify-between md:px-10 md:pb-12 md:pt-0">
            <p className="max-w-[24rem] text-[18px] font-medium leading-snug md:max-w-[17rem] lg:text-[21px] xl:max-w-[20rem]">{t('hero.tagline')}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#projects" className="btn bg-mist text-ink hover:bg-white md:bg-ink md:text-white md:hover:bg-[#243044]">
                {t('hero.cta_projects')}
              </a>
              <a href="#contact" className="btn bg-night-raised text-mist hover:bg-[#243044] md:bg-white/25 md:text-ink md:hover:bg-white/40">
                {t('nav.cta')}
              </a>
            </div>
          </div>
        </div>
      </section>
      <div className="h-[30svh]" aria-hidden="true" />
      <div className="relative">{children}</div>
    </div>
  );
};

export default Scene;
