import type { CreateAskOptions, HandleRequest, HandleResponse } from "./types.js";
export declare class AskHandler {
    private options;
    private docs;
    private questions;
    /** The sites whose pages may ask. */
    private origins;
    constructor(url: string, options: CreateAskOptions);
    handle(req: HandleRequest): Promise<HandleResponse>;
}
