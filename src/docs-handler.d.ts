import type { AskedQuestion, HandleRequest, HandleResponse, PreparedQuestion, ResolvedOptionsWithLoaders, SearchResult, SearchSettings } from "./types.js";
export declare function prefersMarkdown(accept: string | null | undefined): boolean;
/** `at`: where Docly's own files are, such as "/docs/_assets". */
export declare const renderOAuthRedirect: (at?: string) => string;
/** Says what went wrong in the server's log, at most once a minute. Readers never see it: it can name private hosts. */
export declare function report(what: string, error: unknown): void;
/** Answers the requests for a site, with a method for each kind of address. */
export declare class DocsHandler {
    private site;
    private redirectsChecked;
    private corpora;
    private questions;
    private feedback;
    constructor(site: ResolvedOptionsWithLoaders);
    /** Null for an address that isn't the site's. */
    handle(req: HandleRequest): Promise<HandleResponse | null>;
    /**
     * Where the app has its OpenAPI document. It's never a page: with the docs at the top of the site, making one would
     * ask for the document, which would ask for the page again, without end.
     */
    private isDocument;
    /** `path` is the address below the site's own. */
    private respond;
    /** The sections of the site that best match a question. */
    search(question: string, options: {
        language?: string;
        budget?: number;
    }, req: HandleRequest | null): Promise<SearchResult[]>;
    /** What to send a model for a question. */
    prepare(asked: AskedQuestion, settings: SearchSettings, req: HandleRequest | null): Promise<PreparedQuestion>;
    private corpus;
    /** All of the site's text in one file. */
    private corpusFile;
    /** Docly's own scripts and styles, and the site's CSS. */
    private asset;
    /** What the site knows of the reader, for their name and keys. */
    private reader;
    /** An OpenAPI document that the browser can't get by itself. */
    private spec;
    /** A reader's request to the API. */
    private proxy;
    private publicFile;
    /** A page, as HTML or in another format: Markdown, llms.txt, the sitemap. */
    private page;
    private render;
    private html;
    /** The language the reader picked in the menu, which keeps it in a cookie, or else the site's first. */
    private pickedLocale;
    private toLocale;
    /** What the renderer makes a page from. */
    private pageInput;
    /** Says once, in the server's log, which redirects lead to a page that doesn't exist. */
    private checkRedirects;
    /** For a search that no reader asked for. */
    private noRequest;
    /** Null when it can't be loaded; the server's log says why. */
    private loadSpec;
}
