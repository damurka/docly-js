import { DocsHandler } from "./docs-handler.js";
import { resolvedOnce } from "./options.js";
import { readAll } from "./proxy.js";
export { prefersMarkdown, renderOAuthRedirect, report } from "./docs-handler.js";
/** Answers a request for a site; null for an address that isn't the site's. */
export const handle = (resolved, req) => handlerOf(resolved).handle(req);
const handlers = new WeakMap();
/** One for each site, as it keeps what it made. */
function handlerOf(resolved) {
    let made = handlers.get(resolved);
    if (!made)
        handlers.set(resolved, (made = new DocsHandler(resolved)));
    return made;
}
function fromRequest(request) {
    const url = new URL(request.url);
    return {
        pathname: url.pathname,
        searchParams: url.searchParams,
        header: (n) => request.headers.get(n),
        origin: url.origin,
        request,
        method: request.method,
        body: () => readAll(request.body),
        signal: request.signal,
    };
}
/**
 * Searches the docs from your own code, such as an assistant's: the sections that best match a question. It takes the
 * same options as the docs. `request` is needed when your OpenAPI document depends on it.
 */
export function createSearch(options = {}) {
    const docs = new DocsHandler(resolvedOnce(options));
    return (question, { request, ...rest } = {}) => docs.search(question, rest, request ? fromRequest(request) : null);
}
export function createHandler(options = {}) {
    const docs = new DocsHandler(resolvedOnce(options));
    return async function doclyHandler(request) {
        const r = await docs.handle(fromRequest(request));
        if (!r)
            return new Response("Not found", { status: 404 });
        return new Response(r.status === 304 || r.status === 204 ? null : r.body, { status: r.status, headers: r.headers });
    };
}
