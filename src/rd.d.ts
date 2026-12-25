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
export declare function parseRd(source: string): RdTopic;
/** The page's Markdown, without its title. */
export declare function renderRd(topic: RdTopic, options?: RdRenderOptions): string;
