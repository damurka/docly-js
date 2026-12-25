import { _report, _resolvedOnce, handle } from "./index.js";
export function docly(options = {}) {
    const byBase = new Map();
    return function doclyMiddleware(req, res, next) {
        const base = options.basePath ?? req.baseUrl ?? "/docs";
        let resolved = byBase.get(base);
        if (!resolved)
            byBase.set(base, (resolved = _resolvedOnce({ ...options, basePath: base })));
        const url = new URL(req.originalUrl ?? req.url ?? "/", "http://localhost");
        const proto = req.protocol || (req.socket?.encrypted ? "https" : "http");
        const origin = `${proto}://${req.headers.host || "localhost"}`;
        const header = (name) => {
            const v = req.headers[name.toLowerCase()];
            return Array.isArray(v) ? v.join(", ") : v ?? null;
        };
        handle(resolved, { pathname: url.pathname, searchParams: url.searchParams, header, origin, request: req }).then((r) => {
            if (!r || (r.status === 404 && next))
                return next ? next() : (res.writeHead(404), res.end("Not found"));
            res.writeHead(r.status, r.headers);
            res.end(r.status === 304 || r.status === 204 ? undefined : r.body);
        }, (err) => {
            if (next)
                return next(err);
            _report("couldn't answer a request", err);
            res.writeHead(500);
            res.end("Something went wrong.");
        });
    };
}
export default docly;
