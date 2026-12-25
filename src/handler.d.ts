import type { DoclyOptions, HandleRequest, HandleResponse, ResolvedOptionsWithLoaders } from "./types.js";
export declare function prefersMarkdown(accept: string | null | undefined): boolean;
export declare const renderOAuthRedirect: () => string;
/** Says what went wrong in the server's log, at most once a minute. Readers never see it: it can name private hosts. */
export declare function report(what: string, error: unknown): void;
export declare function handle(resolved: ResolvedOptionsWithLoaders, req: HandleRequest): Promise<HandleResponse | null>;
export declare function createHandler(options?: DoclyOptions): (request: Request) => Promise<Response>;
