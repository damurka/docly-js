/** The text of docs that another app serves, from its ai/corpus.json. */
import { DoclyCore } from "../dist/core.js";
import { readAll } from "./proxy.js";
const MOST = 64 * 1024 * 1024;
export class RemoteCorpus {
    url;
    settings;
    report;
    kept = null;
    checkedAt = 0;
    asking = null;
    constructor(url, settings, report) {
        this.url = url;
        this.settings = settings;
        this.report = report;
        if (!/^https?:\/\//i.test(url))
            throw new Error(`docly: "${url}" isn't the full address of a corpus. Write it like "https://docs.acme.dev/ai/corpus.json".`);
    }
    /** The last copy, when it's new enough or there is no better one. */
    async get() {
        if (this.kept && Date.now() - this.checkedAt < (this.settings.keepSeconds ?? 60) * 1000)
            return this.kept.corpus;
        // Many questions at the same time need only one request.
        this.asking ??= this.ask().finally(() => { this.asking = null; });
        return this.asking;
    }
    async ask() {
        const { kept } = this;
        try {
            const headers = { accept: "application/json", ...(kept?.etag ? { "if-none-match": kept.etag } : {}) };
            // With a copy to use, nobody should wait long for a new one.
            const res = await fetch(this.url, { headers, signal: AbortSignal.timeout(kept ? 5_000 : 60_000) });
            if (res.status !== 304 || !kept) {
                if (!res.ok)
                    throw new Error(`the answer was ${res.status}${res.status === 404 ? ". Is corpus turned on there?" : ""}`);
                const body = await readAll(res.body, MOST);
                if (!body)
                    throw new Error("it's larger than 64 MB");
                this.kept = { corpus: DoclyCore.readCorpus(new TextDecoder().decode(body)), etag: res.headers.get("etag") };
            }
        }
        catch (e) {
            this.report(`couldn't get the docs' text from ${this.url}${kept ? ", so the last copy is used" : ""}`, e);
            if (!kept)
                throw new Error("docly: the docs' text can't be loaded right now", { cause: e });
        }
        this.checkedAt = Date.now();
        return this.kept.corpus;
    }
}
