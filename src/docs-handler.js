import { DoclyCore } from "../dist/core.js";
import { answerQuestion, CorpusStore, prepareIn, Questions, searchIn } from "./ask.js";
import { assets, templates } from "../dist/assets.js";
import { FeedbackBox } from "./feedback.js";
import { readPublicFile } from "./guides.js";
import { isFullAddress } from "./loader.js";
import { answerMcp, isForMcp } from "./mcp.js";
import { missingFolders } from "./mistakes.js";
import { clientConfig } from "./options.js";
import { proxy } from "./proxy.js";
const TEXT = "text/plain; charset=utf-8";
const HTML = "text/html; charset=utf-8";
const JSON_TYPE = "application/json; charset=utf-8";
const NO_DOCUMENT = "Couldn't load the OpenAPI document. The server's log says why.";
const answer = (status, type, body, headers = {}) => ({ status, headers: { "content-type": type, ...headers }, body });
const notFound = () => answer(404, TEXT, "Not found");
const assetVersions = () => Object.fromEntries(Object.entries(assets).map(([k, a]) => [k, a.hash]));
export function prefersMarkdown(accept) {
    let md = 0;
    let html = 0;
    for (const part of String(accept || "").toLowerCase().split(",")) {
        const [type, ...params] = part.trim().split(";");
        const qp = params.map((x) => x.trim()).find((x) => x.startsWith("q="));
        const q = qp ? Number(qp.slice(2)) || 0 : 1;
        if (type === "text/markdown" || type === "text/x-markdown")
            md = Math.max(md, q);
        else if (type === "text/html")
            html = Math.max(html, q);
    }
    return md > 0 && md >= html;
}
/** `at`: where Docly's own files are, such as "/docs/_assets". */
export const renderOAuthRedirect = (at = "/_assets") => templates.oauthRedirect.replace("{{ASSETS}}", at).replace("{{V_OAUTH}}", assets["oauth2-redirect.js"]?.hash ?? "");
let lastReport = { text: "", at: 0 };
/** Says what went wrong in the server's log, at most once a minute. Readers never see it: it can name private hosts. */
export function report(what, error) {
    const e = error;
    const cause = e?.cause?.message || e?.cause?.code;
    const text = `docly: ${what}: ${e?.message ?? error}${cause ? ` (${cause})` : ""}`;
    if (text === lastReport.text && Date.now() - lastReport.at < 60_000)
        return;
    lastReport = { text, at: Date.now() };
    console.error(text);
}
/** A header can't have letters such as "é" in it. */
const ascii = (url) => url.replace(/[^\x00-\x7f]+/g, encodeURIComponent);
/** The request's query, without its "?". */
const queryOf = (req) => (req.searchParams ? String(req.searchParams) : "");
/** To a page's new address, its query kept. Browsers ask again each time, so a redirect can be changed. */
function moved(to, req, extension = "") {
    const [, path = "", hash = ""] = /^([^#]*)(#.*)?$/s.exec(to) ?? [];
    const query = queryOf(req);
    const page = extension && !/^[a-z][a-z0-9+.-]*:|^\/\//i.test(path) && !path.includes("?") ? path.replace(/\/$/, "") + extension : path;
    return {
        status: 301,
        headers: { location: ascii(page + (query ? (page.includes("?") ? "&" : "?") + query : "") + hash), "cache-control": "no-cache" },
        body: "",
    };
}
/** Answers the requests for a site, with a method for each kind of address. */
export class DocsHandler {
    site;
    redirectsChecked = false;
    corpora;
    questions;
    feedback;
    constructor(site) {
        this.site = site;
        this.corpora = new CorpusStore(site);
        this.questions = site.askAi && new Questions(site.askAi);
        this.feedback = site.feedback ? new FeedbackBox(site, report) : null;
        void missingFolders(site).then((all) => all.forEach((problem) => console.warn(`docly: ${problem}`)));
        // Redirects can be checked at once, unless a document comes with a request.
        if (site.redirects && site.documents.every((d) => d.spec && typeof d.spec === "object"))
            void this.pageInput(site.documents[0], null).then((input) => this.checkRedirects(input)).catch(() => { });
    }
    /** Null for an address that isn't the site's. */
    async handle(req) {
        const base = this.site.basePath;
        if (base && req.pathname !== base && !req.pathname.startsWith(base + "/"))
            return null;
        const path = req.pathname.slice(base.length);
        if (this.isDocument(req.pathname) && !(await this.publicFile(path)))
            return null;
        const response = await this.respond(path, req);
        // A browser takes each file as the type it is sent as, never as a script it only looks like.
        return { ...response, headers: { ...response.headers, "x-content-type-options": "nosniff" } };
    }
    /**
     * Where the app has its OpenAPI document. It's never a page: with the docs at the top of the site, making one would
     * ask for the document, which would ask for the page again, without end.
     */
    isDocument(pathname) {
        return this.site.documents.some(({ spec }) => typeof spec === "string" && !isFullAddress(spec) && new URL(spec, "http://here/").pathname === pathname);
    }
    /** `path` is the address below the site's own. */
    async respond(path, req) {
        const asset = /^\/_assets\/([^/]+)$/.exec(path);
        if (asset)
            return this.asset(asset[1], req);
        if (path === "/oauth2-redirect")
            return answer(200, HTML, renderOAuthRedirect(this.site.basePath + "/_assets"), { "cache-control": "no-cache" });
        if (path === "/_me")
            return this.reader(req);
        if (path === "/_ask" && this.site.askAi)
            return answerQuestion(this.site, this.site.askAi, this.questions, () => this.corpus(req), req, report);
        if (path === "/mcp" && this.site.mcp && isForMcp(req))
            return answerMcp(this.site, () => this.corpus(req), req, report);
        if (path === "/_feedback" && this.feedback)
            return this.feedback.receive(req, () => this.pageInput(this.site.documents[0], req));
        const spec = /^\/_spec\/([^/]+)\.json$/.exec(path);
        if (spec)
            return this.spec(spec[1], req);
        const api = /^\/_proxy\/([^/]+)$/.exec(path);
        if (api)
            return this.proxy(api[1], req);
        return (await this.publicFile(path)) ?? this.page(path, req);
    }
    /** The sections of the site that best match a question. */
    async search(question, options, req) {
        return searchIn(await this.corpus(req), question, options);
    }
    /** What to send a model for a question. */
    async prepare(asked, settings, req) {
        return prepareIn(await this.corpus(req), asked, { title: this.site.title, ...this.site.askAi, ...settings });
    }
    async corpus(req) { return this.corpora.get(await this.pageInput(this.site.documents[0], req)); }
    /** All of the site's text in one file. */
    async corpusFile(req) {
        if (!this.site.corpus)
            return notFound();
        const input = await this.pageInput(this.site.documents[0], req);
        if (!input.spec)
            return answer(503, TEXT, NO_DOCUMENT, { "cache-control": "no-store" });
        const corpus = this.corpora.get(input);
        const headers = { etag: `"${corpus.version}"`, "cache-control": "no-cache" };
        return req.header("if-none-match") === headers.etag ? { status: 304, headers, body: "" } : answer(200, JSON_TYPE, JSON.stringify(DoclyCore.corpusAt(corpus, req.origin)), headers);
    }
    /** Docly's own scripts and styles, and the site's CSS. */
    asset(name, req) {
        const { customCss } = this.site;
        if (name === "site.css" && customCss) {
            const headers = { etag: `"${DoclyCore.cssVersion(customCss)}"`, "cache-control": "public, max-age=3600" };
            return req.header("if-none-match") === headers.etag ? { status: 304, headers, body: "" } : answer(200, "text/css; charset=utf-8", customCss, headers);
        }
        if (!Object.prototype.hasOwnProperty.call(assets, name))
            return notFound(); // "constructor" isn't one
        const { hash, type, body } = assets[name];
        const etag = `"${hash}"`;
        const headers = {
            etag,
            "cache-control": req.searchParams.get("v") === hash ? "public, max-age=31536000, immutable" : "public, max-age=3600",
        };
        return req.header("if-none-match") === etag ? { status: 304, headers, body: "" } : answer(200, type, body, headers);
    }
    /** What the site knows of the reader, for their name and keys. */
    async reader(req) {
        const { personalize } = this.site;
        if (typeof personalize !== "function")
            return notFound();
        const data = await personalize(req.request);
        if (!data)
            return { status: 204, headers: { "cache-control": "no-store" }, body: "" };
        return answer(200, JSON_TYPE, JSON.stringify(data), { "cache-control": "no-store", vary: "cookie, authorization" });
    }
    /** An OpenAPI document that the browser can't get by itself. */
    async spec(name, req) {
        const doc = this.site.documents.find((d) => encodeURIComponent(d.name) === name || d.name === name);
        if (!doc || (typeof doc.spec === "string" && !isFullAddress(doc.spec)))
            return notFound();
        const spec = await this.loadSpec(doc, req);
        return spec
            ? answer(200, JSON_TYPE, JSON.stringify(spec), { "cache-control": "no-cache" })
            : answer(503, TEXT, NO_DOCUMENT, { "cache-control": "no-store" });
    }
    /** A reader's request to the API. */
    async proxy(name, req) {
        const doc = this.site.documents.find((d) => encodeURIComponent(d.name) === name || d.name === name);
        if (!this.site.tryItProxy || !doc || req.method !== "POST")
            return notFound();
        const spec = await this.loadSpec(doc, req);
        return spec ? proxy(this.site, doc, spec, req) : answer(503, TEXT, NO_DOCUMENT, { "cache-control": "no-store" });
    }
    async publicFile(path) {
        if (!this.site.publicDir || !/\.[A-Za-z0-9]{1,8}$/.test(path))
            return null;
        const file = await readPublicFile(this.site.publicDir, path);
        return file && answer(200, file.type, file.body, { "cache-control": "public, max-age=3600" });
    }
    /** A page, as HTML or in another format: Markdown, llms.txt, the sitemap. */
    async page(path, req) {
        const { site } = this;
        const at = DoclyCore.parsePath(clientConfig(site), path);
        // One file has every language.
        if (at.format === "corpus.json")
            return this.corpusFile(req);
        if (!site.prefixDefaultLocale || !site.locales.length || at.locale)
            return this.render(path, at, req);
        // An address without its language leads to the same page in the reader's own, if there is such a page.
        const locale = this.pickedLocale(req);
        const response = await this.render(path, { ...at, locale }, req);
        const answer = response.status === 200 ? this.toLocale(locale, path, req) : response;
        const { vary } = answer.headers;
        return { ...answer, headers: { ...answer.headers, vary: vary ? `${vary}, cookie` : "cookie" } };
    }
    async render(path, at, req) {
        const { site } = this;
        // The same address gives Markdown to a program that asks for it.
        const asked = at.format === "html" && prefersMarkdown(req.header("accept"));
        const format = asked ? "md" : at.format;
        const markdown = `${site.basePath}${path === "/" || path === "" ? "/index" : path.replace(/\/$/, "")}.md`;
        const headers = format === "html" || asked ? { vary: "accept", link: `<${markdown}>; rel="alternate"; type="text/markdown"` } : {};
        const doc = site.documents.find((d) => d.name === at.document) || site.documents[0];
        const input = await this.pageInput(doc, req);
        if (doc === site.documents[0])
            await this.checkRedirects(input);
        input.route = at.route;
        input.locale = at.locale;
        if (format === "html")
            return this.html(input, req, headers);
        if (!input.spec)
            return answer(503, TEXT, NO_DOCUMENT);
        const text = DoclyCore.renderText(input, format);
        if (text.location)
            return moved(text.location, req, asked ? "" : ".md");
        return answer(text.status, text.type, text.body, { "cache-control": "no-cache", ...headers });
    }
    html(input, req, headers) {
        const { site } = this;
        const page = DoclyCore.renderDocument({
            ...input,
            template: templates.page,
            assets: { base: site.basePath + "/_assets", versions: assetVersions() },
            customCss: site.customCss,
            analytics: site.analytics,
            headScripts: site.headScripts,
        });
        if (page.location)
            return moved(page.location, req);
        return answer(input.spec ? page.status : 200, HTML, page.html, {
            "cache-control": "no-cache",
            ...(page.status === 404 ? { vary: "accept" } : headers),
        });
    }
    /** The language the reader picked in the menu, which keeps it in a cookie, or else the site's first. */
    pickedLocale(req) {
        const { locales } = this.site;
        const picked = /(?:^|;\s*)docly-locale=([\w-]+)/.exec(req.header("cookie") || "")?.[1].toLowerCase();
        return (locales.find((l) => l.code.toLowerCase() === picked) ?? locales[0]).code;
    }
    toLocale(locale, path, req) {
        const query = queryOf(req);
        return {
            status: 302,
            headers: { location: `${this.site.basePath}/${locale}${path}${query ? "?" + query : ""}`, "cache-control": "no-cache" },
            body: "",
        };
    }
    /** What the renderer makes a page from. */
    async pageInput(doc, req) {
        const { site } = this;
        const { documents, loaders } = site;
        const spec = await this.loadSpec(doc, req);
        let specs = null;
        if (spec && documents.length > 1) {
            const all = await Promise.all(documents.map(async (d) => ({ name: d.name, spec: d === doc ? spec : await this.loadSpec(d, req) })));
            if (all.every((x) => x.spec))
                specs = all;
        }
        const [guides, changelog] = await Promise.all([
            loaders.loadGuides().catch(() => null),
            loaders.loadChangelog().catch(() => null),
        ]);
        return {
            cfg: clientConfig(site, doc.name), spec, specs, guides, changelog,
            strings: site.strings, origin: req?.origin ?? "", siteUrl: site.siteUrl || req?.origin,
            redirects: site.redirects, codeLinks: site.codeLinks, socialImage: site.socialImage,
        };
    }
    /** Says once, in the server's log, which redirects lead to a page that doesn't exist. */
    async checkRedirects(input) {
        const { site } = this;
        if (this.redirectsChecked || !site.redirects || !input.spec)
            return;
        this.redirectsChecked = true;
        for (const [from, to] of DoclyCore.inspect({ ...input, route: "" }).lost) {
            if (!(await this.publicFile("/" + to)))
                console.warn(`docly: the redirect from "${from}" leads to "${to}", which doesn't exist.`);
        }
    }
    /** For a search that no reader asked for. */
    noRequest() {
        return { pathname: "/", searchParams: new URLSearchParams(), header: () => null, origin: this.site.siteUrl ?? "http://localhost", request: undefined };
    }
    /** Null when it can't be loaded; the server's log says why. */
    async loadSpec(doc, req) {
        try {
            return await this.site.loaders.loadSpec(doc, req ?? this.noRequest());
        }
        catch (e) {
            report(`couldn't load the OpenAPI document "${doc.name}"`, e);
            return null;
        }
    }
}
