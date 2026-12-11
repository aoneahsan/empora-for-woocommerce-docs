import { translate } from '@docusaurus/Translate';
import moduleData from '@site/src/data/modules.json';
import type { Platform, PlatformId } from '@site/src/data/platforms';

/** The words a released surface is shown with on `/apps` and the home page, in the build's language. */
export type PlatformCopy = {
  /** Its name; in English it must equal `name` in platforms.ts, which the navbar and footer list. */
  name: string;
  title: string;
  text: string;
  cta: string;
};

/** One literal call per string, so the translation files can find every one. */
function copyOf(id: PlatformId): PlatformCopy {
  if (id === 'web') {
    return {
      name: translate({ id: 'platforms.web.name', message: 'Empora dashboard' }),
      title: translate({ id: 'platforms.web.title', message: 'Your Empora account' }),
      text: translate({
        id: 'platforms.web.text',
        message: 'Plans, licences and the modules you switch on for your WooCommerce store, in one dashboard.',
      }),
      cta: translate({ id: 'platforms.web.cta', message: 'Open Empora' }),
    };
  }
  return {
    name: translate({ id: 'platforms.docs.name', message: 'Documentation' }),
    title: translate({ id: 'platforms.docs.title', message: 'These docs' }),
    text: translate(
      {
        id: 'platforms.docs.text',
        message: 'Installation, a quick start, and a page for each of the {count} modules.',
        description: '{count} is the number of modules in the catalogue',
      },
      { count: moduleData.moduleCount },
    ),
    cta: translate({ id: 'platforms.docs.cta', message: 'Read the docs' }),
  };
}

/**
 * A surface's words. In the English build the name must be the one platforms.ts gives the navbar and footer, so a
 * renamed surface fails the build instead of showing two names.
 */
export function platformCopy(platform: Platform, english: boolean): PlatformCopy {
  const copy = copyOf(platform.id);
  if (english && copy.name !== platform.name) {
    throw new Error(`platformCopy: "${platform.id}" is "${copy.name}" here but "${platform.name}" in platforms.ts.`);
  }
  return copy;
}
