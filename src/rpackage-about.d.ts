import type { Citation } from "./rpackage-code.js";
export interface AboutPage {
    path: string;
    title: string;
    label?: string;
    description?: string;
    body: string; /** The file it is from, when that has links and pictures. */
    file?: string;
}
export interface PackageLinks {
    /** Where the source code is, on GitHub, GitLab or Codeberg. */
    repository: string | null;
    bugs: string | null;
    cran: string | null;
}
type Info = Record<string, string>;
type Read = (file: string) => Promise<string | null>;
export declare function packageLinks(info: Info): PackageLinks;
/** BibTeX's text without its marks: "M{\"a}chler" is "Mächler". */
export declare const plain: (s: string) => string;
export declare function reference(c: Citation): string;
/** The pages, and the links to the package's other places. */
export declare function aboutPages(info: Info, read: Read, warn: (message: string) => void, today?: string): Promise<{
    pages: AboutPage[];
    links: PackageLinks;
    footer: string;
}>;
export {};
