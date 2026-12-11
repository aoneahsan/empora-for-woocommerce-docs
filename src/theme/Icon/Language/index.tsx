import type { ReactNode } from 'react';
import type { Props } from '@theme/Icon/Language';

/**
 * The language globe, in place of the theme's translate glyph: the same globe the web app's header and footer
 * draw, so the language control looks the same on every Empora surface.
 */
export default function IconLanguage({ width = 20, height = 20, ...props }: Props): ReactNode {
  return (
    <svg
      viewBox="0 0 24 24"
      width={width}
      height={height}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}
