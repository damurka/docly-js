import type { DoclyOptions, ResolvedOptions, ResolvedOptionsWithLoaders } from "./types.js";
export declare const THEME_PRESETS: readonly ["default", "purple", "ocean", "forest", "solarized", "sunset", "mono"];
export declare const LANGUAGES: string[];
/** Whether this is the writer's own computer. Next.js and `docly dev` say so themselves. */
export declare const isDevelopment: () => boolean;
export declare function resolveOptions(options?: DoclyOptions): ResolvedOptions;
export declare function clientConfig(resolved: ResolvedOptions, documentName?: string): Record<string, unknown>;
export declare function resolvedOnce(options: DoclyOptions): ResolvedOptionsWithLoaders;
