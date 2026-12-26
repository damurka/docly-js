/* An R package's folder as a documentation site: the README is the home page, vignettes are articles, man/*.Rd the
 * function reference (grouped by _pkgdown.yml when there is one) and NEWS.md the changelog.
 *
 * R never runs, so vignettes show their code without its output, unless a knitted .md sits next to the .Rmd. */
import { DoclyCore } from "../dist/core.js";
import { parseRd, renderRd } from "./rd.js";
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^[-.]+|[-.]+$/g, "");
const collapse = (s) => s.replace(/\s+/g, " ").trim();
// JSON strings are valid YAML, so any title is safe in front matter.
const front = (data) => `---\n${Object.entries(data).filter(([, v]) => v !== null && v !== "").map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n")}\n---\n\n`;
/** DESCRIPTION's fields; a line that starts with a space continues the one above. */
export function parseDescription(text) {
    const out = {};
    let key = "";
    for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
        const m = /^([A-Za-z][\w@/.-]*):\s*(.*)$/.exec(line);
        if (m) {
            key = m[1];
            out[key] = m[2];
        }
        else if (key && /^\s/.test(line))
            out[key] += " " + line.trim();
    }
    for (const k of Object.keys(out))
        out[k] = collapse(out[k]);
    return out;
}
// Runs fn on a Markdown document's text, leaving fenced code alone.
function outsideCode(md, fn) {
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
// The HTML that READMEs and vignettes commonly hold, as Markdown (guides show raw HTML as text). Inline code is kept.
function htmlToMarkdown(text) {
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
        .replace(/`r\s+([^`]+)`/g, "`$1`"));
    return { body, chunks };
}
// _pkgdown.yml's sections. One without its own title continues the section above (a subtitle).
function sections(list) {
    const out = [];
    for (const s of Array.isArray(list) ? list : []) {
        if (!s || typeof s !== "object")
            continue;
        const contents = (Array.isArray(s.contents) ? s.contents : s.contents ? [s.contents] : []).map(String);
        if (s.title || !out.length)
            out.push({ title: collapse(String(s.title ?? "")), desc: collapse(String(s.desc ?? "")), contents });
        else
            out[out.length - 1].contents.push(...contents);
    }
    return out;
}
// What a line of `contents` picks: a name, or a pkgdown helper such as starts_with("plot_").
function selector(entry, warn) {
    const m = /^(\w+)\((.*)\)$/s.exec(entry.trim());
    if (!m) {
        const name = entry.trim().replace(/^[`"']|[`"']$/g, "");
        return (names) => names.includes(name);
    }
    const values = [...m[2].matchAll(/"([^"]*)"|'([^']*)'/g)].map((v) => v[1] ?? v[2]);
    const any = (test) => (names) => names.some((n) => values.some((v) => test(n, v)));
    switch (m[1]) {
        case "starts_with": return any((n, v) => n.startsWith(v));
        case "ends_with": return any((n, v) => n.endsWith(v));
        case "contains": return any((n, v) => n.includes(v));
        case "matches": return any((n, v) => { try {
            return new RegExp(v).test(n);
        }
        catch {
            return false;
        } });
        case "everything": return () => true;
        case "has_keyword": return (_, t) => values.some((v) => t?.keywords.includes(v));
        case "has_concept": return (_, t) => values.some((v) => t?.concepts.includes(v));
    }
    warn(`_pkgdown.yml: "${entry}" isn't supported, so the pages it picks are listed under "Other".`);
    return () => false;
}
// Picks a section's pages in order. "-name" removes one; as the first entry it starts from everything, as pkgdown does.
function pick(contents, pool, names, topic, warn) {
    let out = contents[0]?.trim().startsWith("-") ? [...pool] : [];
    for (const entry of contents) {
        const drop = entry.trim().startsWith("-");
        const test = selector(drop ? entry.trim().slice(1) : entry, warn);
        const hits = pool.filter((x) => test(names(x), topic(x)));
        out = drop ? out.filter((x) => !hits.includes(x)) : [...out, ...hits.filter((x) => !out.includes(x))];
    }
    return out;
}
/** Reads a package's source folder (the one with DESCRIPTION). `base` is the URL path the site is served from, and
 * `guidesRoute` the path of its guides under that. */
