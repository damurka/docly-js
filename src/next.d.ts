import type { DoclyOptions } from "./index.js";
export declare function docly(options?: DoclyOptions): (request: Request) => Promise<Response>;
export default docly;
