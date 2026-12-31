import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Github, X } from 'lucide-react';
import { EXPERIENCES, PROJECTS } from '../data/portfolio';
import { TILES } from './projectVisuals';

const Block = ({ title, children }) => (
  <div className="grid gap-2 border-t border-ink/15 py-6 sm:grid-cols-[9rem_1fr] sm:gap-6">
    <h3 className="text-[16px] font-medium text-ink-dim">{title}</h3>
    <div>{children}</div>
  </div>
);

const DetailDialog = ({ detail, onClose, transitionName }) => {
  const { t, i18n } = useTranslation();
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const isProject = detail.type === 'project';
  const item = t(`${isProject ? 'projects' : 'experience'}.items.${detail.id}`, { returnObjects: true });
  const source = (isProject ? PROJECTS : EXPERIENCES).find((p) => p.id === detail.id);
  const look = isProject ? TILES[detail.id] : null;
  const format = (v) => (typeof v === 'number' ? new Intl.NumberFormat(i18n.language, { minimumFractionDigits: Number.isInteger(v) ? 0 : 2 }).format(v) : v);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setOn(true), 420);
    return () => clearTimeout(id);
  }, []);

  const links = [
    source.live && [source.live, t('projects.live'), ArrowUpRight],
    source.colab && [source.colab, t('projects.colab'), ArrowUpRight],
    source.code && [source.code, t('projects.code'), Github],
    !isProject && source.url && [source.url, t(source.url.includes('github.com') ? 'projects.code' : 'experience.site'), ArrowUpRight],
  ].filter(Boolean);

  return (
    <dialog
      ref={ref}
      aria-labelledby="detail-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ viewTransitionName: transitionName }}
      className="m-auto w-[min(920px,calc(100vw-24px))] max-w-none overflow-clip rounded-card bg-paper-card p-0 text-ink backdrop:bg-night/80"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t('detail.close')}
        className="absolute right-4 top-4 z-20 grid h-11 w-11 place-items-center rounded-[10px] bg-ink text-white transition-colors duration-150 hover:bg-[#243044]"
      >
        <X size={20} strokeWidth={1.75} />
      </button>
      <div className="max-h-[min(880px,calc(100svh-32px))] overflow-y-auto overscroll-contain">
        {look && (
          <div className={`group relative h-[230px] overflow-hidden sm:h-[340px] ${look.tile} ${look.pad}`}>
            <look.Visual on={on} />
          </div>
        )}
        <div className="p-6 sm:p-10">
          <p className="pr-14 text-[16px] text-ink-dim">{item.kind}</p>
          <h2 id="detail-title" className="mt-1 max-w-[16em] pr-14 text-[32px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[46px]">
            {item.title}
          </h2>

          {item.metrics && (
            <dl className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {item.metrics.map((m) => (
                <div key={m.label} className="flex flex-col-reverse justify-end gap-1">
                  <dt className="text-[14px] leading-snug text-ink-dim">{m.label}</dt>
                  <dd className="text-[34px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{format(m.value)}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-8">
            {item.problem && <Block title={t('detail.problem')}><p>{item.problem}</p></Block>}
            <Block title={t('detail.done')}>
              <ul className="space-y-3">
                {item.done.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </Block>
            {item.result && <Block title={t('detail.result')}><p>{item.result}</p></Block>}
            {source.stack && <Block title={t('detail.tools')}><p>{source.stack.join(', ')}</p></Block>}
          </div>
          {item.note && <p className="mt-2 text-[14px] text-ink-faint">{item.note}</p>}

          {links.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {links.map(([href, label, Icon], i) => (
                <a key={href} href={href} target="_blank" rel="noreferrer" className={i === 0 ? 'btn-ink' : 'btn bg-ink/[0.07] text-ink hover:bg-ink/[0.13]'}>
                  {label}
                  <Icon size={16} strokeWidth={1.75} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};

export default DetailDialog;
