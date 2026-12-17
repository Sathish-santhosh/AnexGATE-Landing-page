#!/usr/bin/env node
// Converts the crawled anexgate.com HTML dump into Next.js App Router pages.
//
//   node convert.mjs <dumpDir> <webDir>
//
// <dumpDir> is the crawler output (it holds manifest.json and raw/).
// <webDir>  is the Next.js app (web/). Pages are written to src/app/<route>/.
//
// What it does for every page:
//   * keeps the markup between the shared header and footer, converted to JSX that renders
//     the same DOM (whitespace between inline elements is kept with {" "}),
//   * moves the page's own <style> block into page.styles.ts (rendered inline by <PageStyle>,
//     so it is removed again when the visitor navigates away, as with the original full page loads),
//   * swaps interactive parts (carousels, forms, videos) for React components,
//   * writes the page title, description, canonical URL and Open Graph tags as Next metadata.
// The style block that every page shares is written to src/styles/legacy-inline.css.
import fs from 'node:fs';
import path from 'node:path';
import { parseDocument } from 'htmlparser2';
import * as prettier from 'prettier';

const [dumpDir, webDir] = process.argv.slice(2);
if (!dumpDir || !webDir) {
  console.error('usage: node convert.mjs <dumpDir> <webDir>');
  process.exit(1);
}
const RAW = path.join(dumpDir, 'raw');
const APP = path.join(webDir, 'src', 'app');
const SITE = 'https://anexgate.com';
const warnings = [];
// Pages listed in the live sitemap.xml; the others (old or unlinked pages) stay out of ours too.
const SITEMAP = new Set(
  JSON.parse(fs.readFileSync(path.join(dumpDir, 'manifest.json'), 'utf8'))
    .entries.filter((e) => e.from === 'sitemap.xml' && e.type?.startsWith('text/html'))
    .map((e) => new URL(e.url).pathname),
);
const warn = (route, msg) => warnings.push(`${route}: ${msg}`);

// Routes built by hand from extracted data (see extract-data.mjs); only their styles are taken.
const HAND_BUILT = new Set(['/media/datasheets/', '/media/datasheets/2/', '/media/datasheets/3/', '/media/datasheets/4/', '/media/case-study/']);

// ---------------------------------------------------------------------------------------------
// HTML -> JSX
// ---------------------------------------------------------------------------------------------
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const ATTR = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
  minlength: 'minLength', colspan: 'colSpan', rowspan: 'rowSpan', cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing', frameborder: 'frameBorder', allowfullscreen: 'allowFullScreen',
  autoplay: 'autoPlay', playsinline: 'playsInline', srcset: 'srcSet', crossorigin: 'crossOrigin',
  referrerpolicy: 'referrerPolicy', enctype: 'encType', 'accept-charset': 'acceptCharset',
  'http-equiv': 'httpEquiv', novalidate: 'noValidate', autocomplete: 'autoComplete',
  autocapitalize: 'autoCapitalize', autocorrect: 'autoCorrect', spellcheck: 'spellCheck',
  contenteditable: 'contentEditable', datetime: 'dateTime', usemap: 'useMap', inputmode: 'inputMode',
  marginwidth: 'marginWidth', marginheight: 'marginHeight', allowtransparency: 'allowTransparency',
  formaction: 'formAction', hreflang: 'hrefLang', valign: 'vAlign', 'xlink:href': 'xlinkHref',
  'xml:space': 'xmlSpace', 'xmlns:xlink': 'xmlnsXlink', viewbox: 'viewBox',
  preserveaspectratio: 'preserveAspectRatio', loading: 'loading', decoding: 'decoding',
};
const BOOL = new Set(['checked', 'selected', 'disabled', 'required', 'multiple', 'autofocus', 'hidden',
  'readonly', 'novalidate', 'loop', 'muted', 'controls', 'autoplay', 'playsinline', 'allowfullscreen',
  'async', 'defer', 'open', 'reversed', 'download']);
