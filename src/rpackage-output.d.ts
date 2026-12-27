/** Runs fn on a Markdown document's text, leaving fenced code alone. */
export declare function outsideCode(md: string, fn: (text: string) => string): string;
/** R Markdown's `\\(a\\)` and `\\[a\\]` as `$a$` and `$$a$$`. A `\\[` inside a line is an ordinary bracket. */
export declare function texMaths(text: string): string;
/** A vignette's text under its title: with `#` for its sections, each heading goes one level down. */
export declare function underTitle(md: string, title: string): string;
/** Marks R's answers as output, when they come straight after its code. Text loses the "##" or "#>" that knitr puts
 * before each line; plots and tables go in an ":::output" block. */
export declare function markOutput(md: string): string;
/** Changes a text, but leaves the links and images in it whole. */
export declare function outsideLinks(text: string, fn: (text: string) => string): string;
/** Links `fn()` and `pkg::fn()` in text to their help pages. `link` gives a topic's address, or null. */
export declare function linkCalls(text: string, name: string, link: (topic: string, pkg: string | null) => string | null): string;
