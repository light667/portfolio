import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import Heading from './ui/Heading';
import { useDetail } from './DetailContext';
import { usePlayed } from './projectVisuals';
import { EXPERIENCES } from '../data/portfolio';

// 2026 on a 12-month track. `from` and `to` are month numbers, `to` included.
const Row = ({ exp, index, on }) => {
  const { t } = useTranslation();
  const openDetail = useDetail();
  const ref = useRef(null);
  const [from, to] = exp.months;
  const left = ((from - 1) / 12) * 100;
  const width = ((to - from + 1) / 12) * 100;
  return (
    <li ref={ref} className="group relative rounded-card transition-colors duration-200 hover:bg-white/[0.05]">
      <div className="grid gap-4 px-2 py-6 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-7">
        <div className="lg:col-span-4">
          <h3 className="text-[26px] font-semibold leading-tight tracking-[-0.025em] md:text-[32px]">
            <button type="button" aria-haspopup="dialog" onClick={() => openDetail({ type: 'experience', id: exp.id }, ref.current)} className="text-left after:absolute after:inset-0">
              {exp.company}
            </button>
          </h3>
          <p className="text-mist-dim">{t(`experience.items.${exp.id}.role`)}</p>
        </div>
        <div className="pointer-events-none relative h-16 lg:col-span-7">
          <div
            className="absolute inset-y-0 flex min-w-[156px] items-center overflow-hidden rounded-[14px] px-4 text-[15px] font-medium transition-[clip-path] duration-[1100ms] ease-out"
            style={{
              left: `min(${left}%, calc(100% - 156px))`,
              width: `${width}%`,
              backgroundColor: exp.color,
              color: '#0F1520',
              clipPath: on ? 'inset(0 0 0 0 round 14px)' : 'inset(0 100% 0 0 round 14px)',
              transitionDelay: `${index * 160}ms`,
            }}
          >
            <span className="whitespace-nowrap">{t(`experience.items.${exp.id}.date`)}</span>
          </div>
        </div>
        <Plus size={24} strokeWidth={1.75} className="absolute right-3 top-7 text-mist-dim transition-transform duration-300 ease-out group-hover:rotate-90 lg:static lg:justify-self-end" aria-hidden="true" />
      </div>
    </li>
  );
};

const Experience = () => {
  const { t, i18n } = useTranslation();
  const [ref, on] = usePlayed();
  const months = Array.from({ length: 12 }, (_, m) => new Date(2026, m, 1).toLocaleDateString(i18n.language, { month: 'narrow' }));
  return (
    <section id="experience" className="section bg-night">
      <div className="wrap">
        <Heading>{t('experience.heading')}</Heading>
        <div ref={ref} className="mt-14 md:mt-20">
          <div className="hidden gap-8 px-2 pb-3 text-[15px] text-mist-faint lg:grid lg:grid-cols-12" aria-hidden="true">
            <span className="col-span-4 tabular-nums">2026</span>
            <span className="col-span-7 grid grid-cols-12">
              {months.map((m, i) => (
                <span key={i}>{m}</span>
              ))}
            </span>
          </div>
          <ol className="-mx-2 divide-y divide-mist/10 border-t border-mist/10">
            {EXPERIENCES.map((exp, i) => (
              <Row key={exp.id} exp={exp} index={i} on={on} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Experience;
