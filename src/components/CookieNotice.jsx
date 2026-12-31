import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const KEY = 'cookie-consent';

const CookieNotice = () => {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let consent = null;
    try {
      consent = localStorage.getItem(KEY);
    } catch {
      /* storage unavailable */
    }
    if (consent) return undefined;
    // Analytics stay off until the visitor accepts, so the notice can wait for the first scroll.
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 1.5) return;
      setVisible(true);
      window.removeEventListener('scroll', onScroll);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const save = (value) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* storage unavailable */
    }
    if (value === 'accepted') window.__initAnalytics?.();
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 12, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-[60] p-4"
          role="dialog"
          aria-live="polite"
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-panel bg-night-raised p-4 text-mist shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:flex-row sm:items-center">
            <div className="flex flex-1 items-start gap-3">
              <p className="text-[15px] leading-snug text-mist-dim">
                {t('cookie.message')}{' '}
                <Link to="/privacy" className="font-medium text-mist underline-offset-2 hover:underline">
                  {t('cookie.privacy_link')}
                </Link>
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => save('declined')} className="btn !h-10 flex-1 bg-night text-mist hover:bg-night-card sm:flex-none">
                {t('cookie.decline')}
              </button>
              <button type="button" onClick={() => save('accepted')} className="btn-light !h-10 flex-1 sm:flex-none">
                {t('cookie.accept')}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieNotice;
