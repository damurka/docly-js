import { AskHandler } from "./ask-remote.js";
import { DocsHandler } from "./docs-handler.js";
import { resolvedOnce } from "./options.js";
import { readAll } from "./proxy.js";
import { searchOf } from "./search.js";
import { settingsOf } from "./settings-file.js";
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
 * same options as the docs, or the full address of the `ai/corpus.json` of docs that another app serves. `request` is
 * needed when your OpenAPI document depends on it. Its `prepare` gives what to send a model for a reader's question.
 */
export const createSearch = (source = {}, settings = {}) => searchOf(source, settings, fromRequest);
/** Answers requests for the docs. `settings` can also name a settings file, `"_docly.yml"`; what `more` has then wins over it. */
export function createHandler(settings = {}, more) {
    const options = settingsOf(settings, more);
    if (options.askAi)
        knowsReaders(options.askAi);
    const docs = new DocsHandler(resolvedOnce(options));
    return async function doclyHandler(request) {
        const r = await docs.handle(fromRequest(request));
        return r ? toResponse(r) : new Response("Not found", { status: 404 });
    };
}
/**
 * Answers readers' questions about docs that another app serves. `corpusUrl` is the full address of their `ai/corpus.json`.
 * Set `askAiEndpoint` there to the address where you serve this.
 */
export function createAsk(corpusUrl, options) {
    knowsReaders(options);
    const docs = new AskHandler(corpusUrl, options);
    return async (request) => toResponse(await docs.handle(fromRequest(request)));
}
/** A Request doesn't say who sent it. Without that, one reader could use up everyone's questions. */
function knowsReaders(ai) {
    if (ai.perReaderPerHour && !ai.reader)
        throw new Error('docly: askAi.perReaderPerHour needs askAi.reader here, which says who is asking. Behind a proxy that sets it: reader: (request) => request.headers.get("x-forwarded-for")');
}
const toResponse = (r) => new Response(r.status === 304 || r.status === 204 ? null : r.body, { status: r.status, headers: r.headers });
