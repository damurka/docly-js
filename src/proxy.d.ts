import type { HandleRequest, HandleResponse, ResolvedDocument, ResolvedOptions } from "./types.js";
/** All of a stream; null when it's too large. */
export declare function readAll(stream: unknown, most?: number): Promise<Uint8Array | null>;
export declare function proxy(site: ResolvedOptions, doc: ResolvedDocument, spec: object, req: HandleRequest): Promise<HandleResponse>;
