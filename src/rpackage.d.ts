import type { PackageLinks } from "./rpackage-about.js";
import { vignetteToMarkdown } from "./rpackage-vignette.js";
import type { GuideFile } from "./types.js";
export { vignetteToMarkdown };
export interface RPackageSite {
    name: string;
    title: string;
    version: string;
    /** The address of its logo, such as man/figures/logo.svg. */
    logo: string | null;
    guides: GuideFile[];
    changelog: string | null;
    /** Images the pages use: copy `from` (a path on disk) to `to` (relative to the site's base path). */
    files: Array<{
        from: string;
        to: string;
    }>;
    /** The package's source code, issues and CRAN page. */
    links: PackageLinks;
    /** Its authors, licence and citation as one line of Markdown, for the bottom of each page. */
    footer: string;
    /** The addresses its pages had on a pkgdown site, and where they are now. */
    redirects: Record<string, string>;
    /** The page of each function, to link the names in R code (the `codeLinks` option). */
    codeLinks: Record<string, string>;
    /** The file each page is written in, relative to the package. Lists and overviews have none. */
    writtenIn: Record<string, string>;
    warnings: string[];
    /** A page of your own, with `fn()` in its text linked to its help page. */
    linked(page: GuideFile): GuideFile;
}
/** How to read a package. `reference` and `articles` are the groups in Docly's settings; without them, _pkgdown.yml's are used. */
export interface RPackageOptions {
    /** The URL path the site is served from. */
    base?: string;
    /** The path of its guides under that. */
    guidesRoute?: string;
    reference?: unknown;
    articles?: unknown;
    /** The file those groups are from, for messages. */
    settingsFile?: string;
    /** Whether pages link to the files they are made from, on GitHub, GitLab or Codeberg. Or where those files are, when
     * that isn't in DESCRIPTION: `https://github.com/acme/tools/blob/main/r/`. */
    sourceLinks?: boolean | string;
}
/** DESCRIPTION's fields; a line that starts with a space continues the one above. */
export declare function parseDescription(text: string): Record<string, string>;
/** Reads a package's source folder (the one with DESCRIPTION). */
export declare function readRPackage(dir: string, options?: RPackageOptions): Promise<RPackageSite>;
