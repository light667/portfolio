import React from 'react';
import { useTranslation } from 'react-i18next';
import AnimatedText from './ui/AnimatedText';

const About = () => {
  const { t } = useTranslation();
  return (
    <section id="about">
      <div className="wrap py-28 md:py-44">
        <h2 className="text-[17px] font-medium text-mist-dim">{t('about.heading')}</h2>
        <AnimatedText
          text={t('about.animated')}
          className="mt-8 max-w-[1080px] font-normal"
          style={{ fontSize: 'clamp(1.625rem, 3.7vw, 3.25rem)', lineHeight: 1.18, letterSpacing: '-0.025em' }}
        />
      </div>
    </section>
  );
};

export default About;
