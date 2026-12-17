/**
 * A page's own stylesheet from the original site, rendered as an inline <style> in the page.
 * Unlike an imported .css file it goes away when the visitor navigates to another page, so
 * rules written for one page (many reuse ids such as #about) never reach the others.
 */
export default function PageStyle({ css }: { css: string }) {
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
