import { createHandler } from "./index.js";
export function docly(options = {}) {
    return createHandler(options);
}
export default docly;
