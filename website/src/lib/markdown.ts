import { Marked } from 'marked';

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function parseMarkdown(raw: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const marked = new Marked();

  marked.use({
    renderer: {
      heading({ text, depth }) {
        const rawText = text.replace(/<[^>]*>/g, '').trim();
        const id = rawText
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-');
        if (depth === 2 || depth === 3) toc.push({ id, text: rawText, level: depth });
        return `<h${depth} id="${id}">${text}</h${depth}>`;
      },
      link({ href, title, text }) {
        if (!href) return text;
        const titleAttr = title ? ` title="${title}"` : '';
        const external = href.startsWith('http://') || href.startsWith('https://');
        const ext = external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${href}"${titleAttr}${ext}>${text}</a>`;
      },
      table({ header, rows }) {
        const parseInline = (tokens: unknown[]) =>
          (this as { parser: { parseInline: (tokens: unknown[]) => string } }).parser.parseInline(tokens);
        const cellHtml = (cell: { align?: string | null; tokens: unknown[] }, tag: string) => {
          const align = cell.align ? ` style="text-align:${cell.align}"` : '';
          return `<${tag}${align}>${parseInline(cell.tokens)}</${tag}>`;
        };
        const head = `<tr>${header.map((cell) => cellHtml(cell, 'th')).join('')}</tr>`;
        const body = rows.map((row) => `<tr>${row.map((cell) => cellHtml(cell, 'td')).join('')}</tr>`).join('');
        return `<div class="table-wrap"><table><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
      },
    },
  });

  const html = marked.parse(raw) as string;
  return { html, toc };
}

export const LIFELINE_SECTIONS = [
  'Where it sits',
  'The problem before',
  'The breakthrough',
  'How it reaches people',
  'What the evidence supports',
  'Common confusion',
  'Deepens',
  'Baton',
];
