/** Prints the guides to PDF, with a browser that is on this computer. */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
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
/** The scripts that the books load from the internet, each downloaded once. A slow or broken connection gets more tries. */
async function download(books) {
    const urls = new Set(books.flatMap((b) => [...readFileSync(b.html, "utf8").matchAll(/<script src="(https:[^"]+)"/g)].map((m) => m[1])));
    const scripts = new Map();
    await Promise.all([...urls].map(async (url) => {
        for (let attempt = 0; attempt < 4 && !scripts.has(url); attempt++) {
            if (attempt)
                await sleep(1000 * attempt);
            try {
                const answer = await fetch(url, { signal: AbortSignal.timeout(20_000) });
                if (answer.ok)
                    scripts.set(url, Buffer.from(await answer.arrayBuffer()));
            }
            catch { /* the next try, or else the browser's own */ }
        }
    }));
    return scripts;
}
export async function printBooks(books) {
    const browser = findBrowser();
    if (!browser) {
        console.warn("docly: no Chrome or Edge found to print the book; book.html is written. Set DOCLY_CHROME to a browser to get the PDF.");
        return;
    }
    if (typeof WebSocket !== "function") {
        console.warn("docly: printing the book needs Node 22 or newer; book.html is written.");
        return;
    }
    const scripts = await download(books);
    const profile = mkdtempSync(join(tmpdir(), "docly-print-"));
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
                if (msg.method === "Fetch.requestPaused") {
                    const { requestId, request } = msg.params;
                    const body = scripts.get(request.url)?.toString("base64");
                    const sent = body
                        ? send("Fetch.fulfillRequest", { requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "text/javascript; charset=utf-8" }], body })
                        : send("Fetch.continueRequest", { requestId });
                    sent.catch(() => { });
                }
            };
            const send = (method, params = {}) => new Promise((ok, no) => {
                const n = ++id;
                waiting.set(n, { ok, no });
                ws.send(JSON.stringify({ id: n, method, params }));
            });
            await send("Page.enable");
            if (scripts.size)
                await send("Fetch.enable", { patterns: [...scripts.keys()].map((urlPattern) => ({ urlPattern })) });
            await send("Emulation.setFocusEmulationEnabled", { enabled: true });
            await send("Page.bringToFront");
            const started = Date.now();
            const attribute = async (name) => (await send("Runtime.evaluate", { expression: `document.body && document.body.getAttribute("${name}")`, returnByValue: true })).result?.value ?? null;
            let laidOut = false;
            for (let attempt = 0; attempt < 2 && !laidOut; attempt++) {
                const onLoad = new Promise((ok) => { loaded = ok; });
                await send("Page.navigate", { url: pathToFileURL(b.html).href });
                await onLoad;
                while (await attribute("data-ready") !== "1") {
                    if (Date.now() - started > 20 * 60 * 1000)
                        throw new Error("the book took too long to lay out");
                    await sleep(1000);
                }
                laidOut = await attribute("data-paged") === "1";
            }
            if (!laidOut)
                console.warn(`docly: ${b.pdf} has no page numbers in its contents: the script that lays out the pages didn't load. Check the internet connection, then build again.`);
            const pdf = await send("Page.printToPDF", {
                preferCSSPageSize: true, printBackground: true,
                displayHeaderFooter: false, transferMode: "ReturnAsBase64",
                // The bookmarks beside the pages. The browser makes them from the headings, and only in a tagged PDF.
                generateDocumentOutline: true, generateTaggedPDF: true,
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
        const closed = new Promise((ok) => { child.once("exit", () => ok()); });
        child.kill();
        await Promise.race([closed, sleep(3000)]);
        try {
            rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
        }
        catch { /* the computer clears it later */ }
    }
}
