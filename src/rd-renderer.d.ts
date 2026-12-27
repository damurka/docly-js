/** Parts of a parsed R help page as Markdown. */
import type { Macro, RdNode } from "./rd-parser.js";
/** Turns a link to a topic into a URL; null leaves it as text. `pkg` is null for a link inside the package, and `isFile`
 * says that the topic is the name of its page's file. */
export type RdLinker = (topic: string, pkg: string | null, isFile?: boolean) => string | null;
export interface RdRenderOptions {
    link?: RdLinker;
    /** The URL for a file in man/figures; null shows its alt text. */
    figure?: (file: string) => string | null;
    /** The examples as Markdown, with what they gave; without it, their code is shown. */
    examples?: string;
}
export declare class Renderer {
    private readonly o;
    constructor(o: RdRenderOptions);
    private linkTo;
    private code;
    inline(nodes: RdNode[]): string;
    private wrap;
    private inlineMacro;
    private figure;
    blocks(nodes: RdNode[], level: number): string;
    private block;
    private list;
    /** \item{term}{definition} pairs, as a list so definitions can hold paragraphs, lists and code. */
    definitions(pairs: Macro[], level: number, code?: boolean): string;
    private entry;
    /** The arguments: a table, or a list when a description needs more than one line. */
    arguments(nodes: RdNode[], level: number): string;
    private table;
}
