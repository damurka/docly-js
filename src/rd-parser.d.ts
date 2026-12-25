export interface Macro {
    macro: string;
    option: string | null;
    args: RdNode[][];
}
export type RdNode = string | Macro;
export declare class RdParser {
    private readonly s;
    private i;
    constructor(s: string);
    parse(): RdNode[];
    private nodes;
    private argument;
    private macro;
}
