import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import Heading from './ui/Heading';
import { useDetail } from './DetailContext';
import { TILES, usePlayed } from './projectVisuals';
import { PROJECTS } from '../data/portfolio';

// Order and width of the big tiles, on a 12-column grid.
const LAYOUT = [
  ['oren', 'lg:col-span-7 lg:h-[600px]'],
  ['arcep', 'lg:col-span-5 lg:h-[600px]'],
  ['churn', 'lg:col-span-5 lg:h-[560px]'],
  ['tdev', 'lg:col-span-7 lg:h-[560px]'],
  ['health', 'lg:col-span-12 lg:h-[480px]'],
];

const Tile = ({ id, className }) => {
  const { t } = useTranslation();
  const openDetail = useDetail();
  const [ref, on] = usePlayed();
  const { Visual, tile, pad } = TILES[id];
  return (
    <article ref={ref} className={`group relative flex h-[500px] flex-col overflow-hidden rounded-card ${tile} ${className}`}>
      <div className={`pointer-events-none relative min-h-0 flex-1 overflow-hidden ${pad}`}>
        <Visual on={on} />
      </div>
      <div className="flex items-end justify-between gap-6 p-6 sm:p-8">
        <div>
          <h3 className="text-[28px] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-[38px]">
            <button type="button" aria-haspopup="dialog" onClick={() => openDetail({ type: 'project', id }, ref.current)} className="text-left after:absolute after:inset-0">
              {t(`projects.items.${id}.title`)}
            </button>
          </h3>
          <p className="mt-2 text-[17px] leading-snug sm:text-[18px]">{t(`projects.items.${id}.line`)}</p>
        </div>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[12px] bg-ink text-white ring-1 ring-inset ring-white/15 transition-transform duration-300 ease-out group-hover:rotate-90" aria-hidden="true">
          <Plus size={22} strokeWidth={1.75} />
        </span>
      </div>
    </article>
  );
};

const Small = ({ project }) => {
  const { t } = useTranslation();
  const openDetail = useDetail();
  const ref = useRef(null);
  return (
    <li ref={ref} className="group relative flex flex-col justify-between gap-10 rounded-card bg-ink/[0.05] p-6 transition-colors duration-200 hover:bg-ink hover:text-white">
      <span className="text-[15px] opacity-75">{t(`projects.items.${project.id}.kind`)}</span>
      <span className="flex items-end justify-between gap-4">
        <h3 className="text-[23px] font-semibold leading-[1.08] tracking-[-0.02em]">
          <button type="button" aria-haspopup="dialog" onClick={() => openDetail({ type: 'project', id: project.id }, ref.current)} className="text-left after:absolute after:inset-0">
            {t(`projects.items.${project.id}.title`)}
          </button>
        </h3>
        <Plus size={22} strokeWidth={1.75} className="shrink-0 transition-transform duration-300 ease-out group-hover:rotate-90" aria-hidden="true" />
      </span>
    </li>
  );
};

const Projects = () => {
  const { t } = useTranslation();
  const big = LAYOUT.map(([id]) => id);
  return (
    <section id="projects" className="section rounded-t-[32px] bg-paper text-ink md:rounded-t-[48px]">
      <div className="mx-auto w-full max-w-[1440px] px-3 sm:px-6">
        <Heading className="mb-12 px-2 md:mb-16">{t('projects.heading')}</Heading>
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-12">
          {LAYOUT.map(([id, className]) => (
            <Tile key={id} id={id} className={className} />
          ))}
        </div>
        <ul className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {PROJECTS.filter((p) => !big.includes(p.id)).map((p) => (
            <Small key={p.id} project={p} />
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Projects;
