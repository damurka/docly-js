/* R help pages (man/*.Rd) to Markdown, without needing R.
 *
 * The parser follows "Parsing Rd files" (https://developer.r-project.org/parseRd.pdf): text is LaTeX-like, R-like
 * (\usage, \examples, \code) or verbatim (\verb, \preformatted), and each has its own rules for escapes and braces.
 * \Sexpr macros run R code, so they are left out.
 */
/* ---------------- Parsing ---------------- */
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
class RdParser {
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
/* ---------------- Text ---------------- */
const isMacro = (n, name) => typeof n !== "string" && (!name || n.macro === name);
const SYMBOLS = { R: "R", dots: "...", ldots: "...", cr: "\n", tab: "\t" };
const unbrace = (s) => s.replace(/\\([{}])/g, "$1");
// \if{html}{…} and \ifelse{html}{…}{…}: the branch for this output.
function branch(n) {
    const formats = raw(n.args[0] ?? []).split(",").map((f) => f.trim());
    const yes = formats.includes("html") || formats.includes("TRUE");
    return (yes ? n.args[1] : n.args[2]) ?? [];
}
// A macro's content as plain characters: code, URLs and names.
function raw(nodes) {
    return nodes.map((n) => {
        if (typeof n === "string")
            return n;
        if (n.macro in SYMBOLS)
            return SYMBOLS[n.macro];
        switch (n.macro) {
            case "if":
            case "ifelse": return raw(branch(n));
            case "method":
            case "S3method": {
                const cls = raw(n.args[1] ?? []);
                return `# ${cls === "default" ? "Default S3 method" : `S3 method for class '${cls}'`}\n${raw(n.args[0] ?? [])}`;
            }
            case "S4method": return `# S4 method for signature '${raw(n.args[1] ?? [])}'\n${raw(n.args[0] ?? [])}`;
            case "href": return raw(n.args[1] ?? []);
            case "out":
            case "Sexpr":
            case "figure": return "";
            default: return raw(n.args[0] ?? []);
        }
    }).join("");
}
const collapse = (s) => s.replace(/\s+/g, " ").trim();
// Escapes only what Docly's Markdown would read as markup, so the Markdown stays readable on its own.
function escapeText(s) {
    return s.replace(/``([^`']*)''/g, "“$1”").replace(/`/g, "‘") // TeX quotes: ``so'' and `so'
        .replace(/[\\*$]/g, "\\$&").replace(/\[(?=\[)/g, "\\[").replace(/\](?=\()/g, "\\]").replace(/:badge\[/g, ":badge\\[")
        .replace(/(^|\W)_|_(?=\W|$)/g, (m) => m.replace("_", "\\_")).replace(/~~/g, "\\~\\~").replace(/<(?=https?:|mailto:)/g, "\\<");
}
// Rd's own macros inside a formula: "\\code{df}" is upright text there.
const formula = (s) => s.replace(/\\(?:code|var|emph|strong|bold|pkg|link)\s*\{/g, "\\text{").trim();
const longestRun = (s) => Math.max(0, ...(s.match(/`+/g) ?? []).map((x) => x.length));
function codeSpan(s) {
    s = s.replace(/\s*\n\s*/g, " ");
    if (!s.trim())
        return "";
    const ticks = "`".repeat(longestRun(s) + 1);
    return /^`|`$/.test(s) ? `${ticks} ${s} ${ticks}` : ticks + s + ticks;
}
function fenced(code, lang) {
    code = code.replace(/^(?:[ \t]*\n)+/, "").replace(/\s+$/, "");
    if (!code)
        return "";
    const ticks = "`".repeat(Math.max(3, longestRun(code) + 1));
    return `${ticks}${lang}\n${code}\n${ticks}`;
}
const badge = (stage) => `:badge[${stage.charAt(0).toUpperCase()}${stage.slice(1).replace(/-/g, " ")}]`;
const items = (nodes) => nodes.filter((n) => isMacro(n, "item"));
const cell = (s) => s.replace(/\|/g, "\\|");
const argNames = (s) => s.split(",").map((x) => codeSpan(x.trim())).filter(Boolean).join(", ");
const listItem = (mark, body) => mark + body.split("\n").map((l, k) => (k && l ? " ".repeat(mark.length) + l : l)).join("\n");
const startsBlock = (s) => /^(- |\d+\. |```|\$\$|\|)/.test(s);
// One line per paragraph, with a first character that can't start a list, heading, quote or container.
function paragraph(s) {
    return collapse(s).replace(/^(#{1,6}\s|[-+]\s|>|:::|\|)/, "\\$1").replace(/^(\d+)([.)]\s)/, "$1\\$2");
}
/* ---------------- Rendering ---------------- */
const BLOCKS = new Set(["itemize", "enumerate", "describe", "tabular", "preformatted", "deqn", "subsection", "section",
    "dontrun", "donttest", "dontshow", "examples", "usage"]);
class Renderer {
    o;
    constructor(o) {
        this.o = o;
    }
    linkTo(n) {
        const topic = collapse(raw(n.args[0] ?? []));
        const link = (name, pkg) => this.o.link?.(name, pkg) ?? null;
        if (n.macro === "linkS4class")
            return link(`${topic}-class`, null) ?? link(topic, null);
        if (!n.option)
            return link(topic, null);
        if (n.option.startsWith("="))
            return link(n.option.slice(1), null);
        const [pkg, file] = n.option.split(":");
        return link(file || topic, pkg);
    }
    // \code{…}, which may hold links: `x`, [`x`](url), `y`.
    code(nodes) {
        let out = "";
        let text = "";
        const flush = () => { out += codeSpan(text); text = ""; };
        for (const n of nodes) {
            if (isMacro(n) && (n.macro === "link" || n.macro === "linkS4class")) {
                const url = this.linkTo(n);
                if (url) {
                    flush();
                    out += `[${codeSpan(raw(n.args[0] ?? []))}](${url})`;
                    continue;
                }
            }
            if (isMacro(n, "href")) {
                flush();
                out += this.inline([n]);
                continue;
            }
            if (isMacro(n) && (n.macro === "if" || n.macro === "ifelse")) {
                flush();
                out += this.code(branch(n));
                continue;
            }
            text += raw([n]);
        }
        flush();
        return out;
    }
    inline(nodes) {
        return nodes.map((n) => (typeof n === "string" ? escapeText(n) : this.inlineMacro(n))).join("");
    }
    wrap(mark, nodes) {
        // Emphasis must hug its text: "\emph{ a }" is " *a* ".
        const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(this.inline(nodes));
        return m[2] ? m[1] + mark + m[2] + mark + m[3] : m[1];
    }
    inlineMacro(n) {
        const a = n.args[0] ?? [];
        switch (n.macro) {
            case "code": return this.code(a);
            case "verb":
            case "samp":
            case "env":
            case "option":
            case "kbd":
            case "command": return codeSpan(unbrace(raw(a)));
            case "file":
            case "var": return codeSpan(raw(a));
            case "emph":
            case "dfn":
            case "cite": return this.wrap("*", a);
            case "strong":
            case "bold":
            case "pkg": return this.wrap("**", a);
            case "sQuote": return `‘${this.inline(a)}’`;
            case "dQuote": return `“${this.inline(a)}”`;
            case "link":
            case "linkS4class": {
                const url = this.linkTo(n);
                const text = this.inline(a);
                return url ? `[${text}](${url})` : text;
            }
            case "url": {
                const u = raw(a).replace(/\s+/g, "");
                return /^https?:/i.test(u) ? `<${u}>` : escapeText(u);
            }
            case "email": {
                const u = collapse(raw(a));
                return `[${escapeText(u)}](mailto:${u})`;
            }
            case "doi": {
                const u = collapse(raw(a));
                return `[doi:${escapeText(u)}](<https://doi.org/${u}>)`;
            }
            case "CRANpkg": {
                const p = collapse(raw(a));
                return `[**${p}**](https://cran.r-project.org/package=${p})`;
            }
            case "href": {
                const u = raw(a).replace(/\s+/g, "");
                const text = this.inline(n.args[1] ?? []).trim();
                if (/^!\[|^:badge\[/.test(text))
                    return text; // a linked badge: the badge says it all
                return u && text ? `[${text}](<${u}>)` : text;
            }
            case "eqn": {
                const tex = collapse(formula(raw(a)));
                return !tex ? "" : tex.includes("$") ? codeSpan(tex) : `$${tex}$`;
            }
            case "figure": return this.figure(n);
            case "if":
            case "ifelse": return this.inline(branch(n));
            case "method":
            case "S3method":
            case "S4method": return codeSpan(raw(a));
            case "Sexpr": {
                // lifecycle::badge("experimental") is the one piece of code that says what it shows.
                const m = /lifecycle::badge\(\s*["']([\w -]+)["']/.exec(raw(a));
                return m ? badge(m[1]) : "";
            }
            case "out":
            case "newcommand":
            case "renewcommand":
            case "RdOpts":
            case "concept":
            case "keyword":
            case "alias":
            case "testonly": return "";
            case "cr":
            case "tab": return " ";
        }
        return SYMBOLS[n.macro] ?? this.inline(a);
    }
    figure(n) {
        const file = collapse(raw(n.args[0] ?? []));
        const second = raw(n.args[1] ?? []);
        const options = /^\s*options:/.test(second);
        const alt = options ? /alt\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(second) : null;
        const text = collapse(alt ? alt[1] ?? alt[2] : options ? "" : second);
        const stage = /^lifecycle-([\w-]+)\.svg$/.exec(file);
        if (stage)
            return badge(stage[1]);
        const url = /^https?:/i.test(file) ? file : this.o.figure?.(file) ?? null;
        return url ? `![${text.replace(/[[\]]/g, "")}](<${url}>)` : escapeText(text);
    }
    // Block content: paragraphs, lists, tables and code, each separated by a blank line.
    blocks(nodes, level) {
        const out = [];
        let run = [];
        let lang = ""; // from roxygen's <div class="sourceCode r"> around the next \preformatted
        const flush = () => {
            for (const p of this.inline(run).split(/\n[ \t]*\n/)) {
                const t = paragraph(p);
                if (t)
                    out.push(t);
            }
            run = [];
        };
        const open = (n) => isMacro(n) && (n.macro === "if" || n.macro === "ifelse") ? branch(n).flatMap(open) : [n];
        for (const n of nodes.flatMap(open)) {
            if (typeof n !== "string" && n.macro === "out") {
                const m = /class="sourceCode\s*([\w+-]*)/.exec(raw(n.args[0] ?? []));
                if (m)
                    lang = m[1].toLowerCase();
                continue;
            }
            if (typeof n === "string" || !BLOCKS.has(n.macro)) {
                run.push(n);
                continue;
            }
            flush();
            const block = this.block(n, level, lang);
            if (n.macro === "preformatted")
                lang = "";
            if (block)
                out.push(block);
        }
        flush();
        return out.join("\n\n");
    }
    block(n, level, lang) {
        const a = n.args[0] ?? [];
        switch (n.macro) {
            case "itemize":
            case "enumerate": return this.list(a, n.macro === "enumerate", level);
            case "describe": return this.definitions(items(a), level);
            case "tabular": return this.table(n);
            case "preformatted": return fenced(unbrace(raw(a)), lang);
            case "deqn": return raw(a).trim() ? `$$\n${formula(raw(a))}\n$$` : "";
            case "subsection":
            case "section":
                return `${"#".repeat(Math.min(6, level))} ${collapse(this.inline(a))}\n\n${this.blocks(n.args[1] ?? [], level + 1)}`.trim();
            case "dontshow": return "";
            default: return fenced(raw(a), "r");
        }
    }
    list(nodes, ordered, level) {
        const before = [];
        const entries = [];
        for (const n of nodes) {
            if (isMacro(n, "item"))
                entries.push([]);
            else
                (entries[entries.length - 1] ?? before).push(n);
        }
        const list = entries.map((e, k) => listItem(ordered ? `${k + 1}. ` : "- ", this.blocks(e, level))).join("\n");
        return [this.blocks(before, level), list].filter(Boolean).join("\n\n"); // text before the first \item is kept
    }
    /** \item{term}{definition} pairs, as a list so definitions can hold paragraphs, lists and code. */
    definitions(pairs, level, code = false) {
        return pairs.map((p) => {
            const term = code ? this.code(p.args[0] ?? []) : collapse(this.inline(p.args[0] ?? []));
            const name = code || /^\[?`/.test(term) || !term ? term : `**${term.replace(/^\*+|\*+$/g, "")}**`;
            return this.entry(name, this.blocks(p.args[1] ?? [], level));
        }).join("\n");
    }
    entry(name, body) {
        return listItem("- ", startsBlock(body) ? `${name}\n\n${body}` : body ? `${name}: ${body}` : name);
    }
    /** The arguments: a table, or a list when a description needs more than one line. */
    arguments(nodes, level) {
        const pairs = items(nodes);
        if (!pairs.length)
            return this.blocks(nodes, level);
        // What surrounds the arguments, such as a note under them, is kept.
        const first = nodes.findIndex((n) => isMacro(n, "item"));
        const before = this.blocks(nodes.slice(0, first), level);
        const after = this.blocks(nodes.slice(first).filter((n) => !isMacro(n, "item")), level);
        const rows = pairs.map((p) => [argNames(raw(p.args[0] ?? [])), this.blocks(p.args[1] ?? [], level)]);
        const main = rows.every(([, d]) => !d.includes("\n") && !startsBlock(d))
            ? ["| Argument | Description |", "|---|---|", ...rows.map(([n, d]) => `| ${cell(n)} | ${cell(d)} |`)].join("\n")
            : rows.map(([n, d]) => this.entry(n, d)).join("\n");
        return [before, main, after].filter(Boolean).join("\n\n");
    }
    table(n) {
        const align = raw(n.args[0] ?? []).replace(/[^lcr]/g, "").split("");
        const rows = [[[]]];
        for (const x of n.args[1] ?? []) {
            const row = rows[rows.length - 1];
            if (isMacro(x, "cr"))
                rows.push([[]]);
            else if (isMacro(x, "tab"))
                row.push([]);
            else
                row[row.length - 1].push(x);
        }
        const cells = rows.map((r) => r.map((c) => cell(collapse(this.inline(c))))).filter((r) => r.some(Boolean));
        if (!cells.length)
            return "";
        const width = Math.max(align.length, ...cells.map((r) => r.length));
        const line = (r) => `| ${Array.from({ length: width }, (_, k) => r[k] ?? "").join(" | ")} |`;
        const sep = `|${Array.from({ length: width }, (_, k) => (align[k] === "r" ? "---:" : align[k] === "c" ? ":---:" : "---")).join("|")}|`;
        // Rd tables have no header row of their own; a first row in bold is one by convention.
        const bold = cells.length > 1 && cells[0].every((c) => !c || /^\*\*.*\*\*$/.test(c));
        const head = bold ? cells.shift().map((c) => c.replace(/^\*\*|\*\*$/g, "")) : [];
        return [line(head), sep, ...cells.map(line)].join("\n");
    }
}
/* ---------------- Pages ---------------- */
export function parseRd(source) {
    const nodes = new RdParser(source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n")).parse();
    const all = (name) => nodes.filter((n) => isMacro(n, name)).map((n) => n.args[0] ?? []);
    const texts = (name) => all(name).map((a) => collapse(unbrace(raw(a)))).filter(Boolean);
    const name = texts("name")[0] ?? "";
    return {
        name,
        aliases: texts("alias"),
        keywords: texts("keyword"),
        concepts: texts("concept"),
        title: collapse(raw(all("title")[0] ?? [])) || name,
        isFunction: raw(all("usage")[0] ?? []).includes(`${name}(`),
        nodes,
    };
}
/** The page's Markdown, without its title. */
export function renderRd(topic, options = {}) {
    const r = new Renderer(options);
    const each = (name, fn) => {
        for (const n of topic.nodes)
            if (isMacro(n, name))
                fn(n.args[0] ?? []);
    };
    const out = [];
    const add = (heading, body) => { if (body.trim())
        out.push(`## ${heading}\n\n${body}`); };
    each("description", (a) => { const b = r.blocks(a, 3); if (b)
        out.push(b); });
    each("usage", (a) => add("Usage", fenced(raw(a), "r")));
    each("arguments", (a) => add("Arguments", r.arguments(a, 3)));
    each("format", (a) => add("Format", mixed(r, a)));
    each("value", (a) => add("Value", mixed(r, a)));
    for (const n of topic.nodes) {
        if (isMacro(n, "section"))
            add(collapse(r.inline(n.args[0] ?? [])), r.blocks(n.args[1] ?? [], 3));
        else if (isMacro(n, "details"))
            add("Details", r.blocks(n.args[0] ?? [], 3));
    }
    each("note", (a) => add("Note", r.blocks(a, 3)));
    each("source", (a) => add("Source", r.blocks(a, 3)));
    each("references", (a) => add("References", r.blocks(a, 3)));
    each("author", (a) => add("Author", r.blocks(a, 3)));
    each("seealso", (a) => add("See also", r.blocks(a, 3)));
    each("examples", (a) => add("Examples", fenced(examples(a), "r")));
    return out.join("\n\n") + "\n";
}
// \value and \format may mix paragraphs with bare \item{name}{description} pairs.
function mixed(r, nodes) {
    const out = [];
    let run = [];
    let pairs = [];
    const blank = (n) => typeof n === "string" && !n.trim();
    const flushRun = () => { const b = r.blocks(run, 3); if (b)
        out.push(b); run = []; };
    const flushPairs = () => { if (pairs.length)
        out.push(r.definitions(pairs, 3, true)); pairs = []; };
    for (const n of nodes) {
        if (isMacro(n, "item")) {
            flushRun();
            pairs.push(n);
        }
        else if (!pairs.length || !blank(n)) {
            flushPairs();
            run.push(n);
        }
    }
    flushRun();
    flushPairs();
    return out.join("\n\n");
}
// Examples as a reader would run them: \dontshow is hidden and the other wrappers' contents stay.
function examples(nodes) {
    return nodes.map((n) => {
        if (typeof n === "string")
            return n;
        if (n.macro === "dontshow" || n.macro === "testonly")
            return "";
        if (n.macro === "dontrun")
            return unbrace(raw(n.args[0] ?? []));
        if (n.macro === "donttest" || n.macro === "dontdiff")
            return examples(n.args[0] ?? []);
        return raw([n]);
    }).join("").replace(/\n(?:[ \t]*\n){2,}/g, "\n\n");
}
