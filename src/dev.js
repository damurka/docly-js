/** `docly dev`: the site on this computer, with pages that reload when a file is saved. */
import { existsSync, readdirSync, readFileSync, statSync, watch } from "node:fs";
import { createServer } from "node:http";
import { basename, dirname, extname, join } from "node:path";
import { createHandler } from "./index.js";
import { _readAll, _writeBody } from "./index.js";
const EVENTS = "/_docly/changes";
// Written once per page: reloads it when the server says so, and again when the server comes back.
const RELOAD = `<script>(() => { let lost = false; const e = new EventSource(${JSON.stringify(EVENTS)}); e.onmessage = () => location.reload(); e.onerror = () => { lost = true; }; e.onopen = () => { if (lost) location.reload(); }; })();</script>`;
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const errorPage = (message) => `<!doctype html><meta charset="utf-8"><title>Docly: something to fix</title><style>body{font:16px/1.6 system-ui;max-width:44em;margin:12vh auto;padding:0 24px;color-scheme:light dark}pre{white-space:pre-wrap;padding:16px;border:1px solid #d33;border-radius:10px}</style><h1>Something to fix</h1><pre>${escape(message)}</pre><p>This page reloads when you save the file.</p>${RELOAD}`;
/** Every file below `paths` with when it last changed, for systems that can't watch folders. */
function snapshot(paths) {
    const out = [];
    const walk = (path) => {
        const stat = statSync(path, { throwIfNoEntry: false });
        if (!stat)
            return;
        if (stat.isDirectory())
            for (const name of readdirSync(path))
                walk(join(path, name));
        else
            out.push(`${path} ${stat.mtimeMs} ${stat.size}`);
    };
    paths.forEach(walk);
    return out.join("\n");
}
function watchAll(paths, changed) {
    const watchers = [];
    const close = () => watchers.forEach((w) => w.close());
    try {
        for (const path of paths) {
            if (!existsSync(path))
                continue;
            // Editors often replace a file with a new one, so a file is watched through its folder.
            const w = statSync(path).isDirectory()
                ? watch(path, { recursive: true }, changed)
                : watch(dirname(path), (_, name) => {
                    if (!name || name === basename(path))
                        changed();
                });
            w.on("error", () => { }); // a folder that was deleted
            watchers.push(w);
        }
        return close;
    }
    catch {
        close();
        let last = snapshot(paths);
        const timer = setInterval(() => {
            const now = snapshot(paths);
            if (now !== last)
                changed();
            last = now;
        }, 700);
        return () => clearInterval(timer);
    }
}
/** Serves what `load` gives, and loads it again after every change. */
export async function dev(load, port, explain) {
    process.env.NODE_ENV ??= "development";
    let handler = null;
    let problem = "";
    let stop = () => { };
    let watched = [];
    let timer;
    let base = "";
    let files = new Map();
    const open = new Set();
    const reload = async () => {
        try {
            const site = await load();
            handler = createHandler({
                ...site.options,
                cacheSeconds: 0,
                ...(site.options.askAi ? { askAi: { reader: () => "you", ...site.options.askAi } } : {}),
                headScripts: (site.options.headScripts ?? "") + RELOAD,
            });
            base = "/" + String(site.options.basePath ?? "").replace(/^\/+|\/+$/g, "");
            files = site.files;
            problem = "";
            for (const note of site.notes)
                console.warn(`  note: ${note}`);
            if (site.watch.join("\n") !== watched.join("\n")) {
                stop();
                watched = site.watch;
                stop = watchAll(watched, changed);
            }
        }
        catch (e) {
            problem = explain(e);
            console.error(`docly: ${problem}`);
        }
    };
    // Editors write a file in several steps: wait for the last one.
    const changed = () => {
        clearTimeout(timer);
        timer = setTimeout(async () => {
            await reload();
            for (const res of open)
                res.write("data: changed\n\n");
        }, 80);
    };
    await reload();
    if (problem && !handler)
        process.exit(1);
    const server = createServer(async (req, res) => {
        let url;
        try {
            url = new URL(`http://${req.headers.host ?? "localhost"}${req.url ?? "/"}`);
        }
        catch {
            return void res.writeHead(400).end("Bad request");
        }
        if (url.pathname === EVENTS) {
            res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" }).write("\n");
            open.add(res);
            res.on("close", () => open.delete(res));
            return;
        }
        if (base !== "/" && url.pathname === "/")
            return void res.writeHead(302, { location: `${base}/` }).end();
        try {
            const file = files.get(decodeURIComponent(url.pathname).slice(base === "/" ? 1 : base.length + 1));
            if (file)
                return void res.writeHead(200, extname(file) === ".svg" ? { "content-type": "image/svg+xml" } : {}).end(readFileSync(file));
            if (problem)
                return void res.writeHead(500, { "content-type": "text/html; charset=utf-8" }).end(errorPage(problem));
            const headers = new Headers();
            for (const [name, value] of Object.entries(req.headers))
                if (typeof value === "string")
                    headers.set(name, value);
            const left = new AbortController();
            res.on("close", () => left.abort());
            const answer = await handler(new Request(url, { signal: left.signal, headers, method: req.method, body: req.method === "POST" ? await _readAll(req) : undefined }));
            res.writeHead(answer.status, Object.fromEntries(answer.headers));
            await _writeBody(answer.body ?? "", res);
        }
        catch (e) {
            res.writeHead(500, { "content-type": "text/html; charset=utf-8" }).end(errorPage(explain(e)));
        }
    });
    // The next free port, when another program has this one.
    const listen = (at) => new Promise((done, fail) => {
        server.once("error", (e) => e.code === "EADDRINUSE" && at < port + 20 ? done(listen(at + 1)) : fail(e));
        server.listen(at, "localhost", () => done(at));
    });
    const at = await listen(port);
    console.log(`Docly: http://localhost:${at}${base === "/" ? "/" : base + "/"}`);
    console.log("  Pages reload when you save a file. Press Ctrl+C to stop.");
}
