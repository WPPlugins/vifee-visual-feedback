// GENERATED FILE — DO NOT EDIT.
// Synced from the vifee widget repository (src/shared/markdown/serialize.ts) by scripts/sync-wp-plugin.mjs.
// Edit it there and re-run "npm run release:wp"; edits made here are overwritten.

const TEXT_NODE = 3;
// The editor puts a no-break space after a mention chip; stored text keeps a plain one.
const NBSP = /\u00a0/g;
const ELEMENT_NODE = 1;
const BLOCK_TAGS = new Set(['P', 'DIV', 'LI', 'PRE']);

function isHttpHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function serializeChildren(parent: Node): string {
  let out = '';
  for (const child of Array.from(parent.childNodes)) {
    out += serializeInline(child);
  }
  return out;
}

// Bold pressed on a collapsed caret leaves an empty element; markers around nothing would show as literal asterisks.
function wrap(marker: string, inner: string): string {
  return inner.trim() === '' ? inner : marker + inner + marker;
}

function serializeInline(node: Node): string {
  if (node.nodeType === TEXT_NODE) {
    return (node.nodeValue ?? '').replace(NBSP, ' ');
  }
  if (node.nodeType !== ELEMENT_NODE) {
    return '';
  }
  const el = node as HTMLElement;
  switch (el.tagName) {
    case 'BR':
      return '\n';
    case 'STRONG':
    case 'B':
      return wrap('**', serializeChildren(el));
    case 'EM':
    case 'I':
      return wrap('*', serializeChildren(el));
    case 'CODE':
      return wrap('`', serializeChildren(el));
    case 'A': {
      const inner = serializeChildren(el);
      const href = el.getAttribute('href');
      if (href && isHttpHref(href)) {
        return `[${inner}](${href})`;
      }
      return inner;
    }
    case 'SPAN': {
      const id = el.dataset.mentionId ?? '';
      const label = (el.textContent ?? '').replace(/^@/, '').replace(/[[\]\n]/g, '');
      return /^[A-Za-z0-9-]{1,64}$/.test(id) && label.trim() !== '' ? `@[${label}](mention:${id})` : serializeChildren(el);
    }
    default:
      return serializeChildren(el);
  }
}

export function serializeMarkdown(root: HTMLElement): string {
  const blocks: string[] = [];
  let para: string[] = [];

  const flushPara = (): void => {
    const text = para.join('').trim();
    if (text !== '') {
      blocks.push(text);
    }
    para = [];
  };

  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === TEXT_NODE) {
      para.push((node.nodeValue ?? '').replace(NBSP, ' '));
      continue;
    }
    if (node.nodeType !== ELEMENT_NODE) {
      continue;
    }
    const el = node as HTMLElement;
    if (el.tagName === 'UL' || el.tagName === 'OL') {
      flushPara();
      const items: string[] = [];
      for (const li of Array.from(el.children)) {
        if (li.tagName !== 'LI') {
          continue;
        }
        const item = serializeChildren(li).trim();
        if (item === '') {
          continue;
        }
        items.push(el.tagName === 'UL' ? `- ${item}` : `${items.length + 1}. ${item}`);
      }
      if (items.length > 0) {
        blocks.push(items.join('\n'));
      }
      continue;
    }
    if (BLOCK_TAGS.has(el.tagName)) {
      flushPara();
      const text = serializeChildren(el).trim();
      if (text !== '') {
        blocks.push(text);
      }
      continue;
    }
    para.push(serializeInline(el));
  }
  flushPara();

  return blocks.join('\n\n');
}
