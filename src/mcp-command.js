/** `docly mcp <address>`: lets an AI tool on this computer search the docs at an address. The tool starts it, and talks to it in lines. */
import { createInterface } from "node:readline";
import { DoclyCore } from "./index.js";
import { fail } from "./args.js";
const KEEP_MS = 10 * 60_000;
/** Requests at the same time, which any web host can take. */
const AT_ONCE = 8;
const MOST_PAGES = 2000;
const TITLE_MS = 5_000;
const say = (what) => console.error(`docly: ${what}`); // the tool reads the other output
/** Null for a page that isn't there, or that is HTML: some hosts send their start page for any address. */
async function get(url) {
    const res = await fetch(url, { headers: { accept: "application/json, text/markdown, text/plain;q=0.9, */*;q=0.1" }, signal: AbortSignal.timeout(30_000) });
    if (res.ok && !res.headers.get("content-type")?.includes("text/html"))
        return { text: await res.text(), url: res.url || url };
    await res.body?.cancel();
    if (res.ok || res.status === 404 || res.status === 410)
        return null;
    throw new Error(`the answer from ${url} was ${res.status}`);
}
/** The address, and then the folders it is in: people copy the address of a page. */
function foldersOf(address) {
    const { origin, pathname } = new URL(address);
    const parts = pathname.replace(/\/[^/]*\.(md|txt|html?|json)$/i, "").split("/").filter(Boolean);
    return Array.from({ length: parts.length + 1 }, (_, i) => `${origin}${["", ...parts.slice(0, parts.length - i)].join("/")}`);
}
/** The text of the docs at an address, from its `ai/corpus.json` or else from `llms.txt` and the pages in it. */
class Docs {
    address;
    kept = null;
    loading = null;
    /** The site's name, which is known long before its pages are. */
    name;
    named;
    constructor(address) {
        this.address = address;
        this.name = new Promise((done) => { this.named = done; });
    }
    title() {
        const host = new URL(this.address).host;
        return Promise.race([this.name.then((name) => name || host), new Promise((done) => { setTimeout(done, TITLE_MS, host).unref(); })]);
    }
    async pages() {
        if (this.kept && Date.now() - this.kept.at < KEEP_MS)
            return this.kept.corpus;
        this.loading ??= this.load().finally(() => { this.loading = null; });
        // Nobody waits for a new copy when there is one.
        if (!this.kept)
            return this.loading;
        this.loading.catch((e) => say(`couldn't get the docs again, so the last copy is used: ${e.message}`));
        return this.kept.corpus;
    }
    async load() {
        try {
            const corpus = await this.read();
            this.kept = { corpus, at: Date.now() };
            return corpus;
        }
        finally {
            this.named("");
        }
    }
    async read() {
        for (const folder of foldersOf(this.address)) {
            const [whole, list] = await Promise.all([get(`${folder}/ai/corpus.json`), get(`${folder}/llms.txt`)]);
            if (whole) {
                const corpus = DoclyCore.readCorpus(whole.text);
                this.named(corpus.title);
                // Its links have no site when it doesn't know its own.
                return DoclyCore.corpusAt(corpus, new URL(whole.url).origin);
            }
            if (list)
                return this.fromList(list.text, list.url);
        }
        throw new Error(`there is no llms.txt or ai/corpus.json at ${this.address}`);
    }
    async fromList(llms, at) {
        const { title, pages } = DoclyCore.listedPages(llms, at);
        this.named(title);
        const wanted = pages.slice(0, MOST_PAGES);
        const found = [];
        let next = 0;
        let lost = 0;
        const reader = async () => {
            for (let n = next++; n < wanted.length; n = next++) {
                const page = await get(wanted[n].url).catch(() => null);
                if (page)
                    found[n] = { ...wanted[n], markdown: page.text };
                else
                    lost++;
            }
        };
        await Promise.all(Array.from({ length: AT_ONCE }, reader));
        const read = found.filter((p) => !!p);
        if (!read.length)
            throw new Error(`${at} lists no Markdown pages that can be read`);
        if (lost)
            say(`${lost} of ${wanted.length} pages couldn't be read`);
        return DoclyCore.corpusFrom(title, at, read);
    }
}
async function answer(docs, message) {
    const context = { title: await docs.title() };
    const first = DoclyCore.answerMcp(message, context);
    if (!first.needsPages)
        return first.body;
    try {
        return DoclyCore.answerMcp(message, context, await docs.pages()).body;
    }
    catch (e) {
        say(e.message);
        return DoclyCore.answerMcp(message, { ...context, problem: `The docs can't be read right now: ${e.message}` }).body;
    }
}
export async function mcp(address) {
    if (!address)
        fail('"docly mcp" needs the address of the docs, such as: docly mcp https://docs.acme.dev');
    const full = /^https?:\/\//i.test(address) ? address : `https://${address}`;
    if (!URL.canParse(full))
        fail(`"${address}" isn't an address. Write it like https://docs.acme.dev`);
    const docs = new Docs(full);
    // Before anyone asks, so that the first search is quick.
    docs.pages().catch((e) => say(e.message));
    // It ends when the tool closes the input.
    for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
        if (line.trim())
            void answer(docs, line).then((text) => { if (text)
                process.stdout.write(`${text}\n`); });
    }
}
