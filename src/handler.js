import { DocsHandler } from "./docs-handler.js";
import { resolvedOnce } from "./options.js";
import { readAll } from "./proxy.js";
export { prefersMarkdown, renderOAuthRedirect, report } from "./docs-handler.js";
/** Answers a request for a site; null for an address that isn't the site's. */
export const handle = (resolved, req) => new DocsHandler(resolved).handle(req);
export function createHandler(options = {}) {
    const docs = new DocsHandler(resolvedOnce(options));
    return async function doclyHandler(request) {
        const url = new URL(request.url);
        const r = await docs.handle({
            pathname: url.pathname,
            searchParams: url.searchParams,
            header: (n) => request.headers.get(n),
            origin: url.origin,
            request,
            method: request.method,
            body: () => readAll(request.body),
        });
        if (!r)
            return new Response("Not found", { status: 404 });
        return new Response(r.status === 304 || r.status === 204 ? null : r.body, { status: r.status, headers: r.headers });
    };
}
