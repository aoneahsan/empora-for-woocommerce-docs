import type { ReactNode } from 'react';
import { Prism } from 'prism-react-renderer';
import Content from '@theme-original/CodeBlock/Content';
import type { Props } from '@theme/CodeBlock/Content';
import prismIncludeLanguages from '@theme/prism-include-languages';

// The languages from docusaurus.config.ts, added here and not on every page (plugins/prism-with-code-blocks.ts).
prismIncludeLanguages(Prism);

export default function CodeBlockContent(props: Props): ReactNode {
  return <Content {...props} />;
}
