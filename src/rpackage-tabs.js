// R Markdown's tabs ("## Plots {.tabset}", whose sub-headings are the tabs) and Quarto's (".panel-tabset") as Docly's.
const ATTRIBUTES = /[ \t]*\{((?:[ \t]*(?:[.#][\w-]+|-|[\w-]+=(?:"[^"]*"|[^\s"}]+)))+)[ \t]*\}[ \t]*$/;
const PANEL = /^(:{3,})[ \t]*\{[^}]*\.panel-tabset\b[^}]*\}[ \t]*$/;
function heading(text, line) {
    const m = /^(#{1,6})(?:[ \t]+(.*))?$/.exec(text);
    if (!m)
        return null;
    const found = ATTRIBUTES.exec(` ${m[2] ?? ""}`);
    const words = found?.[1].trim().split(/\s+/) ?? [];
    return {
        line, level: m[1].length, text: (found ? ` ${m[2]}`.slice(0, found.index) : m[2] ?? "").trim(),
        classes: words.filter((w) => w[0] === "." || w === "-"), id: words.find((w) => w[0] === "#") ?? "",
    };
}
/** The headings and Quarto's tab panels, outside fenced code. */
function outline(lines) {
    const headings = [];
    const panels = [];
    const open = [];
    let fence = "";
    lines.forEach((line, n) => {
        const f = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
        if (fence) {
            if (f && f[1].startsWith(fence) && !f[2].trim())
                fence = "";
            return;
        }
        if (f) {
            fence = f[1];
            return;
        }
        if (/^:{3,}[ \t]*\S/.test(line))
            open.push({ start: n, panel: PANEL.test(line) });
        else if (/^:{3,}[ \t]*$/.test(line)) {
            const block = open.pop();
            if (block?.panel)
                panels.push({ start: block.start, end: n });
        }
        const h = heading(line, n);
        if (h)
            headings.push(h);
    });
    return { headings, panels };
}
const label = (text) => text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").trim();
/** The lines as tabs, one for each heading of the level. What is above the first stays above them. */
function tabs(lines, level) {
    const at = outline(lines).headings.filter((h) => h.level === level && h.text);
    if (!at.length)
        return convert(lines);
    const body = at.flatMap((h, n) => [
        `@tab${h.classes.includes(".active") ? ":active" : ""} ${label(h.text)}`, "", ...convert(lines.slice(h.line + 1, at[n + 1]?.line)), "",
    ]);
    // The outer block has more colons than any inside it.
    const colons = ":".repeat(Math.max(3, ...body.map((l) => /^:+/.exec(l)?.[0].length ?? 0)) + 1);
    return [...convert(lines.slice(0, at[0].line)), "", `${colons}tabs`, ...body, colons, ""];
}
function convert(lines) {
    const { headings, panels } = outline(lines);
    const out = [];
    for (let n = 0; n < lines.length; n++) {
        const panel = panels.find((p) => p.start === n);
        if (panel) {
            const inside = lines.slice(n + 1, panel.end);
            out.push(...tabs(inside, outline(inside).headings[0]?.level ?? 0));
            n = panel.end;
            continue;
        }
        const h = headings.find((x) => x.line === n);
        if (!h) {
            out.push(lines[n]);
            continue;
        }
        // Its classes mean nothing here, and "## {-}" only ends the tabs above it.
        if (h.text)
            out.push(h.classes.length ? `${"#".repeat(h.level)} ${h.text}${h.id && ` {${h.id}}`}` : lines[n]);
        if (!h.classes.includes(".tabset"))
            continue;
        const end = headings.find((x) => x.line > n && x.level <= h.level)?.line ?? lines.length;
        out.push(...tabs(lines.slice(n + 1, end), h.level + 1));
        n = end - 1;
    }
    return out;
}
export const tabsets = (md) => (/\{[^}\n]*(\.|-\})/.test(md) ? convert(md.split("\n")).join("\n") : md);
