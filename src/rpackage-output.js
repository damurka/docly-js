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
/** Marks R's answers as output, when they come straight after its code. Text loses the "##" or "#>" that knitr puts
 * before each line; plots and tables go in an ":::output" block. */
export function markOutput(md) {
    const lines = md.split("\n");
    const out = [];
    let afterCode = false;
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
        out.push(isOutput ? `${indent}${fence}output` : lines[i], ...plain, ...lines.slice(end, end + 1));
        afterCode = isOutput || /^\{?r\b/i.test(lang.trim());
        i = end;
    }
    return out.join("\n");
}
