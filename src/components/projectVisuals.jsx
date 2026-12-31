import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { loadCorpus, seeded } from '../lib/corpus';

// Each drawing takes `on`: false is its resting state, true plays it.
// Parents carry the `group` class, so hovering a tile pushes its drawing a little further.
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/* 2,145 extracts, one question after the other */
export const ArcepVisual = ({ on }) => {
  const [data, setData] = useState(null);
  const [q, setQ] = useState(0);
  useEffect(() => {
    loadCorpus().then(setData).catch(() => {});
  }, []);
  useEffect(() => {
    if (!on || !data) return undefined;
    const id = setInterval(() => setQ((v) => (v + 1) % data.questions.length), 2600);
    return () => clearInterval(id);
  }, [on, data]);
  const cloud = useMemo(() => data?.points.map(([x, y]) => `M${x} ${y * 0.72}h0`).join('') ?? '', [data]);
  if (!data) return null;
  const { found, kept } = data.questions[q];
  return (
    <svg viewBox="-30 -30 1060 780" className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d={cloud} stroke="#8FA0BA" strokeOpacity="0.75" strokeWidth="5" strokeLinecap="round" />
      <g key={q} className="rise">
        {found.map((i) => (
          <circle key={i} cx={data.points[i][0]} cy={data.points[i][1] * 0.72} r="11" fill="#4A90F0" />
        ))}
        {kept.map((i) => (
          <circle key={i} cx={data.points[i][0]} cy={data.points[i][1] * 0.72} r="17" fill="#fff" />
        ))}
      </g>
    </svg>
  );
};

