/**
 * Reads R help pages (man/*.Rd).
 *
 * It follows "Parsing Rd files" (https://developer.r-project.org/parseRd.pdf): text is LaTeX-like, R-like
 * (\usage, \examples, \code) or verbatim (\verb, \preformatted), and each has its own rules for escapes and braces.
 * \Sexpr macros run R code: rd.ts puts what they give in their place.
 */
import { SYMBOLS } from "./rd-text.js";
// How each macro reads its arguments. Macros not listed take no argument; \item depends on where it is.
const ARGS = {};
const define = (names, ...modes) => { for (const n of names.split(" "))
    ARGS[n] = modes; };
define("name title description value details references source note author seealso format concept arguments " +
    "itemize enumerate describe emph strong bold sQuote dQuote file pkg var dfn cite acronym abbr email special link linkS4class " +
    "CRANpkg I sspace docType encoding", "latex");
define("usage examples code donttest dontshow testonly dontdiff", "r");
define("alias keyword verb preformatted samp env option kbd command out url dontrun RdOpts Rdversion synopsis Sexpr doi", "verbatim");
define("section subsection tabular if enc", "latex", "latex");
define("href", "verbatim", "latex");
define("method S3method S4method", "latex", "latex");
define("ifelse", "latex", "latex", "latex");
define("eqn deqn figure", "verbatim", "verbatim");
define("newcommand renewcommand", "verbatim", "verbatim");
// The arguments after the first that may be left out.
const OPTIONAL_SECOND = new Set(["eqn", "deqn", "figure"]);
export class RdParser {
    s;
    i = 0;
    constructor(s) {
        this.s = s;
    }
    parse() {
        return this.nodes("latex", "", false);
    }
    // Reads until the "}" that closes the current argument (or the end of the file).
    nodes(mode, parent, nested) {
        const s = this.s;
        const out = [];
        let text = "";
        let depth = 0;
        let quote = ""; // R-like: inside a string, where braces are literal
        let comment = false; // R-like: inside an R comment, where quotes don't open strings
        const flush = () => { if (text)
            out.push(text); text = ""; };
        while (this.i < s.length) {
            const c = s[this.i];
            const next = s[this.i + 1];
            if (c === "%") {
                // A comment runs to the end of its line. One that starts the line takes the line break with it.
                const lineStart = this.i === 0 || s[this.i - 1] === "\n";
                while (this.i < s.length && s[this.i] !== "\n")
                    this.i++;
                if (lineStart)
                    this.i++;
                continue;
            }
            if (c === "\\") {
                if (next === "%") {
                    text += next;
                    this.i += 2;
                    continue;
                }
                if (quote && !/^\\(link|var)\b/.test(s.slice(this.i, this.i + 6))) {
                    // Two levels of escapes: "\\\\" is a backslash of the R string, which then escapes what follows it in R.
                    this.i += next === "\\" ? 2 : 1;
                    const after = /^(?:\\?(["'`])|(\\)\\)/.exec(s.slice(this.i, this.i + 2));
                    const escaped = after && (after[2] ?? (after[1] === quote ? after[1] : ""));
                    text += c + (escaped || "");
                    if (escaped)
                        this.i += after[0].length;
                    continue;
                }
                if (next === "\\") {
                    text += next;
                    this.i += 2;
                    if (mode === "r" && /["'`]/.test(s[this.i] ?? ""))
                        text += s[this.i++]; // an escaped quote opens nothing
                    continue;
                }
                if (mode === "r" && /["'`]/.test(next ?? "")) {
                    text += c + next;
                    this.i += 2;
                    continue;
                }
                if (!quote && (next === "{" || next === "}")) {
                    text += mode === "verbatim" ? c + next : next;
                    this.i += 2;
                    continue;
                }
                const m = /^\\([A-Za-z][A-Za-z0-9]*)/.exec(s.slice(this.i, this.i + 40));
                // In R code a name that is no macro is code or a comment: "\x", "\u".
                if (m && mode !== "verbatim" && (mode !== "r" || m[1] in ARGS || m[1] in SYMBOLS)) {
                    flush();
                    this.i += m[0].length;
                    out.push(this.macro(m[1], parent));
                    continue;
                }
                text += c;
                this.i++;
                continue;
            }
            if (mode === "r") {
                if (c === "\n")
                    comment = false;
                else if (quote) {
                    if (c === quote)
                        quote = "";
                    text += c;
                    this.i++;
                    continue;
                }
                else if (!comment && c === "#")
                    comment = true;
                else if (!comment && (c === '"' || c === "'" || c === "`")) {
                    quote = c;
                    text += c;
                    this.i++;
                    continue;
                }
            }
            if (c === "{") {
                depth++;
                if (mode !== "latex")
                    text += c;
                this.i++;
                continue;
            }
            if (c === "}") {
                if (depth === 0 && nested) {
                    this.i++;
                    flush();
                    return out;
                }
                depth = Math.max(0, depth - 1);
                if (mode !== "latex")
                    text += c;
                this.i++;
                continue;
            }
            if (c === "#" && (this.i === 0 || s[this.i - 1] === "\n")) {
                // #ifdef windows … #endif: the pages describe R everywhere else.
                const m = /^#(ifn?def)\s+(\w+)[^\n]*\n([\s\S]*?)\n?#endif[^\n]*\n?/.exec(s.slice(this.i));
                if (m) {
                    this.i += m[0].length;
                    if ((m[1] === "ifdef") === (m[2] !== "windows")) {
                        flush();
                        out.push(...new RdParser(m[3]).nodes(mode, parent, false));
                    }
                    comment = false;
                    continue;
                }
            }
            text += c;
            this.i++;
        }
        flush();
        return out;
    }
    argument(mode, parent) {
        const at = this.i;
        while (/\s/.test(this.s[this.i] ?? ""))
            this.i++;
        if (this.s[this.i] !== "{") {
            this.i = at;
            return null;
        }
        this.i++;
        return this.nodes(mode, parent, true);
    }
    macro(name, parent) {
        let modes = ARGS[name] ?? [];
        let option = null;
        if (name === "item")
            modes = parent === "itemize" || parent === "enumerate" ? [] : ["latex", "latex"];
        if (modes.length && this.s[this.i] === "[") {
            const end = this.s.indexOf("]", this.i);
            if (end > 0) {
                option = this.s.slice(this.i + 1, end).replace(/\\(.)/g, "$1");
                this.i = end + 1;
            }
        }
        const args = [];
        // The arguments of these are part of the text around them, so \item belongs to the list outside.
        const inside = name === "if" || name === "ifelse" ? parent : name;
        for (const mode of modes) {
            if (args.length && OPTIONAL_SECOND.has(name) && this.s[this.i] !== "{")
                break;
            const arg = this.argument(mode, inside);
            if (!arg)
                break;
            args.push(arg);
        }
        // "\R{}" and "\dots{}": an empty argument that only ends the name.
        if (!modes.length && name !== "item" && this.s.startsWith("{}", this.i))
            this.i += 2;
        return { macro: name, option, args };
    }
}
