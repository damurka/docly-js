export interface AssetEntry {
    body: string;
    type: string;
    hash: string;
}
export interface Assets {
    [filename: string]: AssetEntry;
}
export interface Templates {
    page: string;
    oauthRedirect: string;
}
export declare let assets: Assets;
export declare let templates: Templates;
