/** "Was this page helpful?", received by the docs themselves (`feedback`) and kept in a file or by the site's own function. */
import { DoclyCore } from "../dist/core.js";
import { Limit, readerOf } from "./limits.js";
import { readJson, refused } from "./sent.js";
const MOST = 16 * 1024;
const HOUR = 3_600_000;
/** More than anyone reads in an hour. Without it, a script could fill the disk. */
const AN_HOUR = 60;
export class FeedbackBox {
    site;
    report;
    limit = new Limit(AN_HOUR, HOUR);
    /** The guides' addresses in each language, for as long as the guides stay the same. */
    pages = { guides: undefined, of: new Map() };
    constructor(site, report) {
        this.site = site;
        this.report = report;
    }
    /** `input` gives what a page is made from. */
    async receive(req, input) {
        if (req.method !== "POST")
            return refused(405, "Send feedback with POST");
        const who = readerOf(req.address?.());
        if (this.limit.wait(who))
            return refused(429, "That's enough feedback for now");
        const read = await readJson(req, MOST, "feedback");
        if ("refusal" in read)
            return read.refusal;
        const { page, helpful, locale } = read.sent;
        const codes = this.site.locales.map((l) => l.code);
        const language = codes.find((c) => c === locale) ?? codes[0] ?? null;
        if (typeof page !== "string" || typeof helpful !== "boolean")
            return refused(400, "The feedback isn't complete");
        const route = page.replace(/^\/+|\/+$/g, "");
        if (!this.routes(await input(), language).has(route))
            return refused(400, "There is no such page");
        this.limit.count(who);
        try {
            await this.keep({ page: route, helpful, locale: language, at: new Date().toISOString() }, req.request);
        }
        catch (e) {
            this.report("couldn't keep a reader's feedback", e);
            return refused(500, "The feedback couldn't be kept");
        }
        return { status: 204, headers: { "cache-control": "no-store" }, body: "" };
    }
    routes(input, locale) {
        if (this.pages.guides !== input.guides)
            this.pages = { guides: input.guides, of: new Map() };
        let routes = this.pages.of.get(locale ?? "");
        if (!routes)
            this.pages.of.set(locale ?? "", (routes = new Set(Object.keys(DoclyCore.inspect({ ...input, locale, route: "" }).files))));
        return routes;
    }
    async keep(feedback, request) {
        const to = this.site.feedback;
        if (typeof to === "function")
            return void (await to(feedback, request));
        const [{ appendFile, mkdir }, { dirname, resolve }] = await Promise.all([import("node:fs/promises"), import("node:path")]);
        const file = resolve(to);
        await mkdir(dirname(file), { recursive: true });
        await appendFile(file, JSON.stringify(feedback) + "\n");
    }
}
