import { useEffect, useId, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import { translate } from '@docusaurus/Translate';
import IconLanguage from '@theme/Icon/Language';
import { useLanguageLinks } from './useLanguageLinks';
import styles from './styles.module.css';

/**
 * The named language button that opens the footer's last line: the globe, the current language in its own script
 * and a chevron. It opens the same list as the header globe (`useLanguageLinks`), upward, since it sits at the
 * bottom of the page. Escape or a click outside closes it and Escape returns focus to the button. Every entry is a
 * plain link, because each language is its own build.
 */
export default function FooterLanguage(): ReactNode {
  const links = useLanguageLinks();
  const current = links.find((link) => link.current);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const closeWhenFocusLeaves = (event: FocusEvent<HTMLDivElement>) => {
    if (!(event.relatedTarget instanceof Node) || !rootRef.current?.contains(event.relatedTarget)) setOpen(false);
  };

  return (
    <div className={styles.footerLanguage} ref={rootRef} onBlur={closeWhenFocusLeaves}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
      >
        <IconLanguage width={16} height={16} />
        <span className="sr-only">
          {translate({
            id: 'languageSwitch.footer.prefix',
            message: 'Language:',
            description: 'Read aloud before the current language on the footer language button',
          })}{' '}
        </span>
        <span lang={current?.lang} dir={current?.dir}>
          {current?.name}
        </span>
        <svg
          className={open ? `${styles.chevron} ${styles.chevronOpen}` : styles.chevron}
          viewBox="0 0 24 24"
          width={16}
          height={16}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <ul id={listId} className={styles.list} hidden={!open}>
        {links.map((link) => (
          <li key={link.locale}>
            <a
              className={styles.item}
              href={link.href}
              hrefLang={link.lang}
              aria-current={link.current ? 'true' : undefined}
            >
              <span lang={link.lang} dir={link.dir}>
                {link.name}
              </span>
              {link.current ? (
                <svg
                  className={styles.check}
                  viewBox="0 0 24 24"
                  width={16}
                  height={16}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
