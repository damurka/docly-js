import { DoclyCore } from "../dist/core.js";
import { assets, templates } from "../dist/assets.js";
import { clientConfig, resolvedOnce } from "./options.js";
import { isFullAddress, readPublicFile } from "./guides.js";
const TEXT = "text/plain; charset=utf-8";
const HTML = "text/html; charset=utf-8";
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
export const renderOAuthRedirect = () => templates.oauthRedirect;
const NO_DOCUMENT = "Couldn't load the OpenAPI document. The server's log says why.";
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
/** To a page's new address, its query kept. Browsers ask again each time, so a redirect can be changed. */
function moved(to, req, extension = "") {
    const [, path = "", hash = ""] = /^([^#]*)(#.*)?$/s.exec(to) ?? [];
    const query = req.searchParams && String(req.searchParams);
    const page = extension && !/^[a-z][a-z0-9+.-]*:|^\/\//i.test(path) && !path.includes("?") ? path.replace(/\/$/, "") + extension : path;
    return {
        status: 301,
        headers: { location: ascii(page + (query ? (page.includes("?") ? "&" : "?") + query : "") + hash), "cache-control": "no-cache" },
        body: "",
    };
}
export async function handle(resolved, req) {
    const r = await respond(resolved, req);
    // A browser takes each file as the type it is sent as, never as a script it only looks like.
    return r && { ...r, headers: { ...r.headers, "x-content-type-options": "nosniff" } };
}
async function respond(resolved, req) {
    const base = resolved.basePath;
    const { pathname } = req;
    if (base && pathname !== base && !pathname.startsWith(base + "/"))
        return null;
    const rest = pathname.slice(base.length);
    const asset = /^\/_assets\/([^/]+)$/.exec(rest);
    if (asset) {
        const a = Object.prototype.hasOwnProperty.call(assets, asset[1]) ? assets[asset[1]] : null; // not "constructor"
        if (!a)
            return { status: 404, headers: { "content-type": TEXT }, body: "Not found" };
        const etag = `"${a.hash}"`;
        const cache = req.searchParams.get("v") === a.hash
            ? "public, max-age=31536000, immutable"
            : "public, max-age=3600";
        if (req.header("if-none-match") === etag)
            return { status: 304, headers: { etag, "cache-control": cache }, body: "" };
        return { status: 200, headers: { "content-type": a.type, etag, "cache-control": cache }, body: a.body };
    }
    if (rest === "/oauth2-redirect")
        return { status: 200, headers: { "content-type": HTML, "cache-control": "no-cache" }, body: renderOAuthRedirect() };
    if (rest === "/_me") {
        if (typeof resolved.personalize !== "function")
            return { status: 404, headers: { "content-type": TEXT }, body: "Not found" };
        const data = await resolved.personalize(req.request);
        if (!data)
            return { status: 204, headers: { "cache-control": "no-store" }, body: "" };
        return {
            status: 200,
            headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", vary: "cookie, authorization" },
            body: JSON.stringify(data),
        };
    }
    const { loadSpec, loadGuides, loadChangelog } = resolved.loaders;
    const specFile = /^\/_spec\/([^/]+)\.json$/.exec(rest);
    if (specFile) {
        const doc = resolved.documents.find((d) => encodeURIComponent(d.name) === specFile[1] || d.name === specFile[1]);
        if (!doc || (typeof doc.spec === "string" && !isFullAddress(doc.spec)))
            return { status: 404, headers: { "content-type": TEXT }, body: "Not found" };
        try {
            return {
                status: 200,
                headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" },
                body: JSON.stringify(await loadSpec(doc, req)),
            };
        }
        catch (e) {
            report(`couldn't load the OpenAPI document "${doc.name}"`, e);
            return { status: 503, headers: { "content-type": TEXT, "cache-control": "no-store" }, body: NO_DOCUMENT };
        }
    }
    const p = DoclyCore.parsePath(clientConfig(resolved), rest);
    if (resolved.publicDir && /\.[A-Za-z0-9]{1,8}$/.test(rest)) {
        const file = await readPublicFile(resolved.publicDir, rest);
        if (file)
            return { status: 200, headers: { "content-type": file.type, "cache-control": "public, max-age=3600" }, body: file.body };
    }
    if (resolved.prefixDefaultLocale && resolved.locales.length && !p.locale) {
        const query = req.searchParams && String(req.searchParams) ? "?" + req.searchParams : "";
        return {
            status: 302,
            headers: { location: `${base}/${resolved.locales[0].code}${rest === "/" ? "/" : rest}${query}`, "cache-control": "no-cache" },
            body: "",
        };
    }
    const negotiated = p.format === "html" && prefersMarkdown(req.header("accept"));
    if (negotiated)
        p.format = "md";
    const pageHeaders = p.format === "html" || negotiated
        ? { vary: "accept", link: `<${base}${rest === "/" || rest === "" ? "/index" : rest.replace(/\/$/, "")}.md>; rel="alternate"; type="text/markdown"` }
        : {};
    const doc = resolved.documents.find((d) => d.name === p.document) || resolved.documents[0];
    const cfg = clientConfig(resolved, doc.name);
    let spec = null;
    let specs = null;
    try {
        spec = await loadSpec(doc, req);
        if (resolved.documents.length > 1)
            specs = await Promise.all(resolved.documents.map(async (d) => ({
                name: d.name,
                spec: d === doc ? spec : await loadSpec(d, req),
            })));
    }
    catch (e) {
        report(`couldn't load the OpenAPI document "${doc.name}"`, e);
    }
    const [guides, changelog] = await Promise.all([
        loadGuides().catch(() => null),
        loadChangelog().catch(() => null),
    ]);
    const input = {
        cfg, spec, specs, guides, changelog,
        route: p.route, locale: p.locale, strings: resolved.strings,
        origin: req.origin, siteUrl: resolved.siteUrl || req.origin,
        redirects: resolved.redirects, socialImage: resolved.socialImage,
    };
    if (p.format !== "html") {
        if (!spec)
            return {
                status: 503,
                headers: { "content-type": TEXT },
                body: NO_DOCUMENT,
            };
        const t = DoclyCore.renderText(input, p.format);
        if (t.location)
            return moved(t.location, req, negotiated ? "" : ".md");
        return {
            status: t.status,
            headers: { "content-type": t.type, "cache-control": "no-cache", ...(negotiated ? pageHeaders : {}) },
            body: t.body,
        };
    }
    const d = DoclyCore.renderDocument({
        ...input,
        template: templates.page,
        assets: { base: base + "/_assets", versions: assetVersions() },
        customCss: resolved.customCss,
        analytics: resolved.analytics,
        headScripts: resolved.headScripts,
    });
    if (d.location)
        return moved(d.location, req);
    return {
        status: spec ? d.status : 200,
        headers: {
            "content-type": HTML,
            "cache-control": "no-cache",
            ...(d.status === 404 ? { vary: "accept" } : pageHeaders),
        },
        body: d.html,
    };
}
export function createHandler(options = {}) {
    const resolved = resolvedOnce(options);
    return async function doclyHandler(request) {
        const url = new URL(request.url);
        const r = await handle(resolved, {
            pathname: url.pathname,
            searchParams: url.searchParams,
            header: (n) => request.headers.get(n),
            origin: url.origin,
            request,
        });
        if (!r)
            return new Response("Not found", { status: 404 });
        return new Response(r.status === 304 || r.status === 204 ? null : r.body, { status: r.status, headers: r.headers });
    };
}
