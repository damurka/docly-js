import type { HandleRequest, HandleResponse, ResolvedOptionsWithLoaders } from "./types.js";
export declare function prefersMarkdown(accept: string | null | undefined): boolean;
export declare const renderOAuthRedirect: () => string;
/** Says what went wrong in the server's log, at most once a minute. Readers never see it: it can name private hosts. */
export declare function report(what: string, error: unknown): void;
/** Answers the requests for a site, with a method for each kind of address. */
export declare class DocsHandler {
    private site;
    constructor(site: ResolvedOptionsWithLoaders);
    /** Null for an address that isn't the site's. */
    handle(req: HandleRequest): Promise<HandleResponse | null>;
    /** `path` is the address below the site's own. */
    private respond;
    /** Docly's own scripts and styles. */
    private asset;
    /** What the site knows of the reader, for their name and keys. */
    private reader;
    /** An OpenAPI document that the browser can't get by itself. */
    private spec;
    private publicFile;
    /** A page, as HTML or in another format: Markdown, llms.txt, the sitemap. */
    private page;
    private html;
    /** To the same page in the site's first language. */
    private toLocale;
    /** What the renderer makes a page from. */
    private pageInput;
    /** Null when it can't be loaded; the server's log says why. */
    private loadSpec;
}
