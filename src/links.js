/** Finds links in the finished pages that lead nowhere. */
const unescape = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const decode = (s) => {
    try {
        return decodeURIComponent(s);
    }
    catch {
        return s;
    }
};
const trim = (path) => path.replace(/\/(index\.html)?$/, "") || "/";
/**
 * Links to the site's own pages with "/" at the end. A page is a folder with an index.html, and web servers send its
 * address without the "/" on to the one with it: a wait for readers, and a detour for search engines.
 */
export function withSlashes(html, isPage) {
    return html.replace(/(<a\b[^>]*?\shref=")(\/[^"?#]*[^"?#/])(?=["?#])/g, (all, before, path) => isPage(decode(unescape(path))) ? `${before}${path}/` : all);
}
export class LinkChecker {
    base;
    exists;
    elsewhere;
    pages = [];
    /**
     * `base` is where the site is served from, and `exists` tells whether the site has a file at a path below it. Links
     * that `elsewhere` accepts lead to another app on the same address, as do all links outside `base`.
     */
    constructor(base, exists, elsewhere = () => false) {
        this.base = base;
        this.exists = exists;
        this.elsewhere = elsewhere;
    }
    add(route, address, html) {
        const text = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "");
        const ids = new Set();
        const links = new Set();
        for (const m of text.matchAll(/<[a-z][^>]*?\sid="([^"]*)"/g))
            ids.add(unescape(m[1]));
        for (const m of text.matchAll(/<(?:a|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g))
            links.add(unescape(m[1]));
        this.pages.push({ route, address: trim(address), ids, links });
    }
    broken() {
        const byAddress = new Map(this.pages.map((p) => [p.address, p]));
        const found = new Map();
        for (const page of this.pages)
            for (const url of page.links) {
                const reason = this.check(url, page, byAddress);
                if (!reason)
                    continue;
                // "#section" is a different link on every page.
                const key = url.startsWith("#") ? `${page.route} ${url}` : url;
                const seen = found.get(key);
                if (seen)
                    seen.pages++;
                else
                    found.set(key, { route: page.route, url, reason, pages: 1 });
            }
        return [...found.values()];
    }
    check(url, page, byAddress) {
        if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url))
            return null;
        const [, path = "", hash = ""] = /^([^?#]*)(?:\?[^#]*)?(?:#(.*))?$/s.exec(url) ?? [];
        let target = page;
        if (path) {
            // Docly turns links between guides into full addresses, so one that is still relative wasn't found.
            if (!path.startsWith("/"))
                return "page";
            if ((path !== this.base && !path.startsWith(this.base + "/")) || this.elsewhere(path))
                return null;
            target = byAddress.get(trim(decode(path))) ?? byAddress.get(trim(path));
            if (!target)
                return this.exists(decode(path.slice(this.base.length))) ? null : "page";
        }
        // "#:~:text=" is the browser's own, and "#light" and "#dark" choose a picture's theme.
        if (!hash || hash.startsWith(":~:") || target.ids.has(hash) || target.ids.has(decode(hash)))
            return null;
        return "heading";
    }
}
