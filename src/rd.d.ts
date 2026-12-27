/** R help pages (man/*.Rd) to Markdown, without needing R. */
import { type RdNode } from "./rd-parser.js";
import { type RdRenderOptions } from "./rd-renderer.js";
export type { RdLinker, RdRenderOptions } from "./rd-renderer.js";
export interface RdTopic {
    name: string;
    aliases: string[];
    keywords: string[];
    concepts: string[];
    title: string;
    /** Whether \usage calls the topic's own name, so it reads as "name()". */
    isFunction: boolean;
    nodes: RdNode[];
}
/** What a page's R code (`\Sexpr`) gives: text, or parts of a help page. Null when it can't be known. */
export type RdEvaluator = (code: string, options: string) => {
    text: string;
    isRd: boolean;
} | null;
export declare function parseRd(source: string, evaluate?: RdEvaluator): RdTopic;
/** The page's Markdown, without its title. */
export declare function renderRd(topic: RdTopic, options?: RdRenderOptions): string;
/** The start of a block of code that R leaves alone, from \dontrun. */
export declare const NOT_RUN = "r title=\"Not run\"";
