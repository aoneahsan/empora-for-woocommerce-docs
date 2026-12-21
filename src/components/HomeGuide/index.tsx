import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';

import type { GuideLink, GuideSection } from '@site/src/data/home-guide';
import styles from '@site/src/pages/index.module.css';

/**
 * One long section of the front page: an `<h2>` with its anchor, its opening paragraphs, its parts as `<h3>`s with
 * their own anchors and a link to the page that says more, then any closing paragraph. It reuses the front page's
 * question layout, so the new sections read like the ones beside them.
 */
export function HomeGuideSection({
  section,
  links = [],
}: {
  readonly section: GuideSection;
  readonly links?: readonly GuideLink[];
}): ReactNode {
  return (
    <section aria-labelledby={section.id}>
      <h2 id={section.id}>{section.heading}</h2>
      {section.intro.map((text) => (
        <p key={text}>{text}</p>
      ))}
      {section.items.length > 0 && (
        <div className={styles.questions}>
          {section.items.map((item) => (
            <div key={item.id}>
              <h3 id={item.id}>{item.title}</h3>
              <p>{item.body}</p>
              {item.more && (
                <p>
                  <Link to={item.more.to}>{item.more.label}</Link>
                </p>
              )}
            </div>
          ))}
        </div>
      )}
      {section.outro.map((text) => (
        <p key={text}>{text}</p>
      ))}
      {links.length > 0 && (
        <ul className={styles.guides}>
          {links.map((link) => (
            <li key={link.to}>
              <Link to={link.to}>{link.label}</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
