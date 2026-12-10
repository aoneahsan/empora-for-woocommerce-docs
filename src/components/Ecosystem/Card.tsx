import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import { productLogo, productPath, type EcosystemProduct } from '@site/src/data/ecosystem';
import styles from './styles.module.css';

/**
 * One product from the Zaions roster, as the band and `/ecosystem` draw it on the docs site: logo, name,
 * Empora's one line, where it runs, and the Visit and Details actions. Visit leaves for one of our own
 * products, so it is followed, opens a new tab and says so to a screen reader.
 */

/** The new-tab glyph and the words a screen reader hears in its place. */
export function NewTab(): ReactNode {
  return (
    <>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M7 17 17 7M7 7h10v10" />
      </svg>
      <span className="sr-only">
        {translate({ id: 'ui.link.opensInNewTab', message: '(opens in a new tab)' })}
      </span>
    </>
  );
}

/** The product's own logo. Decorative: the name sits beside it. */
export function ProductLogo({
  product,
  size = 'md',
  eager = false,
}: {
  product: EcosystemProduct;
  size?: 'sm' | 'md' | 'lg';
  eager?: boolean;
}): ReactNode {
  const px = size === 'lg' ? 72 : size === 'sm' ? 28 : 40;
  return (
    <img
      className={styles[`logo-${size}`]}
      src={productLogo(product.id)}
      alt=""
      width={px}
      height={px}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

/** Where it runs, as small tags. */
export function PlatformTags({ product }: { product: EcosystemProduct }): ReactNode {
  return (
    <ul
      className={styles.tags}
      aria-label={translate({ id: 'ecosystem.platforms', message: 'Platforms' })}
    >
      {product.platforms.map((platform) => (
        <li key={platform} className={styles.tag}>
          {platform}
        </li>
      ))}
    </ul>
  );
}

/** "Visit {Product}": the product's own site, in a new tab. */
export function VisitProduct({
  product,
  outline = false,
}: {
  product: EcosystemProduct;
  outline?: boolean;
}): ReactNode {
  return (
    <Link href={product.url} className={outline ? styles.visitOutline : styles.visit}>
      {translate(
        { id: 'promotions.visit', message: 'Visit {name}' },
        { name: product.name }
      )}
      <NewTab />
    </Link>
  );
}

/** "Details": the docs site's own page about the product; its accessible name carries the product. */
export function ProductDetails({ product }: { product: EcosystemProduct }): ReactNode {
  return (
    <Link
      to={productPath(product.id)}
      className={styles.details}
      aria-label={translate(
        { id: 'ecosystem.detailsLabel', message: 'Details: {name}' },
        { name: product.name }
      )}
    >
      {translate({ id: 'ecosystem.details', message: 'Details' })}
    </Link>
  );
}

/** The card. `level` follows the page: h3 in the band, h2 on `/ecosystem`. */
export function EcosystemCard({
  product,
  level = 3,
  eager = false,
}: {
  product: EcosystemProduct;
  level?: 2 | 3;
  eager?: boolean;
}): ReactNode {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <article className={styles.card}>
      <div className={styles.cardHead}>
        <ProductLogo product={product} eager={eager} />
        <Heading className={styles.name}>{product.name}</Heading>
      </div>
      <p className={styles.line}>{product.card}</p>
      <PlatformTags product={product} />
      <div className={styles.actions}>
        <VisitProduct product={product} />
        <ProductDetails product={product} />
      </div>
    </article>
  );
}
