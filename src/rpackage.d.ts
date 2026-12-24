import type { GuideFile } from "./types.js";
export interface RPackageSite {
    name: string;
    title: string;
    version: string;
    guides: GuideFile[];
    changelog: string | null;
    /** Images the pages use: copy `from` (a path on disk) to `to` (relative to the site's base path). */
    files: Array<{
        from: string;
        to: string;
    }>;
    warnings: string[];
}
/** DESCRIPTION's fields; a line that starts with a space continues the one above. */
export declare function parseDescription(text: string): Record<string, string>;
/** A vignette's source as Markdown: hidden chunks go, the others become plain code blocks. */
export declare function vignetteToMarkdown(source: string): {
    body: string;
    chunks: number;
};
/** Reads a package's source folder (the one with DESCRIPTION). `base` is the URL path the site is served from, and
 * `guidesRoute` the path of its guides under that. */
export declare function readRPackage(dir: string, { base, guidesRoute }?: {
    base?: string;
    guidesRoute?: string;
}): Promise<RPackageSite>;
