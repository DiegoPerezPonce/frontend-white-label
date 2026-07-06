import mammoth from 'mammoth';
import type { DocxConversionResult } from './types';

const HEADING_STYLE_MAP = [
  "p[style-name='Heading 1'] => h1:fresh",
  "p[style-name='Heading 2'] => h2:fresh",
  "p[style-name='Heading 3'] => h3:fresh",
  "p[style-name='Heading 4'] => h4:fresh",
  "p[style-name='Título 1'] => h1:fresh",
  "p[style-name='Título 2'] => h2:fresh",
  "p[style-name='Título 3'] => h3:fresh",
  "p[style-name='Título 4'] => h4:fresh",
  "p[style-name='TOC Heading'] => p.toc-heading:fresh",
].join('\n');

const ALLOWED_TAGS = new Set([
  'article',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'ul',
  'ol',
  'li',
  'strong',
  'em',
  'a',
  'nav',
  'section',
  'blockquote',
  'br',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
]);

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function addHeadingIds(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const container = doc.body.firstElementChild;
  if (!container) {
    return html;
  }

  const usedIds = new Set<string>();

  container.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading) => {
    const text = heading.textContent?.trim() ?? '';
    if (!text) {
      return;
    }

    let id = slugify(text) || 'seccion';
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${slugify(text)}-${suffix}`;
      suffix += 1;
    }

    usedIds.add(id);
    heading.id = id;
  });

  return container.innerHTML;
}

function buildTocFromHeadings(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const headings = doc.body.firstElementChild?.querySelectorAll('h1, h2, h3, h4, h5, h6');

  if (!headings?.length) {
    return '';
  }

  const items: string[] = [];

  headings.forEach((heading) => {
    const level = Number(heading.tagName.slice(1));
    const text = heading.textContent?.trim();
    const id = heading.id;
    if (!text || !id) {
      return;
    }

    items.push(
      `<li class="docx-toc__item docx-toc__item--level-${level}"><a href="#${id}">${escapeHtml(text)}</a></li>`,
    );
  });

  if (!items.length) {
    return '';
  }

  return `<nav class="docx-toc" aria-label="Tabla de contenidos"><h2 class="docx-toc__title">Tabla de contenidos</h2><ol class="docx-toc__list">${items.join('')}</ol></nav>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanHtml(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const container = doc.body.firstElementChild;
  if (!container) {
    return '';
  }

  container.querySelectorAll('*').forEach((node) => {
    if (node.tagName.toLowerCase() === 'span' && node.attributes.length === 0) {
      node.replaceWith(...Array.from(node.childNodes));
      return;
    }

    if (!ALLOWED_TAGS.has(node.tagName.toLowerCase())) {
      node.replaceWith(...Array.from(node.childNodes));
      return;
    }

    Array.from(node.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const isAnchorHref = node.tagName.toLowerCase() === 'a' && name === 'href';
      const isHeadingId = /^h[1-6]$/.test(node.tagName.toLowerCase()) && name === 'id';
      if (!isAnchorHref && !isHeadingId) {
        node.removeAttribute(attr.name);
      }
    });

    if (node.tagName.toLowerCase() === 'a') {
      const href = node.getAttribute('href') ?? '';
      if (!href.startsWith('#')) {
        node.removeAttribute('href');
      }
    }
  });

  container.querySelectorAll('p').forEach((paragraph) => {
    if (!paragraph.textContent?.trim() && !paragraph.querySelector('img, br')) {
      paragraph.remove();
    }
  });

  return container.innerHTML.trim();
}

function wrapArticle(bodyHtml: string, tocHtml: string): string {
  const tocSection = tocHtml ? `<section class="docx-document__toc">${tocHtml}</section>` : '';
  return `<article class="docx-document">${tocSection}<section class="docx-document__body">${bodyHtml}</section></article>`;
}

export async function convertDocxToHtml(file: ArrayBuffer): Promise<DocxConversionResult> {
  const result = await mammoth.convertToHtml(
    { arrayBuffer: file },
    {
      styleMap: HEADING_STYLE_MAP,
      includeDefaultStyleMap: true,
    },
  );

  const withIds = addHeadingIds(result.value);
  const cleanedBody = cleanHtml(withIds);
  const tocHtml = buildTocFromHeadings(cleanedBody);
  const html = wrapArticle(cleanedBody, tocHtml);

  return {
    html,
    tocHtml,
    warnings: result.messages.map((message) => message.message),
  };
}
