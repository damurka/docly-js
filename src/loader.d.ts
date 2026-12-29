import type { GuideFile, HandleRequest, Loaders, ResolvedDocument, ResolvedOptions } from "./types.js";
/** An address on another site, or on this one in full. */
export declare const isFullAddress: (spec: unknown) => spec is string;
/** Loads what a site is made of: its OpenAPI documents, its guides and its changelog. */
export declare class DocumentLoader implements Loaders {
    private site;
    private cache;
    private files;
    private warned;
    constructor(site: ResolvedOptions);
    loadSpec(doc: ResolvedDocument, req: HandleRequest): Promise<object>;
    loadGuides(): Promise<GuideFile[] | null>;
    loadChangelog(): Promise<string | null>;
    /**
     * One that takes the request can answer each one differently, so its answer isn't kept. One that doesn't can still
     * find the reader (Next's cookies()), so each reader has their own.
     */
    private callSpec;
    private fetchSpec;
    /** A request can name any host, and the document would come from there. */
    private checkHost;
    /**
     * Fetches a path of the site that was asked for. A request can name any host, so a redirect is followed on that host
     * only: another one could lead to a server that just this one can reach.
     */
    private fetchHere;
    /**
     * The reader's cookies and keys are for this site only, and never go from https to http. Behind a proxy the request
     * can look like http, or have the proxy's host.
     */
    private isOwn;
}
