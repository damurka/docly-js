import type { RdEvaluator } from "./rd.js";
export interface Person {
    given: string[];
    family: string;
    roles: string[];
    comment: Array<{
        name: string;
        text: string;
    }>;
}
export interface Citation {
    type: string;
    key: string;
    fields: Array<[string, string]>;
    authors: Person[];
    text: string;
    header: string;
}
type Item = string | Person;
interface Vector {
    items: Item[];
    names: string[];
}
type Value = Vector | null;
/** Names written as text: "Ann Lee [aut, cre] (ORCID: <…>), Example Ltd [cph]", or "Ann Lee and Bo Berg". */
export declare function readPeople(text: string): Person[];
/** Reads R code. `info` is the package's DESCRIPTION, which CITATION files know as `meta`. */
export declare class RCode {
    private readonly info;
    private readonly today;
    readonly citations: Citation[];
    /** `citation(auto = meta)`: the file asks for the citation R makes by itself. */
    auto: boolean;
    private header;
    private readonly vars;
    private steps;
    constructor(info: Record<string, string>, today: string);
    run(code: string): Value;
    people(code: string): Person[];
    private value;
    private field;
    private condition;
    private call;
    private replace;
    private person;
    private citation;
}
/** What the \Sexpr code of a help page gives: from R when it ran, as "%% docly: <code>" and the Rd it gave, else worked
 * out when it's simple enough. */
export declare function evaluator(info: Record<string, string>, results: string, onUnknown: () => void): RdEvaluator;
export {};
