/** The HTML that READMEs and vignettes commonly hold, as Markdown (guides show raw HTML as text). Inline code is kept. */
export declare function htmlToMarkdown(text: string): string;
/** A vignette's source as Markdown: hidden chunks go, the others become plain code blocks. */
export declare function vignetteToMarkdown(source: string): {
    body: string;
    chunks: number;
};
