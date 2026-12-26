/** R help pages (man/*.Rd) to Markdown, without needing R. */
import { RdParser } from "./rd-parser.js";
import { Renderer } from "./rd-renderer.js";
import { collapse, fenced, isMacro, raw, unbrace } from "./rd-text.js";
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
    each("examples", (a) => add("Examples", options.examples || fenced(examples(a), "r")));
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
