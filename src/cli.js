#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { _isHidden, assets, clientConfig, DoclyCore, readGuides, readRPackage, renderOAuthRedirect, resolveOptions, templates, } from "./index.js";
import { dev } from "./dev.js";
import { LinkChecker, withSlashes } from "./links.js";
/** A spec's file. "/openapi.json" is in the site's folder, as on a server, or else a full path on this computer. */
function specFile(dir, spec) {
    const inFolder = resolve(dir, spec.replace(/^\//, ""));
    return !existsSync(inFolder) && existsSync(spec) && isAbsolute(spec) ? spec : inFolder;
}
const USAGE = `Usage: docly <command> [options]

Commands:
  build                 Write a static site you can host anywhere
  dev                   Open the site on this computer, with pages that reload when you save

Options:
  --spec <file|url>     OpenAPI document (JSON or YAML) for a single document
  --config <file>       Options file: docly.config.json, .js or .mjs (default export)
  --out <dir>           Output folder (default: dist)
  --base <path>         URL path the site is served from (default: /)
  --site-url <url>      Public origin, e.g. https://docs.acme.dev (needed for sitemap.xml and canonical links)
  --guides <dir>        Folder of Markdown guides
  --r-package <dir>     R package to document: its help pages, vignettes, README and NEWS (R isn't needed)
  --public <dir>        Folder of images and other files, copied in at the same paths
  --changelog <file>    Markdown changelog, shown with the automatic API diff
  --title <text>        Page title
  --strict              Stop with an error if a link leads nowhere (build)
  --port <number>       Port to use (dev, default: 3000)
  -h, --help            Show this help

Other options (themePreset, tryItPosition, documents, oauth, headerLinks…) go in the config file;
it takes the same options as the docly() handler.`;
const OPTIONS = ["spec", "config", "out", "base", "site-url", "guides", "r-package", "public", "changelog", "title", "port"];
const FLAGS = ["strict"];
function parseArgs(argv) {
    const args = { _: [] };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "-h" || a === "--help")
            args.help = true;
        else if (a.startsWith("--")) {
            const at = a.indexOf("=");
            const k = a.slice(2, at < 0 ? undefined : at);
            if (at < 0 && FLAGS.includes(k)) {
                args[k] = true;
                continue;
            }
            if (!OPTIONS.includes(k))
                fail(`unknown option --${k}. "docly --help" lists them; other options go in the config file.`);
            const next = argv[i + 1];
            if (at < 0 && (next === undefined || next.startsWith("--")))
                fail(`--${k} needs a value.`);
            args[k] = at < 0 ? argv[++i] : a.slice(at + 1);
        }
        else
            args._.push(a);
    }
    return args;
}
/** A mistake to show without a stack trace. */
class UserError extends Error {
}
function fail(msg) {
    throw new UserError(msg);
}
const explain = (e) => e instanceof UserError ? e.message : String(e?.stack ?? e);
async function loadConfig(file) {
    const path = resolve(file);
    if (!existsSync(path))
        fail(`config file not found: ${file}`);
    if (extname(path) === ".json") {
        try {
            return { config: JSON.parse(readFileSync(path, "utf8")), dir: dirname(path) };
        }
        catch (e) {
            fail(`${file} isn't valid JSON: ${e.message}`);
        }
    }
    // The time in the address loads a changed file again (docly dev).
    const mod = await import(`${pathToFileURL(path).href}?t=${statSync(path).mtimeMs}`);
    return { config: mod.default ?? mod, dir: dirname(path) };
}
function findBrowser() {
    const env = process.env.DOCLY_CHROME;
    if (env && existsSync(env))
        return env;
    const pf = process.env["ProgramFiles"] || "C:\\Program Files";
    const pf86 = process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)";
    const local = process.env.LOCALAPPDATA || "";
    const candidates = process.platform === "win32"
        ? [
            `${pf}\\Google\\Chrome\\Application\\chrome.exe`,
            `${pf86}\\Google\\Chrome\\Application\\chrome.exe`,
            `${local}\\Google\\Chrome\\Application\\chrome.exe`,
            `${pf86}\\Microsoft\\Edge\\Application\\msedge.exe`,
            `${pf}\\Microsoft\\Edge\\Application\\msedge.exe`,
        ]
        : process.platform === "darwin"
            ? [
                "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
                "/Applications/Chromium.app/Contents/MacOS/Chromium",
            ]
            : [
                "/usr/bin/google-chrome",
                "/usr/bin/google-chrome-stable",
                "/usr/bin/chromium",
                "/usr/bin/chromium-browser",
                "/usr/bin/microsoft-edge",
            ];
    return candidates.find((c) => existsSync(c)) || null;
}
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function printBooks(books) {
    const browser = findBrowser();
    if (!browser) {
        console.warn("docly: no Chrome or Edge found to print the book; book.html is written. Set DOCLY_CHROME to a browser to get the PDF.");
        return;
    }
    if (typeof WebSocket !== "function") {
        console.warn("docly: printing the book needs Node 22 or newer; book.html is written.");
        return;
    }
    const profile = join(tmpdir(), `docly-print-${process.pid}`);
    const child = spawn(browser, [
        "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
        "--remote-debugging-port=0", `--user-data-dir=${profile}`,
        "--disable-background-timer-throttling", "--disable-renderer-backgrounding",
        "--disable-backgrounding-occluded-windows", "--window-size=1200,1600", "about:blank",
    ], { stdio: "ignore" });
    try {
        let port = null;
        for (let i = 0; i < 100 && !port; i++) {
            await sleep(200);
            try {
                port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0].trim();
            }
            catch { /* not yet */ }
        }
        if (!port)
            throw new Error("the browser didn't start");
        for (const b of books) {
            const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
            const ws = new WebSocket(target.webSocketDebuggerUrl);
            await new Promise((ok, no) => {
                ws.onopen = () => ok();
                ws.onerror = () => no(new Error("couldn't reach the browser"));
            });
            let id = 0;
            const waiting = new Map();
            let loaded = null;
            ws.onmessage = (m) => {
                const msg = JSON.parse(typeof m.data === "string" ? m.data : m.data.toString());
                if (msg.id && waiting.has(msg.id)) {
                    const w = waiting.get(msg.id);
                    waiting.delete(msg.id);
                    msg.error ? w.no(new Error(msg.error.message)) : w.ok(msg.result);
                }
                if (msg.method === "Page.loadEventFired" && loaded)
                    loaded();
            };
            const send = (method, params = {}) => new Promise((ok, no) => {
                const n = ++id;
                waiting.set(n, { ok, no });
                ws.send(JSON.stringify({ id: n, method, params }));
            });
            await send("Page.enable");
            await send("Emulation.setFocusEmulationEnabled", { enabled: true });
            await send("Page.bringToFront");
            const onLoad = new Promise((ok) => { loaded = ok; });
            await send("Page.navigate", { url: pathToFileURL(b.html).href });
            await onLoad;
            const started = Date.now();
            for (;;) {
                const r = await send("Runtime.evaluate", {
                    expression: "document.body && document.body.getAttribute('data-ready')",
                    returnByValue: true,
                });
                if (r.result && r.result.value === "1")
                    break;
                if (Date.now() - started > 20 * 60 * 1000)
                    throw new Error("the book took too long to lay out");
                await sleep(1000);
            }
            const pdf = await send("Page.printToPDF", {
                preferCSSPageSize: true, printBackground: true,
                displayHeaderFooter: false, transferMode: "ReturnAsBase64",
            });
            writeFileSync(b.pdf, Buffer.from(pdf.data, "base64"));
            ws.close();
            console.log(`  book:      ${b.pdf} (${Math.round((Date.now() - started) / 1000)} s)`);
        }
    }
    catch (e) {
        console.warn(`docly: couldn't print the book (${e.message}); book.html is written.`);
    }
    finally {
        child.kill();
    }
}
/** The options of the command line and the config file together. */
async function readSite(args) {
    let config = {};
    let dir = process.cwd();
    const configFile = args.config ??
        ["docly.config.json", "docly.config.mjs", "docly.config.js"].find((f) => existsSync(f));
    if (configFile)
        ({ config, dir } = await loadConfig(configFile));
    if (args.spec)
        config = { ...config, spec: args.spec, documents: undefined };
    if (args.title)
        config = { ...config, title: args.title };
    if (args.guides)
        config = { ...config, guides: resolve(args.guides) };
    if (args.public)
        config = { ...config, publicDir: resolve(args.public) };
    if (args.changelog)
        config = { ...config, changelog: resolve(args.changelog) };
    if (args["site-url"])
        config = { ...config, siteUrl: args["site-url"] };
    // An R package is a guides site of its own; --guides (or `guides`) adds pages to it, or replaces those at the same path.
    const rDir = args["r-package"] ? resolve(args["r-package"]) : config.rPackage ? resolve(dir, config.rPackage) : null;
    let rPackage = null;
    if (rDir) {
        const site = (args.base ?? config.basePath ?? "").replace(/^\/+|\/+$/g, "");
        try {
            rPackage = await readRPackage(rDir, {
                base: site && "/" + site,
                guidesRoute: String(config.guidesRoute ?? "").replace(/^\/+|\/+$/g, ""),
            });
        }
        catch (e) {
            fail(e.message.replace(/^docly: /, ""));
        }
        config = {
            title: rPackage.name, guidesRoute: "",
            ...config,
            spec: config.spec ?? (config.documents ? undefined : false),
        };
    }
    if (config.spec === undefined && !config.documents)
        fail("no spec given. Pass --spec openapi.json or add one to docly.config.json.\n\n" + USAGE);
    let cssFile = null;
    // `customCss: "theme.css"` names a file beside the config; anything else is the CSS itself.
    if (typeof config.customCss === "string" && /^[^{}\n;]+\.css$/i.test(config.customCss.trim())) {
        const file = resolve(dir, config.customCss.trim());
        if (!existsSync(file))
            fail(`customCss file not found: ${config.customCss}`);
        cssFile = file;
        config = { ...config, customCss: readFileSync(file, "utf8") };
    }
    let opts;
    try {
        opts = resolveOptions({
            ...config,
            basePath: args.base ?? config.basePath ?? "/",
        });
    }
    catch (e) {
        fail(e.message.replace(/^docly: /, ""));
    }
    return { config, dir, configFile, cssFile, rDir, rPackage, opts };
}
function guidesFolder({ opts, dir }) {
    const guides = opts.guides;
    const folder = typeof guides === "string" ? guides : guides && typeof guides === "object" && "dir" in guides ? guides.dir : null;
    return folder && resolve(dir, folder);
}
async function readAllGuides(site) {
    const folder = guidesFolder(site);
    if (folder && !existsSync(folder))
        fail(`guides folder not found: ${folder}`);
    const own = Array.isArray(site.opts.guides) ? site.opts.guides : folder ? await readGuides(folder) : null;
    if (!site.rPackage)
        return own;
    return [
        ...site.rPackage.guides.filter((g) => !own?.some((o) => o.path === g.path)).map((g) => ({ ...g, generated: true })),
        ...(own ?? []),
    ];
}
const readChangelog = ({ opts, dir, rPackage }) => !opts.changelog
    ? rPackage?.changelog ?? null
    : typeof opts.changelog === "object" && "source" in opts.changelog
        ? opts.changelog.source
        : readFileSync(resolve(dir, opts.changelog), "utf8");