export async function readRPackage(dir, { base = "", guidesRoute = "" } = {}) {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const root = path.resolve(dir);
    const read = async (rel) => {
        try {
            return (await fs.readFile(path.join(root, rel), "utf8")).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
        }
        catch {
            return null;
        }
    };
    const list = async (rel) => {
        try {
            const found = await fs.readdir(path.join(root, rel), { withFileTypes: true });
            const nested = await Promise.all(found.filter((e) => !/^[._]/.test(e.name))
                .map((e) => (e.isDirectory() ? list(`${rel}/${e.name}`) : [`${rel}/${e.name}`])));
            return nested.flat().sort();
        }
        catch {
            return [];
        }
    };
    const descriptionFile = await read("DESCRIPTION");
    const info = parseDescription(descriptionFile ?? "");
    if (!info.Package)
        throw new Error(`docly: ${root} isn't an R package: ${descriptionFile === null ? "it has no DESCRIPTION file" : "its DESCRIPTION has no Package field"}.`);
    const name = info.Package;
    const warnings = [];
    const warn = (s) => { if (!warnings.includes(s))
        warnings.push(s); };
    let config = {};
    for (const f of ["_pkgdown.yml", "_pkgdown.yaml", "pkgdown/_pkgdown.yml", "pkgdown/_pkgdown.yaml", "inst/_pkgdown.yml"]) {
        const text = await read(f);
        if (text === null)
            continue;
        try {
            config = DoclyCore.parseSpec(text) || {};
        }
        catch (e) {
            warn(`${f} couldn't be read (${e.message}), so pages aren't grouped.`);
        }
        break;
    }
    /* ---- What there is: help topics and vignettes, and the path each page gets ---- */
    const taken = new Set();
    const unique = (folder, stem) => {
        let s = slug(stem) || "topic";
        if (s === "index")
            s = "index-1";
        let p = `${folder}/${s}.md`;
        for (let n = 1; taken.has(p); n++)
            p = `${folder}/${s}-${n}.md`;
        taken.add(p);
        return p;
    };
    const topics = [];
    for (const f of (await list("man")).filter((x) => /^man\/(?:unix\/)?[^/]+\.rd$/i.test(x))) {
        const topic = parseRd((await read(f)) ?? "");
        if (topic.name)
            topics.push(topic);
        else
            warn(`${f} has no \\name, so it was left out.`);
    }
    const named = (t) => [t.name, ...t.aliases];
    const groups = [];
    const placed = new Set();
    const place = (title, desc, found) => {
        const fresh = found.filter((t) => !placed.has(t));
        if (!fresh.length)
            return;
        fresh.forEach((t) => placed.add(t));
        const base0 = `reference/${slug(title) || "topics"}`;
        let folder = title ? base0 : "reference";
        for (let n = 1; title && groups.some((g) => g.folder === folder); n++)
            folder = `${base0}-${n}`;
        groups.push({ title, desc, folder, topics: fresh.map((t) => ({ ...t, path: unique(folder, t.name) })) });
    };
    const isPublic = (t) => !t.keywords.includes("internal");
    const referenceSections = sections(config.reference);
    for (const s of referenceSections) {
        // A helper picks public topics only; a name picks its topic, internal or not.
        const found = pick(s.contents, topics, named, (t) => t, warn)
            .filter((t) => isPublic(t) || s.contents.some((c) => named(t).includes(c.trim())));
        if (s.title.toLowerCase() === "internal")
            found.forEach((t) => placed.add(t));
        else
            place(s.title, s.desc, found);
    }
    place(groups.length ? "Other" : "", "", topics.filter(isPublic));
    const vignettes = (await list("vignettes")).filter((f) => /\.(rmd|qmd|md)$/i.test(f));
    const sources = vignettes.filter((f) => !/\.md$/i.test(f) || !vignettes.some((o) => o !== f && o.replace(/\.\w+$/, "") === f.replace(/\.\w+$/, "")));
    const articles = [];
    let unrun = 0;
    for (const f of sources) {
        const knitted = /\.md$/i.test(f) ? null : await read(f.replace(/\.\w+$/, ".md"));
        const { data } = DoclyCore.T.frontMatter((await read(f)) ?? "");
        const text = DoclyCore.T.frontMatter(knitted ?? (await read(f)) ?? "").body;
        const { body, chunks } = vignetteToMarkdown(text);
        if (chunks)
            unrun++;
        const key = f.replace(/^vignettes\//, "").replace(/\.\w+$/, "");
        const plain = (v) => (typeof v === "string" ? collapse(v.replace(/`r\s+[^`]*`/g, "")) : "");
        articles.push({ file: f, key, path: "", body, title: plain(data.title) || key.split("/").pop(), description: plain(data.description) });
    }
    if (unrun)
        warn(`${unrun} vignette${unrun === 1 ? " has" : "s have"} code whose output isn't shown, because Docly doesn't run R. Knit to a .md next to the source to include it.`);
    // Articles: pkgdown's order, the "get started" vignette (named after the package) first, then the rest.
    const stem = (a) => a.key.split("/").pop();
    const articleGroups = [];
    const started = articles.filter((a) => a.key === name || a.key === name.replace(/\./g, "-"));
    const left = new Set(articles.filter((a) => !started.includes(a)));
    for (const s of sections(config.articles)) {
        const found = pick(s.contents, articles, (a) => [a.key, stem(a)], () => undefined, warn).filter((a) => left.has(a));
        found.forEach((a) => left.delete(a));
        if (found.length && s.title.toLowerCase() !== "internal")
            articleGroups.push({ title: s.title, desc: s.desc, list: found });
    }
    if (left.size)
        articleGroups.push({ title: articleGroups.length ? "Other" : "", desc: "", list: [...left] });
    const grouped = articleGroups.length > 1;
    for (const a of started)
        a.path = unique("articles", stem(a));
    for (const g of articleGroups)
        for (const a of g.list)
            a.path = unique(grouped && slug(g.title) ? `articles/${slug(g.title)}` : "articles", stem(a));
    /* ---- Links between them ---- */
    const byAlias = new Map();
    for (const g of groups)
        for (const t of g.topics)
            for (const n of named(t))
                if (!byAlias.has(n))
                    byAlias.set(n, t.path);
    const byArticle = new Map();
    for (const a of articles)
        if (a.path) {
            byArticle.set(a.key, a.path);
            if (!byArticle.has(stem(a)))
                byArticle.set(stem(a), a.path);
        }
    const relative = (from, to) => {
        const r = path.posix.relative(path.posix.dirname(from), to);
        return r.startsWith(".") ? r : `./${r}`;
    };
    const linker = (from) => (topic, pkg) => {
        if (pkg && pkg !== name)
            return `https://rdrr.io/${BASE_PACKAGES.has(pkg) ? `r/${pkg}` : `cran/${pkg}/man`}/${encodeURIComponent(topic)}.html`;
        const to = byAlias.get(topic) ?? byAlias.get(topic.replace(/\(\)$/, ""));
        return to && to !== from ? relative(from, to) : null;
    };
    const files = new Map();
    const image = async (rel) => {
        const clean = path.posix.normalize(rel);
        if (clean.startsWith("..") || path.posix.isAbsolute(clean))
            return null;
        const from = path.join(root, clean);
        try {
            if (!(await fs.stat(from)).isFile())
                return null;
        }
        catch {
            return null;
        }
        files.set(clean, from);
        return `${base}/${clean.split("/").map(encodeURIComponent).join("/")}`;
    };
    const figures = new Map();
    for (const f of (await list("man/figures")).filter((x) => /\.(png|jpe?g|gif|svg|webp)$/i.test(x)))
        figures.set(f.slice("man/figures/".length), f);
    // The package's own website: links to its pages point at this site instead.
    const sites = [config.url, ...(info.URL ?? "").split(/[\s,]+/)].filter((u) => typeof u === "string" && /^https?:/.test(u) && !/github\.com|gitlab\.com|cran\.r-project/i.test(u))
        .map((u) => u.replace(/\/+$/, ""));
    // A README or vignette: its HTML, images and links, and `fn()` linked to its help page.
    const page = async (source, file, at) => {
        const images = new Map();
        for (const m of source.matchAll(/(?:!\[[^\]]*\]\(\s*<?|<img\b[^>]*\bsrc\s*=\s*["'])([^)\s"'>]+)/gi))
            if (!/^(https?:|data:|\/)/i.test(m[1]) && !images.has(m[1]))
                images.set(m[1], await image(path.posix.join(path.posix.dirname(file), m[1])));
        for (const [src, url] of images)
            if (!url)
                warn(`${file}: the image ${src} wasn't found.`);
        const link = linker(at);
        const local = (url) => {
            const [target, hash = ""] = url.split("#");
            const site = sites.find((s) => target === s || target.startsWith(s + "/"));
            const rel = site ? target.slice(site.length).replace(/^\//, "") : target;
            if (!site && /^([a-z][\w+.-]*:|\/)/i.test(target))
                return null;
            const m = /(?:^|\/)([^/]+)\.(?:html|rmd|qmd|md)$/i.exec(rel);
            const suffix = hash ? `#${hash}` : "";
            if (site && (!rel || rel === "index.html"))
                return relative(at, "index.md") + suffix;
            if (/(^|\/)(reference|articles)\/(index\.html)?$/.test(rel))
                return relative(at, /reference\//.test(rel) ? "reference/index.md" : "articles/index.md") + suffix;
            if (!m)
                return null;
            const to = /(^|\/)reference\//.test(rel) ? byAlias.get(m[1]) : byArticle.get(rel.replace(/^.*?articles\//, "").replace(/\.\w+$/, "")) ?? byArticle.get(m[1]);
            return to ? relative(at, to) + suffix : null;
        };
        return outsideCode(source, (text) => {
            const codes = [];
            return htmlToMarkdown(text)
                .replace(/(!\[[^\]]*\]\(\s*<?)([^)\s>]+)/g, (all, head, src) => (images.get(src) ? head + images.get(src) : all))
                .replace(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?[^)]*\)/g, (all, alt, src) => (images.has(src) ? alt : all))
                .replace(/(\]\(\s*<?)([^)\s>]+)(?=[>)\s])/g, (all, head, url) => { const to = local(url); return to ? head + to : all; })
                // Existing links stay whole while `fn()` in the text around them is linked.
                .replace(/!?\[(?:[^\[\]]|\[[^\]]*\](?:\([^)]*\))?)*\]\([^)]*\)/g, (all) => `\u0001${codes.push(all) - 1}\u0001`)
                .replace(/(?<!`)`(?:([\w.]+)::)?([A-Za-z.][\w.]*)\(\)`(?!`)/g, (all, pkg, fn) => {
                const to = !pkg || pkg === name ? link(fn, null) : null;
                return to ? `[${all}](${to})` : all;
            })
                .replace(/\u0001(\d+)\u0001/g, (_, n) => codes[+n]);
        });
    };
    /* ---- The pages ---- */
    const guides = [];
    const readmeFile = (await Promise.all(["pkgdown/index.md", "index.md", "README.md"].map(async (f) => [f, await read(f)]))).find(([, t]) => t !== null);
    const readme = readmeFile ? (await page(DoclyCore.T.frontMatter(readmeFile[1]).body, readmeFile[0], "index.md")).trim() : `${info.Description ?? ""}\n`;
    guides.push({
        path: "index.md",
        // The README's own heading often holds the logo and badges; the package's name replaces it.
        source: front({ title: name, description: [info.Title, info.Version && `Version ${info.Version}`].filter(Boolean).join(" · ") }) + readme.replace(/^#\s+.*(\n|$)/, "").trim() + "\n",
    });
    if (articles.some((a) => a.path)) {
        const all = [{ title: "", desc: "", list: started }, ...articleGroups].filter((g) => g.list.length);
        const links = (l) => l.map((a) => `- [${a.title.replace(/[[\]]/g, "\\$&")}](${relative("articles/index.md", a.path)})${a.description ? `: ${a.description}` : ""}`).join("\n");
        guides.push({
            path: "articles/index.md",
            source: front({ title: "Articles", order: 1 }) + all.map((g) => [grouped && g.title && `## ${g.title}`, g.desc, links(g.list)].filter(Boolean).join("\n\n")).join("\n\n") + "\n",
        });
        let order = 0;
        for (const g of [{ title: "", desc: "", list: started }, ...articleGroups]) {
            if (grouped && g.title && slug(g.title))
                guides.push({
                    path: `articles/${slug(g.title)}/index.md`,
                    source: front({ title: g.title, group: g.title, sidebar_label: "Overview", order: ++order }) + [g.desc, g.list.map((a) => `- [${a.title.replace(/[[\]]/g, "\\$&")}](./${a.path.split("/").pop()})`).join("\n")].filter(Boolean).join("\n\n") + "\n",
                });
            for (const a of g.list)
                guides.push({ path: a.path, source: front({ title: a.title, description: a.description, order: ++order }) + (await page(a.body, a.file, a.path)).trim() + "\n" });
        }
    }
    if (groups.length) {
        const label = (t) => (t.isFunction ? `${t.name}()` : t.name);
        const row = (from) => (t) => `| [\`${label(t).replace(/\|/g, "\\|")}\`](${relative(from, t.path)}) | ${t.title.replace(/[|*_`$[\]\\]/g, "\\$&")} |`;
        const table = (from, l) => ["| Topic | Description |", "|---|---|", ...l.map(row(from))].join("\n");
        guides.push({
            path: "reference/index.md",
            source: front({ title: "Reference", order: 2 }) + groups.map((g) => [g.title && `## ${g.title}`, g.desc, table("reference/index.md", g.topics)].filter(Boolean).join("\n\n")).join("\n\n") + "\n",
        });
        let order = 0;
        for (const g of groups) {
            if (g.title)
                guides.push({
                    path: `${g.folder}/index.md`,
                    source: front({ title: g.title, group: g.title, sidebar_label: "Overview", order: ++order }) + [g.desc, table(`${g.folder}/index.md`, g.topics)].filter(Boolean).join("\n\n") + "\n",
                });
            for (const t of g.topics) {
                const used = new Map();
                for (const [k, rel] of figures)
                    used.set(k, `${base}/${rel.split("/").map(encodeURIComponent).join("/")}`);
                const body = renderRd(t, {
                    link: linker(t.path),
                    figure: (f) => { const url = used.get(f); if (url)
                        files.set(figures.get(f), path.join(root, figures.get(f))); return url ?? null; },
                });
                guides.push({ path: t.path, source: front({ title: t.title, sidebar_label: label(t), order: ++order }) + body });
            }
        }
    }
    // NEWS.md has a top-level heading per version; under the page's own title they are second-level.
    const news = await read("NEWS.md");
    // The changelog isn't a guide, so its links to pages are paths rather than files.
    const pages = [base, guidesRoute].filter(Boolean).join("/");
    const changelog = news === null ? null : outsideCode(await page(DoclyCore.T.frontMatter(news).body, "NEWS.md", "index.md"), (t) => t
        .replace(/^(#{1,5})(?=\s)/gm, "#$1")
        .replace(/(\]\(<?)\.\/([\w./-]+?)(?:(\/|^)index)?\.md(?=[>#)])/g, (_, head, to) => `${head}${pages}/${to}`));
    return { name, title: info.Title ?? "", version: info.Version ?? "", guides, changelog, files: [...files].map(([to, from]) => ({ from, to })), warnings };
}
const BASE_PACKAGES = new Set(["base", "compiler", "datasets", "graphics", "grDevices", "grid", "methods", "parallel", "splines", "stats", "stats4", "tcltk", "tools", "utils"]);
