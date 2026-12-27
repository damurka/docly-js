import type { PackageLinks } from "./rpackage-about.js";
/** A topic's help in another package. A name with other signs in it, such as "%>%", opens the package's own page. */
export declare function helpPage(pkg: string, topic: string, isFile?: boolean): string;
/** Where functions of other packages are documented, for links inside code. */
export declare const packageHelp: (own: string) => Record<string, string>;
/** Gives a file's address where the package's code is, or null. `at` is an address of your own; `folder` is where the
 * package is in its repository. */
export declare function sourceLinker(links: PackageLinks, at: string | boolean | undefined, folder: string): (file: string) => string | null;
/** Links "#12", "acme/tools#12" and "@someone" to where the package's issues are. */
export declare function linkMentions(text: string, links: PackageLinks): string;
/** Puts the day CRAN had each version under its heading. `released` is "1.0.0=2026-01-31,1.1.0=…". */
export declare function releaseDates(text: string, released: string): string;
