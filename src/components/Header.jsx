import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import { SocialLinks } from './ui/Buttons';

const Header = () => {
  const { t, i18n } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const lang = i18n.language === 'en' ? 'en' : 'fr';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const links = ['about', 'projects', 'experience', 'skills', 'contact'].map((id) => ({ id, name: t(`nav.${id}`) }));
  const solid = scrolled || open;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-4 sm:pt-3">
      <div
        className={`mx-auto max-w-[1408px] rounded-[14px] transition-colors duration-200 ${
          solid ? 'bg-night text-mist ring-1 ring-inset ring-mist/10' : 'text-ink'
        }`}
      >
        <div className="flex h-14 items-center justify-between gap-4 pl-4 pr-2 sm:pl-6">
          <a href="#top" onClick={() => setOpen(false)} className="text-[17px] font-semibold tracking-[-0.01em]">
            Light Djossou
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label={t('nav.label')}>
            {links.map((l) => (
              <a key={l.id} href={`#${l.id}`} className="rounded-[10px] px-3 py-2 text-[15px] font-medium transition-colors duration-150 tint">
                {l.name}
              </a>
            ))}
          </nav>

          <div className="flex items-center">
            <SocialLinks />
            <button
              type="button"
              onClick={() => i18n.changeLanguage(lang === 'fr' ? 'en' : 'fr')}
              aria-label={t('nav.lang')}
              className="h-10 rounded-[10px] px-3 text-[15px] font-medium transition-colors duration-150 tint"
            >
              {lang === 'fr' ? 'EN' : 'FR'}
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? t('nav.close') : t('nav.menu')}
              aria-expanded={open}
              className="grid h-10 w-10 place-items-center rounded-[10px] lg:hidden"
            >
              {open ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
            </button>
          </div>
        </div>

        {open && (
          <nav className="flex flex-col px-4 pb-4 sm:px-6 lg:hidden" aria-label={t('nav.label')}>
            {links.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={() => setOpen(false)}
                className="border-t border-mist/10 py-3 text-[22px] font-medium tracking-[-0.01em]"
              >
                {l.name}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
