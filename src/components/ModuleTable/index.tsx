import React, { useMemo, useState } from 'react';
import Translate, { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { usePluginData } from '@docusaurus/useGlobalData';
import data from '@site/src/data/modules.json';
import { isLocaleData } from '@site/src/data/locales';
import styles from './styles.module.css';

/**
 * The module reference, rendered entirely from src/data/modules.json.
 *
 * Nothing here is hand-written per module: the table cannot disagree with the
 * data file, and the data file is generated from the plugin's own module
 * manifest and plan catalog. Editing this component cannot change what the
 * catalogue says a module is or which plan it belongs to.
 *
 * Module titles come in the build's language from the `locale-data` plugin. Category names are translated here; in
 * the English build each one must equal the data file's, or the page fails to build rather than drift.
 */

type Module = (typeof data.modules)[number];

/** Plan names are the names on the licence and the invoice: never translated. */
const PLAN_LABEL: Record<string, string> = {
  free: 'Free',
  starter: 'Starter',
  professional: 'Professional',
  business: 'Business',
  enterprise: 'Enterprise',
};

const PLAN_ORDER = ['free', 'starter', 'professional', 'business', 'enterprise'];

const modules: readonly Module[] = data.modules;
const categories: Record<string, string> = data.categories;

/** Each category's name in the build's language. One literal call per id, so the translation files can find it. */
const CATEGORY_NAME: Record<string, () => string> = {
  discovery: () => translate({ id: 'modules.category.discovery', message: 'Storefront & Discovery' }),
  pricing: () => translate({ id: 'modules.category.pricing', message: 'Pricing & Promotions' }),
  checkout: () => translate({ id: 'modules.category.checkout', message: 'Cart, Checkout & Orders' }),
  catalog: () => translate({ id: 'modules.category.catalog', message: 'Product Configuration' }),
  shipping: () => translate({ id: 'modules.category.shipping', message: 'Shipping & Fulfilment' }),
  marketing: () => translate({ id: 'modules.category.marketing', message: 'Marketing & Loyalty' }),
  ops: () => translate({ id: 'modules.category.ops', message: 'Inventory & Operations' }),
  integrations: () => translate({ id: 'modules.category.integrations', message: 'Integrations & Payments' }),
};

/** The category names, checked against the data file: an unknown id, or an English name that drifted, stops the build. */
function useCategoryNames(english: boolean): Record<string, string> {
  return useMemo(() => {
    const names: Record<string, string> = {};
    for (const [id, source] of Object.entries(categories)) {
      const name = CATEGORY_NAME[id];
      if (!name) throw new Error(`ModuleTable: the data file has a category "${id}" this table cannot name.`);
      names[id] = name();
      if (english && names[id] !== source) {
        throw new Error(`ModuleTable: category "${id}" reads "${names[id]}" here but "${source}" in the data file.`);
      }
    }
    return names;
  }, [english]);
}

export function ModuleCount(): string {
  return String(modules.length);
}

export function AvailableCount(): string {
  return String(modules.filter((m) => m.available).length);
}

export default function ModuleTable(): React.JSX.Element {
  const {
    i18n: { currentLocale, defaultLocale },
  } = useDocusaurusContext();
  const localeData = usePluginData('locale-data');
  if (!isLocaleData(localeData)) throw new Error('ModuleTable: the locale-data plugin handed over no module titles.');
  const { moduleTitles } = localeData;
  const categoryNames = useCategoryNames(currentLocale === defaultLocale);
  const [query, setQuery] = useState('');
  const [plan, setPlan] = useState('all');
  const [category, setCategory] = useState('all');

  const rows = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(currentLocale);
    return modules.filter((m) => {
      if (plan !== 'all' && PLAN_ORDER.indexOf(m.plan) > PLAN_ORDER.indexOf(plan)) return false;
      if (category !== 'all' && m.category !== category) return false;
      if (!q) return true;
      // The reader may type the module's name in this language or in English, its key, or its category.
      return [moduleTitles[m.key] ?? m.title, m.title, m.key, categoryNames[m.category] ?? '']
        .some((text) => text.toLocaleLowerCase(currentLocale).includes(q));
    });
  }, [query, plan, category, currentLocale, moduleTitles, categoryNames]);

  const grouped = useMemo(() => {
    const out = new Map<string, Module[]>();
    for (const m of rows) {
      const list = out.get(m.category) ?? [];
      list.push(m);
      out.set(m.category, list);
    }
    return [...out.entries()].toSorted((a, b) =>
      (categoryNames[a[0]] ?? '').localeCompare(categoryNames[b[0]] ?? '', currentLocale),
    );
  }, [rows, categoryNames, currentLocale]);

  return (
    <div>
      <div className={styles.controls}>
        <input
          type="search"
          className={styles.search}
          placeholder={translate({ id: 'modules.search.placeholder', message: 'Search modules…' })}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={translate({ id: 'modules.search.label', message: 'Search modules by name' })}
        />
        <label className={styles.field}>
          <span className={styles.label}>
            <Translate id="modules.filter.plan.label">Included in</Translate>
          </span>
          <select
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            aria-label={translate({ id: 'modules.filter.plan.aria', message: 'Filter by plan' })}
          >
            <option value="all">{translate({ id: 'modules.filter.plan.any', message: 'Any plan' })}</option>
            {PLAN_ORDER.map((p) => (
              <option key={p} value={p}>
                {translate(
                  {
                    id: 'modules.filter.plan.andBelow',
                    message: '{plan} and below',
                    description: 'A plan filter option; {plan} is a plan name (Free, Starter…), never translated',
                  },
                  { plan: PLAN_LABEL[p] },
                )}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>
            <Translate id="modules.filter.category.label">Category</Translate>
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label={translate({ id: 'modules.filter.category.aria', message: 'Filter by category' })}
          >
            <option value="all">
              {translate({ id: 'modules.filter.category.all', message: 'All categories' })}
            </option>
            {Object.keys(categories).map((id) => (
              <option key={id} value={id}>
                {categoryNames[id]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className={styles.count}>
        <Translate
          id="modules.count"
          description="{shown} is a bold number; {total} is the number of modules in the catalogue"
          values={{ shown: <strong>{rows.length}</strong>, total: modules.length }}
        >
          {'Showing {shown} of {total} modules.'}
        </Translate>
      </p>

      {grouped.length === 0 && (
        <p>
          <Translate id="modules.empty">No modules match that search.</Translate>
        </p>
      )}

      {grouped.map(([catId, list]) => (
        <section key={catId}>
          <h3 id={catId}>{categoryNames[catId]}</h3>
          {/* Focusable so a keyboard can scroll it when it is wider than the screen. */}
          <div className={styles.tableScroll} role="region" aria-labelledby={catId} tabIndex={0}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>
                    <Translate id="modules.table.module">Module</Translate>
                  </th>
                  <th>
                    <Translate id="modules.table.lowestPlan">Lowest plan</Translate>
                  </th>
                  <th>
                    <Translate id="modules.table.status">Status</Translate>
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((m) => (
                  <tr key={m.key}>
                    <td>
                      <strong>{moduleTitles[m.key] ?? m.title}</strong>
                      <br />
                      <code className={styles.key}>{m.key}</code>
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${m.tier === 'free' ? styles.free : styles.paid}`}
                      >
                        {PLAN_LABEL[m.plan]}
                      </span>
                    </td>
                    <td>
                      {m.available ? (
                        translate({ id: 'modules.status.available', message: 'Available' })
                      ) : (
                        <span className={styles.pending}>
                          <Translate id="modules.status.notInRelease">Not in 1.0</Translate>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
