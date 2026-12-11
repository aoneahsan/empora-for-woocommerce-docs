import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';
import type { LocaleData } from '../src/data/locales';
import modulesData from '../src/data/modules.json';

/**
 * Per-language words the pages draw from data rather than from a translation file Docusaurus knows: the module titles
 * of the module table. English comes from `src/data/modules.json`; every other language from
 * `i18n/<locale>/module-titles.json`, generated from the web app's approved titles. A language build carries only its
 * own titles, and a module without one stops the build.
 */
export default function localeDataPlugin(context: LoadContext): Plugin {
  return {
    name: 'locale-data',
    async contentLoaded({ actions }) {
      const { currentLocale, defaultLocale } = context.i18n;
      let moduleTitles: Record<string, string> = Object.fromEntries(
        modulesData.modules.map((module) => [module.key, module.title]),
      );

      if (currentLocale !== defaultLocale) {
        const file = join(context.siteDir, 'i18n', currentLocale, 'module-titles.json');
        const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));
        const titles: Record<string, unknown> =
          typeof parsed === 'object' && parsed !== null && 'titles' in parsed && typeof parsed.titles === 'object' && parsed.titles !== null
            ? { ...parsed.titles }
            : {};
        const titleOf = (key: string): string => {
          const title = titles[key];
          return typeof title === 'string' ? title.trim() : '';
        };
        const missing = modulesData.modules.map((module) => module.key).filter((key) => titleOf(key) === '');
        const extra = Object.keys(titles).filter((key) => !modulesData.modules.some((module) => module.key === key));
        if (missing.length > 0 || extra.length > 0) {
          throw new Error(
            `locale-data: ${file}: no title for ${missing.join(', ') || 'none'}; unknown keys ${extra.join(', ') || 'none'}. Regenerate it.`,
          );
        }
        moduleTitles = Object.fromEntries(modulesData.modules.map((module) => [module.key, titleOf(module.key)]));
      }

      const data: LocaleData = { moduleTitles };
      actions.setGlobalData(data);
    },
  };
}
