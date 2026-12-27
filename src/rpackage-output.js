// What R answered, in a knitted vignette or README: text, plots and tables, told from the page's own.
// knitr ends the name of each plot with its number: "figure/fuel-1.png".
const PLOT = /^(?:!\[[^\]]*\]\([^)]*-\d+\.\w+[^)]*\)|<img\b[^>]*-\d+\.\w+["'][^>]*>)(?:<!--.*-->)?\s*$/;
const TABLE_LINE = /^\|[\s:|-]+$/;
/** The line after the plots or the table that start at a line, or 0 when neither does. */
function resultEnd(lines, start) {
    if (/^<div class="figure"/.test(lines[start])) {
        const end = lines.indexOf("</div>", start);
        return end < 0 ? 0 : end + 1;
    }
    let i = start;
    while (PLOT.test(lines[i] ?? ""))
        i++;
    if (i > start)
        return i;
    if (/^Table: /.test(lines[i]))
        for (i++; i < lines.length && !lines[i].trim();)
            i++;
    if (!lines[i]?.startsWith("|") || !TABLE_LINE.test(lines[i + 1] ?? ""))
        return 0;
    while (lines[i]?.startsWith("|"))
        i++;
    return i;
}
/** Runs fn on a Markdown document's text, leaving fenced code alone. */
export function outsideCode(md, fn) {
    const out = [];
    let text = [];
    let fence = "";
    const flush = () => { if (text.length)
        out.push(fn(text.join("\n"))); text = []; };
    for (const line of md.split("\n")) {
        const m = /^\s*(`{3,}|~{3,})/.exec(line);
        if (fence) {
            out.push(line);
            if (m && m[1].startsWith(fence) && !line.trim().slice(m[1].length).trim())
                fence = "";
        }
        else if (m) {
            flush();
            fence = m[1];
            out.push(line);
        }
        else
            text.push(line);
    }
    flush();
    return out.join("\n");
}
/** R Markdown's `\\(a\\)` and `\\[a\\]` as `$a$` and `$$a$$`. A `\\[` inside a line is an ordinary bracket. */
export function texMaths(text) {
    return text
        .replace(/^([ \t]*)\\\[((?:(?!\n[ \t]*\n|\$)[\s\S])+?)(?<!\\)\\\][ \t]*/gm, (_, indent, body) => `${indent}$$\n${indent}${body.trim()}\n${indent}$$\n`)
        .replace(/(?<!\\)\\\(((?:(?!\n[ \t]*\n|\$)[\s\S])+?)(?<!\\)\\\)/g, (all, body) => (body.trim() ? `$${body.trim().replace(/\s*\n\s*/g, " ")}$` : all));
}
/** A vignette's text under its title: with `#` for its sections, each heading goes one level down. */
export function underTitle(md, title) {
    const first = md.trimStart();
    const heading = /^#[ \t]+(.+?)[ \t#]*(?:\n|$)/.exec(first);
    const body = heading && heading[1] === title ? first.slice(heading[0].length) : md;
    let sections = false;
    outsideCode(body, (text) => { sections ||= /^#[ \t]+\S/m.test(text); return text; });
    return sections ? outsideCode(body, (text) => text.replace(/^(#{1,5})(?=[ \t])/gm, "#$1")) : body;
}
/** Marks R's answers as output, when they come straight after its code. Text loses the "##" or "#>" that knitr puts
 * before each line; plots and tables go in an ":::output" block. */
export function markOutput(md) {
    const lines = md.split("\n");
    const out = [];
    let afterCode = false;
    let textEnd = -1; // the last line of the text output above
    for (let i = 0; i < lines.length; i++) {
        const open = /^(\s*)(`{3,}|~{3,})\s*([^`]*)$/.exec(lines[i]);
        if (!open) {
            const to = afterCode && lines[i].trim() ? resultEnd(lines, i) : 0;
            if (to) {
                out.push(":::output", ...lines.slice(i, to), ":::");
                i = to - 1;
                continue;
            }
            if (lines[i].trim())
                afterCode = false;
            out.push(lines[i]);
            continue;
        }
        const [, indent, fence, lang] = open;
        let end = i + 1;
        while (end < lines.length && !(lines[end].trim().startsWith(fence) && !lines[end].trim().slice(fence.length).replaceAll(fence[0], "")))
            end++;
        const code = lines.slice(i + 1, end);
        const full = code.filter((l) => l.trim());
        const mark = ["##", "#>"].find((m) => full.length && full.every((l) => l.trimStart().startsWith(m)));
        const isOutput = !lang.trim() && full.length > 0 && (!!mark || afterCode);
        const plain = isOutput && mark ? code.map((l) => l.replace(new RegExp(`^(\\s*)${mark} ?`), "$1")) : code;
        // knitr puts each message in a block of its own: they go on in the one above.
        let last = out.length - 1;
        while (isOutput && last > 0 && !out[last].trim())
            last--;
        const goesOn = isOutput && last === textEnd && out[last] === indent + fence && end < lines.length;
        if (goesOn)
            out.length = last;
        else
            out.push(isOutput ? `${indent}${fence}output` : lines[i]);
        out.push(...plain, ...lines.slice(end, end + 1));
        textEnd = isOutput ? out.length - 1 : -1;
        afterCode = isOutput || /^\{?r\b/i.test(lang.trim());
        i = end;
    }
    return out.join("\n");
}
/** Changes a text, but leaves the links and images in it whole. */
export function outsideLinks(text, fn) {
    const links = [];
    return fn(text.replace(/!?\[(?:[^\[\]]|\[[^\]]*\](?:\([^)]*\))?)*\]\([^)]*\)/g, (all) => `\u0001${links.push(all) - 1}\u0001`))
        .replace(/\u0001(\d+)\u0001/g, (_, n) => links[+n]);
}
/** Links `fn()` and `pkg::fn()` in text to their help pages. `link` gives a topic's address, or null. */
export function linkCalls(text, name, link) {
    return outsideLinks(text, (t) => t.replace(/(?<!`)`(?:([A-Za-z][\w.]*):::?)?([A-Za-z.][\w.]*)\(\)`(?!`)/g, (all, pkg, fn) => {
        const to = link(fn, !pkg || pkg === name ? null : pkg);
        return to ? `[${all}](${to})` : all;
    }));
}
