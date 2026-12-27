/** Plain text laid out with spaces and "=====" lines of their own, rather than Markdown. */
export declare function isPlainLicense(source: string): boolean;
export declare function licenseToMarkdown(source: string, escape: (s: string) => string): string;
