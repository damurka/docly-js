const PUBLIC_TYPES = {
    png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif",
    svg: "image/svg+xml", webp: "image/webp", avif: "image/avif",
    ico: "image/x-icon", pdf: "application/pdf", mp4: "video/mp4", webm: "video/webm",
    woff: "font/woff", woff2: "font/woff2", css: "text/css; charset=utf-8",
    js: "text/javascript; charset=utf-8", json: "application/json; charset=utf-8",
    txt: "text/plain; charset=utf-8", xml: "application/xml; charset=utf-8", zip: "application/zip",
};
/** A file or folder whose name starts with ".", such as .env or .git. They are never served, except .well-known. */
export const isHidden = (path) => /(^|[\\/])\.(?!well-known([\\/]|$))/.test(path);
/**
 * Whether each part is the real name of a file or folder. Windows also finds ".env.txt" as "ENV~1.TXT", which would
 * be a way around isHidden.
 */
async function hasRealNames(root, parts) {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    for (const [i, part] of parts.entries()) {
        if (!part.includes("~"))
            continue;
        const names = await fs.readdir(path.join(root, ...parts.slice(0, i)));
        if (!names.some((name) => name.toLowerCase() === part.toLowerCase()))
            return false;
    }
    return true;
}
export async function readPublicFile(dir, requestPath) {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const root = path.resolve(dir);
    let rel;
    try {
        rel = decodeURIComponent(requestPath);
    }
    catch {
        return null;
    }
    if (isHidden(rel))
        return null;
    const full = path.resolve(root, "." + rel);
    if (full !== root && !full.startsWith(root + path.sep))
        return null;
    try {
        const stat = await fs.stat(full);
        if (!stat.isFile() || !(await hasRealNames(root, path.relative(root, full).split(path.sep))))
            return null;
        return {
            body: await fs.readFile(full),
            type: PUBLIC_TYPES[path.extname(full).slice(1).toLowerCase()] || "application/octet-stream",
        };
    }
    catch {
        return null;
    }
}
/** `skip` is a folder in it that has other files. */
export async function readGuides(dir, skip) {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const out = [];
    async function walk(abs, rel) {
        for (const e of await fs.readdir(abs, { withFileTypes: true })) {
            if (e.name.startsWith(".") || e.name === "node_modules")
                continue;
            const full = path.join(abs, e.name);
            const r = rel ? `${rel}/${e.name}` : e.name;
            if (e.isDirectory()) {
                if (r !== skip)
                    await walk(full, r);
            }
            else if (/\.mdx?$/i.test(e.name))
                out.push({ path: r, source: await fs.readFile(full, "utf8") });
        }
    }
    await walk(path.resolve(dir), "");
    return out.sort((a, b) => a.path.localeCompare(b.path));
}
