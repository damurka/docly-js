/** Text made safe for HTML, addresses and headers. */
export declare const esc: (s: any) => string;
export declare const slug: (s: any) => string;
export declare const asciiUrl: (url: any) => string;
export declare function headingSlug(text: any): string;
export declare const decodeEntities: (s: any) => any;
export declare function base64(text: any): string;
export declare const encodeQuery: (pairs: [string, string][]) => string;
