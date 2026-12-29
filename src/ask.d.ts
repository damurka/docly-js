/** The site's text for AI: the file with all of it, searching in it, and answering readers' questions from it (askAi). */
import { DoclyCore } from "../dist/core.js";
import type { AskAiOptions, AskedQuestion, HandleRequest, HandleResponse, PreparedQuestion, ResolvedOptions, SearchResult, SearchSettings } from "./types.js";
type Corpus = ReturnType<typeof DoclyCore.buildCorpus>;
/** Keeps what it makes for as long as the pages stay the same. Readers can each have their own API document, so there can be a few. */
export declare class CorpusStore {
    private site;
    private kept;
    constructor(site: ResolvedOptions);
    /** `input` is what a page is made from. */
    get(input: Record<string, unknown>): Corpus;
    private build;
}
export declare const searchIn: (corpus: Corpus, question: string, options: {
    language?: string;
    budget?: number;
}) => SearchResult[];
/** What to send a model for a question: the same as `askAi` gives its function. */
export declare function prepareIn(corpus: Corpus, asked: AskedQuestion, { title, rules, instructions, contextCharacters }: SearchSettings): PreparedQuestion;
/** How many questions there may still be: from one reader in an hour, and from everyone in a day. */
export declare class Questions {
    private ai;
    private hour;
    private day;
    constructor(ai: AskAiOptions);
    /** Null when there is room. */
    refusal(req: HandleRequest): HandleResponse | null;
    count(req: HandleRequest): void;
    private who;
}
/** Answers a reader's question: Docly finds the pages and writes the rules, and the site's `answer` asks its model. */
export declare function answerQuestion(site: {
    title?: string;
    allowed?: boolean;
}, ai: AskAiOptions, questions: Questions, corpus: () => Promise<Corpus>, req: HandleRequest, report: (what: string, e: unknown) => void): Promise<HandleResponse>;
/** Writes a body to a Node response, each piece as it comes. */
export declare function writeBody(body: HandleResponse["body"], res: {
    write(data: Uint8Array): unknown;
    end(data?: string | Uint8Array): unknown;
    on?(event: string, listener: () => void): unknown;
}): Promise<void>;
export {};
