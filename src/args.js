/** The command line: its options, the help text, and mistakes in it. */
import { _closest as closest } from "./index.js";
export const USAGE = `Usage: docly <command> [options]

Commands:
  build                 Write a static site you can host anywhere
  dev                   Open the site on this computer, with pages that reload when you save
  mcp <url>             Let an AI tool on this computer search the docs at an address (the tool starts it)

With no options, Docly uses openapi.json (or .yaml, .yml) and a folder of guides called "content".

Options:
  --spec <file|url>     OpenAPI document (JSON or YAML) for a single document
  --config <file>       Options file: _docly.yml, docly.config.json, or .js or .mjs (default export).
                        For a .NET site, its appsettings.json
  --out <dir>           Output folder (default: dist)
  --base <path>         URL path the site is served from (default: /)
  --site-url <url>      Public origin, e.g. https://docs.acme.dev (needed for sitemap.xml and canonical links)
  --guides <dir>        Folder of Markdown guides
  --r-package <dir>     R package to document: its help pages, vignettes, README and NEWS (R isn't needed)
  --public <dir>        Folder of images and other files, copied in at the same paths
  --changelog <file>    Markdown changelog, shown with the automatic API diff
  --title <text>        Page title
  --strict              Stop with an error if a link leads nowhere or a setting is misspelled (build)
  --port <number>       Port to use (dev, default: 3000)
  -h, --help            Show this help
  -v, --version         Show the version

Other options (themePreset, tryItPosition, documents, oauth, headerLinks…) go in the config file;
it takes the same options as the docly() handler.`;
const OPTIONS = ["spec", "config", "out", "base", "site-url", "guides", "r-package", "public", "changelog", "title", "port", "development"];
const FLAGS = ["strict"];
export function parseArgs(argv) {
    const args = { _: [] };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "-h" || a === "--help")
            args.help = true;
        else if (a === "-v" || a === "--version")
            args.version = true;
        else if (a.startsWith("--")) {
            const at = a.indexOf("=");
            const k = a.slice(2, at < 0 ? undefined : at);
            if (at < 0 && FLAGS.includes(k)) {
                args[k] = true;
                continue;
            }
            if (!OPTIONS.includes(k)) {
                const near = closest(k, [...OPTIONS, ...FLAGS, "help", "version"]);
                fail(`unknown option --${k}. ${near ? `Did you mean --${near}? ` : ""}"docly --help" lists them; other options go in the config file.`);
            }
            const next = argv[i + 1];
            if (at < 0 && (next === undefined || next.startsWith("--")))
                fail(`--${k} needs a value.`);
            args[k] = at < 0 ? argv[++i] : a.slice(at + 1);
        }
        else
            args._.push(a);
    }
    return args;
}
/** A mistake to show without a stack trace. */
class UserError extends Error {
}
export function fail(msg) {
    throw new UserError(msg);
}
export const explain = (e) => e instanceof UserError ? e.message : String(e?.stack ?? e);
