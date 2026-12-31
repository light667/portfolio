import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Heading from './ui/Heading';

const COLORS = { ml: '#FF7A5C', genai: '#4A90F0', data: '#FFD23F', dev: '#3FC2B4' };

// One wall of words. Choosing a family makes its words heavy and lets the others go light.
const Skills = () => {
  const { t } = useTranslation();
  const groups = t('skills.groups', { returnObjects: true });
  const [active, setActive] = useState('genai');
  return (
    <section id="skills" className="section bg-night">
      <div className="wrap">
        <Heading>{t('skills.heading')}</Heading>
        <div className="mt-10 flex flex-wrap gap-2 md:mt-14" role="group" aria-label={t('skills.choose')}>
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={active === g.id}
              onClick={() => setActive(g.id)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(g.id)}
              className="btn transition-colors duration-200"
              style={active === g.id ? { backgroundColor: COLORS[g.id], color: '#0F1520' } : { backgroundColor: '#1A2230', color: '#EEF2F8' }}
            >
              {g.title}
            </button>
          ))}
        </div>
        <ul className="mt-10 flex flex-wrap items-baseline gap-x-[0.55em] gap-y-1 md:mt-14" style={{ fontSize: 'clamp(1.5rem, 3.9vw, 3.5rem)', lineHeight: 1.16, letterSpacing: '-0.035em' }}>
          {groups.flatMap((g) =>
            g.items.map((skill, i) => {
              const on = g.id === active;
              return (
                <li
                  key={skill}
                  className="transition-[font-weight,color] duration-500 ease-out"
                  style={{ fontWeight: on ? 760 : 200, color: on ? COLORS[g.id] : '#7E8A9D', transitionDelay: `${on ? i * 22 : 0}ms` }}
                >
                  {skill}
                </li>
              );
            })
          )}
        </ul>
      </div>
    </section>
  );
};

export default Skills;
