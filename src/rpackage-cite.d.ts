import type { Citation } from "./rpackage-code.js";
/** Reads BibTeX. What isn't an entry, or is broken, is skipped. */
export declare function readBibtex(text: string): Map<string, Citation>;
/** The text with its citations written out, and the list of what they cite at its end. */
export declare function cite(md: string, library: Map<string, Citation>, missing: (key: string) => void): string;
