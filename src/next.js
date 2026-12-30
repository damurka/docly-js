import { createHandler } from "./index.js";
/** `settings` can also name a settings file, `"_docly.yml"`; what `more` has then wins over it. */
export function docly(settings = {}, more) {
    return createHandler(settings, more);
}
export default docly;
