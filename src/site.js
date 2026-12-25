/** The site to build: the options of the command line and the config file, and the files they name. */
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, isAbsolute, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readGuides, readRPackage, resolveOptions } from "./index.js";
import { fail, USAGE } from "./args.js";
async function loadConfig(file) {
    const path = resolve(file);
    if (!existsSync(path))
        fail(`config file not found: ${file}`);
    if (extname(path) === ".json") {
        try {
            return { config: JSON.parse(readFileSync(path, "utf8")), dir: dirname(path) };
        }
        catch (e) {
            fail(`${file} isn't valid JSON: ${e.message}`);
        }
    }
    // The time in the address loads a changed file again (docly dev).
    const mod = await import(`${pathToFileURL(path).href}?t=${statSync(path).mtimeMs}`);
    return { config: mod.default ?? mod, dir: dirname(path) };
}
/** A spec's file. "/openapi.json" is in the site's folder, as on a server, or else a full path on this computer. */
export function specFile(dir, spec) {
    const inFolder = resolve(dir, spec.replace(/^\//, ""));
    return !existsSync(inFolder) && existsSync(spec) && isAbsolute(spec) ? spec : inFolder;
}
/** The options of the command line and the config file together. */
export async function readSite(args) {
    let config = {};
    let dir = process.cwd();
    const configFile = args.config ??
        ["docly.config.json", "docly.config.mjs", "docly.config.js"].find((f) => existsSync(f));
    if (configFile)
        ({ config, dir } = await loadConfig(configFile));
    if (args.spec)
        config = { ...config, spec: args.spec, documents: undefined };
    if (args.title)
        config = { ...config, title: args.title };
    if (args.guides)
        config = { ...config, guides: resolve(args.guides) };
    if (args.public)
        config = { ...config, publicDir: resolve(args.public) };
    if (args.changelog)
        config = { ...config, changelog: resolve(args.changelog) };
    if (args["site-url"])
        config = { ...config, siteUrl: args["site-url"] };
    // An R package is a guides site of its own; --guides (or `guides`) adds pages to it, or replaces those at the same path.
    const rDir = args["r-package"] ? resolve(args["r-package"]) : config.rPackage ? resolve(dir, config.rPackage) : null;
    let rPackage = null;
    if (rDir) {
        const site = (args.base ?? config.basePath ?? "").replace(/^\/+|\/+$/g, "");
        try {
            rPackage = await readRPackage(rDir, {
                base: site && "/" + site,
                guidesRoute: String(config.guidesRoute ?? "").replace(/^\/+|\/+$/g, ""),
            });
        }
        catch (e) {
            fail(e.message.replace(/^docly: /, ""));
        }
        config = {
            title: rPackage.name, guidesRoute: "",
            ...config,
            spec: config.spec ?? (config.documents ? undefined : false),
        };
    }
    if (config.spec === undefined && !config.documents)
        fail("no spec given. Pass --spec openapi.json or add one to docly.config.json.\n\n" + USAGE);
    let cssFile = null;
    // `customCss: "theme.css"` names a file beside the config; anything else is the CSS itself.
    if (typeof config.customCss === "string" && /^[^{}\n;]+\.css$/i.test(config.customCss.trim())) {
        const file = resolve(dir, config.customCss.trim());
        if (!existsSync(file))
            fail(`customCss file not found: ${config.customCss}`);
        cssFile = file;
        config = { ...config, customCss: readFileSync(file, "utf8") };
    }
    let opts;
    try {
        opts = resolveOptions({
            ...config,
            basePath: args.base ?? config.basePath ?? "/",
        });
    }
    catch (e) {
        fail(e.message.replace(/^docly: /, ""));
    }
    return { config, dir, configFile, cssFile, rDir, rPackage, opts };
}
export function guidesFolder({ opts, dir }) {
    const guides = opts.guides;
    const folder = typeof guides === "string" ? guides : guides && typeof guides === "object" && "dir" in guides ? guides.dir : null;
    return folder && resolve(dir, folder);
}
export async function readAllGuides(site) {
    const folder = guidesFolder(site);
    if (folder && !existsSync(folder))
        fail(`guides folder not found: ${folder}`);
    const own = Array.isArray(site.opts.guides) ? site.opts.guides : folder ? await readGuides(folder) : null;
    if (!site.rPackage)
        return own;
    return [
        ...site.rPackage.guides.filter((g) => !own?.some((o) => o.path === g.path)).map((g) => ({ ...g, generated: true })),
        ...(own ?? []),
    ];
}
export const readChangelog = ({ opts, dir, rPackage }) => !opts.changelog
    ? rPackage?.changelog ?? null
    : typeof opts.changelog === "object" && "source" in opts.changelog
        ? opts.changelog.source
        : readFileSync(resolve(dir, opts.changelog), "utf8");
export const explainPartial = (p) => p.reason === "missing"
    ? `${p.file} includes ${p.include}, which doesn't exist.`
    : `${p.file} includes ${p.include}, but the files include each other or are too long together.`;
