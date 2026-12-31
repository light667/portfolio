import React, { useRef } from 'react';
import { useInView } from 'framer-motion';

const Heading = ({ children, className = '' }) => {
  const ref = useRef(null);
  const on = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  return (
    <h2 ref={ref} data-on={on} className={`weigh ${className}`} style={{ fontSize: 'clamp(3rem, 9vw, 8rem)', lineHeight: 0.95, letterSpacing: '-0.045em' }}>
      {children}
    </h2>
  );
};

export default Heading;
