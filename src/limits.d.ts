/** How often something may happen: for each reader, and for all of them together. */
import type { AskAiOptions } from "./types.js";
export declare function checkAskAi(ai: AskAiOptions): void;
/** Counts in the memory of this server, from the first time in each period. */
export declare class Limit {
    private most;
    private period;
    private seen;
    constructor(most: number, period: number);
    /** The seconds until there is room again; 0 when there is some now. */
    wait(who: string): number;
    count(who: string): void;
    private forget;
}
/** One reader's address. A home or office has a whole /64 of IPv6 addresses, so those count as one. */
export declare function readerOf(address: string | null | undefined): string;
