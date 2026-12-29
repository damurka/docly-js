import { DoclyCore } from "../dist/core.js";
import { readGuides } from "./guides.js";
import { isAllowedHost, isLocalHost } from "./hosts.js";
/** An address on another site, or on this one in full. */
export const isFullAddress = (spec) => typeof spec === "string" && /^https?:\/\//i.test(spec);
/** Keeps values for a time, and no more than so many: each reader can have their own copy of a document. */
class Cache {
    seconds;
    most;
    entries = new Map();
    constructor(seconds, most = 100) {
        this.seconds = seconds;
        this.most = most;
    }
    async get(key, load) {
        const hit = this.entries.get(key);
        if (hit && this.isFresh(hit.at))
            return hit.value;
        const value = await load();
        if (this.seconds() > 0)
            this.keep(key, value);
        return value;
    }
    isFresh(at) { return Date.now() - at < this.seconds() * 1000; }
    keep(key, value) {
        this.entries.delete(key);
        for (const [k, { at }] of this.entries)
            if (!this.isFresh(at))
                this.entries.delete(k);
        for (const k of this.entries.keys())
            if (this.entries.size >= this.most)
                this.entries.delete(k); // the oldest first
        this.entries.set(key, { at: Date.now(), value });
    }
}
/** The reader's own cookies and keys. */
function credentials(req) {
    const out = {};
    for (const name of ["cookie", "authorization"]) {
        const value = req.header(name);
        if (value)
            out[name] = value;
    }
    return out;
}
/** Loads what a site is made of: its OpenAPI documents, its guides and its changelog. */
export class DocumentLoader {
    site;
    cache;
    files;
    warned = false;
    constructor(site) {
        this.site = site;
        this.cache = new Cache(() => site.cacheSeconds);
        this.files = new Cache(() => site.fileSeconds);
    }
    async loadSpec(doc, req) {
        const { spec } = doc;
        if (typeof spec === "function")
            return this.callSpec(doc.name, spec, req);
        return spec && typeof spec === "object" ? spec : this.fetchSpec(doc.name, spec, req);
    }
    async loadGuides() {
        const { guides } = this.site;
        if (!guides)
            return null;
        if (Array.isArray(guides))
            return guides;
        return this.files.get("guides", () => (typeof guides === "string" ? readGuides(guides) : readGuides(guides.dir, guides.skip)));
    }
    async loadChangelog() {
        const { changelog } = this.site;
        if (!changelog)
            return null;
        if (typeof changelog === "object" && "source" in changelog)
            return changelog.source;
        return this.files.get("changelog", async () => (await import("node:fs/promises")).readFile(changelog, "utf8"));
    }
    /**
     * One that takes the request can answer each one differently, so its answer isn't kept. One that doesn't can still
     * find the reader (Next's cookies()), so each reader has their own.
     */
    callSpec(name, spec, req) {
        const load = async () => {
            const value = await spec(req.request);
            return typeof value === "string" ? DoclyCore.parseSpec(value) : value;
        };
        return spec.length ? load() : this.cache.get(`spec:${JSON.stringify([name, credentials(req)])}`, load);
    }
    fetchSpec(name, spec, req) {
        const full = isFullAddress(spec);
        const url = new URL(full ? spec : req.origin + (spec.startsWith("/") ? spec : "/" + spec));
        if (!full)
            this.checkHost(url);
        const reader = this.isOwn(url, req) ? credentials(req) : null;
        // The address is part of the key: the request's Host decides it, and anyone can send any Host.
        return this.cache.get(`spec:${JSON.stringify([name, url.href, reader])}`, async () => {
            const headers = { accept: "application/json, application/yaml;q=0.9, */*;q=0.5", ...reader };
            const res = await (full ? fetch(url, { headers }) : this.fetchHere(url, headers));
            if (!res.ok)
                throw new Error(`${res.status} ${res.statusText} from ${url.origin}${url.pathname}${res.status === 404 && this.site.guides ? ". If your site has only guides, set spec: false" : ""}`);
            return DoclyCore.parseSpec(await res.text());
        });
    }
    /** A request can name any host, and the document would come from there. */
    checkHost(url) {
        const { allowedHosts, siteUrl } = this.site;
        if (allowedHosts) {
            if (isAllowedHost(url, allowedHosts) || (siteUrl && new URL(siteUrl).host === url.host))
                return;
            throw new Error(`the request was for ${url.host}, which isn't in allowedHosts`);
        }
        if (this.warned || isLocalHost(url))
            return;
        this.warned = true;
        console.warn(`docly: a request can name any host, and Docly gets ${url.pathname} from there. Set allowedHosts to your own, ` +
            `such as ["${url.host}"]. https://docly.damurka.com/configure/hosting/#allow-only-your-own-hosts`);
    }
    /**
     * Fetches a path of the site that was asked for. A request can name any host, so a redirect is followed on that host
     * only: another one could lead to a server that just this one can reach.
     */
    async fetchHere(start, headers) {
        let url = start;
        for (let hop = 0; hop < 5; hop++) {
            const res = await fetch(url, { headers, redirect: "manual" });
            const location = res.status >= 300 && res.status < 400 && res.headers.get("location");
            if (!location)
                return res;
            const next = new URL(location, url);
            const safe = next.origin === url.origin || (next.hostname === url.hostname && next.protocol === "https:");
            if (!safe)
                throw new Error(`${start.origin}${start.pathname} redirects to ${next.origin}. Give the document's full address as "spec"`);
            url = next;
        }
        throw new Error(`Too many redirects from ${start.origin}${start.pathname}`);
    }
    /**
     * The reader's cookies and keys are for this site only, and never go from https to http. Behind a proxy the request
     * can look like http, or have the proxy's host.
     */
    isOwn(url, req) {
        return [req.origin, this.site.siteUrl].some((site) => {
            if (!site)
                return false;
            const at = new URL(site);
            return url.host === at.host && (url.protocol === at.protocol || url.protocol === "https:");
        });
    }
}
