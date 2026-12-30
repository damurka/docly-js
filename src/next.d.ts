import type { DoclyOptions } from "./index.js";
/** `settings` can also name a settings file, `"_docly.yml"`; what `more` has then wins over it. */
export declare function docly(settings?: DoclyOptions | string, more?: DoclyOptions): (request: Request) => Promise<Response>;
export default docly;
