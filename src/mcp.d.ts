/** The docs' address for AI tools, `/mcp`: they can search the docs and read a page. */
import { DoclyCore } from "../dist/core.js";
import type { HandleRequest, HandleResponse } from "./types.js";
type Corpus = ReturnType<typeof DoclyCore.buildCorpus>;
/** Whether the request is for this address, and not for a page that has the same one. */
export declare const isForMcp: (req: HandleRequest) => boolean;
export declare function answerMcp(site: {
    title?: string;
    siteUrl?: string | null;
}, corpus: () => Promise<Corpus>, req: HandleRequest, report: (what: string, e: unknown) => void): Promise<HandleResponse>;
export {};
