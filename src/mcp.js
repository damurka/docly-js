/** The docs' address for AI tools, `/mcp`: they can search the docs and read a page. */
import { DoclyCore } from "../dist/core.js";
import { NO_STORE } from "./sent.js";
/** A search is a few words. */
const MOST = 64 * 1024;
const say = (status, body, headers = {}) => ({ status, headers: { ...(body ? { "content-type": "application/json; charset=utf-8" } : {}), ...NO_STORE, ...headers }, body });
const refused = (status, message, headers) => say(status, JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32600, message } }), headers);
const hostOf = (address) => {
    try {
        return new URL(address ?? "").host.toLowerCase();
    }
    catch {
        return null;
    }
};
/** Whether the request is for this address, and not for a page that has the same one. */
export const isForMcp = (req) => ["POST", "DELETE"].includes(req.method ?? "") || (req.method === "GET" && !!req.header("accept")?.includes("text/event-stream"));
export async function answerMcp(site, corpus, req, report) {
    // Older tools ask for a stream of news, or end a session. There is neither.
    if (req.method !== "POST")
        return refused(405, "Send a message with POST", { allow: "POST" });
    // A browser says which site's page is asking. AI tools aren't pages.
    const from = req.header("origin");
    if (from && ![hostOf(req.origin), hostOf(site.siteUrl)].includes(hostOf(from) ?? ""))
        return refused(403, "Pages of other sites can't ask here");
    if ((req.header("content-type") ?? "").split(";")[0].trim().toLowerCase() !== "application/json")
        return refused(415, "Send the message as application/json");
    const body = await req.body?.();
    if (!body || body.length > MOST)
        return refused(413, "The message is too long");
    const message = new TextDecoder().decode(body);
    const context = {
        title: site.title, origin: req.origin,
        headers: { version: req.header("mcp-protocol-version"), method: req.header("mcp-method"), name: req.header("mcp-name") },
    };
    let answer = DoclyCore.answerMcp(message, context);
    if (answer.needsPages) {
        try {
            answer = DoclyCore.answerMcp(message, context, await corpus());
        }
        catch (e) {
            report("couldn't search the docs for an AI tool", e);
            answer = DoclyCore.answerMcp(message, { ...context, problem: "The docs can't be searched right now. Try again later." });
        }
    }
    return say(answer.status, answer.body);
}
