export const isMacro = (n, name) => typeof n !== "string" && (!name || n.macro === name);
export const SYMBOLS = { R: "R", dots: "...", ldots: "...", cr: "\n", tab: "\t" };
export const unbrace = (s) => s.replace(/\\([{}])/g, "$1");
// \if{html}{…} and \ifelse{html}{…}{…}: the branch for this output.
export function branch(n) {
    const formats = raw(n.args[0] ?? []).split(",").map((f) => f.trim());
    const yes = formats.includes("html") || formats.includes("TRUE");
    return (yes ? n.args[1] : n.args[2]) ?? [];
}
// A macro's content as plain characters: code, URLs and names.
export function raw(nodes) {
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
export const collapse = (s) => s.replace(/\s+/g, " ").trim();
// Escapes only what Docly's Markdown would read as markup, so the Markdown stays readable on its own.
export function escapeText(s) {
    return s.replace(/``([^`']*)''/g, "“$1”").replace(/`/g, "‘") // TeX quotes: ``so'' and `so'
        .replace(/[\\*$]/g, "\\$&").replace(/\[(?=\[)/g, "\\[").replace(/\](?=\()/g, "\\]").replace(/:badge\[/g, ":badge\\[")
        .replace(/(^|\W)_|_(?=\W|$)/g, (m) => m.replace("_", "\\_")).replace(/~~/g, "\\~\\~").replace(/<(?=https?:|mailto:)/g, "\\<");
}
// Rd's own macros inside a formula: "\\code{df}" is upright text there.
export const formula = (s) => s.replace(/\\(?:code|var|emph|strong|bold|pkg|link)\s*\{/g, "\\text{").trim();
export const longestRun = (s) => Math.max(0, ...(s.match(/`+/g) ?? []).map((x) => x.length));
export function codeSpan(s) {
    s = s.replace(/\s*\n\s*/g, " ");
    if (!s.trim())
        return "";
    const ticks = "`".repeat(longestRun(s) + 1);
    return /^`|`$/.test(s) ? `${ticks} ${s} ${ticks}` : ticks + s + ticks;
}
export function fenced(code, lang) {
    code = code.replace(/^(?:[ \t]*\n)+/, "").replace(/\s+$/, "");
    if (!code)
        return "";
    const ticks = "`".repeat(Math.max(3, longestRun(code) + 1));
    return `${ticks}${lang}\n${code}\n${ticks}`;
}
export const badge = (stage) => `:badge[${stage.charAt(0).toUpperCase()}${stage.slice(1).replace(/-/g, " ")}]`;
export const items = (nodes) => nodes.filter((n) => isMacro(n, "item"));
export const cell = (s) => s.replace(/\|/g, "\\|");
export const argNames = (s) => s.split(",").map((x) => codeSpan(x.trim())).filter(Boolean).join(", ");
export const listItem = (mark, body) => mark + body.split("\n").map((l, k) => (k && l ? " ".repeat(mark.length) + l : l)).join("\n");
export const startsBlock = (s) => /^(- |\d+\. |```|\$\$|\|)/.test(s);
// One line per paragraph, with a first character that can't start a list, heading, quote or container.
export function paragraph(s) {
    return collapse(s).replace(/^(#{1,6}\s|[-+]\s|>|:::|\|)/, "\\$1").replace(/^(\d+)([.)]\s)/, "$1\\$2");
}
