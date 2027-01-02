/**
 * Docly core: turns an OpenAPI document (plus optional guides and changelog) into pages, Markdown and search data.
 * Plain ECMAScript with no DOM or network access, so browsers, Node and Jint (.NET) all run this same code.
 *
 * This is what other packages see. The types are written out here because renderer.d.ts is published on its own.
 */
import { type AskSettings, type Asked, type Prepared } from './ai/ask.js';
import { type ListedPage } from './ai/from-markdown';
import { type McpAnswer, type McpContext } from './ai/mcp.js';
import { type SearchOptions } from './ai/search.js';
import type { Corpus, Excerpt } from './ai/types.js';
import * as T from './text.js';
import type { TranslatorFn } from './text.js';
/** A renderer of one site, from create(). */
export interface Renderer {
    buildModel: () => void;
    deref: (obj: any) => any;
    flatten: (schema: any, depth?: number) => any;
    typeOf: (s: any) => any;
    typeLabel: (s: any) => any;
    hasChildren: (s: any) => boolean;
    exampleFor: (schema: any, depth?: number, seen?: Set<string>, name?: string, side?: "request" | "response") => any;
    paramExample: (p: any) => any;
    jsonContent: (content: any) => any;
    mediaExample: (media: any, side?: "request" | "response") => any;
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
        url?: string;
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
        kotlin(r: any): string;
        swift(r: any): string;
        rust(r: any): string;
        powershell(r: any): string;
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
    md: (text: any, extra?: any) => string;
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
        split?: boolean;
        html: string;
    };
    homeRoute: () => any;
    renderHeader: (kind: any, section: any, page: any) => string;
    meta: (route: any) => {
        title: any;
        description: any;
    };
    href: (route: any) => string;
    hrefIn: (code: any, route: any, docName: any) => string;
    resolveRoute: (route: any) => any;
    langSelect: () => string;
    tryLabel: () => string;
    customizeLabel: () => string;
    t: TranslatorFn;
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
    agentSkillsIndex: (siteUrl: any) => string;
    structuredData: (route: any, page: {
        title: string;
        description: string;
        image: string;
        url: string;
        full: (url: string) => string;
    }) => any;
    skillMarkdown: (name: any) => string;
    skillList: () => any;
    robotsTxt: (siteUrl: any) => string;
    sitemap: (siteUrl: any, folders: any) => string;
    searchIndex: () => any[];
    allRoutes: () => any[];
    redirects: () => Map<any, any>;
    lostRedirects: () => [string, string][];
    corpusGuides: (siteUrl: string, fields: string[]) => any[];
    corpusReference: (siteUrl: string) => any[];
}
/** `location` is where a page that has moved is now (status 301). */
export interface DocumentResult {
    status: number;
    html: string;
    title: any;
    location?: any;
}
export interface TextResult {
    status: number;
    type: string;
    body: any;
    location?: any;
}
export interface PathParts {
    locale: any;
    document: any;
    route: string;
    format: string;
}
export declare const ICONS: Record<string, string>;
export declare const LANG_LABELS: Record<string, string>;
/** Creates a renderer bound to `state`, which it fills. cfg is the page's config; env.origin the site's own origin. */
export declare const create: (state: any, cfg: any, env?: {
    origin?: string;
}) => Renderer;
/** Reads an OpenAPI document given as JSON or YAML text. */
export declare const parseSpec: (text: any) => any;
/** Splits an address below the docs root into its locale, document, route and format. */
export declare const parsePath: (cfg: any, rest: any) => PathParts;
export declare const renderDocument: (input: any) => DocumentResult;
/** The version in the address of a site's own CSS. */
export declare const cssVersion: (css: string) => string;
export declare const renderText: (input: any, format: any) => TextResult;
export declare const renderBook: (input: any) => {
    status: number;
    title: any;
    html: string;
};
/** Every route of a document, for static builds. */
export declare const listRoutes: (input: any) => any[];
/** What a build needs to know about a site: its problems, the file behind each guide, the redirects, and those that lead nowhere. */
export declare const inspect: (input: any) => {
    problems: any;
    files: {
        [route: string]: any;
    };
    redirects: [any, any][];
    lost: [string, string][];
};
/** Which addresses the docs' server may send readers' requests to: read from a document, then for the server and variables picked. */
export declare const proxyRules: (input: any) => any;
export declare const proxyAddresses: (rules: any, asked: any) => {
    base: string | null;
    tokens: string[];
};
export type { Asked, AskSettings, Corpus, Excerpt, ListedPage, McpAnswer, McpContext, Prepared, SearchOptions };
/** Every page as text in sections, in every language, for AI. */
export declare const buildCorpus: (input: any) => Corpus;
/** The same with full addresses, for a site that doesn't say what its own is. */
export declare const corpusAt: (corpus: Corpus, origin: string) => Corpus;
/** The corpus in another app's file. */
export declare const readCorpus: (text: string) => Corpus;
/** The sections that best match a question, by page, the best first. */
export declare const searchCorpus: (corpus: Corpus, question: string, options?: SearchOptions) => Excerpt[];
/** What to send a model for a reader's question: the rules with the pages to answer from, and the messages. */
export declare const prepareAnswer: (corpus: Corpus, asked: Asked | null, settings: AskSettings) => Prepared;
/** What the docs' MCP server answers a message from an AI tool. Without the pages, the answer can be that it needs them. */
export declare const answerMcp: (message: string, context?: McpContext, corpus?: Corpus | null) => McpAnswer;
/** The pages that an llms.txt lists, and the corpus of their Markdown: for docs that have no ai/corpus.json. */
export declare const listedPages: (llms: string, at: string) => {
    title: string;
    pages: ListedPage[];
};
export declare const corpusFrom: (title: string, at: string, pages: (ListedPage & {
    markdown: string;
})[]) => Corpus;
/** The same with JSON text in and out, for hosts that pass strings (Jint). */
export declare const json: {
    parsePath: (cfgJson: string, rest: string) => string;
    renderDocument: (inputJson: string) => string;
    renderText: (inputJson: string, format: string) => string;
    inspect: (inputJson: string) => string;
    listRoutes: (inputJson: string) => string;
    parseSpec: (text: string) => string;
    proxyRules: (inputJson: string) => string;
    holdCorpus: (inputJson: string) => string;
    loadCorpus: (text: string) => string;
    corpusAt: (origin: string) => string;
    searchCorpus: (question: string, optionsJson: string) => string;
    prepareAnswer: (askedJson: string, settingsJson: string) => string;
    answerMcp: (message: string, contextJson: string) => string;
    proxyAddresses: (rulesJson: string, askedJson: string) => string;
};
export { T };
