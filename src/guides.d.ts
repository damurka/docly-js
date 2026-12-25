import type { GuideFile, Loaders, PublicFileResult, ResolvedOptions } from "./types.js";
/** A file or folder whose name starts with ".", such as .env or .git. They are never served, except .well-known. */
export declare const isHidden: (path: string) => boolean;
export declare function readPublicFile(dir: string, requestPath: string): Promise<PublicFileResult | null>;
export declare function readGuides(dir: string): Promise<GuideFile[]>;
/** An address on another site, or on this one in full. */
export declare const isFullAddress: (spec: unknown) => spec is string;
export declare function makeLoaders(resolved: ResolvedOptions): Loaders;
