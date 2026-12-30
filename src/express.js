import { _AskHandler, _readAll, _report, _resolvedOnce, _settingsOf, _writeBody, handle } from "./index.js";
/** `settings` can also name a settings file, `"_docly.yml"`; what `more` has then wins over it. */
export function docly(settings = {}, more) {
    const options = _settingsOf(settings, more);
    const byBase = new Map();
    return function doclyMiddleware(req, res, next) {
        return safely(() => answer(req, res, next), res, next);
    };
    async function answer(req, res, next) {
        const base = options.basePath ?? req.baseUrl ?? "/docs";
        let resolved = byBase.get(base);
        if (!resolved)
            byBase.set(base, (resolved = _resolvedOnce({ ...options, basePath: base })));
        const asked = read(req, res);
        if (!asked) {
            if (next)
                return next();
            res.writeHead(400);
            res.end("Bad request");
            return;
        }
        const r = await handle(resolved, asked);
        if (!r || (r.status === 404 && next)) {
            if (next)
                return next();
            res.writeHead(404);
            res.end("Not found");
            return;
        }
        await send(r, res);
    }
}
/** Answers readers' questions about docs that another app serves. `corpusUrl` is the full address of their `ai/corpus.json`. */
export function doclyAsk(corpusUrl, options) {
    const docs = new _AskHandler(corpusUrl, options);
    return (req, res, next) => safely(async () => {
        const asked = read(req, res);
        if (asked)
            return send(await docs.handle(asked), res);
        res.writeHead(400);
        res.end("Bad request");
    }, res, next);
}
/** Nothing may escape: an error in a promise that no one waits for stops the whole server. */
async function safely(work, res, next) {
    try {
        await work();
    }
    catch (err) {
        if (next)
            return next(err);
        _report("couldn't answer a request", err);
        if (!res.headersSent)
            res.writeHead(500);
        res.end("Something went wrong.");
    }
}
/** Null for an address that isn't one. */
function read(req, res) {
    const target = req.originalUrl ?? req.url ?? "/";
    const full = target.startsWith("/") ? `http://localhost${target}` : target; // "//" is a path here, not a host
    let url;
    try {
        url = new URL(full);
    }
    catch {
        return null;
    }
    const proto = req.protocol || (req.socket?.encrypted ? "https" : "http");
    const header = (name) => {
        const v = req.headers[name.toLowerCase()];
        return Array.isArray(v) ? v.join(", ") : v ?? null;
    };
    // Another middleware may have read it already, as bytes.
    const body = async () => {
        const sent = req.body;
        if (sent instanceof Uint8Array)
            return sent;
        // express.json() leaves an object, and nothing to read.
        return req._body && sent && typeof sent === "object" ? new TextEncoder().encode(JSON.stringify(sent)) : _readAll(req);
    };
    const left = new AbortController();
    res.on?.("close", () => left.abort());
    return {
        pathname: url.pathname, searchParams: url.searchParams, header, origin: `${proto}://${req.headers.host || "localhost"}`,
        request: req, method: req.method, body, address: () => req.ip ?? req.socket?.remoteAddress, signal: left.signal,
    };
}
async function send(r, res) {
    res.writeHead(r.status, r.headers);
    if (r.status === 304 || r.status === 204)
        return void res.end();
    await _writeBody(r.body, res);
}
export default docly;
