import React from 'react';
import { useTranslation } from 'react-i18next';
import Heading from './ui/Heading';
import Certificates from './Certificates';
import { SHOW_CERTIFICATES } from '../data/portfolio';

const Achievements = () => {
  const { t } = useTranslation();
  const hackathons = t('achievements.hackathons', { returnObjects: true });
  return (
    <section id="achievements" className="section rounded-t-[32px] bg-paper text-ink md:rounded-t-[48px]">
      <div className="wrap">
        <Heading>{t('achievements.hackathons_title')}</Heading>
        <ul className="mt-14 md:mt-20">
          {hackathons.map((h) => (
            <li key={h.name} className="grid gap-1 border-t border-ink/15 py-6 lg:grid-cols-12 lg:items-baseline lg:gap-8">
              <span className="text-[24px] font-medium leading-tight tracking-[-0.02em] md:text-[32px] lg:col-span-7">{h.name}</span>
              {h.detail && <span className="text-ink-dim lg:col-span-5">{h.detail}</span>}
            </li>
          ))}
        </ul>
      </div>
      {SHOW_CERTIFICATES && <Certificates />}
    </section>
  );
};

export default Achievements;
