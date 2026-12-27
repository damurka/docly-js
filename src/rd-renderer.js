import { argNames, badge, branch, cell, codeSpan, collapse, escapeText, fenced, formula, isMacro, items, listItem, paragraph, raw, startsBlock, SYMBOLS, unbrace } from "./rd-text.js";
const BLOCKS = new Set(["itemize", "enumerate", "describe", "tabular", "preformatted", "deqn", "subsection", "section",
    "dontrun", "donttest", "dontshow", "examples", "usage"]);
export class Renderer {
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
        return this.o.link?.(file || topic, pkg, !!file) ?? null;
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
