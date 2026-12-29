/** Errors about a name that isn't there, with the one that was probably meant. */
import { readdirSync } from "node:fs";
import { basename, dirname, extname, join, relative } from "node:path";
import { _closest as closest } from "./index.js";
import { fail } from "./args.js";
/** Stops with "spec file not found: api.yaml", where Docly looked, and a file with a similar name. */
export function missing(what, given, path) {
    let near = null;
    try {
        const names = readdirSync(dirname(path));
        const stem = (f) => basename(f, extname(f)).toLowerCase();
        // openapi.yml for openapi.yaml, before a name that is only alike
        near = names.find((n) => extname(n) && stem(n) === stem(path)) ?? closest(basename(path), names);
    }
    catch { /* the folder isn't there either */ }
    fail(`${what} not found: ${given}\n  Docly looked for ${path}${near ? `\n  Did you mean ${relative(process.cwd(), join(dirname(path), near)).replaceAll("\\", "/")}?` : ""}`);
}
