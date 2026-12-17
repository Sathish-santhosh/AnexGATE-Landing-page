#!/usr/bin/env node
// Copies the site's files from the crawl into the Next.js app and self-hosts every stylesheet,
// font and icon the original pages loaded from CDNs.
//
//   node copy-assets.mjs <dumpDir> <webDir>
//
//   raw/static, raw/uploaded            -> web/public/static, web/public/uploaded
//   Google Fonts CSS + woff2 files      -> web/src/styles/vendor/google-fonts.css, web/public/vendor/fonts/
//   IcoFont 1.0.0                       -> web/src/styles/vendor/icofont.min.css, web/public/vendor/icofont/
//   Owl Carousel 2.3.4 CSS              -> web/src/styles/vendor/owl.carousel.min.css
//   /static/css/style.css               -> web/src/styles/legacy/style.css (its font @imports removed:
//                                          google-fonts.css carries them)
//   the octicons arrow from s2.svgbox.net -> web/public/static/icon/octicons-arrow-up.svg
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [dumpDir, webDir] = process.argv.slice(2);
if (!dumpDir || !webDir) {
  console.error('usage: node copy-assets.mjs <dumpDir> <webDir>');
  process.exit(1);
}
const RAW = path.join(dumpDir, 'raw');
const PUBLIC = path.join(webDir, 'public');
const STYLES = path.join(webDir, 'src', 'styles');
const manifest = JSON.parse(fs.readFileSync(path.join(dumpDir, 'manifest.json'), 'utf8'));
const local = new Map(manifest.entries.filter((e) => e.local).map((e) => [e.url, path.join(RAW, e.local)]));
const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
};

// 1. Site files. The crawl also saved django-simple-captcha images under raw/^captcha: skipped.
for (const dir of ['static', 'uploaded']) {
  fs.cpSync(path.join(RAW, dir), path.join(PUBLIC, dir), { recursive: true });
}

// 2. Google Fonts, in the order the original pages loaded them: the two <link>s, then the
//    @imports at the top of style.css.
const fontCss = [
  'https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100&display=swap',
  'https://fonts.googleapis.com/css?family=Open+Sans:300,300i,400,400i,600,600i,700,700i|Raleway:300,300i,400,400i,500,500i,600,600i,700,700i|Poppins:300,300i,400,400i,500,500i,600,600i,700,700i',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;500;600;700;800;900&display=swap',
  'https://fonts.googleapis.com/css2?family=Work+Sans&display=swap',
];
let fonts = 0;
const googleCss = fontCss
  .map((u) => {
    const file = local.get(u);
    if (!file) throw new Error('font stylesheet missing from the crawl: ' + u);
    const css = fs.readFileSync(file, 'utf8').replace(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g, (_, src) => {
      const f = local.get(new URL(src).href);
      if (!f) throw new Error('font file missing from the crawl: ' + src);
      const name = crypto.createHash('sha1').update(src).digest('hex').slice(0, 16) + '.woff2';
      const dst = path.join(PUBLIC, 'vendor', 'fonts', name);
      if (!fs.existsSync(dst)) {
        write(dst, fs.readFileSync(f));
        fonts++;
      }
      return `url(/vendor/fonts/${name})`;
    });
    return `/* ${u} */\n${css}`;
  })
  .join('\n');
write(path.join(STYLES, 'vendor', 'google-fonts.css'), `/* Self-hosted copy of the Google Fonts stylesheets anexgate.com loads. */\n${googleCss}`);

// 3. IcoFont and Owl Carousel.
const jsd = 'https://cdn.jsdelivr.net/npm/';
const icofont = fs.readFileSync(local.get(jsd + 'icofont@1.0.0/dist/icofont.min.css'), 'utf8').replace(/url\(fonts\//g, 'url(/vendor/icofont/fonts/');
write(path.join(STYLES, 'vendor', 'icofont.min.css'), icofont);
for (const ext of ['woff2', 'woff']) {
  write(path.join(PUBLIC, 'vendor', 'icofont', 'fonts', `icofont.${ext}`), fs.readFileSync(local.get(`${jsd}icofont@1.0.0/dist/fonts/icofont.${ext}`)));
}
// Its video play icon (url(owl.video.play.png), relative to the CDN) is never used: the site has no
// video slides, and the bundler cannot resolve the file, so the rule's background is dropped.
write(
  path.join(STYLES, 'vendor', 'owl.carousel.min.css'),
  fs.readFileSync(local.get(jsd + 'owl.carousel@2.3.4/dist/assets/owl.carousel.min.css'), 'utf8').replace('background:url(owl.video.play.png) no-repeat;', ''),
);

// 4. The site's own stylesheet, without its remote @imports.
const style = fs
  .readFileSync(path.join(RAW, 'static', 'css', 'style.css'), 'utf8')
  .replace(/@import\s+url\(['"]?https:\/\/fonts\.googleapis\.com[^)]*\)\s*;?/g, '/* Google Fonts @import: self-hosted in src/styles/vendor/google-fonts.css */')
  // input::focus is not valid CSS, so browsers always ignored this rule; it is commented out to
  // keep the same look (an orange background on focus was never shown) and a clean build.
  .replace(/^(\.contact \.php-email-form input::focus[^{]*\{[^}]*\})/m, '/* Invalid selector (::focus), ignored by browsers on the live site:\n$1 */');
write(path.join(STYLES, 'legacy', 'style.css'), style);

// 5. The one image a page stylesheet pulled from a third-party site.
const svg = await fetch('https://s2.svgbox.net/octicons.svg?ic=arrow-up');
if (!svg.ok) throw new Error('could not fetch the octicons arrow: HTTP ' + svg.status);
write(path.join(PUBLIC, 'static', 'icon', 'octicons-arrow-up.svg'), Buffer.from(await svg.arrayBuffer()));

console.log(`copied site files, ${fonts} new font files, IcoFont, Owl Carousel CSS and style.css`);
