/** docly build: the whole site as files. */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { _isHidden, assets, clientConfig, DoclyCore, renderOAuthRedirect, templates } from "./index.js";
import { fail } from "./args.js";
import { missing } from "./closest.js";
import { printBooks } from "./pdf.js";
import { LinkChecker, withSlashes } from "./links.js";
import { explainPartial, guidesFolder, readAllGuides, readChangelog, readSite, specFile } from "./site.js";
/** Links the options give, such as the sign-in page, may lead to another app on the same address. */
function elsewhere(opts) {
    const api = opts.apiReferenceUrl?.replace(/\/$/, "");
    const given = [...opts.headerLinks, ...opts.helpLinks].map((l) => l.url).concat(opts.signInUrl ?? [], opts.signUpUrl ?? []);
    const known = given.map((url) => new RegExp(`^${url.replace(/[?#].*$/, "").replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace("{locale}", "[^/]+")}$`));
    return (path) => (!!api && (path === api || path.startsWith(api + "/"))) || known.some((k) => k.test(path));
}
const said = new Set();
/** A package and its guides folder have the same history, and so the same warning. */
function warnOnce(text) {
    if (!said.has(text))
        console.warn(text);
    said.add(text);
}
/** When each file in a folder last changed, by its path: the date of its last commit. */
function gitDates(folder) {
    const git = (...a) => execFileSync("git", ["-c", "core.quotepath=off", "-C", folder, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 });
    const dates = new Map();
    try {
        if (git("rev-parse", "--is-shallow-repository").trim() === "true") {
            warnOnce("docly: lastUpdated needs the whole Git history, and this copy has only part of it. In GitHub Actions, set fetch-depth: 0 for actions/checkout.");
            return dates;
        }
        let date = "";
        for (const line of git("log", "--format=%x00%cs", "--name-only", "--relative", "--", ".").split("\n"))
            if (line.startsWith("\0"))
                date = line.slice(1);
            else if (line && !dates.has(line))
                dates.set(line, date);
    }
    catch {
        warnOnce(`docly: lastUpdated needs Git, and ${folder} isn't in a Git repository.`);
    }
    return dates;
}
/** The guides with the day each last changed. A date in a guide's settings wins, and is read later. */
function withDates(guides, site) {
    const { rDir, rPackage } = site;
    const folder = guidesFolder(site);
    const own = folder ? gitDates(folder) : new Map();
    // Docly for R works on a copy, which has no history, so it says where the package itself is.
    const inPackage = rDir ? gitDates(process.env.DOCLY_SOURCE_PACKAGE || rDir) : own;
    return guides.map((g) => {
        if (g.updated)
            return g;
        const updated = g.generated ? inPackage.get(rPackage?.writtenIn[g.path] ?? "") : own.get(g.path);
        return updated ? { ...g, updated } : g;
    });
}
export async function build(args) {
    const site = await readSite(args);
    const { config, dir, rPackage, opts } = site;
    if (site.problems.length && args.strict)
        fail(site.problems.join("\n  "));
    const folder = resolve(args.out ?? config.out ?? "dist");
    const out = site.devOf ? join(folder, "dev") : folder;
    const base = opts.basePath;
    // Both need a server, or would be there for everyone to see.
    if (opts.tryItProxy)
        console.warn("docly: tryItProxy needs a server, so this site's readers send requests straight to your API. It must allow them (CORS).");
    opts.tryItProxy = false;
    if (Object.keys(opts.auth?.values ?? {}).length)
        console.warn("docly: auth.values are for `docly dev` only, so they aren't in the built site.");
    if (opts.auth)
        opts.auth.values = {};
    if (opts.askAi)
        console.warn("docly: askAi needs a server, so this site has no Ask AI. A static site can use askAiEndpoint, or askAiOwnModel.");
    opts.askAi = null;
    if (opts.mcp)
        console.warn("docly: mcp needs a server, so this site has no address for AI tools. They can search it with: npx @damurka/docly mcp <the site's address>");
    opts.mcp = false;
    if (opts.feedback)
        console.warn("docly: feedback needs a server, so this site doesn't ask for any. A static site can use feedbackEndpoint.");
    opts.feedback = null;
    // The public folder in the content folder is there only when it's needed.
    if (!config.publicDir && opts.publicDir && !existsSync(resolve(dir, opts.publicDir)))
        opts.publicDir = null;
    const checker = new LinkChecker(base, (path) => ["", "/index.html"].some((end) => statSync(join(out, path + end), { throwIfNoEntry: false })?.isFile()), elsewhere(opts));
    const written = new Set();
    const write = (rel, content) => {
        written.add(rel);
        const p = join(out, rel);
        mkdirSync(dirname(p), { recursive: true });
        writeFileSync(p, content);
    };
    // Public files first, so that a page Docly writes wins over a file with its name.
    if (opts.publicDir) {
        const from = resolve(dir, opts.publicDir);
        // Not .env, .git and the like. Web servers do read these two.
        const filter = (file) => /^\.(nojekyll|htaccess)$/.test(basename(file)) || !_isHidden(relative(from, file));
        cpSync(from, out, { recursive: true, filter });
    }
    const loaded = [];
    for (const doc of opts.documents) {
        let spec;
        let specUrl;
        if (typeof doc.spec === "object" && doc.spec) {
            spec = doc.spec;
        }
        else if (typeof doc.spec === "function") {
            spec = (await doc.spec(undefined));
        }
        else if (/^https?:\/\//i.test(doc.spec)) {
            specUrl = doc.spec;
            try {
                const res = await fetch(doc.spec);
                if (!res.ok)
                    throw new Error(`${res.status} ${res.statusText}`);
                spec = DoclyCore.parseSpec(await res.text());
            }
            catch (e) {
                console.warn(`docly: couldn't fetch ${doc.spec} (${e.message}); "${doc.name}" pages will render in the browser.`);
            }
        }
        else {
            const local = specFile(dir, doc.spec);
            if (!existsSync(local)) {
                if (doc.spec.startsWith("/")) {
                    specUrl = doc.spec;
                    console.warn(`docly: ${doc.spec} isn't a local file; "${doc.name}" pages will render in the browser.`);
                }
                else {
                    missing("spec file", doc.spec, local);
                }
            }
            else {
                try {
                    spec = DoclyCore.parseSpec(readFileSync(local, "utf8"));
                }
                catch (e) {
                    fail(`${doc.spec} isn't valid JSON or YAML: ${e.message}`);
                }
            }
        }
        if (spec && typeof spec === "string")
            spec = DoclyCore.parseSpec(spec);
        if (spec && !specUrl) {
            specUrl = `${base}/specs/${encodeURIComponent(doc.name)}.json`;
            write(`specs/${doc.name}.json`, JSON.stringify(spec));
        }
        loaded.push({ name: doc.name, spec, specUrl });
    }
    let guides = await readAllGuides(site);
    if (opts.lastUpdated && guides)
        guides = withDates(guides, site);
    const changelog = readChangelog(site);
    const specs = loaded.length > 1 && loaded.every((d) => d.spec)
        ? loaded.map((d) => ({ name: d.name, spec: d.spec }))
        : null;
    const siteUrl = opts.siteUrl || "";
    const versions = Object.fromEntries(Object.entries(assets).map(([k, a]) => [k, a.hash]));
    const template = templates.page;
    const locales = opts.locales.length ? opts.locales.map((l) => l.code) : [null];
    let pages = 0;
    let moved = 0;
    let guideFiles = {};
    const books = [];
    for (const locale of locales) {
        for (const doc of loaded) {
            const cfg = clientConfig(opts, doc.name);
            if (site.devOf)
                cfg.devOf = site.devOf;
            cfg.documents = loaded.map((d) => ({ name: d.name, specUrl: d.specUrl }));
            const dirOf = [
                locale !== locales[0] || opts.prefixDefaultLocale ? locale : "",
                doc === loaded[0] ? "" : doc.name,
            ]
                .filter(Boolean)
                .join("/");
            const at = (rel) => (dirOf ? `${dirOf}/${rel}` : rel);
            const input = {
                cfg, spec: doc.spec, specs, guides, changelog, locale,
                strings: opts.strings, origin: siteUrl, siteUrl, folders: true, template,
                assets: { base: base + "/_assets", versions }, customCss: opts.customCss,
                analytics: opts.analytics, headScripts: opts.headScripts,
                redirects: opts.redirects, codeLinks: opts.codeLinks, socialImage: opts.socialImage,
            };
            if (!doc.spec) {
                write(at("index.html"), DoclyCore.renderDocument({ ...input, route: "" }).html);
                pages++;
                continue;
            }
            const { problems, files, redirects } = DoclyCore.inspect({ ...input, route: "" });
            if (problems.length)
                fail(problems.slice(0, 10).map(explainPartial).join("\n  "));
            if (doc === loaded[0] && locale === locales[0])
                guideFiles = files;
            const routes = DoclyCore.listRoutes({ ...input, route: "" });
            // Guides in a folder of their own (/guides): their home page is the site's root too, unless a public file is.
            if (!routes.includes("") && !(opts.publicDir && existsSync(resolve(dir, opts.publicDir, at("index.html")))))
                write(at("index.html"), DoclyCore.renderDocument({ ...input, route: "" }).html);
            for (const route of routes) {
                const { html } = DoclyCore.renderDocument({ ...input, route });
                write(at(route ? `${route}/index.html` : "index.html"), html);
                checker.add(at(route), `${base}/${at(route)}`, html);
                const md = DoclyCore.renderText({ ...input, route }, "md");
                if (md.status === 200)
                    write(at(route ? `${route}.md` : "index.md"), md.body);
                pages++;
            }
            // An old address that ends in .html is that file; any other is a folder, like a page.
            for (const [from, to] of redirects) {
                const { html } = DoclyCore.renderDocument({ ...input, route: from });
                write(at(/\.html?$/i.test(from) ? from : `${from}/index.html`), html);
                checker.add(at(from), `${base}/${at(from)}`, `<a href="${to.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"></a>`);
                moved++;
            }
            for (const file of ["llms.txt", "llms-full.txt", "search.json"])
                write(at(file), DoclyCore.renderText({ ...input, route: "" }, file).body);
            // Each older version of the guides has its own, and each blog a feed.
            for (const route of routes) {
                for (const file of ["llms.txt", "search.json", "feed.xml"]) {
                    const own = DoclyCore.parsePath(cfg, `/${dirOf ? `${dirOf}/` : ""}${route}/${file}`);
                    if (own.format !== file)
                        continue;
                    const made = DoclyCore.renderText({ ...input, route: own.route }, file);
                    if (made.status === 200)
                        write(at(`${route}/${file}`), made.body);
                }
            }
            if (siteUrl && locale === locales[0])
                write(at("sitemap.xml"), DoclyCore.renderText({ ...input, route: "" }, "sitemap.xml").body);
            if (doc === loaded[0] && locale === locales[0])
                write("404.html", DoclyCore.renderDocument({ ...input, route: "__not-found__" }).html);
            if (doc === loaded[0]) {
                const index = DoclyCore.renderText({ ...input, route: "" }, "skills.json").body;
                const agents = DoclyCore.renderText({ ...input, route: "" }, "agent-skills.json").body;
                const names = (list) => JSON.parse(list).skills.map((s) => s.name);
                if (names(index).length) {
                    write(at(".well-known/agent-skills/index.json"), agents);
                    for (const name of names(agents))
                        write(at(`.well-known/agent-skills/${name}/SKILL.md`), DoclyCore.renderText({ ...input, route: name }, "skill").body);
                    // The older address, for programs that still ask for it.
                    write(at(".well-known/skills/index.json"), index);
                    for (const name of names(index))
                        write(at(`.well-known/skills/${name}/SKILL.md`), DoclyCore.renderText({ ...input, route: name }, "skill").body);
                }
            }
            if (opts.book && guides && doc === loaded[0]) {
                const depth = dirOf ? dirOf.split("/").length : 0;
                const bookInput = {
                    ...input,
                    book: {
                        exclude: opts.book.exclude, order: opts.book.order,
                        appendix: opts.book.appendix, move: opts.book.move,
                        introduction: opts.book.introduction,
                        pageSize: opts.book.pageSize, accentColor: opts.book.accentColor ?? opts.accentColor ?? undefined,
                        root: "../".repeat(depth), siteUrl,
                        date: new Date().toISOString().slice(0, 10),
                        mermaidUrl: opts.mermaidUrl ?? undefined,
                    },
                };
                write(at("book.html"), DoclyCore.renderBook(bookInput).html);
                books.push({ html: join(out, at("book.html")), pdf: join(out, at(opts.book.file || "docs.pdf")) });
            }
            if (!base && doc === loaded[0] && locale === locales[0])
                write("robots.txt", DoclyCore.renderText({ ...input, route: "" }, "robots.txt").body);
        }
    }
    if (opts.prefixDefaultLocale && opts.locales.length) {
        const target = `${base}/${opts.locales[0].code}/`;
        // The language the reader picked in the menu, which keeps it in a cookie, comes before the first one.
        const others = JSON.stringify(opts.locales.slice(1).map((l) => l.code));
        const picked = `var m=/(?:^|; )docly-locale=([\\w-]+)/.exec(document.cookie);if(m&&${others}.indexOf(m[1])>=0)location.replace(${JSON.stringify(base + "/")}+m[1]+"/")`;
        write("_assets/language.js", picked);
        write("index.html", `<!doctype html><meta charset="utf-8"><script src="${base}/_assets/language.js"></script><meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${target}"><a href="${target}">${target}</a>`);
    }
    for (const f of rPackage?.files ?? []) {
        mkdirSync(dirname(join(out, f.to)), { recursive: true });
        cpSync(f.from, join(out, f.to));
    }
    for (const [file, a] of Object.entries(assets))
        write(`_assets/${file}`, a.body);
    if (opts.customCss)
        write("_assets/site.css", opts.customCss);
    write("oauth2-redirect/index.html", renderOAuthRedirect(`${base}/_assets`));
    // Now that every page is there: links to them get their final address.
    const isPage = (address) => !address.endsWith("/") && `${address}/`.startsWith(`${base}/`) && written.has(`${address.slice(base.length + 1)}/index.html`.replace(/^\//, ""));
    // A file of your own at this address wins.
    if (opts.corpus && loaded[0].spec && !(opts.publicDir && existsSync(resolve(dir, opts.publicDir, "ai/corpus.json")))) {
        const { pages: texts, ...corpus } = DoclyCore.buildCorpus({ cfg: clientConfig(opts, loaded[0].name), spec: loaded[0].spec, specs, guides, changelog, strings: opts.strings, codeLinks: opts.codeLinks, siteUrl, corpus: opts.corpus });
        const final = (url) => (isPage(decodeURIComponent(url.slice(siteUrl.length))) ? `${url}/` : url);
        write("ai/corpus.json", JSON.stringify({ ...corpus, pages: texts.map((p) => ({ ...p, url: final(p.url), ...(p.translationOf ? { translationOf: final(p.translationOf) } : {}) })) }));
    }
    for (const rel of written) {
        const search = /(^|\/)search\.json$/.test(rel);
        if (!search && !rel.endsWith(".html"))
            continue;
        const before = readFileSync(join(out, rel), "utf8");
        const after = search
            ? JSON.stringify(JSON.parse(before).map((x) => (x.href && isPage(decodeURIComponent(x.href)) ? { ...x, href: `${x.href}/` } : x)))
            : withSlashes(before, isPage);
        if (after !== before)
            writeFileSync(join(out, rel), after);
    }
    if (books.length)
        await printBooks(books);
    console.log(`Docly: wrote ${pages} pages to ${out}`);
    console.log(`  documents: ${loaded.map((d) => `${d.name} (${d.specUrl})`).join(", ")}`);
    if (rPackage)
        console.log(`  R package: ${rPackage.name} ${rPackage.version}`);
    for (const w of rPackage?.warnings ?? [])
        console.warn(`  note:      ${w}`);
    for (const problem of site.problems)
        console.warn(`  note:      ${problem}`);
    if (guides)
        console.log(`  guides:    ${guides.length} file${guides.length === 1 ? "" : "s"}`);
    if (moved)
        console.log(`  redirects: ${moved}`);
    if (opts.locales.length > 1)
        console.log(`  locales:   ${opts.locales.map((l) => l.code).join(", ")}`);
    console.log(`  also:      Markdown for every page, llms.txt, llms-full.txt, search.json, 404.html${siteUrl ? ", sitemap.xml" : ""}${opts.corpus ? ", ai/corpus.json" : ""}`);
    if (!siteUrl)
        console.log("  Add --site-url https://your-docs.example to also write sitemap.xml and absolute canonical links.");
    if (base)
        console.log(`  Serve the folder at ${base}/ (page, asset and spec URLs start with it).`);
    if (opts.socialImage && !siteUrl)
        console.warn("  note:      socialImage needs --site-url, because link previews only accept a full address.");
    const broken = checker.broken();
    if (!broken.length)
        return;
    const shown = broken.slice(0, 30).map((b) => {
        const where = guideFiles[b.route] ?? `/${b.route}`;
        return `    ${where}${b.pages > 1 ? ` and ${b.pages - 1} more` : ""}: ${b.url}${b.reason === "heading" ? "  (the page has no such heading)" : ""}`;
    });
    const text = `${broken.length} link${broken.length === 1 ? " leads" : "s lead"} nowhere:\n${shown.join("\n")}${broken.length > 30 ? `\n    and ${broken.length - 30} more` : ""}`;
    if (args.strict)
        fail(text);
    console.warn(`\ndocly: ${text}\n  Use --strict to stop the build when this happens.`);
}
