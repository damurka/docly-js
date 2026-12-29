/** The text of docs that another app serves, from its ai/corpus.json. */
import { DoclyCore } from "../dist/core.js";
import type { SearchSettings } from "./types.js";
type Corpus = ReturnType<typeof DoclyCore.readCorpus>;
export declare class RemoteCorpus {
    private url;
    private settings;
    private report;
    private kept;
    private checkedAt;
    private asking;
    constructor(url: string, settings: SearchSettings, report: (what: string, e: unknown) => void);
    /** The last copy, when it's new enough or there is no better one. */
    get(): Promise<Corpus>;
    private ask;
}
export {};
