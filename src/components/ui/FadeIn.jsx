import React from 'react';
import { motion } from 'framer-motion';

// The one entrance of the site: a short fade and rise.
const FadeIn = ({ as = 'div', children, delay = 0, y = 12, className = '', ...rest }) => {
  const Component = motion[as] ?? motion.div;
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </Component>
  );
};

export default FadeIn;
