import type { ReactNode } from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import { translate } from '@docusaurus/Translate';
import { hostOf, OWNER_SITE_ID, productPath, type EcosystemProduct } from '@site/src/data/ecosystem';
import { longDate } from '@site/src/data/locales';
import { OWNER, ZAIONS } from '@site/src/data/about-developer';
import { NewTab, PlatformTags, ProductLogo, VisitProduct } from './Card';
import { useEcosystem } from './useEcosystem';
import styles from './styles.module.css';

/** The page's JSON-LD; `home` is this language's home address (`https://…/es/`), so every URL stays in the language. */
function structuredData(product: EcosystemProduct, home: string) {
  const url = `${home}${productPath(product.id).slice(1)}/`;
  // The owner's site is a website about him, not an application.
  const ownerSite = product.id === OWNER_SITE_ID;
  const listTitle = translate({ id: 'ecosystem.pageTitle', message: 'Products from Zaions' });
  return [
    {
      '@context': 'https://schema.org',
      '@type': ownerSite ? 'WebSite' : 'SoftwareApplication',
      name: product.name,
      url: product.url,
      description: product.description,
      ...(product.docs && !ownerSite ? { softwareHelp: { '@type': 'CreativeWork', url: product.docs } } : {}),
      [ownerSite ? 'about' : 'creator']: { '@type': 'Person', name: OWNER.name, url: OWNER.url },
      publisher: { '@type': 'Organization', name: ZAIONS.name, url: ZAIONS.url },
      mainEntityOfPage: url,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: translate({ id: 'ecosystem.breadcrumb.home', message: 'Home' }),
          item: home,
        },
        { '@type': 'ListItem', position: 2, name: listTitle, item: `${home}ecosystem/` },
        { '@type': 'ListItem', position: 3, name: product.name, item: url },
      ],
    },
  ];
}

/** `/ecosystem/<id>` on the docs site: Empora's write-up of one other Zaions product. */
export default function ProductPage({ product }: { product: EcosystemProduct }): ReactNode {
  const home = useBaseUrl('/', { absolute: true });
  const { checked, cards } = useEcosystem();
  // The next product in the roster's order, wrapping round: every product page is reached from another one.
  const at = cards.findIndex((card) => card.id === product.id);
  const next = cards.length > 1 ? cards[(at + 1) % cards.length] : undefined;
  const {
    i18n: { currentLocale },
  } = useDocusaurusContext();
  return (
    <Layout title={product.tabTitle ?? product.title} description={product.description}>
      <Head>
        {structuredData(product, home).map((node) => (
          <script key={node['@type']} type="application/ld+json">
            {JSON.stringify(node)}
          </script>
        ))}
      </Head>
      <main className="container margin-vert--xl">
        <nav
          className={styles.crumbs}
          aria-label={translate({ id: 'ecosystem.breadcrumb.label', message: 'Breadcrumb' })}
        >
          <ol>
            <li>
              <Link to="/">{translate({ id: 'ecosystem.breadcrumb.home', message: 'Home' })}</Link>
            </li>
            <li>
              <Link to="/ecosystem">
                {translate({ id: 'ecosystem.pageTitle', message: 'Products from Zaions' })}
              </Link>
            </li>
            <li>
              <span aria-current="page">{product.name}</span>
            </li>
          </ol>
        </nav>
        <header className={styles.hero}>
          <ProductLogo product={product} size="lg" eager />
          <div className={styles.heroText}>
            <h1>{product.title}</h1>
            <p className={styles.intro}>{product.intro}</p>
            <PlatformTags product={product} />
            <div className={styles.actions}>
              <VisitProduct product={product} />
              {product.docs ? (
                <Link href={product.docs} className={styles.visitOutline}>
                  {translate(
                    { id: 'ecosystem.detail.docs', message: 'Read the {name} docs' },
                    { name: product.name }
                  )}
                  <NewTab />
                </Link>
              ) : null}
            </div>
          </div>
        </header>
        <div className={styles.body}>
          <div>
            {product.sections.map((section) => (
              <section key={section.heading} className={styles.qa}>
                <h2>{section.heading}</h2>
                <p>{section.body}</p>
              </section>
            ))}
          </div>
          <aside className={styles.facts} aria-labelledby="eco-facts-h">
            <h2 id="eco-facts-h">{translate({ id: 'ecosystem.detail.facts', message: 'The facts used' })}</h2>
            <ul>
              {product.facts.map((fact) => (
                <li key={fact.id}>{fact.text}</li>
              ))}
            </ul>
            <p className={styles.checked}>
              {translate(
                { id: 'ecosystem.detail.checked', message: 'Checked against {host} on {date}.' },
                { host: hostOf(product.url), date: longDate(product.checked ?? checked, currentLocale) }
              )}
            </p>
          </aside>
        </div>
        <p className={styles.pager}>
          <Link to="/ecosystem" className={styles.backlink}>
            <span aria-hidden="true">‹</span>
            {translate({ id: 'ecosystem.detail.back', message: 'All products from Zaions' })}
          </Link>
          {next ? (
            <Link to={productPath(next.id)} className={styles.backlink}>
              {translate({ id: 'ecosystem.detail.next', message: 'Next: {name}' }, { name: next.name })}
              <span aria-hidden="true">›</span>
            </Link>
          ) : null}
        </p>
      </main>
    </Layout>
  );
}
