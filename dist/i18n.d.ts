export declare const STRINGS: Record<string, Record<string, string>>;
/** Languages that are read from right to left. */
export declare const isRtl: (code: unknown) => boolean;
export declare const NAMES: Record<string, string>;
export declare function messages(code: string, overrides?: Record<string, Record<string, string>> | null): Record<string, string> | null;