// Whitespace-only text inside these is never rendered (and React rejects it in tables).
const NO_TEXT = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr', 'colgroup', 'select', 'optgroup', 'html', 'head']);
// Leading/trailing whitespace inside these, or next to them, is collapsed by the browser.
const BLOCK = new Set(['div', 'section', 'main', 'header', 'footer', 'nav', 'p', 'h1', 'h2', 'h3', 'h4', 'h5',
  'h6', 'form', 'fieldset', 'legend', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'blockquote', 'figure',
  'article', 'aside', 'hr', 'br', 'ul', 'ol', 'dl', 'dd', 'dt', 'body', 'li', 'video', 'iframe', 'select']);
const BLOCK_SIBLING = new Set([...BLOCK].filter((t) => !['li', 'video', 'iframe', 'select'].includes(t)));

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const jsString = (s) => JSON.stringify(s);

function styleObject(css, route) {
  const out = [];
  let depth = 0, cur = '';
  const parts = [];
  for (const ch of css) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
  }
  parts.push(cur);
  for (const decl of parts) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    let prop = decl.slice(0, i).trim();
    let value = decl.slice(i + 1).trim();
    if (!prop || !value) continue;
    if (/!important/i.test(value)) {
      warn(route, `inline style "${prop}: ${value}" lost !important (React inline styles cannot carry it)`);
      value = value.replace(/\s*!important/i, '');
    }
    if (!prop.startsWith('--')) {
      prop = prop.toLowerCase();
      if (prop.startsWith('-ms-')) prop = 'ms-' + prop.slice(4);
      else if (prop.startsWith('-')) prop = prop.slice(1).replace(/^[a-z]/, (c) => c.toUpperCase());
      prop = camel(prop);
    }
    out.push(`${/^[A-Za-z_$][\w$]*$/.test(prop) ? prop : jsString(prop)}: ${jsString(value)}`);
  }
  return `{{ ${out.join(', ')} }}`;
}

