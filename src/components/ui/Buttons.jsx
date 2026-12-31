import React from 'react';
import { Github, Linkedin } from 'lucide-react';
import { PROFILE } from '../../data/portfolio';

// GitHub and LinkedIn shortcuts of the navigation bar.
export const SocialLinks = () =>
  [
    { Icon: Github, href: PROFILE.github, label: 'GitHub' },
    { Icon: Linkedin, href: PROFILE.linkedin, label: 'LinkedIn' },
  ].map(({ Icon, href, label }) => (
    <a
      key={label}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] transition-colors duration-150 tint"
    >
      <Icon size={18} strokeWidth={1.75} />
    </a>
  ));