/* The real page of a restaurant on Oren, and an order at its real price */
export const OrenVisual = ({ on }) => {
  const { t } = useTranslation();
  const chat = t('visuals.oren', { returnObjects: true });
  return (
    <div className="relative h-full w-full" aria-hidden="true">
      <img
        src="/projects/oren.webp"
        alt=""
        width="616"
        height="856"
        loading="lazy"
        className="absolute left-1/2 top-[9%] w-[min(62%,300px)] rounded-[18px] transition-transform duration-700"
        style={{ transform: `translateX(-62%) rotate(${on ? -5 : 0}deg) translateY(${on ? 0 : 40}px)`, transitionTimingFunction: EASE }}
      />
      <div className="absolute right-[6%] top-[20%] flex w-[min(56%,250px)] flex-col gap-2 text-[14px] leading-snug sm:text-[15px]">
        {chat.map(([who, text], i) => (
          <span
            key={text}
            className={`w-fit max-w-full rounded-[14px] px-3.5 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition-[opacity,transform] duration-500 ${
              who === 'user' ? 'self-end bg-ink text-white' : 'bg-white text-ink'
            }`}
            style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(16px) scale(0.96)', transitionDelay: `${300 + i * 420}ms`, transitionTimingFunction: EASE }}
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
};

/* PDF pages, with the passage the agent answers from */
const Lines = ({ widths }) => widths.map((w, i) => <span key={i} className="mb-2.5 block h-1.5 rounded-[3px] bg-ink/15" style={{ width: `${w}%` }} />);

export const TdevVisual = ({ on }) => {
  const { t } = useTranslation();
  return (
    <div className="relative mx-auto h-full w-[min(78%,340px)]" aria-hidden="true">
      {[
        [-13, -16],
        [10, 14],
      ].map(([deg, x], i) => (
        <div
          key={deg}
          className="absolute inset-x-0 top-[12%] h-[120%] rounded-[8px] bg-white/70 transition-transform duration-700"
          style={{ transform: on ? `rotate(${deg}deg) translateX(${x}%)` : 'none', transitionDelay: `${i * 60}ms`, transitionTimingFunction: EASE }}
        />
      ))}
      <div className="absolute inset-x-0 top-[12%] h-[120%] rounded-[8px] bg-white p-6 shadow-[0_16px_40px_rgba(80,60,0,0.18)] transition-transform duration-500 group-hover:-translate-y-2 sm:p-7">
        <Lines widths={[46, 100, 92, 97]} />
        <p className="my-4 text-[16px] font-medium leading-[1.5] text-ink">
          <span
            className="box-decoration-clone transition-[background-size] duration-[1100ms]"
            style={{ backgroundImage: 'linear-gradient(#FFD23F, #FFD23F)', backgroundRepeat: 'no-repeat', backgroundSize: on ? '100% 100%' : '0% 100%', transitionDelay: '450ms' }}
          >
            {t('visuals.tdev')}
          </span>
        </p>
        <Lines widths={[98, 90, 95, 60, 100, 88]} />
      </div>
    </div>
  );
};

/* 240 customers: 27% leave, and the model spots 74% of them before they go */
const CUSTOMERS = (() => {
  const random = seeded(23);
  const all = Array.from({ length: 240 }, (_, i) => ({ i, k: random() })).sort((a, b) => a.k - b.k);
  const leaving = new Map(all.slice(0, 64).map(({ i }, n) => [i, n < 47]));
  return Array.from({ length: 240 }, (_, i) => ({ x: (i % 20) * 24 + 14, y: Math.floor(i / 20) * 24 + 14, leaves: leaving.has(i), found: leaving.get(i), d: random() }));
})();

export const ChurnVisual = ({ on }) => (
  <svg viewBox="0 0 560 292" className="h-full w-full overflow-visible" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    {CUSTOMERS.map((c, i) => (
      <circle
        key={i}
        cx={c.x}
        cy={c.y}
        r="8"
        fill={c.found ? '#fff' : '#0F1520'}
        className="transition-[transform,opacity] duration-[1100ms]"
        style={{
          transform: on && c.leaves ? `translate(${34 + c.d * 58}px, ${(c.d - 0.5) * 46}px)` : 'none',
          opacity: c.leaves && !c.found ? 0.35 : 1,
          transitionDelay: `${c.leaves ? 250 + c.d * 700 : 0}ms`,
          transitionTimingFunction: EASE,
        }}
      />
    ))}
  </svg>
);

/* A clinic's week: booked slots, and the ones where nobody will come */
const SLOTS = (() => {
  const random = seeded(41);
  return Array.from({ length: 6 * 24 }, () => ({ missed: random() < 0.34, d: random() }));
})();

export const HealthVisual = ({ on }) => (
  <div className="grid h-full w-full grid-cols-12 content-center gap-1.5 sm:gap-2 lg:grid-cols-[repeat(24,minmax(0,1fr))]" aria-hidden="true">
    {SLOTS.map((s, i) => (
      <span
        key={i}
        className={`h-7 rounded-[6px] transition-[background-color,transform,box-shadow] duration-500 sm:h-9 ${i >= 72 ? 'max-lg:hidden' : ''}`}
        style={{
          backgroundColor: on && s.missed ? 'transparent' : '#1D5FC0',
          boxShadow: on && s.missed ? 'inset 0 0 0 2px #1D5FC0' : 'none',
          transform: on && s.missed ? 'scale(0.82)' : 'none',
          transitionDelay: `${s.d * 900}ms`,
          transitionTimingFunction: EASE,
        }}
      />
    ))}
  </div>
);

export const TILES = {
  arcep: { Visual: ArcepVisual, tile: 'bg-night text-white', pad: 'p-0' },
  oren: { Visual: OrenVisual, tile: 'bg-teal text-white', pad: 'p-0' },
  tdev: { Visual: TdevVisual, tile: 'bg-sun text-ink', pad: 'p-0' },
  churn: { Visual: ChurnVisual, tile: 'bg-coral text-ink', pad: 'p-7 sm:p-9' },
  health: { Visual: HealthVisual, tile: 'bg-haze text-ink', pad: 'p-7 sm:p-9' },
};

export const usePlayed = (delay = 0) => {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    let id;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        id = setTimeout(() => setOn(true), delay);
        io.disconnect();
      },
      { threshold: 0.35 }
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      clearTimeout(id);
    };
  }, [delay]);
  return [ref, on];
};
