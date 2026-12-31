import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { PROFILE } from '../data/portfolio';

const Footer = () => {
  const { t } = useTranslation();
  const links = [
    ['GitHub', PROFILE.github],
    ['LinkedIn', PROFILE.linkedin],
    ['Instagram', PROFILE.instagram],
    ['WhatsApp', PROFILE.whatsapp],
  ];
  return (
    <footer className="bg-night py-12 text-[15px] text-mist-dim">
      <div className="wrap flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[17px] font-semibold text-mist">Light Djossou</p>
          <p className="mt-1">{t('footer.tagline')}</p>
          <p className="mt-6 text-mist-faint">
            © {new Date().getFullYear()} Kokou Armand Light Djossou
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label={t('footer.label')}>
          {links.map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" className="transition-colors duration-150 hover:text-mist">{label}</a>
          ))}
          <Link to="/privacy" className="transition-colors duration-150 hover:text-mist">{t('footer.privacy')}</Link>
          <Link to="/terms" className="transition-colors duration-150 hover:text-mist">{t('footer.terms')}</Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
