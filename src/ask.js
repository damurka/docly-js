/** The site's text for AI: the file with all of it, searching in it, and answering readers' questions from it (askAi). */
import { DoclyCore } from "../dist/core.js";
import { clientConfig } from "./options.js";
import { Limit, readerOf } from "./limits.js";
import { NO_STORE, readJson, refused } from "./sent.js";
/** The largest question, with the page and the conversation it is about. */
const MOST = 1024 * 1024;
/** Keeps what it makes for as long as the pages stay the same. Readers can each have their own API document, so there can be a few. */
export class CorpusStore {
    site;
    kept = [];
    constructor(site) {
        this.site = site;
    }
    /** `input` is what a page is made from. */
    get(input) {
        const specs = input.specs;
        const sources = [input.spec, input.guides, input.changelog, ...(specs ?? []).map((s) => s.spec)];
        const same = this.kept.find((k) => k.sources.length === sources.length && k.sources.every((x, n) => x === sources[n]));
        if (same)
            return same.corpus;
        // The files are read again after a while, and are then mostly what they were.
        const text = JSON.stringify(sources);
        const at = this.kept.findIndex((k) => k.text === text);
        const corpus = at < 0 ? this.build(input) : this.kept.splice(at, 1)[0].corpus;
        this.kept.unshift({ sources, text, corpus });
        this.kept.length = Math.min(this.kept.length, 4);
        return corpus;
    }
    build(input) {
        const { site } = this;
        // Without the address that was asked for, as anyone can send any host.
        return DoclyCore.buildCorpus({ ...input, cfg: clientConfig(site), spec: input.spec ?? emptySpec(site), siteUrl: site.siteUrl ?? "", origin: "", corpus: site.corpus ?? {} });
    }
}
const emptySpec = (site) => ({ openapi: "3.1.0", info: { title: site.title, version: "" }, paths: {} });
export const searchIn = (corpus, question, options) => DoclyCore.searchCorpus(corpus, question, options).map(({ page, score, sections }) => ({
    title: page.title, url: page.url, language: page.lang, score,
    sections: sections.map((s) => ({ heading: s.heading, url: s.anchor ? `${page.url}#${s.anchor}` : page.url, text: s.text })),
}));
/** What to send a model for a question: the same as `askAi` gives its function. */
export function prepareIn(corpus, asked, { title, rules, instructions, contextCharacters }) {
    return DoclyCore.prepareAnswer(corpus, asked, { title, rules, instructions, budget: contextCharacters });
}
const HOUR = 3_600_000;
/** How many questions there may still be: from one reader in an hour, and from everyone in a day. */
export class Questions {
    ai;
    hour;
    day;
    constructor(ai) {
        this.ai = ai;
        this.hour = ai.perReaderPerHour ? new Limit(ai.perReaderPerHour, HOUR) : null;
        this.day = ai.perDay ? new Limit(ai.perDay, 24 * HOUR) : null;
    }
    /** Null when there is room. */
    refusal(req) {
        const seconds = Math.max(this.hour?.wait(this.who(req)) ?? 0, this.day?.wait("") ?? 0);
        return seconds ? refused(429, "There have been too many questions. Try again later.", { code: "limit", headers: { "retry-after": String(seconds) } }) : null;
    }
    count(req) {
        this.hour?.count(this.who(req));
        this.day?.count("");
    }
    who(req) {
        return this.ai.reader ? String(this.ai.reader(req.request) ?? "") : readerOf(req.address?.());
    }
}
const isResponse = (x) => typeof Response !== "undefined" && x instanceof Response;
async function* pieces(answer) {
    if (typeof answer === "string")
        yield answer;
    else
        yield* answer;
}
/** Sends an answer on as it is written. `first` came already, to know that there is one. */
function stream(first, rest, failed) {
    const encoder = new TextEncoder();
    let next = first;
    return new ReadableStream({
        async pull(controller) {
            try {
                const { done, value } = next ?? (await rest.next());
                next = null;
                if (done)
                    controller.close();
                else
                    controller.enqueue(encoder.encode(value));
            }
            catch (e) {
                failed(e);
                controller.error(e);
            }
        },
        async cancel() { await rest.return(undefined); },
    });
}
/** Answers a reader's question: Docly finds the pages and writes the rules, and the site's `answer` asks its model. */
export async function answerQuestion(site, ai, questions, corpus, req, report) {
    if (req.method !== "POST")
        return refused(405, "Send a question with POST");
    // First, as even finding the pages is work.
    const enough = questions.refusal(req);
    if (enough)
        return enough;
    const read = await readJson(req, MOST, "question", site.allowed);
    if ("refusal" in read)
        return read.refusal;
    const failed = (e) => report("couldn't answer a question", e);
    try {
        const { error, ...prepared } = prepareIn(await corpus(), read.sent, { ...ai, title: site.title });
        if (error)
            return refused(400, error);
        // Others may have asked in the meantime.
        const late = questions.refusal(req);
        if (late)
            return late;
        questions.count(req);
        const question = { ...prepared, request: req.request, signal: req.signal };
        const answer = await ai.answer(question);
        if (isResponse(answer))
            return { status: answer.status, headers: { "content-type": answer.headers.get("content-type") ?? "text/plain; charset=utf-8", ...NO_STORE }, body: answer.body ?? "" };
        const rest = pieces(answer);
        let first = await rest.next();
        while (!first.done && !first.value)
            first = await rest.next();
        if (first.done)
            throw new Error("the model gave no text");
        return { status: 200, headers: { "content-type": "text/plain; charset=utf-8", ...NO_STORE }, body: stream(first, rest, failed) };
    }
    catch (e) {
        failed(e);
        return refused(502, "The assistant isn't available right now.");
    }
}
/** Writes a body to a Node response, each piece as it comes. */
export async function writeBody(body, res) {
    if (typeof body === "string" || body instanceof Uint8Array)
        return void res.end(body);
    const reader = body.getReader();
    // A reader who leaves doesn't need the rest, which costs money.
    res.on?.("close", () => void reader.cancel().catch(() => { }));
    for (;;) {
        const { done, value } = await reader.read();
        if (done)
            break;
        res.write(value);
    }
    res.end();
}
