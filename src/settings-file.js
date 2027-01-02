/** Reads a site's settings from a file such as _docly.yml, so that a server and `docly build` can share them. */
import { DoclyCore } from "../dist/core.js";
/** What a folder has when its settings don't say. */
export const SPEC_FILES = [...["openapi", "swagger", "asyncapi"].flatMap((name) => ["json", "yaml", "yml"].map((ext) => `${name}.${ext}`)), "schema.graphql"];
// Settings that only `docly build` uses.
const BUILD_SETTINGS = ["out", "reference", "articles", "sourceLinks", "$schema"];
const CSS_FILE = /^[^{}\n;]+\.css$/i;
/** The settings in the text of a .json, .yml or .yaml file. `name` is for the messages. */
export function parseSettings(name, text) {
    const json = /\.json$/i.test(name);
    const plain = text.replace(/^\uFEFF/, "");
    let settings;
    try {
        settings = json ? JSON.parse(plain) : DoclyCore.parseSpec(plain) ?? {};
    }
    catch (e) {
        throw new Error(`docly: ${name} isn't valid ${json ? "JSON" : "YAML"}: ${e.message}`);
    }
    if (!settings || typeof settings !== "object" || Array.isArray(settings))
        throw new Error(`docly: ${name} needs settings such as ${json ? '{ "themePreset": "ocean" }' : '"themePreset: ocean", each on a line of its own'}.`);
    return settings;
}
/** Node's own modules, without an import, which would stop Docly in a runtime that has none. */
function nodeModules() {
    const get = typeof process !== "undefined" ? process.getBuiltinModule : undefined;
    if (!get)
        throw new Error("docly: reading settings from a file needs Node.js 20.16 or later. Elsewhere, pass the settings themselves.");
    return { fs: get("node:fs"), path: get("node:path") };
}
/**
 * The settings in a `_docly.yml` or `docly.config.json`, for a server. As in `docly build`, paths are relative to the
 * file, and `spec` can name a file beside it.
 */
export function readSettings(file) {
    if (!/\.(ya?ml|json)$/i.test(file))
        throw new Error(`docly: "${file}" isn't a .yml or .json file. Import a .js or .mjs file, and pass what it exports.`);
    const { fs, path } = nodeModules();
    const full = path.resolve(file);
    if (!fs.existsSync(full))
        throw new Error(`docly: there is no settings file "${file}". Docly looked for ${full}.`);
    const dir = path.dirname(full);
    const s = { ...parseSettings(path.basename(full), fs.readFileSync(full, "utf8")) };
    if (s.rPackage)
        throw new Error(`docly: ${file} has rPackage, which only "docly build" can use.`);
    for (const name of BUILD_SETTINGS)
        delete s[name];
    const inFolder = (value) => (typeof value === "string" && value ? path.resolve(dir, value) : value);
    for (const name of ["content", "publicDir", "changelog", "feedback", "guides"])
        s[name] = inFolder(s[name]);
    const guides = s.guides;
    if (guides && typeof guides === "object" && guides.dir)
        s.guides = { ...guides, dir: inFolder(guides.dir) };
    // The same defaults as `docly build`: a folder called "content", and the document beside the file.
    const hasContent = !!fs.statSync(path.join(dir, "content"), { throwIfNoEntry: false })?.isDirectory();
    if (s.content === undefined && !s.guides && (hasContent || s.spec === false))
        s.content = path.join(dir, "content");
    if (s.spec === undefined && !s.documents && !s.openApiRoutePattern) {
        const found = SPEC_FILES.find((name) => fs.existsSync(path.join(dir, name)));
        if (found)
            s.spec = found;
        else if (s.guides || s.content)
            Object.assign(s, { spec: false, guidesRoute: s.guidesRoute ?? "" });
    }
    /** A file beside the settings, or else an address on this server. */
    const source = (spec) => {
        if (typeof spec !== "string" || /^https?:/i.test(spec))
            return spec;
        const at = path.resolve(dir, spec.replace(/^\//, ""));
        return fs.existsSync(at) ? () => fs.promises.readFile(at, "utf8") : spec;
    };
    s.spec = source(s.spec);
    if (Array.isArray(s.documents))
        s.documents = s.documents.map((d) => (d && typeof d === "object" ? { ...d, spec: source(d.spec) } : d));
    if (typeof s.customCss === "string" && CSS_FILE.test(s.customCss.trim())) {
        const css = path.resolve(dir, s.customCss.trim());
        if (!fs.existsSync(css))
            throw new Error(`docly: there is no customCss file "${s.customCss}". Docly looked for ${css}.`);
        s.customCss = fs.readFileSync(css, "utf8");
    }
    return s;
}
/** What `docly("_docly.yml", { … })` was given: the settings in the file, and those in code, which win. */
export const settingsOf = (settings, more) => typeof settings === "string" ? { ...readSettings(settings), ...more } : more ? { ...settings, ...more } : settings;
