export interface LinkTarget {
  name: string;
  url: string;
}

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Insert markdown links to internal targets: first occurrence of each target name only,
 * never inside headings, tables, blockquotes, code or existing links.
 */
export function interlink(markdown: string, targets: LinkTarget[], maxLinks = 12): { markdown: string; added: LinkTarget[] } {
  const added: LinkTarget[] = [];
  const existing = new Set<string>();
  for (const m of markdown.matchAll(/\]\(([^)\s]+)\)/g)) existing.add(m[1]);
  const sorted = [...targets].filter((t) => t.name.length > 2 && !existing.has(t.url)).sort((a, b) => b.name.length - a.name.length);
  const done = new Set<string>();
  let inCode = false;
  const lines = markdown.split('\n').map((line) => {
    if (/^\s*```/.test(line)) {
      inCode = !inCode;
      return line;
    }
    if (inCode || /^\s*(#|\||>|!\[)/.test(line) || added.length >= maxLinks) return line;
    const stash: string[] = [];
    let work = line.replace(/\[[^\]]*\]\([^)]*\)|`[^`]*`|https?:\/\/\S+/g, (m) => {
      stash.push(m);
      return `\u0000${stash.length - 1}\u0000`;
    });
    for (const t of sorted) {
      if (done.has(t.url) || added.length >= maxLinks) continue;
      const re = new RegExp(`(^|[^\\w\\u0000-])(${escRe(t.name)})(?![\\w])`, 'i');
      if (re.test(work)) {
        work = work.replace(re, (_m, pre: string, hit: string) => `${pre}[${hit}](${t.url})`);
        done.add(t.url);
        added.push(t);
        // protect the freshly created link from further matching
        work = work.replace(/\[[^\]]*\]\([^)]*\)/g, (m) => {
          stash.push(m);
          return `\u0000${stash.length - 1}\u0000`;
        });
      }
    }
    return work.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => stash[Number(i)]);
  });
  return { markdown: lines.join('\n'), added };
}
