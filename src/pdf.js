/** Prints the guides to PDF, with a browser that is on this computer. */
import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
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
