// HTML tables, such as those of kable(format = "html") and gt, as Markdown ones: guides show raw HTML as text.
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", times: "×", minus: "−" };
const decode = (s) => s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, dec, hex, name) => {
    const code = dec ? Number(dec) : hex ? parseInt(hex, 16) : 0;
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ENTITIES[name] ?? all;
});
const attr = (tag, name) => {
    const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
    return m ? m[1] ?? m[2] ?? m[3] : "";
};
const plain = (html) => decode(html.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim().replace(/[\\`*_[\]<>|$~]/g, "\\$&");
/** What a cell says. Bold, italics, code, links and pictures are kept. */
function inline(html) {
    const parts = [];
    const keep = (md) => `\u0002${parts.push(md) - 1}\u0002`;
    const around = (mark) => (_, _tag, body) => (plain(body) ? keep(mark + plain(body) + mark) : "");
    let out = plain(html.replace(/\u0002/g, "").replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?>/gi, " ")
        .replace(/<img\b[^>]*>/gi, (tag) => (attr(tag, "src") ? keep(`![${plain(attr(tag, "alt"))}](<${attr(tag, "src")}>)`) : ""))
        .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, body) => keep(`\`${decode(body.replace(/<[^>]*>/g, "")).replace(/`/g, "'").replace(/\|/g, "\\|")}\``))
        .replace(/(<a\b[^>]*>)([\s\S]*?)<\/a>/gi, (_, tag, body) => {
        const url = decode(attr(tag, "href"));
        return url && /^(https?:|mailto:|[^:]*$)/i.test(url) ? keep(`[${plain(body)}](<${url}>)`) : body;
    })
        .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, around("**"))
        .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, around("*")));
    while (out.includes("\u0002"))
        out = out.replace(/\u0002(\d+)\u0002/g, (_, n) => parts[+n]);
    return out;
}
const size = (tag, name, most) => Math.max(1, Math.min(most, Number(attr(tag, name)) || 1));
function rowsOf(html) {
    return [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)(?=<\/tr>|<tr\b|$)/gi)].map((row) => [...row[1].matchAll(/<(t[hd])\b([^>]*)>([\s\S]*?)(?=<\/t[hd]>|<t[hd]\b|$)/gi)].map(([, tag, attributes, body]) => ({
        text: inline(body), head: tag.toLowerCase() === "th",
        columns: size(attributes, "colspan", 100), rows: size(attributes, "rowspan", 1000),
        align: /text-align:\s*(left|right|center)/i.exec(attributes)?.[1] ?? /\bgt_(left|right|center)\b/.exec(attributes)?.[1] ?? attr(attributes, "align"),
    }))).filter((row) => row.length);
}
/** The cell at each place. One over several columns or rows is at all of them. */
function placed(rows) {
    const out = rows.map(() => []);
    rows.forEach((row, y) => {
        let x = 0;
        for (const cell of row) {
            while (out[y][x])
                x++;
            for (let j = y; j < Math.min(rows.length, y + cell.rows); j++)
                for (let i = x; i < x + cell.columns; i++)
                    out[j][i] = cell;
            x += cell.columns;
        }
    });
    return out;
}
/** The table's Markdown, or null when it holds something a Markdown table can't. */
function table(html) {
    if (/<table\b/i.test(html.slice(6)) || /<(pre|ul|ol)\b/i.test(html))
        return null;
    const part = (name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "gi"))].map((m) => m[1]).join("\n");
    let head = rowsOf(part("thead"));
    let body = rowsOf(html.replace(/<(thead|tfoot|caption)\b[\s\S]*?<\/\1>/gi, ""));
    if (!head.length && body[0]?.every((c) => c.head)) {
        head = [body[0]];
        body = body.slice(1);
    }
    const cells = placed(body);
    const width = Math.max(0, ...cells.map((row) => row.length));
    if (!width)
        return null;
    // A heading over the whole table is its title. One over a few columns goes before the name of each.
    const over = (row) => width > 1 && row.length === 1 && row[0].columns >= width;
    const caption = [inline(part("caption")), ...head.filter(over).map((row) => row[0].text)].filter(Boolean).join(". ");
    const names = placed(head.filter((row) => !over(row)));
    const columns = Array.from({ length: width }, (_, x) => x);
    const headings = columns.map((x) => [...new Set(names.map((row) => row[x]))].map((c) => c?.text).filter(Boolean).join(" "));
    const first = body.find((row) => row.length === width);
    const rule = columns.map((x) => ({ right: "---:", center: ":---:", left: ":---" })[(first?.[x].align ?? "").toLowerCase()] ?? "---");
    const line = (row) => `| ${row.join(" | ")} |`;
    const seen = new Set();
    const once = (cell) => { if (!cell || seen.has(cell))
        return ""; seen.add(cell); return cell.text; };
    const rows = cells.map((row, y) => line(columns.map((x) => {
        const text = once(row[x]);
        return text && over(body[y]) ? `**${text.replace(/^\*+|\*+$/g, "")}**` : text; // the name of a group of rows
    })));
    const notes = rowsOf(part("tfoot")).map((row) => row.map((c) => c.text).filter(Boolean).join(" ")).filter(Boolean);
    return [...(caption ? [`Table: ${caption}`, ""] : []), line(headings), line(rule), ...rows, ...notes.flatMap((n) => ["", n])].join("\n");
}
/** Turns the HTML tables of a text without code blocks into Markdown tables, on lines of their own. */
export function htmlTables(text) {
    if (!/<table\b/i.test(text))
        return text;
    return text
        // gt puts its styles around the table.
        .replace(/<!--html_preserve-->([\s\S]*?)<!--\/html_preserve-->/g, (all, html) => ((html.match(/<table\b/gi) ?? []).length === 1 ? /<table\b[\s\S]*<\/table>/i.exec(html)?.[0] : null) ?? all)
        .replace(/[ \t]*<table\b[\s\S]*?<\/table>/gi, (html) => { const md = table(html.trim()); return md ? `\n\n${md}\n\n` : html; });
}
