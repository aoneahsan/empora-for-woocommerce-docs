import React from 'react';
import { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { usePluralForm } from '@docusaurus/theme-common';
import data from '@site/src/data/plans.json';
import { localeOf } from '@site/src/data/locales';
import styles from './styles.module.css';

/**
 * The plan ladder, rendered entirely from src/data/plans.json, which is
 * generated from the product's own plan catalog. Prices, site counts, module
 * counts and limits are never typed by hand into this file. Amounts are written
 * by `Intl` in the reader's language; plan names are the names on the licence
 * and never translated.
 */

type Plan = {
  id: string;
  name: string;
  priceCents: number;
  currency: string;
  maxSites: number;
  moduleCount: number;
  limits: Record<string, number>;
};

const plans = data.plans as Plan[];

/** Each limit's row label, one literal call per key so the translation files can find it. */
function limitLabel(key: string): string {
  if (key === 'maxProducts') return translate({ id: 'plans.limit.products', message: 'Products' });
  if (key === 'maxOrders') return translate({ id: 'plans.limit.orders', message: 'Orders' });
  if (key === 'maxCustomers') return translate({ id: 'plans.limit.customers', message: 'Customers' });
  return key;
}

/** "$19/month" in English; the amount in the reader's own currency style elsewhere. A zero price reads "Free". */
function money(cents: number, currency: string, format: string): string {
  if (cents === 0) {
    return translate({ id: 'plans.price.free', message: 'Free', description: 'The price cell of a plan that costs nothing' });
  }
  const amount = cents / 100;
  const price = new Intl.NumberFormat(format, {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
  return translate({ id: 'plans.price.perMonth', message: '{price}/month' }, { price });
}

export default function PlanTable(): React.JSX.Element {
  const {
    i18n: { currentLocale },
  } = useDocusaurusContext();
  const { selectMessage } = usePluralForm();
  // English keeps the US style the table has always used ($19, 1,000); every other language writes its own.
  const format = currentLocale === 'en' ? 'en-US' : `${localeOf(currentLocale).format}-u-nu-latn`;
  const limitKeys = Object.keys(plans[0].limits);

  const limit = (value: number): string => {
    if (value === -1) return translate({ id: 'plans.limit.unlimited', message: 'Unlimited' });
    if (value === 0) return translate({ id: 'plans.limit.notIncluded', message: 'Not included' });
    return value.toLocaleString(format);
  };

  const sites = (value: number): string => {
    if (value === -1) return translate({ id: 'plans.sites.unlimited', message: 'Unlimited sites' });
    return selectMessage(
      value,
      translate(
        {
          id: 'plans.sites.count',
          message: '1 site|{count} sites',
          description: 'Plural forms joined by |, in the order of the language’s plural categories; {count} is a number',
        },
        { count: value.toLocaleString(format) },
      ),
    );
  };

  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{translate({ id: 'plans.table.plan', message: 'Plan' })}</th>
            {plans.map((p) => (
              <th key={p.id} scope="col">
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">{translate({ id: 'plans.table.price', message: 'Price' })}</th>
            {plans.map((p) => (
              <td key={p.id}>
                <strong>{money(p.priceCents, p.currency, format)}</strong>
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">{translate({ id: 'plans.table.modules', message: 'Modules included' })}</th>
            {plans.map((p) => (
              <td key={p.id}>{p.moduleCount.toLocaleString(format)}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">{translate({ id: 'plans.table.sites', message: 'Sites' })}</th>
            {plans.map((p) => (
              <td key={p.id}>{sites(p.maxSites)}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">{translate({ id: 'plans.table.importExport', message: 'Import/Export' })}</th>
            {plans.map((p) => (
              <td key={p.id}>
                {p.id === 'free'
                  ? translate({ id: 'plans.importExport.core', message: 'Core fields' })
                  : translate({ id: 'plans.importExport.every', message: 'Every field' })}
              </td>
            ))}
          </tr>
          {limitKeys.map((k) => (
            <tr key={k}>
              <th scope="row">{limitLabel(k)}</th>
              {plans.map((p) => (
                <td key={p.id}>{limit(p.limits[k])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
