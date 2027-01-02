// The compiler checks that it has every setting, and no other.
const SETTINGS = {
    basePath: 1, spec: 1, documentName: 1, documents: 1, openApiRoutePattern: 1, title: 1, themePreset: 1, theme: 1, accentColor: 1,
    versionLabel: 1, logoUrl: 1, faviconUrl: 1, languages: 1, enableTryIt: 1, tryItPosition: 1, tryItProxy: 1, serverUrl: 1, customCss: 1,
    headerLinks: 1, helpLinks: 1, footerText: 1, signInUrl: 1, signUpUrl: 1, locales: 1, strings: 1, askAiEndpoint: 1, askAi: 1,
    askAiOwnModel: 1, openInAi: 1, book: 1, feedbackEndpoint: 1, feedback: 1, guidesRoute: 1, guideVersions: 1, prefixDefaultLocale: 1, allowHtml: 1, tocPlacement: 1,
    pageLinks: 1, responseObjects: 1, responses: 1, mermaidUrl: 1, apiReferenceUrl: 1, llmsInstructions: 1, contentSignal: 1, content: 1,
    publicDir: 1, corpus: 1, mcp: 1, oauth: 1, auth: 1, guides: 1, changelog: 1, personalize: 1, siteUrl: 1, allowedHosts: 1, redirects: 1,
    codeLinks: 1, editUrl: 1, lastUpdated: 1, socialImage: 1, splitPages: 1, cacheSeconds: 1, analytics: 1, headScripts: 1,
};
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
export const isSetting = (name) => Object.prototype.hasOwnProperty.call(SETTINGS, name);
/** A sentence for each setting that Docly doesn't have. `others` are those that only the caller knows. */
export function unknownSettings(options, others = []) {
    return Object.entries(options).filter(([name, value]) => value !== undefined && !isSetting(name) && !others.includes(name)).map(([name]) => {
        const near = closest(name, [...Object.keys(SETTINGS), ...others]);
        return `there is no setting called "${name}".${near ? ` Did you mean "${near}"?` : ""}`;
    });
}
/** A sentence for each folder or file that the site names and that isn't there. */
export async function missingFolders(site) {
    const { guides, publicDir, changelog } = site;
    const dir = typeof guides === "string" ? guides : guides && !Array.isArray(guides) ? guides.dir : null;
    const own = guides && typeof guides === "object" && "skip" in guides; // the public folder in it is there only when it's needed
    const named = [
        dir && { path: dir, without: "guides" },
        publicDir && !own && { path: publicDir, without: "images and other files" },
        typeof changelog === "string" && { path: changelog, without: "changelog" },
    ].filter((n) => !!n);
    if (!named.length)
        return [];
    let fs;
    let path;
    try {
        [fs, path] = await Promise.all([import("node:fs/promises"), import("node:path")]);
    }
    catch {
        return []; // a runtime without files
    }
    const out = [];
    for (const { path: given, without } of named) {
        const full = path.resolve(given);
        if (await fs.stat(full).catch(() => null))
            continue;
        const beside = await fs.readdir(path.dirname(full)).catch(() => []);
        const near = closest(path.basename(full), beside);
        out.push(`there is no "${given}", so the docs have no ${without}. Docly looked for ${full}.${near ? ` Did you mean "${near}"?` : ""}`);
    }
    return out;
}
