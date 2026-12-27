// Creative Commons publishes its licences as plain text, and usethis saves that text as LICENSE.md. Read as Markdown,
// its indented paragraphs are code. Here the indentation becomes lists and headings; the words stay as they are.
const RULER = /^={20,}$/;
/** Plain text laid out with spaces and "=====" lines of their own, rather than Markdown. */
export function isPlainLicense(source) {
    const lines = source.split(/\r?\n/).map((l) => l.trimEnd());
    // Right under a line of text, "=====" makes that line a Markdown heading.
    return !lines.some((l) => /^#{1,6} /.test(l)) && lines.some((l, i) => RULER.test(l) && !lines[i - 1]);
}
export function licenseToMarkdown(source, escape) {
    const out = [];
    // The list items that the current paragraph is inside, outermost first.
    let open = [];
    for (const block of source.replace(/\r\n/g, "\n").split(/\n[ \t]*\n+/)) {
        const lines = block.split("\n").filter((l) => l.trim() && !RULER.test(l.trim()));
        if (!lines.length)
            continue;
        const at = lines[0].search(/\S/);
        // A word broken at its hyphen, "CC-" and "licensed", is one word again.
        const words = lines.map((l) => l.trim()).join("\n").replace(/(\w-)\n/g, "$1").replace(/\n/g, " ");
        const item = /^(\d+|[a-z]|[ivx]+)\.\s+(.*)$/.exec(words);
        // Items of one list start their text at the same place, but not their numbers: "iii." is wider than "iv.".
        const content = item ? at + words.length - item[2].length : at;
        open = open.filter((o) => (item ? o.content < content : o.content <= at));
        const pad = " ".repeat(open.reduce((sum, o) => sum + o.width, 0));
        if (item) {
            const number = /^\d/.test(item[1]);
            out.push(`${pad}${number ? `${item[1]}. ` : `- **${item[1]}.** `}${escape(item[2])}`);
            open.push({ content, width: number ? item[1].length + 2 : 2 });
        }
        else if (!at && lines.length === 1 && /^Section \d+ -- /.test(words)) {
            out.push(`### ${escape(words.replace(" -- ", " – ").replace(/\.$/, ""))}`);
        }
        else if (!at && lines.length === 1 && !/[.:;,]$/.test(words)) {
            out.push(`## ${escape(words)}`);
        }
        else {
            out.push(`${pad}${at && !open.length ? "> " : ""}${escape(words)}`);
        }
    }
    return out.join("\n\n");
}
