import type { DoclyOptions, HandleRequest, HandleResponse, ResolvedOptionsWithLoaders, SearchResult } from "./types.js";
export { prefersMarkdown, renderOAuthRedirect, report } from "./docs-handler.js";
/** Answers a request for a site; null for an address that isn't the site's. */
export declare const handle: (resolved: ResolvedOptionsWithLoaders, req: HandleRequest) => Promise<HandleResponse | null>;
/**
 * Searches the docs from your own code, such as an assistant's: the sections that best match a question. It takes the
 * same options as the docs. `request` is needed when your OpenAPI document depends on it.
 */
export declare function createSearch(options?: DoclyOptions): (question: string, options?: {
    language?: string;
    budget?: number;
    request?: Request;
}) => Promise<SearchResult[]>;
export declare function createHandler(options?: DoclyOptions): (request: Request) => Promise<Response>;
