#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { assets, clientConfig, DoclyCore, readGuides, readRPackage, renderOAuthRedirect, resolveOptions, templates, } from "./index.js";
const USAGE = `Usage: docly build [options]

Writes a static API reference you can host anywhere. Every page gets its own pre-rendered URL.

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
  -h, --help            Show this help

Other options (themePreset, tryItPosition, documents, oauth, headerLinks…) go in the config file;
it takes the same options as the docly() handler.`;
const OPTIONS = ["spec", "config", "out", "base", "site-url", "guides", "r-package", "public", "changelog", "title"];
function parseArgs(argv) {
    const args = { _: [] };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "-h" || a === "--help")
            args.help = true;
        else if (a.startsWith("--")) {
            const at = a.indexOf("=");
            const k = a.slice(2, at < 0 ? undefined : at);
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
function fail(msg) {
    console.error(`docly: ${msg}`);
    process.exit(1);
}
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
    const mod = await import(pathToFileURL(path).href);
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
async function build(args) {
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
    // `customCss: "theme.css"` names a file beside the config; anything else is the CSS itself.
    if (typeof config.customCss === "string" && /^[^{}\n;]+\.css$/i.test(config.customCss.trim())) {
        const file = resolve(dir, config.customCss.trim());
        if (!existsSync(file))
            fail(`customCss file not found: ${config.customCss}`);
        config = { ...config, customCss: readFileSync(file, "utf8") };
    }
    const out = resolve(args.out ?? config.out ?? "dist");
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
    const base = opts.basePath;
    const write = (rel, content) => {
        const p = join(out, rel);
        mkdirSync(dirname(p), { recursive: true });
        writeFileSync(p, content);
    };
    // Public files first, so that a page Docly writes wins over a file with its name.
    if (opts.publicDir)
        cpSync(resolve(dir, opts.publicDir), out, { recursive: true });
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
            const local = resolve(dir, doc.spec.replace(/^\//, ""));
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
    const guidesDir = typeof opts.guides === "string"
        ? resolve(dir, opts.guides)
        : opts.guides && typeof opts.guides === "object" && "dir" in opts.guides
            ? resolve(dir, opts.guides.dir)
            : null;
    if (guidesDir && !existsSync(guidesDir))
        fail(`guides folder not found: ${guidesDir}`);
    const ownGuides = Array.isArray(opts.guides)
        ? opts.guides
        : guidesDir
            ? await readGuides(guidesDir)
            : null;
    const guides = rPackage
        ? [...rPackage.guides.filter((g) => !ownGuides?.some((o) => o.path === g.path)), ...(ownGuides ?? [])]
        : ownGuides;
    const changelog = !opts.changelog
        ? rPackage?.changelog ?? null
        : typeof opts.changelog === "object" && "source" in opts.changelog
            ? opts.changelog.source
            : readFileSync(resolve(dir, opts.changelog), "utf8");
    const specs = loaded.length > 1 && loaded.every((d) => d.spec)
        ? loaded.map((d) => ({ name: d.name, spec: d.spec }))
        : null;
    const siteUrl = opts.siteUrl || "";
    const versions = Object.fromEntries(Object.entries(assets).map(([k, a]) => [k, a.hash]));
    const template = templates.page;
    const locales = opts.locales.length ? opts.locales.map((l) => l.code) : [null];
    let pages = 0;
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
                strings: opts.strings, origin: siteUrl, siteUrl, template,
                assets: { base: base + "/_assets", versions }, customCss: opts.customCss,
                analytics: opts.analytics, headScripts: opts.headScripts,
            };
            if (!doc.spec) {
                write(at("index.html"), DoclyCore.renderDocument({ ...input, route: "" }).html);
                pages++;
                continue;
            }
            for (const route of DoclyCore.listRoutes({ ...input, route: "" })) {
                write(at(route ? `${route}/index.html` : "index.html"), DoclyCore.renderDocument({ ...input, route }).html);
                const md = DoclyCore.renderText({ ...input, route }, "md");
                if (md.status === 200)
                    write(at(route ? `${route}.md` : "index.md"), md.body);
                pages++;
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
    if (opts.locales.length > 1)
        console.log(`  locales:   ${opts.locales.map((l) => l.code).join(", ")}`);
    console.log(`  also:      Markdown for every page, llms.txt, llms-full.txt, search.json, 404.html${siteUrl ? ", sitemap.xml" : ""}`);
    if (!siteUrl)
        console.log("  Add --site-url https://your-docs.example to also write sitemap.xml and absolute canonical links.");
    if (base)
        console.log(`  Serve the folder at ${base}/ (page, asset and spec URLs start with it).`);
}
const args = parseArgs(process.argv.slice(2));
const [command] = args._;
if (args.help || !command) {
    console.log(USAGE);
    process.exit(command || args.help ? 0 : 1);
}
if (command !== "build")
    fail(`unknown command "${command}".\n\n${USAGE}`);
await build(args);
