import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { clamp, prefersReducedMotion } from '../lib/corpus';

// Four large lines. The one at the centre of the screen carries the most weight,
// the way attention moves through a text.
const Services = () => {
  const { t } = useTranslation();
  const items = t('expertise.items', { returnObjects: true });
  const listRef = useRef(null);

  useEffect(() => {
    const rows = [...listRef.current.children];
    const paint = () => {
      const middle = window.innerHeight * 0.5;
      rows.forEach((row) => {
        const r = row.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - middle) / (window.innerHeight * 0.34);
        const focus = prefersReducedMotion() ? 1 : clamp(1 - d) ** 1.4;
        row.style.setProperty('--w', Math.round(130 + focus * 670));
        row.style.setProperty('--o', 0.38 + focus * 0.62);
        row.style.setProperty('--d', clamp((focus - 0.35) / 0.4));
      });
    };
    let frame = 0;
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          paint();
        });
    };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section id="expertise" className="bg-night py-[18vh]">
      <h2 className="sr-only">{t('expertise.heading')}</h2>
      <ul ref={listRef} className="wrap">
        {items.map((item) => (
          <li key={item.title} className="py-5 md:py-7 lg:grid lg:grid-cols-12 lg:items-end lg:gap-8">
            <h3
              className="lg:col-span-7"
              style={{ fontWeight: 'var(--w, 500)', opacity: 'var(--o, 1)', fontSize: 'clamp(2.25rem, 8.4vw, 7.5rem)', lineHeight: 0.98, letterSpacing: '-0.045em' }}
            >
              {item.title}
            </h3>
            <p className="mt-3 max-w-[30rem] text-[18px] leading-snug text-sky-soft md:text-[21px] lg:col-span-5 lg:mb-3 lg:mt-0" style={{ opacity: 'var(--d, 1)' }}>
              {item.line}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Services;
