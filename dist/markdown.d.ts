/**
 * Docly's Markdown. markdown-it reads the standard part (CommonMark, tables and
 * strikethrough) and markdown-it-footnote the footnotes; the plugins add
 * Docly's own syntax. Nothing here comes from the browser or Node, so it also
 * runs in Jint (.NET).
 */
import type { MdOptions } from './text.js';
/** Markdown to HTML. */
export declare function md(source: unknown, opts?: MdOptions): string;
/** One line of Markdown (a title, a table cell) to HTML, with no paragraph. */
export declare function inline(source: unknown, opts?: MdOptions): string;
/** Markdown as plain text, for meta descriptions and search. */
export declare function plain(source: unknown): string;
export declare function firstSentence(source: unknown, max?: number): string;
export { withoutHtml } from './html.js';
/** Docly's Markdown as plain Markdown, for AI tools and the .md pages. */
export declare function portable(source: unknown, opts?: {
    glossary?: MdOptions['glossary'];
    link?: (url: string) => string;
    sections?: () => string;
    t?: MdOptions['t'];
}): string;
/** Whether a guide is a partial: text for other pages, not a page. */
export declare function isPartial(path: string): boolean;
/**
 * Puts partials in place of `<!--@include: ./_keys.md-->`. What can't be read
 * is left out and added to `problems`.
 */
export declare function includePartials(body: string, file: string, read: (path: string) => string | undefined, problems?: {
    file: string;
    include: string;
    reason: 'missing' | 'loop';
}[]): string;
/** Cards in a grid. */
export declare function cards(items: {
    icon: string;
    title: string;
    text: string;
}[]): string;
