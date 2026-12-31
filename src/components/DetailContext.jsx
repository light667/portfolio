import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import DetailDialog from './DetailDialog';
import { prefersReducedMotion } from '../lib/corpus';

const DetailContext = createContext(() => {});
export const useDetail = () => useContext(DetailContext);

const NAME = 'detail';

// Opens the detail window. Where the browser supports view transitions, the tile that was
// clicked grows into the window and shrinks back into place on close.
export const DetailProvider = ({ children }) => {
  const [detail, setDetail] = useState(null);
  const origin = useRef(null);

  const change = useCallback((next, before, after) => {
    if (!document.startViewTransition || prefersReducedMotion()) {
      flushSync(() => setDetail(next));
      return;
    }
    before?.();
    const transition = document.startViewTransition(() => {
      flushSync(() => setDetail(next));
      after?.();
    });
    // A quick second click skips the running transition: only clean up the tile it belonged to.
    const element = origin.current;
    transition.ready.catch(() => {});
    transition.finished.finally(() => {
      if (element) element.style.viewTransitionName = '';
    });
  }, []);

  const open = useCallback(
    (next, element = null) => {
      origin.current = element;
      change(
        next,
        () => element && (element.style.viewTransitionName = NAME),
        () => element && (element.style.viewTransitionName = '')
      );
    },
    [change]
  );

  const close = useCallback(() => {
    const el = origin.current;
    change(null, null, () => el && (el.style.viewTransitionName = NAME));
  }, [change]);

  return (
    <DetailContext.Provider value={open}>
      {children}
      {detail && <DetailDialog key={`${detail.type}-${detail.id}`} detail={detail} onClose={close} transitionName={NAME} />}
    </DetailContext.Provider>
  );
};
