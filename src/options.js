import { DoclyCore } from "../dist/core.js";
import { hostRule } from "./hosts.js";
import { DocumentLoader, isFullAddress } from "./loader.js";
import { checkAskAi } from "./limits.js";
import { unknownSettings } from "./mistakes.js";
export const THEME_PRESETS = ["default", "purple", "ocean", "forest", "solarized", "sunset", "mono"];
const BOOK_PAGE_SIZES = ["A4", "Letter", "Legal"];
export const LANGUAGES = Object.keys(DoclyCore.LANG_LABELS);
/** Whether this is the writer's own computer. Next.js and `docly dev` say so themselves. */
export const isDevelopment = () => typeof process !== "undefined" && process.env?.NODE_ENV === "development";
/** Many servers never set NODE_ENV on the writer's computer. Reading files each second costs little, so only this counts. */
const isProduction = () => typeof process !== "undefined" && process.env?.NODE_ENV === "production";
const normalizeBase = (p) => {
    const trimmed = String(p ?? "").replace(/^\/+|\/+$/g, "");
    return trimmed ? "/" + trimmed : "";
};
const isSpecSource = (s) => typeof s === "string" || typeof s === "function" || (s != null && typeof s === "object");
export function resolveOptions(options = {}) {
    const o = options;
    const pattern = o.openApiRoutePattern ?? "/openapi/{documentName}.json";
    const guidesOnly = o.spec === false;
    const emptySpec = { openapi: "3.1.0", info: { title: o.title ?? "Documentation", version: "" }, paths: {} };
    const documents = (guidesOnly
        ? [{ name: "docs", spec: emptySpec }]
        : o.documents ?? [
            o.spec !== undefined
                ? { name: o.documentName ?? "v1", spec: o.spec }
                : "v1",
        ]).map((d) => typeof d === "string"
        ? { name: d, spec: pattern.replace("{documentName}", d) }
        : { name: d.name, spec: d.spec });
    if (!documents.length)
        throw new Error("docly: documents must contain at least one document.");
    for (const d of documents) {
        if (!d.name || !isSpecSource(d.spec))
            throw new Error("docly: each document needs a name and a spec (URL, object or function).");
        if (d.name.includes("/"))
            throw new Error(`docly: document name "${d.name}" can't contain "/".`);
    }
    const tryItPosition = o.tryItPosition ?? "right";
    if (!["right", "bottom"].includes(tryItPosition))
        throw new Error(`docly: tryItPosition must be "right" or "bottom", not "${tryItPosition}".`);
    const themePreset = o.themePreset ?? "default";
    if (!THEME_PRESETS.includes(themePreset))
        throw new Error(`docly: themePreset "${themePreset}" is unknown. Use one of: ${THEME_PRESETS.join(", ")}.`);
    const theme = o.theme ?? "system";
    if (!["light", "dark", "system"].includes(theme))
        throw new Error(`docly: theme must be "light", "dark" or "system", not "${theme}".`);
    if (o.personalize !== undefined &&
        o.personalize !== null &&
        typeof o.personalize !== "string" &&
        typeof o.personalize !== "function")
        throw new Error("docly: personalize must be a URL or a function.");
    for (const [from, to] of Object.entries(o.redirects ?? {}))
        if (typeof to !== "string" || !to)
            throw new Error(`docly: redirects["${from}"] needs an address.`);
    if (o.book && typeof o.book === "object") {
        const { pageSize, accentColor } = o.book;
        if (pageSize != null && !BOOK_PAGE_SIZES.includes(pageSize))
            throw new Error(`docly: book.pageSize must be one of ${BOOK_PAGE_SIZES.join(", ")}, not "${pageSize}".`);
        if (accentColor != null && (typeof accentColor !== "string" || !/^[^;{}<>]+$/.test(accentColor)))
            throw new Error('docly: book.accentColor must be a colour, such as "#1f3fd6".');
    }
    if (o.allowedHosts != null && !Array.isArray(o.allowedHosts))
        throw new Error("docly: allowedHosts must be a list of hosts.");
    for (const [name, value] of Object.entries(o.auth?.values ?? {}))
        if (typeof value !== "string")
            throw new Error(`docly: auth.values["${name}"] must be text.`);
    if (o.askAi) {
        if (o.askAiEndpoint)
            throw new Error("docly: use askAi or askAiEndpoint, not both.");
        checkAskAi(o.askAi);
    }
    if (o.feedback) {
        if (!["string", "function"].includes(typeof o.feedback))
            throw new Error("docly: feedback must be a file or a function.");
        if (o.feedbackEndpoint)
            throw new Error("docly: use feedback or feedbackEndpoint, not both.");
        if (typeof o.feedback === "string" && isFullAddress(o.feedback))
            throw new Error("docly: feedback is a file or a function. For an address, use feedbackEndpoint.");
    }
    const fields = o.corpus && typeof o.corpus === "object" ? o.corpus.fields ?? [] : [];
    if (!Array.isArray(fields) || fields.some((f) => typeof f !== "string"))
        throw new Error("docly: corpus.fields must be a list of names.");
    const content = o.content ?? (guidesOnly && !o.guides ? "content" : null);
    const locales = resolveLocales(o.locales, documents);
    const links = (list, name) => (list ?? []).map((l) => {
        if (!l || !l.text || !l.url)
            throw new Error(`docly: each of ${name} needs text and url.`);
        return { text: typeof l.text === "object" ? l.text : String(l.text), url: String(l.url) };
    });
    return {
        basePath: normalizeBase(o.basePath ?? "/docs"),
        title: o.title ?? (guidesOnly ? "Documentation" : "API Reference"),
        documents,
        themePreset,
        theme,
        tryItPosition,
        accentColor: o.accentColor ?? null,
        versionLabel: o.versionLabel ? String(o.versionLabel) : null,
        logoUrl: o.logoUrl ?? null,
        faviconUrl: o.faviconUrl ?? null,
        languages: o.languages ?? LANGUAGES,
        enableTryIt: o.enableTryIt ?? true,
        tryItProxy: !!o.tryItProxy && o.enableTryIt !== false,
        serverUrl: o.serverUrl ?? null,
        customCss: o.customCss ?? "",
        headerLinks: (o.headerLinks ?? []).map((l) => ({ text: l.text, url: l.url, primary: !!l.primary, ...(l.icon ? { icon: l.icon } : {}) })),
        helpLinks: links(o.helpLinks, "helpLinks"),
        footerText: !o.footerText ? null : typeof o.footerText === "object" ? o.footerText : String(o.footerText),
        signInUrl: o.signInUrl ?? null,
        signUpUrl: o.signUpUrl ?? null,
        locales,
        strings: o.strings ?? null,
        askAiEndpoint: o.askAiEndpoint ?? null,
        askAi: o.askAi ?? null,
        askAiOwnModel: !!o.askAiOwnModel,
        openInAi: !!o.openInAi,
        book: o.book === true ? {} : o.book && typeof o.book === "object" ? o.book : null,
        feedbackEndpoint: o.feedbackEndpoint ?? null,
        feedback: o.feedback || null,
        guidesRoute: o.guidesRoute === undefined || o.guidesRoute === null
            ? guidesOnly ? "" : "guides"
            : String(o.guidesRoute).replace(/^\/+|\/+$/g, ""),
        guidesMoved: guidesOnly && o.guidesRoute == null && !!o.guides,
        prefixDefaultLocale: !!o.prefixDefaultLocale,
        allowHtml: !!o.allowHtml,
        tocPlacement: o.tocPlacement === "sidebar" ? "sidebar" : "aside",
        pageLinks: o.pageLinks ?? true,
        responseObjects: o.responseObjects === "inline" ? "inline" : "link",
        responses: o.responses === "returns" ? "returns" : "list",
        mermaidUrl: o.mermaidUrl === undefined ? null : o.mermaidUrl ?? null,
        apiReferenceUrl: o.apiReferenceUrl ?? null,
        llmsInstructions: o.llmsInstructions ?? null,
        contentSignal: o.contentSignal ?? null,
        publicDir: o.publicDir ?? (content ? `${content}/public` : null),
        corpus: o.corpus ? { fields } : null,
        mcp: !!o.mcp,
        guideVersions: versionNames(o.guideVersions),
        oauth: {
            clientId: o.oauth?.clientId ?? null,
            scopes: o.oauth?.scopes ?? [],
            usePkce: o.oauth?.usePkce ?? true,
            additionalQueryParameters: o.oauth?.additionalQueryParameters ?? {},
        },
        auth: o.auth ? { preferred: o.auth.preferred ?? null, remember: !!o.auth.remember, values: o.auth.values ?? {} } : null,
        guides: o.guides ?? (content ? { dir: content, skip: "public" } : null),
        changelog: o.changelog ?? null,
        personalize: o.personalize ?? null,
        siteUrl: o.siteUrl ? String(o.siteUrl).replace(/\/+$/, "") : null,
        allowedHosts: o.allowedHosts?.map(hostRule) ?? null,
        redirects: o.redirects ?? null,
        codeLinks: o.codeLinks ?? null,
        editUrl: o.editUrl ?? null,
        lastUpdated: !!o.lastUpdated,
        socialImage: o.socialImage ?? null,
        splitPages: o.splitPages ?? "auto",
        cacheSeconds: o.cacheSeconds ?? (isDevelopment() ? 1 : 60),
        fileSeconds: o.cacheSeconds ?? (isProduction() ? 60 : 1),
        analytics: o.analytics ?? null,
        headScripts: o.headScripts ?? "",
    };
}
const LOCALE_CODE = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const RESERVED_SEGMENTS = ["guides", "changelog", "schemas", "specs", "_assets", "_spec", "_me", "_ask", "_feedback", "_proxy", "oauth2-redirect"];
function resolveLocales(list, documents) {
    const names = DoclyCore.I18n.NAMES;
    const out = (list ?? []).map((l) => {
        const code = typeof l === "string" ? l : l?.code;
        if (!code || !LOCALE_CODE.test(code))
            throw new Error(`docly: locale code "${code}" isn't valid. Use a language tag like "fr" or "pt-BR".`);
        const name = (typeof l === "object" && l.name) ||
            names[code.toLowerCase()] ||
            names[code.split("-")[0].toLowerCase()] ||
            code;
        return { code, name: String(name) };
    });
    const seen = new Set();
    for (const { code } of out) {
        const key = code.toLowerCase();
        if (seen.has(key))
            throw new Error(`docly: locale "${code}" is listed twice.`);
        if (documents.some((d) => d.name.toLowerCase() === key) ||
            RESERVED_SEGMENTS.includes(key))
            throw new Error(`docly: locale "${code}" clashes with a document name or a reserved path.`);
        seen.add(key);
    }
    return out;
}
export function clientConfig(resolved, documentName) {
    const base = resolved.basePath;
    return {
        title: resolved.title,
        accentColor: resolved.accentColor,
        theme: resolved.theme,
        themePreset: resolved.themePreset,
        headerLinks: resolved.headerLinks,
        helpLinks: resolved.helpLinks,
        footerText: resolved.footerText,
        signInUrl: resolved.signInUrl,
        signUpUrl: resolved.signUpUrl,
        locales: resolved.locales.length ? resolved.locales : null,
        versionLabel: resolved.versionLabel,
        logoUrl: resolved.logoUrl,
        faviconUrl: resolved.faviconUrl,
        languages: resolved.languages,
        enableTryIt: resolved.enableTryIt,
        tryItPosition: resolved.tryItPosition,
        askAi: resolved.askAi || resolved.askAiEndpoint || resolved.askAiOwnModel
            ? { endpoint: resolved.askAi ? `${base}/_ask` : resolved.askAiEndpoint || null, ownModel: resolved.askAiOwnModel }
            : null,
        openInAi: resolved.openInAi,
        feedback: resolved.feedback || resolved.feedbackEndpoint ? { endpoint: resolved.feedback ? `${base}/_feedback` : resolved.feedbackEndpoint } : null,
        guidesRoute: resolved.guidesRoute,
        ...(resolved.guideVersions.length ? { guideVersions: resolved.guideVersions } : {}),
        ...(resolved.guidesMoved ? { guidesMoved: true } : {}),
        prefixDefaultLocale: resolved.prefixDefaultLocale,
        allowHtml: resolved.allowHtml,
        tocPlacement: resolved.tocPlacement,
        pageLinks: resolved.pageLinks,
        responseObjects: resolved.responseObjects,
        responses: resolved.responses,
        mermaidUrl: resolved.mermaidUrl,
        editUrl: resolved.editUrl,
        apiReferenceUrl: resolved.apiReferenceUrl,
        llmsInstructions: resolved.llmsInstructions,
        contentSignal: resolved.contentSignal,
        ...(resolved.mcp ? { mcp: `${base}/mcp` } : {}),
        personalize: resolved.personalize
            ? { endpoint: typeof resolved.personalize === "function" ? `${base}/_me` : resolved.personalize }
            : null,
        oauth: resolved.oauth,
        ...(resolved.auth ? { auth: { ...resolved.auth, values: isDevelopment() ? resolved.auth.values : {} } } : {}),
        ...(resolved.tryItProxy ? { proxy: `${base}/_proxy` } : {}),
        serverUrl: resolved.serverUrl,
        splitPages: resolved.splitPages === "auto" ? null : resolved.splitPages,
        docsRoot: base,
        currentDocument: documentName ?? resolved.documents[0].name,
        documents: resolved.documents.map((d) => ({
            name: d.name,
            // Another site's address stays on the server: it can have a key in it, or be out of readers' reach.
            specUrl: typeof d.spec === "string" && !isFullAddress(d.spec) ? d.spec : `${base}/_spec/${encodeURIComponent(d.name)}.json`,
        })),
    };
}
export function resolvedOnce(options) {
    const resolved = Object.assign(resolveOptions(options), {
        __resolved: true,
        loaders: undefined,
    });
    resolved.loaders = new DocumentLoader(resolved);
    for (const problem of unknownSettings(options))
        console.warn(`docly: ${problem}`);
    if (Object.keys(resolved.auth?.values ?? {}).length && !isDevelopment())
        console.warn('docly: auth.values are for development, so readers don\'t get them here. To use them on your computer, set NODE_ENV to "development".');
    return resolved;
}
/** Their names are folders, and part of addresses. */
function versionNames(names) {
    if (names === undefined || names === null)
        return [];
    if (!Array.isArray(names) || names.some((n) => !/^[\w][\w .-]*$/.test(String(n))))
        throw new Error('docly: guideVersions must be a list of folder names, the newest first, such as ["v2", "v1"].');
    return names.map(String);
}
