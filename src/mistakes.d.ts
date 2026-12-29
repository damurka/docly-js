/** Finds the usual mistakes in a site's settings, so that Docly can name them: a misspelled setting, a folder that isn't there. */
import type { ResolvedOptions } from "./types.js";
/** The name most like `name`, or null when none is close. */
export declare function closest(name: string, names: readonly string[]): string | null;
export declare const isSetting: (name: string) => boolean;
/** A sentence for each setting that Docly doesn't have. `others` are those that only the caller knows. */
export declare function unknownSettings(options: object, others?: readonly string[]): string[];
/** A sentence for each folder or file that the site names and that isn't there. */
export declare function missingFolders(site: ResolvedOptions): Promise<string[]>;
