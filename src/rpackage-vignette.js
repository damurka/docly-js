// The text of vignettes and READMEs as Markdown that Docly shows.
import { outsideCode, texMaths } from "./rpackage-output.js";
/** The HTML that READMEs and vignettes commonly hold, as Markdown (guides show raw HTML as text). Inline code is kept. */
export function htmlToMarkdown(text) {
    const attr = (tag, name) => {
        const m = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i").exec(tag);
        return m ? m[1] ?? m[2] : "";
    };
    return text.replace(/<!--[\s\S]*?-->/g, "").split(/(`+[^`]*`+)/).map((part, k) => (k % 2 ? part : part
        .replace(/<img\b[^>]*>/gi, (tag) => (attr(tag, "src") ? `![${attr(tag, "alt")}](<${attr(tag, "src")}>)` : ""))
        .replace(/<a\b[^>]*>([^<]*)<\/a>/gi, (tag, label) => (label.trim() && attr(tag, "href") ? `[${label.trim()}](<${attr(tag, "href")}>)` : label))
        .replace(/<br\s*\/?>/gi, "  \n")
        // Not "<figure/plot-1.png>", the address of a plot that knitr saved.
        .replace(/<\/?(?:a|p|div|span|center|details|summary|picture|source|section|figure|figcaption|sup|sub|small)(?:\s[^>]*)?\/?>/gi, ""))).join("");
}
/** A vignette's source as Markdown: hidden chunks go, the others become plain code blocks. */
export function vignetteToMarkdown(source) {
    const off = (v) => /^(false|f)$/i.test(v.trim());
    let hideAll = false;
    let chunks = 0;
    const out = [];
    const lines = source.replace(/\r\n?/g, "\n").split("\n");
    for (let i = 0; i < lines.length; i++) {
        const m = /^(\s*)(`{3,}|~{3,})\s*\{\s*([\w+-]+)\s*(.*?)\}\s*$/.exec(lines[i]);
        if (!m) {
            out.push(lines[i]);
            continue;
        }
        const code = [];
        i++;
        while (i < lines.length && lines[i].trim() !== m[2])
            code.push(lines[i++]);
        const options = {};
        for (const o of m[4].matchAll(/([\w.-]+)\s*=\s*([^,]+)/g))
            options[o[1]] = o[2];
        while (code.length && /^\s*#\|/.test(code[0])) {
            const o = /^\s*#\|\s*([\w.-]+)\s*:\s*(.*)$/.exec(code.shift());
            if (o)
                options[o[1]] = o[2];
        }
        const lang = m[3].toLowerCase();
        if (lang === "r" && /opts_chunk\$set\([^)]*\becho\s*=\s*F/.test(code.join("\n")))
            hideAll = true;
        if (off(options.include ?? "") || (options.echo === undefined ? hideAll && lang === "r" : off(options.echo)))
            continue;
        if (!code.some((l) => l.trim()))
            continue;
        if (lang === "r" && !off(options.eval ?? ""))
            chunks++;
        out.push(`${m[1]}${m[2]}${lang}`, ...code, m[1] + m[2]);
    }
    const body = outsideCode(out.join("\n"), (text) => text
        // Quarto and Pandoc blocks: callouts have a Docly equivalent, other fenced divs only group content.
        .replace(/^:{3,}\s*\{[^}]*\.callout-(note|tip|warning|important|caution)[^}]*\}\s*$/gm, (_, k) => `:::${k === "important" ? "warning" : k === "caution" ? "danger" : k}`)
        .replace(/^:{4,}\s*$/gm, ":::")
        .replace(/`r\s+([^`]+)`/g, "`$1`")
        .split(/(`+[^`]*`+)/).map((part, k) => (k % 2 ? part : texMaths(part))).join(""));
    return { body, chunks };
}
