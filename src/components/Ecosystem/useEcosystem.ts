import { usePluginData } from '@docusaurus/useGlobalData';
import { isEcosystemData, type EcosystemData } from '@site/src/data/ecosystem';

/**
 * This language build's products as the `ecosystem-pages` plugin handed them over: the card fields of every product
 * the site shows, in this build's language, and the day the roster was checked.
 */
export function useEcosystem(): EcosystemData {
  const data = usePluginData('ecosystem-pages');
  if (!isEcosystemData(data)) throw new Error('useEcosystem: the ecosystem-pages plugin handed over no product cards.');
  return data;
}
