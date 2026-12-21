/**
 * The FAQPage data of a page whose front matter says `faq: true`, read from the questions the page shows: every `##`
 * heading is a question (`###` on a page with no `##`, as older translations still are) and the paragraphs and lists up to the next heading are its answer. Nothing is typed twice, so
 * the data cannot say something a reader does not see. A component in an answer, such as the plan table, is left out.
 *
 * The script is the page's last element. JSON-LD is read from the body as well as the head.
 */

type Tree = { type?: unknown; tagName?: unknown; value?: unknown; children?: unknown };

const ANSWER_TAGS: ReadonlySet<unknown> = new Set(['p', 'ul', 'ol']);

function childrenOf(node: unknown): Tree[] {
  if (typeof node !== 'object' || node === null || !('children' in node) || !Array.isArray(node.children)) return [];
  return node.children.filter((child: unknown): child is Tree => typeof child === 'object' && child !== null);
}

function textOf(node: Tree): string {
  if (node.type === 'text') return String(node.value);
  return childrenOf(node).map(textOf).join('');
}

function wantsFaq(data: unknown): boolean {
  if (typeof data !== 'object' || data === null || !('frontMatter' in data)) return false;
  const { frontMatter } = data;
  return typeof frontMatter === 'object' && frontMatter !== null && 'faq' in frontMatter && frontMatter.faq === true;
}

/** The rehype plugin. A page that asks for the data and shows no answered question stops the build. */
export default function rehypeFaqData() {
  return (tree: Tree, file: { data: unknown; path: string }): void => {
    if (!wantsFaq(file.data) || !Array.isArray(tree.children)) return;
    const questions: { name: string; parts: string[] }[] = [];
    const level = childrenOf(tree).some((node) => node.tagName === 'h2') ? 'h2' : 'h3';
    const above = level === 'h2' ? /^h1$/ : /^h[12]$/;
    let open = false;
    for (const node of childrenOf(tree)) {
      if (node.type !== 'element') continue;
      const text = textOf(node).replace(/\s+/g, ' ').trim();
      if (node.tagName === level) {
        questions.push({ name: text, parts: [] });
        open = true;
      } else if (above.test(String(node.tagName))) {
        open = false;
      } else if (open && ANSWER_TAGS.has(node.tagName)) {
        questions.at(-1)?.parts.push(text);
      }
    }
    if (questions.length === 0 || questions.some(({ parts }) => parts.length === 0)) {
      throw new Error(`rehype-faq-data: ${file.path} says faq: true, but a question on it has no answer.`);
    }
    const data = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: questions.map(({ name, parts }) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text: parts.join(' ') },
      })),
    };
    tree.children.push({
      type: 'element',
      tagName: 'script',
      properties: { type: 'application/ld+json' },
      children: [{ type: 'text', value: JSON.stringify(data) }],
    });
  };
}
