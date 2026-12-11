import type { DoclyOptions, HandleRequest, HandleResponse, ResolvedOptionsWithLoaders } from "./types.js";
export declare function prefersMarkdown(accept: string | null | undefined): boolean;
export declare const renderOAuthRedirect: () => string;
export declare function handle(resolved: ResolvedOptionsWithLoaders, req: HandleRequest): Promise<HandleResponse | null>;
export declare function createHandler(options?: DoclyOptions): (request: Request) => Promise<Response>;
//# sourceMappingURL=handler.d.ts.map