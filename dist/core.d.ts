export * from './text.js';
export * as I18n from './i18n.js';
export { create, parseSpec, parsePath, renderDocument, renderText, renderBook, listRoutes, inspect, json, ICONS, LANG_LABELS, } from './renderer.js';
import * as _renderer from './renderer.js';
import * as _i18n from './i18n.js';
export declare const DoclyCore: {
    I18n: typeof _i18n;
    ICONS: Record<string, string>;
    LANG_LABELS: Record<string, string>;
    create: (state: any, cfg: any, env?: {
        origin?: string;
    }) => _renderer.Renderer;
    parseSpec: (text: any) => any;
    parsePath: (cfg: any, rest: any) => _renderer.PathParts;
    renderDocument: (input: any) => _renderer.DocumentResult;
    renderText: (input: any, format: any) => _renderer.TextResult;
    renderBook: (input: any) => {
        status: number;
        title: any;
        html: string;
    };
    listRoutes: (input: any) => any[];
    inspect: (input: any) => {
        problems: any;
        files: {
            [route: string]: any;
        };
        redirects: [any, any][];
        lost: [string, string][];
    };
    proxyRules: (input: any) => any;
    proxyAddresses: (rules: any, asked: any) => {
        base: string | null;
        tokens: string[];
    };
    json: {
        parsePath: (cfgJson: string, rest: string) => string;
        renderDocument: (inputJson: string) => string;
        renderText: (inputJson: string, format: string) => string;
        inspect: (inputJson: string) => string;
        listRoutes: (inputJson: string) => string;
        parseSpec: (text: string) => string;
        proxyRules: (inputJson: string) => string;
        proxyAddresses: (rulesJson: string, askedJson: string) => string;
    };
    T: typeof _renderer.T;
};
