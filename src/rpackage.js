/* An R package's folder as a documentation site: the README is the home page, vignettes are articles, man/*.Rd the
 * function reference (grouped by _docly.yml, or _pkgdown.yml) and NEWS.md the changelog.
 *
 * R never runs, so vignettes show their code without its output, unless a knitted .md sits next to the .Rmd or .Rd.
 * What the \Sexpr code of a help page gives is read from a .sexpr file beside it, and simple code is worked out here. */
import { DoclyCore } from "../dist/core.js";
import { NOT_RUN, parseRd, renderRd } from "./rd.js";
import { aboutPages } from "./rpackage-about.js";
import { cite, readBibtex } from "./rpackage-cite.js";
import { evaluator } from "./rpackage-code.js";
import { pick, sections } from "./rpackage-groups.js";
import { helpPage, linkMentions, packageHelp, releaseDates, sourceLinker } from "./rpackage-links.js";
import { linkCalls, markOutput, outsideCode, underTitle } from "./rpackage-output.js";
import { htmlTables } from "./rpackage-table.js";
import { tabsets } from "./rpackage-tabs.js";
import { htmlToMarkdown, vignetteToMarkdown } from "./rpackage-vignette.js";
export { vignetteToMarkdown };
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
/** Reads a package's source folder (the one with DESCRIPTION). */
export async function readRPackage(dir, options = {}) {
    const { base = "", guidesRoute = "", settingsFile = "_docly.yml" } = options;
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
    let pkgdownFile = "";
    for (const f of ["_pkgdown.yml", "_pkgdown.yaml", "pkgdown/_pkgdown.yml", "pkgdown/_pkgdown.yaml", "inst/_pkgdown.yml"]) {
        const text = await read(f);
        if (text === null)
            continue;
        pkgdownFile = f;
        try {
            config = DoclyCore.parseSpec(text) || {};
        }
        catch (e) {
            warn(`${f} couldn't be read (${e.message}), so pages aren't grouped.`);
        }
        break;
    }
    const groupsOf = (key) => {
        const file = options[key] === undefined ? pkgdownFile : settingsFile;
        return { list: sections(options[key] ?? config[key]), warn: (s) => warn(`${file}: ${s}`) };
    };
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
        const text = (await read(f)) ?? "";
        const topic = parseRd(text, evaluator(info, (await read(f.replace(/\.\w+$/, ".sexpr"))) ?? "", () => warn(`${f} has R code (\\Sexpr) that Docly couldn't work out, so what it gives isn't shown.`)));
        // roxygen2 names the files that the page is written in.
        const from = /^% Please edit documentation in (.+(?:\n%  +.+)*)/m.exec(text)?.[1].split(/[\n%,\s]+/).filter(Boolean) ?? [];
        let source = f;
        for (const file of from.reverse())
            if ((await read(file)) !== null)
                source = file;
        if (topic.name)
            topics.push({ ...topic, file: f, source });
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
    const reference = groupsOf("reference");
    for (const s of reference.list) {
        // A helper picks public topics only; a name picks its topic, internal or not.
        const found = pick(s.contents, topics, named, (t) => t, "help page", reference.warn)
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
        const whole = DoclyCore.T.frontMatter(knitted ?? (await read(f)) ?? "");
        const { body: converted, chunks } = vignetteToMarkdown(whole.body);
        let body = tabsets(converted);
        const books = [data.bibliography ?? []].flat().filter((b) => typeof b === "string");
        const library = new Map();
        for (const book of books) {
            const text = /\.bib$/i.test(book) ? await read(path.posix.join(path.posix.dirname(f), book)) : null;
            if (text === null)
                warn(`${f}: the bibliography ${book} ${/\.bib$/i.test(book) ? "wasn't found" : "isn't a .bib file"}, so its citations stay as they are.`);
            else
                for (const [k, c] of readBibtex(text))
                    library.set(k, c);
        }
        if (library.size)
            body = cite(body, library, (k) => warn(`${f} cites @${k}, which isn't in its bibliography.`));
        if (chunks)
            unrun++;
        const key = f.replace(/^vignettes\//, "").replace(/\.\w+$/, "");
        const plain = (v) => (typeof v === "string" ? collapse(v.replace(/`r\s+[^`]*`/g, "")) : "");
        const heading = plain(data.title);
        // An author is a name, or has one: { name: "Ann Lee", affiliation: "…" }. A date may be R code, which knitr has run.
        const names = [whole.data.author ?? data.author ?? []].flat().map((a) => plain(typeof a === "object" && a ? a.name : a)).filter(Boolean);
        const date = plain(String(whole.data.date ?? data.date ?? ""));
        articles.push({ file: f, key, path: "", body: heading ? underTitle(body, heading) : body, title: heading || key.split("/").pop(), description: plain(data.description), author: names.join(", "), date });
    }
    if (unrun)
        warn(`${unrun} vignette${unrun === 1 ? " has" : "s have"} code whose output isn't shown, because Docly doesn't run R. Knit to a .md next to the source to include it.`);
    // Articles: pkgdown's order, the "get started" vignette (named after the package) first, then the rest.
    const stem = (a) => a.key.split("/").pop();
    const articleGroups = [];
    const started = articles.filter((a) => a.key === name || a.key === name.replace(/\./g, "-"));
    const left = new Set(articles.filter((a) => !started.includes(a)));
    const listed = groupsOf("articles");
    for (const s of listed.list) {
        const found = pick(s.contents, articles, (a) => [a.key, stem(a)], () => undefined, "vignette", listed.warn).filter((a) => left.has(a));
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
    // Only CRAN's own copy of DESCRIPTION says that it is there. Docly for R looks, and sets this.
    const about = await aboutPages(process.env.DOCLY_ON_CRAN === "true" ? { ...info, Repository: "CRAN" } : info, read, warn);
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
    const linker = (from) => (topic, pkg, isFile) => {
        if (pkg && pkg !== name)
            return helpPage(pkg, topic, isFile);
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
    // Where the package's files are. Docly for R works on a copy, so it says which folder of the repository that was.
    let folder = process.env.DOCLY_SOURCE_FOLDER ?? "";
    if (!folder)
        for (let at = root;; at = path.dirname(at)) {
            if (await fs.stat(path.join(at, ".git")).then(() => true, () => false)) {
                folder = path.relative(at, root).replaceAll(path.sep, "/");
                break;
            }
            if (at === path.dirname(at))
                break;
        }
    const sourceAt = sourceLinker(about.links, options.sourceLinks, folder);
    const made = (file) => { const url = sourceAt(file); return { source: url && file, source_url: url }; };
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
            // LICENSE.md and .github/CONTRIBUTING.md, and pkgdown's authors.html
            const own = /^(\.{0,2}\/)*(\.github\/)?[^/]+$/.test(rel) && about.pages.find((p) => (p.file ?? "").toLowerCase().endsWith(`${m[1]}.md`.toLowerCase())
                || p.path === `about/${m[1].toLowerCase() === "authors" && hash === "citation" ? "citation" : m[1].toLowerCase().replace(/-text$/, "").replaceAll("_", "-")}.md`);
            if (own)
                return relative(at, own.path);
            const to = /(^|\/)reference\//.test(rel) ? byAlias.get(m[1]) : byArticle.get(rel.replace(/^.*?articles\//, "").replace(/\.\w+$/, "")) ?? byArticle.get(m[1]);
            return to ? relative(at, to) + suffix : null;
        };
        return outsideCode(markOutput(outsideCode(source, htmlTables)), (text) => {
            return linkCalls(htmlToMarkdown(text)
                .replace(/(!\[[^\]]*\]\(\s*<?)([^)\s>]+)/g, (all, head, src) => (images.get(src) ? head + images.get(src) : all))
                .replace(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?[^)]*\)/g, (all, alt, src) => (images.has(src) ? alt : all))
                .replace(/(\]\(\s*<?)([^)\s>]+)(?=[>)\s])/g, (all, head, url) => { const to = local(url); return to ? head + to : all; }), name, link);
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
                guides.push({ path: a.path, source: front({ title: a.title, description: a.description, order: ++order, author: a.author, date: a.date, ...made(a.file) }) + (await page(a.body, a.file, a.path)).trim() + "\n" });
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
                // Like a vignette, a help page can have its examples and what they gave in an .md beside it.
                const run = (await read(t.file.replace(/\.\w+$/, ".md")))?.replace(/^<!-- docly: not run -->\n+(`{3,})[ \t]*r\b.*$/gm, `$1${NOT_RUN}`) ?? null;
                const body = renderRd(t, {
                    examples: run === null ? undefined : (await page(run, t.file, t.path)).trim(),
                    link: linker(t.path),
                    figure: (f) => { const url = used.get(f); if (url)
                        files.set(figures.get(f), path.join(root, figures.get(f))); return url ?? null; },
                });
                guides.push({ path: t.path, source: front({ title: t.title, sidebar_label: label(t), order: ++order, ...made(t.source) }) + body });
            }
        }
    }
    for (const [i, p] of about.pages.entries())
        guides.push({
            path: p.path,
            source: front({ title: p.title, description: p.description ?? null, sidebar_label: p.label ?? null, order: i ? i : 3 }) + (p.file ? await page(p.body, p.file, p.path) : p.body) + "\n",
        });
    // NEWS.md has a top-level heading per version; under the page's own title they are second-level.
    const news = await read("NEWS.md");
    // The changelog isn't a guide, so its links to pages are paths rather than files.
    const pages = [base, guidesRoute].filter(Boolean).join("/");
    const released = process.env.DOCLY_CRAN_RELEASES ?? "";
    const changelog = news === null ? null : outsideCode(await page(DoclyCore.T.frontMatter(news).body, "NEWS.md", "index.md"), (t) => releaseDates(linkMentions(t, about.links), released)
        .replace(/^(#{1,5})(?=\s)/gm, "#$1")
        .replace(/(\]\(<?)\.\/([\w./-]+?)(?:(\/|^)index)?\.md(?=[>#)])/g, (_, head, to) => `${head}${pages}/${to}`));
    /* ---- For the rest of the site: where functions are documented, and the addresses pkgdown gave the pages ---- */
    const route = (p) => [guidesRoute, p.replace(/(^|\/)index\.md$|\.md$/, "")].filter(Boolean).join("/");
    const codeLinks = { ...packageHelp(name), ...Object.fromEntries([...byAlias].filter(([n]) => /^[\w.]+$/.test(n)).map(([n, p]) => [n, route(p)])) };
    const redirects = {};
    const moved = (from, to) => { if (/^[\w./-]+$/.test(from))
        redirects[`/${from}.html`] ??= `/${route(to)}`; };
    for (const g of groups)
        for (const t of g.topics)
            moved(`reference/${t.file.split("/").pop().replace(/\.\w+$/, "")}`, t.path);
    for (const [n, p] of byAlias)
        moved(`reference/${n}`, p);
    // Pages that pkgdown makes and this site leaves out, such as the one about the package.
    if (groups.length)
        for (const t of topics)
            for (const n of [t.file.replace(/^.*\/|\.\w+$/g, ""), ...named(t)])
                moved(`reference/${n}`, "reference/index.md");
    for (const a of articles)
        if (a.path)
            moved(`articles/${a.key}`, a.path);
    for (const [n, p] of byArticle)
        moved(`articles/${n}`, p); // before it was in a folder
    if (guidesRoute && groups.length)
        moved("reference/index", "reference/index.md");
    if (guidesRoute && byArticle.size)
        moved("articles/index", "articles/index.md");
    if (news !== null)
        redirects["/news/index.html"] = "/changelog";
    for (const p of about.pages) {
        const file = p.file?.split("/").pop().replace(/\.\w+$/, "");
        if (p.path === "about/authors.md")
            moved("authors", p.path);
        else if (p.path === "about/license.md") {
            moved("LICENSE", p.path);
            moved("LICENSE-text", p.path);
        }
        else if (file)
            moved(file, p.path);
    }
    // Where pkgdown looks for a logo.
    let logo = null;
    for (const f of ["logo.svg", "man/figures/logo.svg", "logo.png", "man/figures/logo.png"])
        logo ??= await image(f);
    // A help page is as old as its .Rd file: the code it documents can change without it.
    const writtenIn = Object.fromEntries([
        ["index.md", readmeFile?.[0]],
        ...articles.map((a) => [a.path, a.file]),
        ...groups.flatMap((g) => g.topics.map((t) => [t.path, t.file])),
        ...about.pages.map((p) => [p.path, p.file]),
    ].filter(([at, file]) => at && file));
    const linked = (own) => {
        const head = /^---\r?\n[\s\S]*?\r?\n---[ \t]*(\r?\n|$)/.exec(own.source)?.[0] ?? "";
        return { ...own, source: head + outsideCode(own.source.slice(head.length), (text) => linkCalls(text, name, linker(own.path))) };
    };
    return { linked, writtenIn, name, title: info.Title ?? "", version: info.Version ?? "", logo, guides, changelog, links: about.links, footer: about.footer, redirects, codeLinks, files: [...files].map(([to, from]) => ({ from, to })), warnings };
}
