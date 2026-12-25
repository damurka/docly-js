/**
 * Markdown with its HTML written as Markdown (links, pictures, headings, lists,
 * bold, code) or left out, for search, llms.txt and the .md pages. Only for
 * guides that may have HTML; elsewhere a tag is text. Code stays as it is.
 */
export declare function withoutHtml(source: unknown): string;
