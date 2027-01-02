/** The site to build: the options of the command line and the config file, and the files they name. */
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { _parseSettings, _SPEC_FILES as SPEC_FILES, _unknownSettings, readGuides, readRPackage, resolveOptions } from "./index.js";
import { doclySection, fromAppSettings, parseNetJson } from "./appsettings.js";
import { fail } from "./args.js";
import { missing } from "./closest.js";
const CONFIG_FILES = ["_docly.yml", "_docly.yaml", "docly.config.json", "docly.config.mjs", "docly.config.js"];
const isYaml = (file) => /\.ya?ml$/i.test(file);
// What someone who comes from pkgdown may have in the file, and Docly's names for it.
const PKGDOWN_SETTINGS = { url: "siteUrl", template: "themePreset", navbar: "headerLinks" };
// Settings that only the command line has.
const OWN_SETTINGS = ["out", "rPackage", "reference", "articles", "sourceLinks", "$schema", "development"];
async function loadConfig(file) {
    const path = resolve(file);
    if (!existsSync(path))
        missing("config file", file, path);
    const isJson = /\.json$/i.test(path);
    if (isJson || isYaml(path)) {
        const text = readFileSync(path, "utf8");
        const net = isJson ? appSettings(file, text) : null;
        if (net)
            return { config: net.config, dir: dirname(path), netProblems: net.problems };
        try {
            return { config: _parseSettings(file, text), dir: dirname(path) };
        }
        catch (e) {
            fail(e.message.replace(/^docly: /, ""));
        }
    }
    // The time in the address loads a changed file again (docly dev).
    const mod = await import(`${pathToFileURL(path).href}?t=${statSync(path).mtimeMs}`);
    return { config: mod.default ?? mod, dir: dirname(path) };
}
/** The site in a .NET app's settings; null for a file of Docly's own. */
function appSettings(file, text) {
    const isNet = /^appsettings\b/i.test(basename(file));
    let settings;
    try {
        settings = parseNetJson(text);
    }
    catch (e) {
        return isNet ? fail(`${file} isn't valid JSON: ${e.message}`) : null;
    }
    const section = doclySection(settings);
    if (section)
        return fromAppSettings(section);
    return isNet ? fail(`${file} has no "Docly" section, where a .NET site keeps its settings.`) : null;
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
/**
 * `development: auto` puts the site of a version in development, such as 1.2.0.9000, in /dev, beside the released one.
 * `true` does for any version.
 */
function isDevelopment(setting, rDir) {
    if (setting === undefined || setting === null || setting === false || setting === "false")
        return false;
    if (setting === true || setting === "true")
        return true;
    if (setting !== "auto")
        fail('development is true, false or "auto".');
    const version = rDir && existsSync(join(rDir, "DESCRIPTION")) ? /^Version:\s*(\S+)/m.exec(readFileSync(join(rDir, "DESCRIPTION"), "utf8"))?.[1] : null;
    if (!version)
        fail('development: "auto" looks at the version of an R package. For another site, use true or false.');
    return version.split(/[.-]/).length > 3;
}
let told = false; // `docly dev` reads the site again after each change
/** The options of the command line and the config file together. */
export async function readSite(args) {
    let config = {};
    let dir = process.cwd();
    const rArg = args["r-package"];
    const configFile = args.config ??
        CONFIG_FILES.find((f) => existsSync(f)) ??
        (rArg && CONFIG_FILES.filter(isYaml).map((f) => join(rArg, f)).find((f) => existsSync(f)));
    let netProblems;
    if (configFile)
        ({ config, dir, netProblems } = await loadConfig(configFile));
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
    const given = (args.base ?? config.basePath ?? "").replace(/^\/+|\/+$/g, "");
    const dev = args._[0] === "build" && isDevelopment(args.development ?? config.development, rDir);
    const at = [given, dev ? "dev" : ""].filter(Boolean).join("/");
    const others = rDir ? [...OWN_SETTINGS, ...Object.keys(PKGDOWN_SETTINGS)] : OWN_SETTINGS;
    const problems = [..._unknownSettings(config, others), ...(netProblems ?? [])].map((problem) => `${configFile && basename(configFile)}: ${problem}`);
    if (rDir) {
        try {
            rPackage = await readRPackage(rDir, {
                base: at && "/" + at,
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
    const hasContent = !rPackage && !config.guides && config.content === undefined && !!statSync(join(dir, "content"), { throwIfNoEntry: false })?.isDirectory();
    if (netProblems && config.spec === undefined) {
        if (!config.guides && !config.content && !hasContent)
            fail(`${configFile} has no guides. Your app makes its OpenAPI document as it runs, so save that to a file and add --spec.`);
        if (!told)
            console.log("Docly: your app makes its OpenAPI document as it runs, so this has only the guides. To add the API, save the document to a file and use --spec.");
        told = true;
        config = { ...config, spec: false, guidesRoute: config.guidesRoute ?? "guides" };
    }
    if (config.spec === undefined && !config.documents) {
        const spec = SPEC_FILES.find((f) => existsSync(join(dir, f)));
        if (!spec && !hasContent && !config.guides && !config.content)
            fail(`there is nothing to make docs from in ${dir}.\n  Docly looked for ${SPEC_FILES[0]} (or .yaml, .yml) and a folder of Markdown files called "content".\n  Name yours with --spec api.yaml or --guides docs. "docly --help" lists every option.`);
        config = { ...config, spec: spec ?? false, ...(spec ? {} : { guidesRoute: config.guidesRoute ?? "" }) };
        if (!told)
            console.log(`Docly: found ${[spec, hasContent && "content/"].filter(Boolean).join(" and ") || "your guides"}`);
        told = true;
    }
    let cssFile = null;
    // `customCss: "theme.css"` names a file beside the config; anything else is the CSS itself.
    if (typeof config.customCss === "string" && /^[^{}\n;]+\.css$/i.test(config.customCss.trim())) {
        const file = resolve(dir, config.customCss.trim());
        if (!existsSync(file))
            missing("customCss file", config.customCss, file);
        cssFile = file;
        config = { ...config, customCss: readFileSync(file, "utf8") };
    }
    // A folder called "content" is the site's own when it names no other.
    if (config.content === undefined)
        config = { ...config, content: hasContent ? "content" : false };
    let opts;
    try {
        opts = resolveOptions({
            ...config,
            basePath: at || "/",
        });
    }
    catch (e) {
        fail(e.message.replace(/^docly: /, ""));
    }
    return { config, dir, configFile, cssFile, rDir, rPackage, opts, problems, devOf: dev ? (given ? `/${given}/` : "/") : null };
}
export function guidesFolder({ opts, dir }) {
    const guides = opts.guides;
    const folder = typeof guides === "string" ? guides : guides && typeof guides === "object" && "dir" in guides ? guides.dir : null;
    return folder && resolve(dir, folder);
}
export async function readAllGuides(site) {
    const folder = guidesFolder(site);
    if (folder && !existsSync(folder))
        missing("guides folder", typeof site.opts.guides === "string" ? site.opts.guides : relative(site.dir, folder), folder);
    const { guides } = site.opts;
    const skip = guides && typeof guides === "object" && "skip" in guides ? guides.skip : undefined;
    const own = Array.isArray(guides) ? guides : folder ? await readGuides(folder, skip) : null;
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