function escapeText(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\{/g, '&#123;')
    .replace(/\}/g, '&#125;')
    .replace(/'/g, '&#39;')
    .replace(/"/g, '&quot;')
    .replace(/ /g, '&nbsp;');
}

const isInternalPage = (href) =>
  href.startsWith('/') && !href.startsWith('//') && !/^\/(static|uploaded)\//.test(href) && !/\.[a-z0-9]{2,5}$/i.test(href.split(/[?#]/)[0]);

class Converter {
  constructor(route, replacers) {
    this.route = route;
    this.replacers = replacers;
    this.imports = new Set();
  }

  attrs(el, inSvg) {
    const out = [];
    const tag = el.name;
    const a = { ...el.attribs };
    // Small fixes that do not change what is shown (each one is listed in docs/AUDIT.md).
    if ('href' in a) a.href = a.href.trim();
    if ('src' in a) a.src = a.src.trim();
    if (tag === 'a' && a.href === '') delete a.href; // href="" reloads the page on click
    if (tag === 'a' && a.target === '_blank' && !a.rel) a.rel = 'noopener noreferrer';
    if (tag === 'img' && !('alt' in a)) a.alt = '';
    // Lazy images get no <link rel=preload> from React. Without it, every page that Next.js
    // prefetches (all the menu links) would preload that page's images too.
    if (tag === 'img' && !('loading' in a)) a.loading = 'lazy';
    if (tag === 'iframe' && !a.title) a.title = 'Map';
    for (const [name, raw] of Object.entries(a)) {
      const lname = name.toLowerCase();
      if (/^on/i.test(lname)) { warn(this.route, `dropped inline handler ${name}="${raw}" on <${tag}>`); continue; }
      if (!/^[A-Za-z_:][\w:.-]*$/.test(name)) { warn(this.route, `dropped invalid attribute "${name}" on <${tag}>`); continue; }
      let jsxName = ATTR[lname] ?? (lname.startsWith('data-') || lname.startsWith('aria-') ? lname : inSvg && lname.includes('-') ? camel(lname) : name);
      if (jsxName.includes(':')) { warn(this.route, `dropped namespaced attribute ${name}`); continue; }
      if (lname === 'style') { out.push(`style=${styleObject(raw, this.route)}`); continue; }
      if (BOOL.has(lname) && (raw === '' || raw.toLowerCase() === lname)) {
        if (lname === 'muted' && tag === 'video') continue; // handled by <AutoplayVideo>
        if (lname === 'checked') { out.push('defaultChecked'); continue; }
        if (lname === 'selected') { out.push('data-selected'); continue; }
        out.push(jsxName);
        continue;
      }
      if (tag === 'input' && lname === 'value' && !/^(submit|button|reset|hidden|image)$/i.test(a.type ?? '')) jsxName = 'defaultValue';
      out.push(`${jsxName}=${jsString(raw)}`);
    }
    return out.length ? ' ' + out.join(' ') : '';
  }

  children(nodes, parent, inSvg) {
    // Drop comments and skipped elements, then merge the text nodes they separated, so that
    // whitespace is judged by its real neighbours.
    const kids = [];
    for (const n of nodes) {
      if (n.type === 'comment' || n.type === 'directive') continue;
      if (n.type !== 'text' && (n.type === 'script' || n.type === 'style' || n.name === 'noscript' || isChrome(n))) continue;
      const last = kids.at(-1);
      if (n.type === 'text' && last?.type === 'text') kids[kids.length - 1] = { type: 'text', data: last.data + n.data };
      else kids.push(n);
    }
    const out = [];
    kids.forEach((n, i) => {
      if (n.type === 'text') {
        const s = this.text(n.data, kids[i - 1], kids[i + 1], parent, i === 0, i === kids.length - 1);
        if (s) out.push(s);
      } else if (n.type === 'tag' || n.type === 'script' || n.type === 'style') {
        const s = this.element(n, inSvg);
        if (s) out.push(s);
      }
    });
    return out.join('\n');
  }

  text(data, prev, next, parent, first, last) {
    const pname = parent?.name;
    if (pname === 'pre' || pname === 'textarea') return `{${jsString(data)}}`;
    const collapsed = data.replace(/[ \t\n\r\f]+/g, ' ');
    const blockish = (n) => n && n.type === 'tag' && BLOCK_SIBLING.has(n.name);
    const parentBlock = !parent || BLOCK.has(pname);
    if (collapsed.trim() === '') {
      if (NO_TEXT.has(pname)) return '';
      if ((first || last) && parentBlock) return '';
      if (blockish(prev) || blockish(next)) return '';
      return '{" "}';
    }
    let lead = collapsed.startsWith(' ');
    let trail = collapsed.endsWith(' ');
    if (lead && ((first && parentBlock) || blockish(prev))) lead = false;
    if (trail && ((last && parentBlock) || blockish(next))) trail = false;
    return `${lead ? '{" "}' : ''}${escapeText(collapsed.trim())}${trail ? '{" "}' : ''}`;
  }

  element(el, inSvg = false) {
    if (el.type === 'script' || el.name === 'script' || el.name === 'noscript') return '';
    if (el.type === 'style' || el.name === 'style') return '';
    if (isChrome(el)) return ''; // shared layout parts, rendered by the root layout
    for (const r of this.replacers) {
      if (r.match(el)) {
        const res = r.render(el, this);
        if (res.import) this.imports.add(res.import);
        return res.jsx;
      }
    }
    let tag = el.name;
    const svg = inSvg || tag === 'svg';
    if (!svg) tag = tag.toLowerCase();
    if (tag === 'form') warn(this.route, 'a <form> was converted as static markup (no replacer matched)');
    let name = tag;
    if (tag === 'a' && el.attribs.href && isInternalPage(el.attribs.href.trim()) && !el.attribs.target) {
      name = 'Link';
      this.imports.add("import Link from 'next/link';");
    }
    if (tag === 'video') {
      name = 'AutoplayVideo';
      this.imports.add("import AutoplayVideo from '@/components/legacy/AutoplayVideo';");
    }
    const attrs = this.attrs(el, svg);
    if (VOID.has(tag)) return `<${name}${attrs} />`;
    if (tag === 'textarea') {
      const text = el.children.map((c) => c.data ?? '').join('');
      return `<textarea${attrs}${text ? ` defaultValue={${jsString(text)}}` : ''} />`;
    }
    const inner = this.children(el.children, el, svg);
    return inner ? `<${name}${attrs}>\n${inner}\n</${name}>` : `<${name}${attrs}></${name}>`;
  }
}

// ---------------------------------------------------------------------------------------------
// Interactive parts that become React components
// ---------------------------------------------------------------------------------------------
const hasClass = (el, c) => (el.attribs?.class ?? '').split(/\s+/).includes(c);
const REPLACERS = {
  common: [],
  '/': [
    {
      match: (el) => el.name === 'section' && el.attribs.id === 'hero',
      render: () => ({ jsx: '<HeroCarousel />', import: "import HeroCarousel from '@/components/home/HeroCarousel';" }),
    },
    {
      match: (el) => hasClass(el, 'clients-carousel'),
      render: (el) => {
        const logos = [];
        const walk = (n) => {
          if (n.name === 'img') logos.push({ src: n.attribs.src.trim(), alt: (n.attribs.alt ?? '').trim() });
          (n.children ?? []).forEach(walk);
        };
        walk(el);
        return {
          jsx: `<ClientsCarousel className=${jsString(el.attribs.class)} logos={${JSON.stringify(logos)}} />`,
          import: "import ClientsCarousel from '@/components/home/ClientsCarousel';",
        };
      },
    },
  ],
  '/support/contact/': [
    {
      match: (el) => el.name === 'form',
      render: () => ({ jsx: '<ContactForm />', import: "import ContactForm from '@/components/forms/ContactForm';" }),
    },
  ],
  '/information/become-partner/': [
    {
      match: (el) => el.name === 'form',
      render: () => ({ jsx: '<PartnerForm />', import: "import PartnerForm from '@/components/forms/PartnerForm';" }),
    },
  ],
  '/support/anexCare/': [
    {
      match: (el) => el.name === 'form' && el.attribs.id === 'anex-careForm',
      render: () => ({ jsx: '<SupportRequestForm variant="anexcare" />', import: "import SupportRequestForm from '@/components/forms/SupportRequestForm';" }),
    },
  ],
  '/support/renewal-request/': [
    {
      match: (el) => el.name === 'form',
      render: () => ({ jsx: '<SupportRequestForm variant="renewal" />', import: "import SupportRequestForm from '@/components/forms/SupportRequestForm';" }),
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Page extraction
// ---------------------------------------------------------------------------------------------
const findAll = (node, pred, acc = []) => {
  if (pred(node)) acc.push(node);
  (node.children ?? []).forEach((c) => findAll(c, pred, acc));
  return acc;
};
const textOf = (n) => (n.type === 'text' ? n.data : (n.children ?? []).map(textOf).join(''));

const isChrome = (el) =>
  el.type === 'script' || el.type === 'style' ||
  (el.name === 'section' && el.attribs.id === 'topbar') ||
  (el.name === 'header' && el.attribs.id === 'header') ||
  (el.name === 'footer' && el.attribs.id === 'footer') ||
  (el.name === 'div' && el.attribs.id === 'calltoaction') ||
  (el.name === 'div' && hasClass(el, 'popup') && hasClass(el, 'd-inline')) ||
  (el.name === 'a' && hasClass(el, 'back-to-top')) ||
  el.name === 'noscript';

function describe(contentNodes) {
  const ps = contentNodes.flatMap((n) => findAll(n, (x) => x.name === 'p'));
  for (const p of ps) {
    const t = textOf(p).replace(/\s+/g, ' ').trim();
    if (t.length >= 80) {
      if (t.length <= 160) return t;
      const cut = t.slice(0, 157);
      return cut.slice(0, cut.lastIndexOf(' ')) + '...';
    }
  }
  return undefined;
}

const componentName = (route) =>
  (route === '/' ? 'Home' : route.split('/').filter(Boolean).map((s) => s.replace(/(^|[-_])([a-z0-9])/gi, (_, __, c) => c.toUpperCase())).join('').replace(/^(\d)/, 'P$1')) + 'Page';

const manifest = JSON.parse(fs.readFileSync(path.join(dumpDir, 'manifest.json'), 'utf8'));
const pages = manifest.entries.filter((e) => e.local && /html/.test(e.type) && new URL(e.url).hostname === 'anexgate.com');
const routes = [];
let sharedStyle = null;

for (const page of pages) {
  const route = new URL(page.url).pathname;
  const html = fs.readFileSync(path.join(RAW, page.local), 'utf8');
  const doc = parseDocument(html, { decodeEntities: true, lowerCaseAttributeNames: false, lowerCaseTags: false });
  const head = findAll(doc, (n) => n.name === 'head')[0];
  const body = findAll(doc, (n) => n.name === 'body')[0];
  const title = textOf(findAll(head, (n) => n.name === 'title')[0]).replace(/\s+/g, ' ').trim();

  const styles = findAll(doc, (n) => n.type === 'style').map((s) => s.children.map((c) => c.data).join(''));
  if (sharedStyle === null) sharedStyle = styles[0];
  if (styles[0] !== sharedStyle) warn(route, 'first <style> block differs from the shared one');
  let pageCss = styles.slice(1).join('\n');

  const content = body.children.filter((n) => n.type === 'tag' || n.type === 'text' || n.type === 'script' || n.type === 'style').filter((n) => !(n.type !== 'text' && isChrome(n)));
  // Drop the whitespace left at the edges after removing the chrome.
  while (content.length && content[0].type === 'text' && !content[0].data.trim()) content.shift();
  while (content.length && content.at(-1).type === 'text' && !content.at(-1).data.trim()) content.pop();

  const description = describe(content.filter((n) => n.type === 'tag'));
  routes.push({ route, title, description, inSitemap: SITEMAP.has(route) });

  // /media/datasheets/2/ to /4/ share /media/datasheets/'s stylesheet and one dynamic route.
  if (/^\/media\/datasheets\/\d+\/$/.test(route)) continue;
  const dir = path.join(APP, ...route.split('/').filter(Boolean));
  fs.mkdirSync(dir, { recursive: true });
  if (pageCss.trim()) {
    if (pageCss.includes('`') || pageCss.includes('${')) warn(route, 'page CSS contains a backtick or ${');
    // The one image a page stylesheet loaded from a third-party site is self-hosted (copy-assets.mjs).
    pageCss = pageCss.replaceAll('https://s2.svgbox.net/octicons.svg?ic=arrow-up', '/static/icon/octicons-arrow-up.svg');
    fs.writeFileSync(
      path.join(dir, 'page.styles.ts'),
      `// Generated by tools/legacy-import from the original page's own <style> block.\n// Rendered inline by <PageStyle>, so it only applies while this page is shown.\nconst css = String.raw\`${pageCss.replace(/\r\n/g, '\n')}\`;\n\nexport default css;\n`,
    );
  }
  if (HAND_BUILT.has(route)) continue;

  const conv = new Converter(route, [...REPLACERS.common, ...(REPLACERS[route] ?? [])]);
  const jsx = conv.children(content, body, false);
  const imports = ["import type { Metadata } from 'next';", ...conv.imports];
  if (pageCss.trim()) {
    imports.push("import PageStyle from '@/components/legacy/PageStyle';", "import css from './page.styles';");
  }
  const meta = {
    title,
    ...(description && { description }),
    alternates: { canonical: route === '/products/anexgate-dns-cloud-web-security/' ? '/products/anexshield-cloud-web-security/' : route },
    openGraph: { title, ...(description && { description }), url: route },
  };
  const src = `// Generated by tools/legacy-import from ${SITE}${route}
// Edit freely: the generator is only needed again to re-import the live site.
${imports.join('\n')}

export const metadata: Metadata = ${JSON.stringify(meta, null, 2)};

export default function ${componentName(route)}() {
  return (
    <>
      ${pageCss.trim() ? '<PageStyle css={css} />' : ''}
      ${jsx}
    </>
  );
}
`;
  const formatted = await prettier.format(src, { parser: 'typescript', singleQuote: true, printWidth: 110 }).catch((e) => {
    warn(route, 'prettier failed: ' + e.message.split('\n')[0]);
    return src;
  });
  fs.writeFileSync(path.join(dir, 'page.tsx'), formatted);
}

fs.mkdirSync(path.join(webDir, 'src', 'styles'), { recursive: true });
fs.mkdirSync(path.join(webDir, 'src', 'config'), { recursive: true });
fs.writeFileSync(
  path.join(webDir, 'src', 'styles', 'legacy-inline.css'),
  `/* Generated by tools/legacy-import: the <style> block that every original page carried in its <head>. */\n${sharedStyle.replace(/\r\n/g, '\n')}\n`,
);
fs.writeFileSync(path.join(webDir, 'src', 'config', 'legacy-routes.json'), JSON.stringify(routes.sort((a, b) => a.route.localeCompare(b.route)), null, 2) + '\n');
console.log(`converted ${routes.length} pages`);
if (warnings.length) console.log('warnings:\n  ' + warnings.join('\n  '));
