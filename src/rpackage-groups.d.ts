import type { RdTopic } from "./rd.js";
interface Section {
    title: string;
    desc: string;
    contents: string[];
}
/** The sections of `reference` or `articles`. One without its own title continues the section above (a subtitle). */
export declare function sections(list: unknown): Section[];
/** Picks a section's pages in order. "-name" removes one; as the first entry it starts from everything, as pkgdown does. */
export declare function pick<T>(contents: string[], pool: T[], names: (x: T) => string[], topic: (x: T) => RdTopic | undefined, kind: string, warn: (s: string) => void): T[];
export {};
