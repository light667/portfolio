import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, X } from 'lucide-react';
import FadeIn from './ui/FadeIn';
import { CERTIFICATES } from '../data/portfolio';

const src = (id) => `/certificates/${id}.webp`;

// Not shown for now: see SHOW_CERTIFICATES in src/data/portfolio.js.
const Certificates = () => {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(null);
  const dialogRef = useRef(null);

  const month = (date) =>
    new Date(`${date}-15`).toLocaleDateString(i18n.language === 'en' ? 'en-GB' : 'fr-FR', { month: 'long', year: 'numeric' });

  // The native dialog handles focus trapping, Escape and returning focus to the card.
  useEffect(() => {
    if (open) dialogRef.current?.showModal();
  }, [open]);

  return (
    <>
      <div className="wrap mt-20 md:mt-24">
        <FadeIn>
          <h3 className="text-[32px] font-medium leading-tight tracking-[-0.02em]">
            {t('achievements.gallery_title')}
          </h3>
          <p className="mt-3 text-ink-dim">{t('achievements.gallery_hint')}</p>
        </FadeIn>

        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {CERTIFICATES.map((c) => (
            <FadeIn as="li" key={c.id} >
              <button
                type="button"
                onClick={() => setOpen(c)}
                aria-label={`${t('achievements.open')} : ${c.title}, ${c.org}`}
                className="block aspect-[3/2] w-full overflow-hidden rounded-panel border border-ink/15 bg-white p-3 transition-colors duration-150 hover:border-ink/40"
              >
                <img
                  src={src(c.id)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full rounded-[8px] object-contain"
                />
              </button>
              <div className="mt-4 flex items-start justify-between gap-4 px-1">
                <div>
                  <p className="font-medium leading-snug">{c.title}</p>
                  <p className="mt-0.5 text-[15px] text-ink-dim">
                    {c.org}, {month(c.date)}
                  </p>
                </div>
                {c.verify && (
                  <a
                    href={c.verify}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 py-0.5 text-sm font-medium text-sky-deep underline-offset-4 hover:underline"
                  >
                    {t('achievements.verify')}
                    <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
            </FadeIn>
          ))}
        </ul>
      </div>

      {open && (
        <dialog
          ref={dialogRef}
          onClose={() => setOpen(null)}
          onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
          aria-label={`${open.title}, ${open.org}`}
          className="m-auto max-h-[92vh] max-w-[min(94vw,1100px)] overflow-visible bg-transparent p-0 backdrop:bg-night/85"
        >
          <img src={src(open.id)} alt={`${open.title}, ${open.org}, ${month(open.date)}`} className="max-h-[84vh] w-auto max-w-full rounded-2xl bg-white" />
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t('achievements.close')}
            className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-night text-white transition-colors hover:bg-night-raised"
          >
            <X size={20} />
          </button>
        </dialog>
      )}
    </>
  );
};

export default Certificates;
