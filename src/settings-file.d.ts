import type { DoclyOptions } from "./types.js";
/** What a folder has when its settings don't say. */
export declare const SPEC_FILES: string[];
type Settings = Record<string, unknown>;
/** The settings in the text of a .json, .yml or .yaml file. `name` is for the messages. */
export declare function parseSettings(name: string, text: string): Settings;
/**
 * The settings in a `_docly.yml` or `docly.config.json`, for a server. As in `docly build`, paths are relative to the
 * file, and `spec` can name a file beside it.
 */
export declare function readSettings(file: string): DoclyOptions;
/** What `docly("_docly.yml", { … })` was given: the settings in the file, and those in code, which win. */
export declare const settingsOf: (settings: DoclyOptions | string, more?: DoclyOptions) => DoclyOptions;
export {};
