/** The settings of a .NET site, from its appsettings.json, as `docly build` knows them. */
import { _closest as closest } from "./index.js";
// The settings that have another name here. The others differ only in their first letter.
const NAMES = {
    contentPath: "content", guidesPath: "guides", publicPath: "publicDir", changelogPath: "changelog", personalizeEndpoint: "personalize", oAuth: "oauth",
};
const SAME = [
    "title", "themePreset", "theme", "accentColor", "versionLabel", "footerText", "signInUrl", "signUpUrl", "strings", "logoUrl", "faviconUrl", "languages",
    "enableTryIt", "tryItPosition", "askAiEndpoint", "askAiOwnModel", "openInAi", "feedbackEndpoint", "guidesRoute", "prefixDefaultLocale", "allowHtml",
    "tocPlacement", "pageLinks", "responseObjects", "responses", "mermaidUrl", "apiReferenceUrl", "llmsInstructions", "contentSignal", "auth", "serverUrl",
    "customCss", "analytics", "headScripts", "siteUrl", "redirects", "editUrl", "socialImage", "splitPages", "book", "guideVersions",
];
const OWN = ["guidesOnly", "locales", "headerLinks", "helpLinks", "corpus", "corpusFields"];
// What only a running app can do.
const APP_ONLY = ["openApiRoutePattern", "documentNames", "askAi", "feedbackFile", "fallThrough", "tryItProxy", "mcp", "serverRendering", "cacheDuration"];
const KNOWN = [...SAME, ...OWN, ...APP_ONLY, ...Object.keys(NAMES)];
// The names in these are the site's own, such as a language or an address, and keep their capitals.
const OWN_KEYS = ["strings", "redirects", "translations", "values", "move", "additionalQueryParameters"];
const isObject = (value) => !!value && typeof value === "object" && !Array.isArray(value);
const upper = (name) => name[0].toUpperCase() + name.slice(1);
/** .NET ignores capitals, so "title" is Title too. */
const spelled = (name) => [...KNOWN, ...OWN_KEYS].find((known) => known.toLowerCase() === name.toLowerCase()) ?? name.slice(0, 1).toLowerCase() + name.slice(1);
function renamed(value) {
    if (Array.isArray(value))
        return value.map(renamed);
    if (!isObject(value))
        return value;
    return Object.fromEntries(Object.entries(value).map(([name, v]) => {
        const known = spelled(name);
        return [known, OWN_KEYS.includes(known) ? v : renamed(v)];
    }));
}
/** .NET allows comments, and a comma after the last item. */
export function parseNetJson(text) {
    const keepText = (part, other) => (part[0] === '"' ? part : other);
    return JSON.parse(text.replace(/^\uFEFF/, "")
        .replace(/"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (part) => keepText(part, " "))
        .replace(/"(?:\\.|[^"\\])*"|,(?=\s*[}\]])/g, (part) => keepText(part, "")));
}
/** Its "Docly" section, or null for a file that has none, such as a docly.config.json. */
export function doclySection(file) {
    if (!isObject(file))
        return null;
    const name = Object.keys(file).find((key) => key.toLowerCase() === "docly");
    const section = name === undefined ? null : file[name];
    return isObject(section) ? section : null;
}
export function fromAppSettings(section) {
    const net = renamed(section);
    const problems = [];
    const config = {};
    for (const [name, value] of Object.entries(net)) {
        if (SAME.includes(name))
            config[name] = value;
        else if (Object.hasOwn(NAMES, name))
            config[NAMES[name]] = value;
        else if (!KNOWN.includes(name)) {
            const near = closest(name, KNOWN);
            problems.push(`there is no setting called "${upper(name)}".${near ? ` Did you mean "${upper(near)}"?` : ""}`);
        }
    }
    const locales = net.locales ?? [];
    if (locales.length)
        config.locales = locales;
    const links = (list) => list.map(({ translations, ...link }) => ({ ...link, text: textOf(link.text, translations, locales) }));
    if (net.headerLinks)
        config.headerLinks = links(net.headerLinks);
    if (net.helpLinks)
        config.helpLinks = links(net.helpLinks);
    if (net.corpus)
        config.corpus = { fields: net.corpusFields ?? [] };
    if (net.guidesOnly)
        config.spec = false;
    return { config, problems };
}
/** The link's text in each of the site's languages. */
function textOf(text, translations, locales) {
    if (!translations || !locales.length)
        return text;
    const own = Object.fromEntries(Object.entries(translations).map(([code, t]) => [code.toLowerCase(), t]));
    return Object.fromEntries(locales.map(({ code }) => [code, own[code.toLowerCase()] ?? text]));
}
