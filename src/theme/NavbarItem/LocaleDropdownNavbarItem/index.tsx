import type { ReactNode } from 'react';
import { translate } from '@docusaurus/Translate';
import DropdownNavbarItem from '@theme/NavbarItem/DropdownNavbarItem';
import IconLanguage from '@theme/Icon/Language';
import type { Props } from '@theme/NavbarItem/LocaleDropdownNavbarItem';
import { useLanguageLinks } from '@site/src/components/Language/useLanguageLinks';
import styles from './styles.module.css';

/**
 * The header's language globe: one globe on the desktop bar, named for screen readers ("Language: Español"), and a
 * "Languages" group in the phone menu. It lists the same languages, the same way, as the footer's named button
 * (`useLanguageLinks`). Each language is its own build, so `pathname://` makes every entry a full page load.
 */
export default function LocaleDropdownNavbarItem({
  mobile,
  dropdownItemsBefore,
  dropdownItemsAfter,
  queryString,
  ...props
}: Props): ReactNode {
  const links = useLanguageLinks(queryString);
  const current = links.find((link) => link.current);
  const activeClass = mobile ? 'menu__link--active' : 'dropdown__link--active';

  const items = [
    ...dropdownItemsBefore,
    ...links.map((link) => ({
      label: link.name,
      lang: link.lang,
      dir: link.dir,
      to: `pathname://${link.href}`,
      target: '_self',
      autoAddBaseUrl: false,
      'aria-current': link.current ? ('true' as const) : undefined,
      className: link.current ? activeClass : '',
    })),
    ...dropdownItemsAfter,
  ];

  const label = mobile ? (
    <>
      <IconLanguage className={styles.globeMobile} />
      {translate({
        id: 'theme.navbar.mobileLanguageDropdown.label',
        message: 'Languages',
        description: 'The label for the mobile language switcher dropdown',
      })}
    </>
  ) : (
    <>
      <IconLanguage className={styles.globe} />
      <span className="sr-only">
        {translate(
          {
            id: 'languageSwitch.header.label',
            message: 'Language: {language}',
            description: 'The header globe, read aloud: the word "Language" and the current language in its own script',
          },
          { language: current?.name ?? '' },
        )}
      </span>
    </>
  );

  return <DropdownNavbarItem {...props} mobile={mobile} label={label} items={items} />;
}
