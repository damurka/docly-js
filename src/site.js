/** The site to build: the options of the command line and the config file, and the files they name. */
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { DoclyCore, readGuides, readRPackage, resolveOptions } from "./index.js";
import { fail, USAGE } from "./args.js";
import { missing } from "./closest.js";
const CONFIG_FILES = ["_docly.yml", "_docly.yaml", "docly.config.json", "docly.config.mjs", "docly.config.js"];
const isYaml = (file) => /\.ya?ml$/i.test(file);
// What someone who comes from pkgdown may have in the file, and Docly's names for it.
const PKGDOWN_SETTINGS = { url: "siteUrl", template: "themePreset", navbar: "headerLinks" };
async function loadConfig(file) {
    const path = resolve(file);
    if (!existsSync(path))
        missing("config file", file, path);
    if (extname(path) === ".json") {
        try {
            return { config: JSON.parse(readFileSync(path, "utf8")), dir: dirname(path) };
        }
        catch (e) {
            fail(`${file} isn't valid JSON: ${e.message}`);
        }
    }
    if (isYaml(path)) {
        let config;
        try {
            config = DoclyCore.parseSpec(readFileSync(path, "utf8").replace(/^\uFEFF/, "")) ?? {};
        }
        catch (e) {
            fail(`${file} isn't valid YAML: ${e.message}`);
        }
        if (typeof config !== "object" || Array.isArray(config))
            fail(`${file} needs settings such as "themePreset: ocean", each on a line of its own.`);
        return { config: config, dir: dirname(path) };
    }
    // The time in the address loads a changed file again (docly dev).
    const mod = await import(`${pathToFileURL(path).href}?t=${statSync(path).mtimeMs}`);
    return { config: mod.default ?? mod, dir: dirname(path) };
}
/** A package's version, logo, links to its code and issues, and footer, for a site that has none of its own. */
function linksOf({ links, footer, version, logo }) {
    const { repository, bugs, cran } = links;
    const host = repository && /\/\/(github|gitlab|codeberg)\./i.exec(repository)?.[1].toLowerCase();
    const text = host === "github" ? "GitHub" : host === "gitlab" ? "GitLab" : "Codeberg";
    const header = [
        ...(repository ? [{ text, url: repository, ...(host === "github" ? { icon: "github" } : {}) }] : []),
        ...(cran ? [{ text: "CRAN", url: cran, icon: "cran" }] : []),
    ];
    return {
        ...(version ? { versionLabel: version } : {}),
        ...(logo ? { logoUrl: logo } : {}),
        ...(header.length ? { headerLinks: header } : {}),
        ...(bugs ? { helpLinks: [{ text: "Report a problem", url: bugs }] } : {}),
        ...(footer ? { footerText: footer } : {}),
    };
}
/** A spec's file. "/openapi.json" is in the site's folder, as on a server, or else a full path on this computer. */
export function specFile(dir, spec) {
    const inFolder = resolve(dir, spec.replace(/^\//, ""));
    return !existsSync(inFolder) && existsSync(spec) && isAbsolute(spec) ? spec : inFolder;
}
function sourceLinks(value) {
    if (value === undefined || value === null || typeof value === "boolean")
        return value ?? undefined;
    if (typeof value === "string" && /^https?:\/\//i.test(value))
        return value;
    return fail('sourceLinks is true, false, or the address of the package\'s files, such as "https://github.com/acme/tools/blob/main/r/".');
}
/** The options of the command line and the config file together. */
export async function readSite(args) {
    let config = {};
    let dir = process.cwd();
    const rArg = args["r-package"];
    const configFile = args.config ??
        CONFIG_FILES.find((f) => existsSync(f)) ??
        (rArg && CONFIG_FILES.filter(isYaml).map((f) => join(rArg, f)).find((f) => existsSync(f)));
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
    // _docly.yml beside a DESCRIPTION is for that package.
    const beside = !!configFile && isYaml(configFile) && existsSync(join(dir, "DESCRIPTION"));
    const rDir = rArg ? resolve(rArg) : config.rPackage ? resolve(dir, config.rPackage) : beside ? dir : null;
    let rPackage = null;
    if (rDir) {
        const site = (args.base ?? config.basePath ?? "").replace(/^\/+|\/+$/g, "");
        try {
            rPackage = await readRPackage(rDir, {
                base: site && "/" + site,
                guidesRoute: String(config.guidesRoute ?? "").replace(/^\/+|\/+$/g, ""),
                reference: config.reference ?? undefined,
                articles: config.articles ?? undefined,
                settingsFile: configFile && basename(configFile),
                sourceLinks: sourceLinks(config.sourceLinks),
            });
        }
        catch (e) {
            fail(e.message.replace(/^docly: /, ""));
        }
        if (configFile && isYaml(configFile))
            for (const [theirs, ours] of Object.entries(PKGDOWN_SETTINGS))
                if (theirs in config)
                    rPackage.warnings.push(`${basename(configFile)}: "${theirs}" is a pkgdown setting. Docly's is called ${ours}.`);
        config = {
            title: rPackage.name, guidesRoute: "",
            ...linksOf(rPackage),
            ...config,
            // Your own redirects come after, so they win.
            redirects: { ...rPackage.redirects, ...config.redirects },
            codeLinks: rPackage.codeLinks,
            spec: config.spec ?? (config.documents ? undefined : false),
        };
    }
    if (config.spec === undefined && !config.documents)
        fail("no spec given. Pass --spec openapi.json or add one to docly.config.json or _docly.yml.\n\n" + USAGE);
    let cssFile = null;
    // `customCss: "theme.css"` names a file beside the config; anything else is the CSS itself.
    if (typeof config.customCss === "string" && /^[^{}\n;]+\.css$/i.test(config.customCss.trim())) {
        const file = resolve(dir, config.customCss.trim());
        if (!existsSync(file))
            missing("customCss file", config.customCss, file);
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
        missing("guides folder", String(site.opts.guides), folder);
    const own = Array.isArray(site.opts.guides) ? site.opts.guides : folder ? await readGuides(folder) : null;
    if (!site.rPackage)
        return own;
    const { linked } = site.rPackage;
    return [
        ...site.rPackage.guides.filter((g) => !own?.some((o) => o.path === g.path)).map((g) => ({ ...g, generated: true })),
        ...(own ?? []).map(linked),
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
