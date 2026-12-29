/** The types for Ask AI, searching the docs from code, and feedback. */
import type { DoclyAnswer, SearchResult } from "./types.js";
export interface AskAiOptions {
    /** Asks your AI, in any way you like. Give the answer as text, as pieces of text while they come, or as a Response of your own. */
    answer: (question: DoclyQuestion) => DoclyAnswer | Promise<DoclyAnswer>;
    /** Your own rules for the assistant, after Docly's. */
    instructions?: string;
    /** Your own rules instead of Docly's. Say here that it must answer from the pages only. Docly still adds the pages. */
    rules?: string;
    /** The most characters of your docs to send with a question (default 24000, about 6000 tokens). */
    contextCharacters?: number;
    /** The most questions one reader may ask in an hour. Readers are told apart by their address. */
    perReaderPerHour?: number;
    /** The most questions that everyone together may ask in a day. Both are counted in this server's memory. */
    perDay?: number;
    /** Who is asking, for `perReaderPerHour`: a user's id, or their address. Express knows the address by itself. */
    reader?: (request: any) => string | null | undefined;
}
/** For answers about docs that another app serves. */
export interface CreateAskOptions extends AskAiOptions, Pick<SearchSettings, "title" | "keepSeconds"> {
    /** Sites whose pages may ask, such as "https://acme.dev". The site that the docs' file comes from always may. */
    origins?: string[];
}
export interface DoclyQuestion {
    /** What the reader wrote. */
    question: string;
    /** The language of the page they are on. */
    language: string;
    /** What to tell the model first: how to answer, and the pages to answer from. */
    system: string;
    /** The last few messages, ending with the question. */
    messages: Array<{
        role: "user" | "assistant";
        content: string;
    }>;
    /** The pages in `system`, the best first. */
    sources: Array<{
        title: string;
        url: string;
    }>;
    /** The reader's request, as your framework has it. */
    request: unknown;
    /** Stops when the reader leaves or stops the answer. */
    signal?: AbortSignal;
}
/** A question as a page of the docs sends it. */
export interface AskedQuestion {
    question: string;
    /** The page the reader is on. `markdown` is used when the docs have no page at `url`. */
    context?: {
        url?: string;
        label?: string;
        markdown?: string;
    } | null;
    history?: Array<{
        role: string;
        content: string;
    }>;
    locale?: string | null;
}
/** What to send a model for a question. */
export interface PreparedQuestion extends Omit<DoclyQuestion, "request" | "signal"> {
    /** Why it can't be asked, for the reader. The rest is then empty. */
    error?: string;
}
export interface SearchSettings extends Pick<AskAiOptions, "rules" | "instructions" | "contextCharacters"> {
    /** The site's name, as Docly's rules use it. By default, the title of the docs. */
    title?: string;
    /** How long a copy from another app is used before asking if it has changed (default 60). */
    keepSeconds?: number;
}
export interface DoclySearch {
    (question: string, options?: {
        language?: string;
        budget?: number;
        request?: Request;
    }): Promise<SearchResult[]>;
    prepare(asked: AskedQuestion, settings?: SearchSettings & {
        request?: Request;
    }): Promise<PreparedQuestion>;
}
/** An answer to "Was this page helpful?". */
export interface DoclyFeedback {
    /** The page's address below the docs, without its language. */
    page: string;
    helpful: boolean;
    /** The language of the page; null when the site has one. */
    locale: string | null;
    /** When, as in "2026-12-29T10:00:00.000Z". */
    at: string;
}
