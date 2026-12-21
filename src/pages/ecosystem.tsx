import { useState, type ReactNode } from 'react';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import useIsBrowser from '@docusaurus/useIsBrowser';
import { useHistory, useLocation } from '@docusaurus/router';
import { translate } from '@docusaurus/Translate';
import {
  EcosystemCard,
  PlatformTags,
  ProductDetails,
  ProductLogo,
  VisitProduct,
} from '@site/src/components/Ecosystem/Card';
import { OWNER_SITE_ID, type ProductCard } from '@site/src/data/ecosystem';
import { useEcosystem } from '@site/src/components/Ecosystem/useEcosystem';
import { OWNER } from '@site/src/data/about-developer';
import styles from '@site/src/components/Ecosystem/styles.module.css';

const VIEWS = ['grid', 'list', 'table'] as const;
type View = (typeof VIEWS)[number];

const PAGE_TITLE = translate({ id: 'ecosystem.pageTitle', message: 'Products from Zaions' });
const PAGE_INTRO = translate({
  id: 'ecosystem.pageIntro',
  message:
    'Empora is one of the products Ahsan Mahmood builds at Zaions. Here are the others, with a line on each for whoever sets up or looks after a shop’s site, and a page on what each one does.',
});
const PAGE_DESCRIPTION = translate({
  id: 'ecosystem.pageDescription',
  message:
    'Empora is one of the products Ahsan Mahmood builds at Zaions. Here are the others, each with a line for whoever runs a shop’s site and a page on what it does.',
});

function viewLabel(view: View): string {
  if (view === 'list') return translate({ id: 'ecosystem.views.list', message: 'List' });
  if (view === 'table') return translate({ id: 'ecosystem.views.table', message: 'Table' });
  return translate({ id: 'ecosystem.views.grid', message: 'Grid' });
}

function itemListLd(products: readonly ProductCard[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: PAGE_TITLE,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': product.id === OWNER_SITE_ID ? 'WebSite' : 'SoftwareApplication',
        name: product.name,
        url: product.url,
        description: product.card,
        [product.id === OWNER_SITE_ID ? 'about' : 'creator']: { '@type': 'Person', name: OWNER.name, url: OWNER.url },
      },
    })),
  };
}

function Grid({ products }: { products: readonly ProductCard[] }): ReactNode {
  return (
    <ul className={styles.grid}>
      {products.map((product) => (
        <li key={product.id}>
          <EcosystemCard product={product} level={2} />
        </li>
      ))}
    </ul>
  );
}

function Rows({ products }: { products: readonly ProductCard[] }): ReactNode {
  return (
    <ul className={styles.rows}>
      {products.map((product) => (
        <li key={product.id} className={styles.row}>
          <ProductLogo product={product} />
          <div>
            <h2 className={styles.name}>{product.name}</h2>
            <p className={styles.line}>{product.card}</p>
          </div>
          <PlatformTags product={product} />
          <div className={styles.actions}>
            <VisitProduct product={product} />
            <ProductDetails product={product} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Table({ products }: { products: readonly ProductCard[] }): ReactNode {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className="sr-only">
          {translate({
            id: 'ecosystem.table.caption',
            message: 'Products from Zaions: what each does, where it runs, and its links',
          })}
        </caption>
        <thead>
          <tr>
            <th scope="col">{translate({ id: 'ecosystem.table.product', message: 'Product' })}</th>
            <th scope="col">{translate({ id: 'ecosystem.table.does', message: 'What it does' })}</th>
            <th scope="col">{translate({ id: 'ecosystem.table.platforms', message: 'Platforms' })}</th>
            <th scope="col">{translate({ id: 'ecosystem.table.links', message: 'Links' })}</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <th scope="row">
                <span className={styles.rowName}>
                  <ProductLogo product={product} size="sm" />
                  {product.name}
                </span>
              </th>
              <td>{product.card}</td>
              <td>
                <PlatformTags product={product} />
              </td>
              <td>
                <span className={styles.actions}>
                  <VisitProduct product={product} outline />
                  <ProductDetails product={product} />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** `/ecosystem`: every other Zaions product as a grid, a list or a table; the view lives in `?view=`. */
export default function EcosystemPage(): ReactNode {
  const products = useEcosystem().cards;
  const browser = useIsBrowser();
  const location = useLocation();
  const history = useHistory();
  const [said, setSaid] = useState('');
  const asked = new URLSearchParams(location.search).get('view');
  const view: View = browser && (asked === 'list' || asked === 'table') ? asked : 'grid';

  const choose = (next: View) => {
    const search = next === 'grid' ? '' : `?view=${next}`;
    history.replace({ pathname: location.pathname, search, hash: location.hash });
    setSaid(
      translate(
        { id: 'ecosystem.views.announce', message: '{view} view, {count} products.' },
        { view: viewLabel(next), count: products.length }
      )
    );
  };

  return (
    <Layout title={PAGE_TITLE} description={PAGE_DESCRIPTION}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(itemListLd(products))}</script>
      </Head>
      <main className="container margin-vert--xl">
        <header className={styles.pageHead}>
          <h1>{PAGE_TITLE}</h1>
          <p>{PAGE_INTRO}</p>
        </header>
        <div className={styles.toolbar}>
          <fieldset className={styles.views}>
            <legend className="sr-only">
              {translate({ id: 'ecosystem.views.label', message: 'View' })}
            </legend>
            {VIEWS.map((option) => (
              <label key={option} className={styles.chip}>
                <input
                  type="radio"
                  name="ecosystem-view"
                  value={option}
                  checked={view === option}
                  onChange={() => choose(option)}
                />
                {viewLabel(option)}
              </label>
            ))}
          </fieldset>
          <p className={styles.count}>
            {translate(
              { id: 'ecosystem.count', message: '{count} products, the main ones first.' },
              { count: products.length }
            )}
          </p>
        </div>
        {view === 'list' ? (
          <Rows products={products} />
        ) : view === 'table' ? (
          <Table products={products} />
        ) : (
          <Grid products={products} />
        )}
        <p role="status" aria-live="polite" className="sr-only">
          {said}
        </p>
      </main>
    </Layout>
  );
}
