/** Reads YAML, and the front matter of a page. */
export declare function parseYaml(src: any): any;
export declare function frontMatter(src: any): {
    data: Record<string, any>;
    body: string;
};
