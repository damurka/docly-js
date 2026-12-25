import { DoclyCore } from "../dist/core.js";
const PUBLIC_TYPES = {
    png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif",
    svg: "image/svg+xml", webp: "image/webp", avif: "image/avif",
    ico: "image/x-icon", pdf: "application/pdf", mp4: "video/mp4", webm: "video/webm",
    woff: "font/woff", woff2: "font/woff2", css: "text/css; charset=utf-8",
    js: "text/javascript; charset=utf-8", json: "application/json; charset=utf-8",
    txt: "text/plain; charset=utf-8", xml: "application/xml; charset=utf-8", zip: "application/zip",
};
/** A file or folder whose name starts with ".", such as .env or .git. They are never served, except .well-known. */
export const isHidden = (path) => /(^|[\\/])\.(?!well-known([\\/]|$))/.test(path);
export async function readPublicFile(dir, requestPath) {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const root = path.resolve(dir);
    let rel;
    try {
        rel = decodeURIComponent(requestPath);
    }
    catch {
        return null;
    }
    if (isHidden(rel))
        return null;
    const full = path.resolve(root, "." + rel);
    if (full !== root && !full.startsWith(root + path.sep))
        return null;
    try {
        const stat = await fs.stat(full);
        if (!stat.isFile())
            return null;
        return {
            body: await fs.readFile(full),
            type: PUBLIC_TYPES[path.extname(full).slice(1).toLowerCase()] || "application/octet-stream",
        };
    }
    catch {
        return null;
    }
}
export async function readGuides(dir) {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const out = [];
    async function walk(abs, rel) {
        for (const e of await fs.readdir(abs, { withFileTypes: true })) {
            if (e.name.startsWith(".") || e.name === "node_modules")
                continue;
            const full = path.join(abs, e.name);
            const r = rel ? `${rel}/${e.name}` : e.name;
            if (e.isDirectory())
                await walk(full, r);
            else if (/\.mdx?$/i.test(e.name))
                out.push({ path: r, source: await fs.readFile(full, "utf8") });
        }
    }
    await walk(path.resolve(dir), "");
    return out.sort((a, b) => a.path.localeCompare(b.path));
}
/** The most values kept at once. Each reader can have their own copy of a document. */
const MOST_CACHED = 100;
/** An address on another site, or on this one in full. */
export const isFullAddress = (spec) => typeof spec === "string" && /^https?:\/\//i.test(spec);
export function makeLoaders(resolved) {
    const cache = new Map();
    const ttl = () => Math.max(0, resolved.cacheSeconds) * 1000;
    async function cached(key, load) {
        const hit = cache.get(key);
        if (hit && ttl() && Date.now() - hit.at < ttl())
            return hit.value;
        const value = await load();
        if (ttl()) {
            cache.delete(key);
            for (const [k, entry] of cache)
                if (Date.now() - entry.at >= ttl())
                    cache.delete(k);
            for (const k of cache.keys())
                if (cache.size >= MOST_CACHED)
                    cache.delete(k); // the oldest first
            cache.set(key, { at: Date.now(), value });
        }
        return value;
    }
    async function loadSpec(doc, ctx) {
        const s = doc.spec;
        if (s && typeof s === "object" && typeof s !== "function")
            return s;
        const reader = {};
        for (const name of ["cookie", "authorization"]) {
            const v = ctx.header(name);
            if (v)
                reader[name] = v;
        }
        if (typeof s === "function") {
            const load = async () => {
                const v = await s(ctx.request);
                return typeof v === "string" ? DoclyCore.parseSpec(v) : v;
            };
            // One that takes the request can answer each one differently, so its answer isn't kept. One that doesn't can
            // still find the reader (Next's cookies()), so each reader has their own.
            return s.length ? load() : cached(`spec:${JSON.stringify([doc.name, reader])}`, load);
        }
        const url = new URL(isFullAddress(s) ? s : ctx.origin + (s.startsWith("/") ? s : "/" + s));
        // The reader's cookies and keys are for this site only, and never go from https to http. Behind a proxy the request
        // can look like http, or have the proxy's host.
        const own = [ctx.origin, resolved.siteUrl].some((site) => {
            if (!site)
                return false;
            const at = new URL(site);
            return url.host === at.host && (url.protocol === at.protocol || url.protocol === "https:");
        });
        // The address is part of the key: the request's Host decides it, and anyone can send any Host.
        return cached(`spec:${JSON.stringify([doc.name, url.href, own ? reader : null])}`, async () => {
            const res = await fetch(url, {
                headers: { accept: "application/json, application/yaml;q=0.9, */*;q=0.5", ...(own ? reader : {}) },
            });
            if (!res.ok)
                throw new Error(`${res.status} ${res.statusText} from ${url.origin}${url.pathname}`);
            return DoclyCore.parseSpec(await res.text());
        });
    }
    async function loadGuides_() {
        const g = resolved.guides;
        if (!g)
            return null;
        if (Array.isArray(g))
            return g;
        const dir = typeof g === "string" ? g : g.dir;
        return cached("guides", () => readGuides(dir));
    }
    async function loadChangelog() {
        const c = resolved.changelog;
        if (!c)
            return null;
        if (typeof c === "object" && "source" in c)
            return c.source;
        return cached("changelog", async () => (await import("node:fs/promises")).readFile(c, "utf8"));
    }
    return { loadSpec, loadGuides: loadGuides_, loadChangelog };
}
