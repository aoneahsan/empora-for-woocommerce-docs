import type { ReactNode } from 'react';
import Copyright from '@theme-original/Footer/Copyright';
import type { Props } from '@theme/Footer/Copyright';
import FooterLanguage from '@site/src/components/Language/FooterLanguage';

/** The footer's last line, opened by the named language button (the same list as the header globe). */
export default function CopyrightWrapper(props: Props): ReactNode {
  return (
    <>
      <FooterLanguage />
      <Copyright {...props} />
    </>
  );
}
