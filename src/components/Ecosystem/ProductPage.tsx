import type { ReactNode } from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import { translate } from '@docusaurus/Translate';
import {
  ECOSYSTEM_CHECKED,
  hostOf,
  longDate,
  productPath,
  type EcosystemProduct,
} from '@site/src/data/ecosystem';
import { OWNER, ZAIONS } from '@site/src/data/about-developer';
import { NewTab, PlatformTags, ProductLogo, VisitProduct } from './Card';
import styles from './styles.module.css';

const SITE_URL = 'https://empora-docs.aoneahsan.com';

function structuredData(product: EcosystemProduct) {
  const url = `${SITE_URL}${productPath(product.id)}/`;
  const listTitle = translate({ id: 'ecosystem.pageTitle', message: 'Products from Zaions' });
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: product.name,
      url: product.url,
      description: product.description,
      ...(product.docs ? { softwareHelp: { '@type': 'CreativeWork', url: product.docs } } : {}),
      creator: { '@type': 'Person', name: OWNER.name, url: OWNER.url },
      publisher: { '@type': 'Organization', name: ZAIONS.name, url: ZAIONS.url },
      mainEntityOfPage: url,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: listTitle, item: `${SITE_URL}/ecosystem/` },
        { '@type': 'ListItem', position: 3, name: product.name, item: url },
      ],
    },
  ];
}

/** `/ecosystem/<id>` on the docs site: Empora's write-up of one other Zaions product. */
export default function ProductPage({ product }: { product: EcosystemProduct }): ReactNode {
  return (
    <Layout title={product.tabTitle ?? product.title} description={product.description}>
      <Head>
        {structuredData(product).map((node) => (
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
                { host: hostOf(product.url), date: longDate(ECOSYSTEM_CHECKED) }
              )}
            </p>
          </aside>
        </div>
        <p>
          <Link to="/ecosystem" className={styles.backlink}>
            <span aria-hidden="true">‹</span>
            {translate({ id: 'ecosystem.detail.back', message: 'All products from Zaions' })}
          </Link>
        </p>
      </main>
    </Layout>
  );
}
