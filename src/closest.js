/** Errors about a name that isn't there, with the one that was probably meant. */
import { readdirSync } from "node:fs";
import { basename, dirname, extname, join, relative } from "node:path";
import { fail } from "./args.js";
/** How many letters to add, remove or change to get from one text to the other. */
function distance(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++)
            next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        row = next;
    }
    return row[b.length];
}
/** The name most like `name`, or null when none is close. */
export function closest(name, names) {
    const plain = (s) => s.toLowerCase().replace(/[-_. ]/g, "");
    const found = names.map((n) => ({ n, far: distance(plain(name), plain(n)) })).sort((a, b) => a.far - b.far)[0];
    return found && found.far <= Math.ceil(name.length / 3) ? found.n : null;
}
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
