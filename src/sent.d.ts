/** Reads what the docs' own pages send to the docs' server. */
import type { HandleRequest, HandleResponse } from "./types.js";
export declare const NO_STORE: {
    "cache-control": string;
};
export declare const refused: (status: number, error: string, more?: {
    code?: string;
    headers?: Record<string, string>;
}) => HandleResponse;
/** `what` is its name for people: "question" or "feedback". `allowed` is for a page of another site that may send it. */
export declare function readJson(req: HandleRequest, most: number, what: string, allowed?: boolean): Promise<{
    sent: Record<string, unknown>;
} | {
    refusal: HandleResponse;
}>;
