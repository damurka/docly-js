/**
 * Sends a reader's request on to the API (tryItProxy), for an API that browsers can't call from the docs (CORS).
 *
 * What comes in and what goes out have the same form: a line of JSON, then the body as it is. So neither the docs'
 * own cookies nor the API's headers get mixed up with the other's.
 */
import { DoclyCore } from "../dist/core.js";
import { isLocalHost } from "./hosts.js";
import { isFullAddress } from "./loader.js";
import { isDevelopment } from "./options.js";
const MOST = 10 * 1024 * 1024;
const SECONDS = 30;
const TYPE = "application/octet-stream";
/** Headers about the connection itself, and those that say who is asking, which an API may trust. */
const NOT_SENT = /^(host|connection|keep-alive|transfer-encoding|te|trailer|upgrade|expect|content-length|forwarded|via|x-real-ip|(proxy|sec|x-forwarded)-.*)$/i;
const NOT_SHOWN = /^(set-cookie2?|connection|keep-alive|transfer-encoding|content-encoding|content-length)$/i;
/** An answer in pieces, as AI models give it. It is sent on as it comes. */
const LIVE = /^\s*(text\/event-stream|application\/(x-ndjson|ndjson|jsonl|json-seq))\b/i;
const METHODS = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];
function framed(status, head, body = new Uint8Array()) {
    const line = new TextEncoder().encode(JSON.stringify(head) + "\n");
    const all = new Uint8Array(line.length + body.length);
    all.set(line);
    all.set(body, line.length);
    return { status, headers: { "content-type": TYPE, "cache-control": "no-store" }, body: all };
}
const refused = (status, error) => framed(status, { error });
/** The same, with a body that is still coming. It ends after `MOST` bytes, or when the reader leaves. */
function framedLive(head, from) {
    const reader = from.getReader();
    let sent = 0;
    const body = new ReadableStream({
        start(to) { to.enqueue(new TextEncoder().encode(JSON.stringify(head) + "\n")); },
        async pull(to) {
            const { done, value } = await reader.read().catch(() => ({ done: true, value: undefined }));
            if (done || (sent += value.length) > MOST) {
                to.close();
                await reader.cancel().catch(() => { });
            }
            else
                to.enqueue(value);
        },
        cancel: (why) => reader.cancel(why),
    });
    return { status: 200, headers: { "content-type": TYPE, "cache-control": "no-store", "x-accel-buffering": "no" }, body };
}
/** All of a stream; null when it's too large. */
export async function readAll(stream, most = MOST) {
    const parts = [];
    let size = 0;
    for await (const part of (stream ?? [])) {
        size += part.length;
        if (size > most)
            return null;
        parts.push(part);
    }
    const all = new Uint8Array(size);
    let at = 0;
    for (const part of parts) {
        all.set(part, at);
        at += part.length;
    }
    return all;
}
function parse(body) {
    const end = body.indexOf(10);
    try {
        const asked = JSON.parse(new TextDecoder().decode(body.subarray(0, end)));
        if (end < 0 || typeof asked.url !== "string" || !METHODS.includes(asked.method))
            return null;
        const headers = {};
        for (const [name, value] of Object.entries(asked.headers ?? {})) {
            if (!/^[\w!#$%&'*+.^`|~-]+$/.test(name) || typeof value !== "string" || /[\r\n\0]/.test(value))
                return null;
            if (!NOT_SENT.test(name))
                headers[name] = value;
        }
        return { asked: { ...asked, headers }, rest: body.slice(end + 1) };
    }
    catch {
        return null;
    }
}
/** Null when it isn't an address. */
function parsed(address, from) {
    try {
        return new URL(address, from);
    }
    catch {
        return null;
    }
}
/** This computer, or the address at which cloud providers give a server its keys. */
const isPrivate = (url) => isLocalHost(url) || /^(0\.0\.0\.0|169\.254\..*|\[(::|fe80:.*|::ffff:(7f|a9fe).*|fd00:ec2:.*)\])$/i.test(url.hostname);
function isAllowed(url, base, tokens) {
    if (!/^https?:$/.test(url.protocol) || url.username || url.password)
        return false;
    if (tokens.some((t) => parsed(t)?.href === url.href))
        return true;
    const root = base === null ? null : parsed(base);
    if (!root || /(^|\/|%2f|%5c)(\.|%2e){2}(\/|%2f|%5c|$)/i.test(url.pathname))
        return false;
    const folder = root.pathname.replace(/\/$/, "");
    return url.origin === root.origin && (url.pathname === folder || url.pathname.startsWith(folder + "/"));
}
/**
 * The document says where requests may go. One that comes from the host that was asked for could be anybody's, as a
 * request can name any host.
 */
const isTrusted = (site, { spec }) => typeof spec !== "string" || isFullAddress(spec) || !!site.allowedHosts || isDevelopment();
export async function proxy(site, doc, spec, req) {
    // A page of another site can't send this type without asking first, and gets no answer to that.
    if ((req.header("content-type") ?? "").split(";")[0].trim().toLowerCase() !== TYPE)
        return refused(415, "The request has the wrong type");
    if (!["same-origin", null].includes(req.header("sec-fetch-site")))
        return refused(403, "Only pages of these docs can send requests");
    if (!isTrusted(site, doc))
        return refused(403, "To send requests, the docs need allowedHosts to name their own host");
    const body = await req.body?.();
    if (!body)
        return refused(413, "The request is larger than 10 MB");
    const parts = parse(body);
    if (!parts)
        return refused(400, "The request isn't complete");
    const { asked, rest } = parts;
    const { base, tokens } = DoclyCore.proxyAddresses(DoclyCore.proxyRules({ cfg: { serverUrl: site.serverUrl }, spec }), asked);
    const first = parsed(asked.url);
    // Some apps write the host that was asked for in the document. Browsers reach that one without help.
    const isOwnHost = (url) => url.host === new URL(req.origin).host;
    if (!first || !isAllowed(first, base, tokens) || isOwnHost(first))
        return refused(403, `This address isn't one of the servers of "${doc.name}"`);
    if (isPrivate(first) && !isDevelopment())
        return refused(403, `The docs reach ${first.hostname} only in development. Set NODE_ENV to "development"`);
    const reading = asked.method === "GET" || asked.method === "HEAD";
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(new DOMException("", "TimeoutError")), SECONDS * 1000);
    req.signal?.addEventListener("abort", () => stop.abort());
    let url = first;
    try {
        for (let hop = 0;; hop++) {
            const res = await fetch(url, { method: asked.method, headers: asked.headers, body: reading || !rest.length ? undefined : rest, redirect: "manual", signal: stop.signal });
            // A redirect within the API is followed. The reader sees any other as it is.
            const location = reading && hop < 5 && res.status >= 300 && res.status < 400 && res.headers.get("location");
            const next = location ? parsed(location, url) : null;
            if (next && isAllowed(next, base, []) && !isOwnHost(next)) {
                await res.body?.cancel();
                url = next;
                continue;
            }
            const head = { status: res.status, statusText: res.statusText, headers: Object.fromEntries([...res.headers].filter(([name]) => !NOT_SHOWN.test(name))) };
            if (res.body && LIVE.test(res.headers.get("content-type") ?? ""))
                return framedLive(head, res.body);
            const answer = await readAll(res.body);
            if (!answer)
                return refused(502, "The answer is larger than 10 MB");
            return framed(200, head, answer);
        }
    }
    catch (e) {
        return e.name === "TimeoutError" ? refused(504, `No answer within ${SECONDS} seconds`) : refused(502, `Can't reach ${url.host}`);
    }
    finally {
        // An answer in pieces can take as long as it likes; its first line came in time.
        clearTimeout(timer);
    }
}
