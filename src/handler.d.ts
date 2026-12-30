import type { CreateAskOptions, DoclyOptions, DoclySearch, HandleRequest, HandleResponse, ResolvedOptionsWithLoaders, SearchSettings } from "./types.js";
export { prefersMarkdown, renderOAuthRedirect, report } from "./docs-handler.js";
/** Answers a request for a site; null for an address that isn't the site's. */
export declare const handle: (resolved: ResolvedOptionsWithLoaders, req: HandleRequest) => Promise<HandleResponse | null>;
/**
 * Searches the docs from your own code, such as an assistant's: the sections that best match a question. It takes the
 * same options as the docs, or the full address of the `ai/corpus.json` of docs that another app serves. `request` is
 * needed when your OpenAPI document depends on it. Its `prepare` gives what to send a model for a reader's question.
 */
export declare const createSearch: (source?: DoclyOptions | string, settings?: SearchSettings) => DoclySearch;
/** Answers requests for the docs. `settings` can also name a settings file, `"_docly.yml"`; what `more` has then wins over it. */
export declare function createHandler(settings?: DoclyOptions | string, more?: DoclyOptions): (request: Request) => Promise<Response>;
/**
 * Answers readers' questions about docs that another app serves. `corpusUrl` is the full address of their `ai/corpus.json`.
 * Set `askAiEndpoint` there to the address where you serve this.
 */
export declare function createAsk(corpusUrl: string, options: CreateAskOptions): (request: Request) => Promise<Response>;
