import type { GuideFile, Loaders, PublicFileResult, ResolvedOptions } from "./types.js";
export declare function readPublicFile(dir: string, requestPath: string): Promise<PublicFileResult | null>;
export declare function readGuides(dir: string): Promise<GuideFile[]>;
export declare function makeLoaders(resolved: ResolvedOptions): Loaders;
//# sourceMappingURL=guides.d.ts.map