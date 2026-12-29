import type { HandleRequest, HandleResponse, ResolvedOptions } from "./types.js";
export declare class FeedbackBox {
    private site;
    private report;
    private limit;
    /** The guides' addresses in each language, for as long as the guides stay the same. */
    private pages;
    constructor(site: ResolvedOptions, report: (what: string, e: unknown) => void);
    /** `input` gives what a page is made from. */
    receive(req: HandleRequest, input: () => Promise<Record<string, unknown>>): Promise<HandleResponse>;
    private routes;
    private keep;
}
