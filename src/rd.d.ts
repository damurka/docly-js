interface Macro {
    macro: string;
    option: string | null;
    args: RdNode[][];
}
type RdNode = string | Macro;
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
/** Turns a link to a topic into a URL; null leaves it as text. `pkg` is null for a link inside the package. */
export type RdLinker = (topic: string, pkg: string | null) => string | null;
export interface RdRenderOptions {
    link?: RdLinker;
    /** The URL for a file in man/figures; null shows its alt text. */
    figure?: (file: string) => string | null;
}
export declare function parseRd(source: string): RdTopic;
/** The page's Markdown, without its title. */
export declare function renderRd(topic: RdTopic, options?: RdRenderOptions): string;
export {};
