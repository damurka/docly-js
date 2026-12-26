/* The groups of an R package's help pages and articles, as _docly.yml and _pkgdown.yml write them. */
const collapse = (s) => s.replace(/\s+/g, " ").trim();
/** The sections of `reference` or `articles`. One without its own title continues the section above (a subtitle). */
export function sections(list) {
    const out = [];
    for (const s of Array.isArray(list) ? list : []) {
        if (!s || typeof s !== "object")
            continue;
        const contents = (Array.isArray(s.contents) ? s.contents : s.contents ? [s.contents] : []).map(String);
        if (s.title || !out.length)
            out.push({ title: collapse(String(s.title ?? "")), desc: collapse(String(s.desc ?? "")), contents });
        else
            out[out.length - 1].contents.push(...contents);
    }
    return out;
}
// What a line of `contents` picks: a name, or a pkgdown helper such as starts_with("plot_").
function selector(entry, warn) {
    const m = /^(\w+)\((.*)\)$/s.exec(entry.trim());
    if (!m) {
        const name = entry.trim().replace(/^[`"']|[`"']$/g, "");
        return (names) => names.includes(name);
    }
    const values = [...m[2].matchAll(/"([^"]*)"|'([^']*)'/g)].map((v) => v[1] ?? v[2]);
    const any = (test) => (names) => names.some((n) => values.some((v) => test(n, v)));
    switch (m[1]) {
        case "starts_with": return any((n, v) => n.startsWith(v));
        case "ends_with": return any((n, v) => n.endsWith(v));
        case "contains": return any((n, v) => n.includes(v));
        case "matches": return any((n, v) => { try {
            return new RegExp(v).test(n);
        }
        catch {
            return false;
        } });
        case "everything": return () => true;
        case "has_keyword": return (_, t) => values.some((v) => t?.keywords.includes(v));
        case "has_concept": return (_, t) => values.some((v) => t?.concepts.includes(v));
    }
    warn(`"${entry}" isn't supported, so the pages it picks are listed under "Other".`);
    return () => false;
}
/** Picks a section's pages in order. "-name" removes one; as the first entry it starts from everything, as pkgdown does. */
export function pick(contents, pool, names, topic, kind, warn) {
    let out = contents[0]?.trim().startsWith("-") ? [...pool] : [];
    for (const entry of contents) {
        const drop = entry.trim().startsWith("-");
        const test = selector(drop ? entry.trim().slice(1) : entry, warn);
        const hits = pool.filter((x) => test(names(x), topic(x)));
        if (!hits.length && !entry.includes("("))
            warn(`there is no ${kind} called "${entry.trim().replace(/^-\s*/, "")}".`);
        out = drop ? out.filter((x) => !hits.includes(x)) : [...out, ...hits.filter((x) => !out.includes(x))];
    }
    return out;
}