const explainPartial = (p) => p.reason === "missing"
    ? `${p.file} includes ${p.include}, which doesn't exist.`
    : `${p.file} includes ${p.include}, but the files include each other or are too long together.`;
/** Links the options give, such as the sign-in page, may lead to another app on the same address. */
function elsewhere(opts) {
    const api = opts.apiReferenceUrl?.replace(/\/$/, "");
    const given = [...opts.headerLinks, ...opts.helpLinks].map((l) => l.url).concat(opts.signInUrl ?? [], opts.signUpUrl ?? []);
    const known = given.map((url) => new RegExp(`^${url.replace(/[?#].*$/, "").replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace("{locale}", "[^/]+")}$`));
    return (path) => (!!api && (path === api || path.startsWith(api + "/"))) || known.some((k) => k.test(path));
}
/** When each guide last changed, by its path: the date of its last commit. */
function gitDates(folder) {
    const git = (...a) => execFileSync("git", ["-c", "core.quotepath=off", "-C", folder, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 });
    const dates = new Map();
    try {
        if (git("rev-parse", "--is-shallow-repository").trim() === "true") {
            console.warn("docly: lastUpdated needs the whole Git history, and this copy has only part of it. In GitHub Actions, set fetch-depth: 0 for actions/checkout.");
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
        console.warn(`docly: lastUpdated needs Git, and ${folder} isn't in a Git repository.`);
    }
    return dates;
}
async function build(args) {
    const site = await readSite(args);
    const { config, dir, rPackage, opts } = site;
    const out = resolve(args.out ?? config.out ?? "dist");
    const base = opts.basePath;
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
                    fail(`spec file not found: ${doc.spec}`);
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
    const folder = guidesFolder(site);
    if (opts.lastUpdated && guides && folder) {
        const dates = gitDates(folder);
        guides = guides.map((g) => (g.updated || g.generated ? g : { ...g, updated: dates.get(g.path) }));
    }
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
                redirects: opts.redirects, socialImage: opts.socialImage,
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
            if (siteUrl && locale === locales[0])
                write(at("sitemap.xml"), DoclyCore.renderText({ ...input, route: "" }, "sitemap.xml").body);
            if (doc === loaded[0] && locale === locales[0])
                write("404.html", DoclyCore.renderDocument({ ...input, route: "__not-found__" }).html);
            if (doc === loaded[0]) {
                const index = DoclyCore.renderText({ ...input, route: "" }, "skills.json").body;
                const skills = JSON.parse(index).skills;
                if (skills.length) {
                    write(at(".well-known/skills/index.json"), index);
                    for (const s of skills)
                        write(at(`.well-known/skills/${s.name}/SKILL.md`), DoclyCore.renderText({ ...input, route: s.name }, "skill").body);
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
        write("index.html", `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${target}"><a href="${target}">${target}</a>`);
    }
    for (const f of rPackage?.files ?? []) {
        mkdirSync(dirname(join(out, f.to)), { recursive: true });
        cpSync(f.from, join(out, f.to));
    }
    for (const [file, a] of Object.entries(assets))
        write(`_assets/${file}`, a.body);
    write("oauth2-redirect/index.html", renderOAuthRedirect());
    // Now that every page is there: links to them get their final address.
    const isPage = (address) => !address.endsWith("/") && `${address}/`.startsWith(`${base}/`) && written.has(`${address.slice(base.length + 1)}/index.html`.replace(/^\//, ""));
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
    if (guides)
        console.log(`  guides:    ${guides.length} file${guides.length === 1 ? "" : "s"}`);
    if (moved)
        console.log(`  redirects: ${moved}`);
    if (opts.locales.length > 1)
        console.log(`  locales:   ${opts.locales.map((l) => l.code).join(", ")}`);
    console.log(`  also:      Markdown for every page, llms.txt, llms-full.txt, search.json, 404.html${siteUrl ? ", sitemap.xml" : ""}`);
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
/** The site for `docly dev`: files are read again whenever something changes. */
async function devSite(args) {
    const site = await readSite(args);
    const { opts, dir } = site;
    const files = [site.configFile && resolve(site.configFile), site.cssFile, site.rDir, guidesFolder(site), opts.publicDir && resolve(dir, opts.publicDir)];
    if (typeof opts.changelog === "string")
        files.push(resolve(dir, opts.changelog));
    const documents = opts.documents.map((doc) => {
        const spec = doc.spec;
        if (typeof spec !== "string" || /^https?:/i.test(spec))
            return { name: doc.name, spec };
        const file = specFile(dir, spec);
        if (!existsSync(file))
            fail(`spec file not found: ${spec}`);
        files.push(file);
        try {
            return { name: doc.name, spec: DoclyCore.parseSpec(readFileSync(file, "utf8")) };
        }
        catch (e) {
            return fail(`${spec} isn't valid JSON or YAML: ${e.message}`);
        }
    });
    const guides = await readAllGuides(site);
    const changelog = readChangelog(site);
    const { problems } = DoclyCore.inspect({ cfg: clientConfig(opts), spec: { openapi: "3.1.0", info: { title: "", version: "" }, paths: {} }, guides, route: "" });
    return {
        options: {
            ...site.config,
            basePath: opts.basePath || "/",
            // Links stay on this computer.
            siteUrl: undefined,
            spec: undefined,
            documents,
            guides: guides ?? undefined,
            changelog: changelog === null ? undefined : { source: changelog },
            publicDir: opts.publicDir ? resolve(dir, opts.publicDir) : undefined,
        },
        watch: files.filter((f) => !!f),
        files: new Map((site.rPackage?.files ?? []).map((f) => [f.to, f.from])),
        notes: problems.map(explainPartial),
    };
}
async function main() {
    const args = parseArgs(process.argv.slice(2));
    const [command] = args._;
    if (args.help || !command) {
        console.log(USAGE);
        process.exitCode = command || args.help ? 0 : 1;
        return;
    }
    if (command === "build")
        return build(args);
    if (command !== "dev")
        fail(`unknown command "${command}".\n\n${USAGE}`);
    const port = Number(args.port ?? 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535)
        fail(`--port needs a number from 1 to 65535, not "${args.port}".`);
    return dev(() => devSite(args), port, explain);
}
try {
    await main();
}
catch (e) {
    console.error(`docly: ${explain(e)}`);
    process.exit(1);
}
