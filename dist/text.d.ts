/**
 * Docly text utilities: escaping, URLs, YAML, Markdown and syntax highlighting.
 * Plain ECMAScript with no DOM, URL, fetch or btoa, so the same code runs in browsers, Node and Jint (.NET).
 */
import type { TranslatorFn } from "./text/words.js";
export interface MdOptions {
    toc?: {
        level: number;
        id: string;
        text: string;
    }[];
    ids?: Set<string>;
    resolveLink?: (href: string) => string | null | undefined;
    /** `title` is the file name of ```js title="server.js". */
    codeBlock?: (code: string, lang: string, title?: string) => string;
    headingOffset?: number;
    allowHtml?: boolean;
    origin?: string;
    t?: TranslatorFn;
    /** Told apart in the ids of a text's footnotes, when one page shows several texts. */
    noteId?: string;
    glossary?: Map<string, {
        term: string;
        def: string;
        href: string;
    }> | null;
    sectionCards?: () => string;
    linkIcon?: (href: string) => string | null | undefined;
    apiHref?: (u: string) => boolean;
    heroH1?: boolean;
    heroDone?: boolean;
}
export { icon, iconNames } from "./icons.js";
export { cards, firstSentence, includePartials, inline, isPartial, md, plain, portable, withoutHtml } from "./markdown.js";
export { closestWord, vocabularyOf } from "./text/spelling.js";
export { asciiUrl, base64, decodeEntities, encodeQuery, esc, headingSlug, slug } from "./text/encode.js";
export { highlight, hlLang } from "./text/highlight.js";
export { tex } from "./text/tex.js";
export { isAbsolute, originOf, resolveUrl } from "./text/urls.js";
export { EN, translator, type TranslatorFn } from "./text/words.js";
export { frontMatter, parseYaml } from "./text/yaml.js";
