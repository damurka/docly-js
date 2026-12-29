import type { GuideFile, PublicFileResult } from "./types.js";
/** A file or folder whose name starts with ".", such as .env or .git. They are never served, except .well-known. */
export declare const isHidden: (path: string) => boolean;
export declare function readPublicFile(dir: string, requestPath: string): Promise<PublicFileResult | null>;
/** `skip` is a folder in it that has other files. */
export declare function readGuides(dir: string, skip?: string): Promise<GuideFile[]>;
