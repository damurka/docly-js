export type ThemePreset = "default" | "purple" | "ocean" | "forest" | "solarized" | "sunset" | "mono";
export type Language = "curl" | "csharp" | "javascript" | "python" | "go" | "java" | "php" | "ruby" | "kotlin" | "swift" | "rust" | "powershell";
export type SpecSource = string | object | ((request: unknown) => object | string | Promise<object | string>);
export interface DoclyDocument {
    name: string;
    spec: SpecSource;
}
export interface GuideFile {
    path: string;
    source: string;
    /** When it last changed, such as "2026-12-24". */
    updated?: string;
    /** Made by a program, so there is nothing to edit: it gets no "Edit this page". */
    generated?: boolean;
}
export interface Personalization {
    user?: {
        name?: string;
        email?: string;
    };
    auth?: Record<string, string>;
    values?: Record<string, unknown>;
    showInSamples?: boolean;
}
export interface DoclyOAuthOptions {
    clientId?: string;
    scopes?: string[];
    usePkce?: boolean;
    additionalQueryParameters?: Record<string, string>;
}
export interface DoclyAuthOptions {
    /** The security scheme samples and the console use when an operation accepts several, by its name in your document. */
    preferred?: string;
    /** Keep what readers enter in their browser until they clear it. By default it is gone when they close the tab. */
    remember?: boolean;
    /** Values to start with, by scheme: `{ Bearer: "test-key" }`. For development only, as every reader could see them. */
    values?: Record<string, string>;
}
export interface DoclyHeaderLink {
    text: string | Record<string, string>;
    url: string;
    /** An icon's name ("github", "npm"…). The link is then the icon alone, unless it's `primary`. */
    icon?: string;
    primary?: boolean;
}
export interface DoclyLink {
    text: string | Record<string, string>;
    url: string;
}
export interface DoclyLocale {
    code: string;
    name: string;
}
export interface BookOptions {
    file?: string;
    exclude?: string[];
    order?: string[];
    appendix?: string[];
    move?: Record<string, string>;
    introduction?: boolean;
}
export interface DoclyOptions {
    basePath?: string;
    spec?: SpecSource | false;
    documentName?: string;
    documents?: Array<DoclyDocument | string>;
    openApiRoutePattern?: string;
    title?: string;
    themePreset?: ThemePreset;
    theme?: "light" | "dark" | "system";
    accentColor?: string;
    /** Text beside the site's name, such as your package's version. */
    versionLabel?: string | false;
    logoUrl?: string;
    /** The browser tab's icon. Without it, `logoUrl` is used. */
    faviconUrl?: string;
    languages?: Language[];
    enableTryIt?: boolean;
    tryItPosition?: "right" | "bottom";
    /** Send try-it requests through this server, for an API that doesn't allow them from the docs (CORS). */
    tryItProxy?: boolean;
    serverUrl?: string;
    customCss?: string;
    headerLinks?: DoclyHeaderLink[];
    helpLinks?: DoclyLink[];
    /** A line at the bottom of each page, as Markdown; `{ locale: text }` for one per language. */
    footerText?: string | Record<string, string> | false;
    signInUrl?: string;
    signUpUrl?: string;
    locales?: Array<string | {
        code: string;
        name?: string;
    }>;
    strings?: Record<string, Record<string, string>>;
    askAiEndpoint?: string;
    askAiOwnModel?: boolean;
    openInAi?: boolean;
    book?: boolean | BookOptions;
    feedbackEndpoint?: string;
    guidesRoute?: string;
    prefixDefaultLocale?: boolean;
    allowHtml?: boolean;
    tocPlacement?: "aside" | "sidebar";
    /** Links to the previous and next guide at the end of each one. On by default. */
    pageLinks?: boolean;
    responseObjects?: "link" | "inline";
    responses?: "list" | "returns";
    mermaidUrl?: string;
    apiReferenceUrl?: string;
    llmsInstructions?: string;
    contentSignal?: string;
    publicDir?: string;
    oauth?: DoclyOAuthOptions;
    auth?: DoclyAuthOptions;
    guides?: string | {
        dir: string;
    } | GuideFile[];
    changelog?: string | {
        source: string;
    };
    personalize?: string | ((request: unknown) => Personalization | null | undefined | Promise<Personalization | null | undefined>);
    siteUrl?: string;
    /**
     * The hosts a request may name when `spec` is a path: Docly gets the document from no other. Give a port unless it's
     * the usual one: `["docs.acme.dev", "*.preview.acme.dev", "localhost:3000"]`. `"*"` is any host. `siteUrl`'s is
     * always allowed.
     */
    allowedHosts?: string[];
    /** Old addresses and where they lead now, below the docs: `{ "/setup": "/get-started/install" }`. */
    redirects?: Record<string, string>;
    /** The page of each function that R code may name, as `readRPackage` gives it: `{ "add": "reference/add" }`. */
    codeLinks?: Record<string, string>;
    /** Where guides are edited, with `{path}` for the file's path: `https://github.com/acme/docs/edit/main/guides/{path}`. */
    editUrl?: string;
    /** Shows when each guide last changed, from Git. Static sites only; elsewhere, use `updated` in the guide. */
    lastUpdated?: boolean;
    /** The picture shown when a page is shared (PNG or JPG, 1200 × 630). A guide's `image` replaces it. */
    socialImage?: string;
    splitPages?: boolean | "auto";
    cacheSeconds?: number;
    /** A Google Analytics measurement ID ("G-…"), a script URL, or a script's `src` with its other attributes. */
    analytics?: string | {
        src: string;
        [attr: string]: string;
    };
    /** Raw HTML for the page's <head>, for scripts `analytics` doesn't cover. */
    headScripts?: string;
}
export interface ResolvedDocument {
    name: string;
    spec: SpecSource;
}
export interface ResolvedOAuth {
    clientId: string | null;
    scopes: string[];
    usePkce: boolean;
    additionalQueryParameters: Record<string, string>;
}
export interface ResolvedOptions {
    basePath: string;
    title: string;
    documents: ResolvedDocument[];
    themePreset: string;
    theme: string;
    tryItPosition: string;
    tryItProxy: boolean;
    accentColor: string | null;
    versionLabel: string | null;
    logoUrl: string | null;
    faviconUrl: string | null;
    languages: string[];
    enableTryIt: boolean;
    serverUrl: string | null;
    customCss: string;
    headerLinks: Array<{
        text: string | Record<string, string>;
        url: string;
        primary: boolean;
        icon?: string;
    }>;
    helpLinks: Array<{
        text: string | Record<string, string>;
        url: string;
    }>;
    footerText: string | Record<string, string> | null;
    signInUrl: string | null;
    signUpUrl: string | null;
    locales: DoclyLocale[];
    strings: Record<string, Record<string, string>> | null;
    askAiEndpoint: string | null;
    askAiOwnModel: boolean;
    openInAi: boolean;
    book: BookOptions | null;
    feedbackEndpoint: string | null;
    guidesRoute: string;
    prefixDefaultLocale: boolean;
    allowHtml: boolean;
    tocPlacement: string;
    pageLinks: boolean;
    responseObjects: string;
    responses: string;
    mermaidUrl: string | null;
    apiReferenceUrl: string | null;
    llmsInstructions: string | null;
    contentSignal: string | null;
    publicDir: string | null;
    oauth: ResolvedOAuth;
    auth: {
        preferred: string | null;
        remember: boolean;
        values: Record<string, string>;
    } | null;
    guides: string | {
        dir: string;
    } | GuideFile[] | null;
    changelog: string | {
        source: string;
    } | null;
    personalize: string | ((request: unknown) => Personalization | null | undefined | Promise<Personalization | null | undefined>) | null;
    siteUrl: string | null;
    allowedHosts: string[] | null;
    redirects: Record<string, string> | null;
    codeLinks: Record<string, string> | null;
    editUrl: string | null;
    lastUpdated: boolean;
    socialImage: string | null;
    splitPages: boolean | "auto";
    cacheSeconds: number;
    analytics: string | {
        src: string;
        [attr: string]: string;
    } | null;
    headScripts: string;
}
export interface ResolvedOptionsWithLoaders extends ResolvedOptions {
    __resolved: true;
    loaders: Loaders;
}
export interface Loaders {
    loadSpec: (doc: ResolvedDocument, ctx: HandleRequest) => Promise<object>;
    loadGuides: () => Promise<GuideFile[] | null>;
    loadChangelog: () => Promise<string | null>;
}
export interface HandleRequest {
    pathname: string;
    searchParams: URLSearchParams;
    header: (name: string) => string | null;
    origin: string;
    request: unknown;
    /** GET when it isn't given. */
    method?: string;
    /** All of what was sent; null when that is too much. */
    body?: () => Promise<Uint8Array | null>;
}
export interface HandleResponse {
    status: number;
    headers: Record<string, string>;
    body: string | Uint8Array;
}
export interface AssetEntry {
    body: string;
    type: string;
    hash: string;
}
export type Assets = Record<string, AssetEntry>;
export interface Templates {
    page: string;
    oauthRedirect: string;
}
export interface PublicFileResult {
    body: Uint8Array;
    type: string;
}
