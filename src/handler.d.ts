import type { DoclyOptions, HandleRequest, HandleResponse, ResolvedOptionsWithLoaders } from "./types.js";
export { prefersMarkdown, renderOAuthRedirect, report } from "./docs-handler.js";
/** Answers a request for a site; null for an address that isn't the site's. */
export declare const handle: (resolved: ResolvedOptionsWithLoaders, req: HandleRequest) => Promise<HandleResponse | null>;
export declare function createHandler(options?: DoclyOptions): (request: Request) => Promise<Response>;
