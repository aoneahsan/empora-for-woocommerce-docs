import type { ReactNode } from 'react';
import Footer from '@theme-original/Footer';
import EcosystemShowcase from '@site/src/components/Ecosystem/Showcase';

/** The theme's footer, with "More from Zaions" before it on every page (the product site's band). */
export default function FooterWrapper(): ReactNode {
  return (
    <>
      <EcosystemShowcase />
      <Footer />
    </>
  );
}
