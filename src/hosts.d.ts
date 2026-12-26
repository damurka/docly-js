/** Which hosts a request may name, for a document that comes from the host that was asked for. */
/** An entry of `allowedHosts`, written as isAllowedHost() compares it. An entry that isn't a host is an error. */
export declare function hostRule(entry: string): string;
export declare function isAllowedHost(url: URL, rules: string[]): boolean;
/** This computer, where a site is written and tried. */
export declare const isLocalHost: ({ hostname }: URL) => boolean;
