export declare const hlLang: (lang: any) => any;
export type CodeLink = (name: string, pkg: string | null) => string | null;
export declare function highlight(code: any, lang: any, link?: CodeLink | null): string;
