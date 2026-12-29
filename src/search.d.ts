import type { DoclyOptions, DoclySearch, HandleRequest, SearchSettings } from "./types.js";
export declare const searchOf: (source: DoclyOptions | string, settings: SearchSettings, from: (request: Request) => HandleRequest) => DoclySearch;
