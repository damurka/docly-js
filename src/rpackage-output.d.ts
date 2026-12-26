/** Runs fn on a Markdown document's text, leaving fenced code alone. */
export declare function outsideCode(md: string, fn: (text: string) => string): string;
/** Marks R's answers as output, when they come straight after its code. Text loses the "##" or "#>" that knitr puts
 * before each line; plots and tables go in an ":::output" block. */
export declare function markOutput(md: string): string;
