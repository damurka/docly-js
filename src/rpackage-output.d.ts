/** Marks R's answers as output, when they come straight after its code. Text loses the "##" or "#>" that knitr puts
 * before each line; plots and tables go in an ":::output" block. */
export declare function markOutput(md: string): string;
