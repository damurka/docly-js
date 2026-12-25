import * as T from './text.js';
declare const LANG_LABELS: {
    curl: string;
    csharp: string;
    javascript: string;
    python: string;
    go: string;
    java: string;
    php: string;
    ruby: string;
};
declare const ICONS: {
    search: string;
    sun: string;
    moon: string;
    menu: string;
    close: string;
    chevron: string;
    copy: string;
    play: string;
    clock: string;
    box: string;
    terminal: string;
    settings: string;
    sparkle: string;
    expand: string;
    markdown: string;
    lock: string;
    hash: string;
    doc: string;
    external: string;
    help: string;
    plus: string;
    arrowUp: string;
    book: string;
    check: string;
    chat: string;
    thumbUp: string;
    thumbDown: string;
    globe: string;
    sideCollapse: string;
    sideExpand: string;
    user: string;
};
declare function parseSpec(text: any): any;
/**
 * Creates a renderer bound to `state` (which it fills: spec, ops, groups, schemas, routes, baseUrl…).
 * cfg is the page config (title, documents, currentDocument, docsRoot, languages…).
 * env: { origin } — the site origin used to resolve relative server URLs.
 */
declare function create(state: any, cfg: any, env: any): {
    buildModel: () => void;
    deref: (obj: any) => any;
    flatten: (schema: any, depth?: number) => any;
    typeOf: (s: any) => any;
    typeLabel: (s: any) => any;
    hasChildren: (s: any) => boolean;
    exampleFor: (schema: any, depth?: number, seen?: Set<unknown>, name?: string) => any;
    paramExample: (p: any) => any;
    jsonContent: (content: any) => any;
    mediaExample: (media: any) => any;
    isFile: (s: any) => boolean;
    bodyMedias: (o: any) => any[];
    bodyMedia: (o: any) => any;
    formFields: (media: any) => {
        name: string;
        schema: any;
        required: boolean;
        file: boolean;
    }[];
    servers: () => any;
    serverUrlFor: (index: any, vars: any) => any;
    computeBaseUrl: () => any;
    securitySchemes: () => any;
    authFor: (op: any) => any;
    isOAuth: (s: any) => boolean;
    authLabel: (s: any) => any;
    sampleRequest: (o: any, overrides: any) => {
        method: any;
        headers: {};
        body: any;
        bodyKind: any;
        form: any;
        contentType: any;
    };
    gens: {
        curl(r: any): string;
        csharp(r: any): string;
        javascript(r: any): string;
        python(r: any): string;
        go(r: any): string;
        java(r: any): string;
        php(r: any): string;
        ruby(r: any): string;
    };
    codeFor: (o: any, lang: any, overrides: any) => {
        code: any;
        lang: any;
        variants: any[];
        variant: any;
    };
    variantsFor: (o: any, lang: any) => any[];
    sampleLangs: () => any[];
    langLabel: (l: any) => any;
    customSamples: (o: any) => {
        lang: any;
        label: any;
        source: string;
    }[];
    md: (text: any, extra: any) => string;
    codeBlock: (code: any, lang: any, attrs?: string) => string;
    jsonTree: (value: any) => string;
    copyBtn: () => string;
    renderCodeCard: (o: any) => string;
    renderIntro: () => string;
    serverPicker: (where: any) => string;
    renderApp: (route: any) => {
        status: number;
        kind: string;
        target: any;
        html: string;
        split?: undefined;
    } | {
        status: number;
        kind: string;
        target: any;
        split: boolean;
        html: string;
    };
    homeRoute: () => any;
    renderHeader: (kind: any, section: any, page: any) => string;
    meta: (route: any) => {
        title: string;
        description: any;
    } | {
        title: any;
        description: string;
    };
    href: (route: any) => string;
    hrefIn: (code: any, route: any, docName: any) => string;
    resolveRoute: (route: any) => any;
    langSelect: () => string;
    tryLabel: () => string;
    customizeLabel: () => string;
    t: T.TranslatorFn;
    isTranslated: (route: any) => boolean;
    alternates: (route: any) => any;
    currentLocale: () => any;
    defaultLocale: () => any;
    ctxLabel: (ctx: any) => any;
    ctxMarkdown: (ctx: any) => string;
    routeMarkdown: (route: any) => string;
    opMarkdown: (o: any, level?: number) => string;
    schemaMarkdown: (name: any, level?: number) => string;
    apiMarkdown: () => string;
    guideMarkdown: (g: any) => string;
    changelogMarkdown: () => string;
    llmsTxt: (siteUrl: any) => string;
    llmsFull: () => string;
    book: (o: any) => {
        title: any;
        cover: string;
        toc: string;
        html: string;
    };
    markdownHref: (route: any) => string;
    skillsIndex: () => string;
    skillMarkdown: (name: any) => string;
    skillList: () => any;
    robotsTxt: (siteUrl: any) => string;
    sitemap: (siteUrl: any, folders: any) => string;
    searchIndex: () => any[];
    allRoutes: () => any[];
    redirects: () => Map<any, any>;
};
declare function parsePath(cfg: any, rest: any): {
    locale: any;
    document: any;
    route: string;
    format: string;
};
declare function renderDocument(input: any): {
    status: number;
    html: string;
    title: any;
    location: any;
} | {
    status: number;
    html: any;
    title: any;
    location?: undefined;
};
declare function renderText(input: any, format: any): {
    status: number;
    type: string;
    body: any;
    location: any;
} | {
    status: number;
    type: string;
    body: string;
    location?: undefined;
};
declare function renderBook(input: any): {
    status: number;
    title: any;
    html: string;
};
declare function listRoutes(input: any): any[];
declare function inspect(input: any): {
    problems: any;
    files: {
        [k: string]: any;
    };
    redirects: [any, any][];
};
export declare const json: {
    parsePath: (cfgJson: string, rest: string) => string;
    renderDocument: (inputJson: string) => string;
    renderText: (inputJson: string, format: string) => string;
    listRoutes: (inputJson: string) => string;
    parseSpec: (text: string) => string;
};
export { create, parseSpec, parsePath, renderDocument, renderText, renderBook, listRoutes, inspect, ICONS, LANG_LABELS, T };
