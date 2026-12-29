import { _readAll, _report, _resolvedOnce, handle } from "./index.js";
export function docly(options = {}) {
    const byBase = new Map();
    return async function doclyMiddleware(req, res, next) {
        try {
            await answer(req, res, next);
        }
        catch (err) {
            // Nothing may escape: an error in a promise that no one waits for stops the whole server.
            if (next)
                return next(err);
            _report("couldn't answer a request", err);
            if (!res.headersSent)
                res.writeHead(500);
            res.end("Something went wrong.");
        }
    };
    async function answer(req, res, next) {
        const base = options.basePath ?? req.baseUrl ?? "/docs";
        let resolved = byBase.get(base);
        if (!resolved)
            byBase.set(base, (resolved = _resolvedOnce({ ...options, basePath: base })));
        const target = req.originalUrl ?? req.url ?? "/";
        let url;
        try {
            url = new URL(target.startsWith("/") ? `http://localhost${target}` : target); // "//" is a path here, not a host
        }
        catch {
            if (next)
                return next();
            res.writeHead(400);
            res.end("Bad request");
            return;
        }
        const proto = req.protocol || (req.socket?.encrypted ? "https" : "http");
        const origin = `${proto}://${req.headers.host || "localhost"}`;
        const header = (name) => {
            const v = req.headers[name.toLowerCase()];
            return Array.isArray(v) ? v.join(", ") : v ?? null;
        };
        // Another middleware may have read it already, as bytes.
        const body = async () => (req.body instanceof Uint8Array ? req.body : _readAll(req));
        const r = await handle(resolved, { pathname: url.pathname, searchParams: url.searchParams, header, origin, request: req, method: req.method, body });
        if (!r || (r.status === 404 && next)) {
            if (next)
                return next();
            res.writeHead(404);
            res.end("Not found");
            return;
        }
        res.writeHead(r.status, r.headers);
        res.end(r.status === 304 || r.status === 204 ? undefined : r.body);
    }
}
export default docly;
