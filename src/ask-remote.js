/** Answers readers' questions about docs that another app serves. */
import { answerQuestion, Questions } from "./ask.js";
import { report } from "./docs-handler.js";
import { checkAskAi } from "./limits.js";
import { RemoteCorpus } from "./remote.js";
/** Null for anything but a full address. */
function addressOf(url) {
    try {
        return /^https?:\/\//i.test(url) ? new URL(url) : null;
    }
    catch {
        return null;
    }
}
export class AskHandler {
    options;
    docs;
    questions;
    /** The sites whose pages may ask. */
    origins;
    constructor(url, options) {
        this.options = options;
        this.docs = new RemoteCorpus(url, options, report);
        checkAskAi(options);
        this.questions = new Questions(options);
        this.origins = new Set([url, ...(options.origins ?? [])].map((o) => {
            const at = addressOf(o);
            if (!at)
                throw new Error(`docly: origins must be full addresses, such as "https://acme.dev", not "${o}".`);
            return at.origin;
        }));
    }
    async handle(req) {
        const origin = req.header("origin");
        const allowed = !!origin && this.origins.has(origin);
        const shared = { vary: "Origin", ...(allowed ? { "access-control-allow-origin": origin } : {}) };
        // A browser asks first whether a page of another site may send a question.
        if (req.method === "OPTIONS")
            return { status: 204, headers: { ...shared, ...(allowed ? { "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type", "access-control-max-age": "3600" } : {}) }, body: "" };
        const answer = await answerQuestion({ title: this.options.title, allowed }, this.options, this.questions, () => this.docs.get(), req, report);
        return { ...answer, headers: { ...answer.headers, ...shared } };
    }
}
