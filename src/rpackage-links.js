// Addresses outside the site: the package's files, its issues and people, and other packages' help pages.
import { outsideLinks } from "./rpackage-output.js";
const BASE_PACKAGES = ["base", "compiler", "datasets", "graphics", "grDevices", "grid", "methods", "parallel", "splines", "stats", "stats4", "tcltk", "tools", "utils"];
// CRAN has all the help of a package on one page, with an anchor for each name. R's own packages aren't there, but have
// a page for each name on R's search site.
const CRAN = "https://cran.r-project.org/web/packages/{package}/refman/{package}.html";
const R = "https://search.r-project.org/R/refmans/{package}";
/** A topic's help in another package. A name with other signs in it, such as "%>%", opens the package's own page. */
export function helpPage(pkg, topic, isFile = false) {
    const known = /^[\w.-]+$/.test(topic);
    const address = BASE_PACKAGES.includes(pkg)
        ? `${R}/${known ? `${isFile ? "html" : "help"}/${topic}` : "html/00Index"}.html`
        : `${CRAN}${known ? `#${isFile ? "rdfile" : "topic"}+${topic}` : ""}`;
    return address.replaceAll("{package}", encodeURIComponent(pkg));
}
/** Where functions of other packages are documented, for links inside code. */
export const packageHelp = (own) => ({
    [`${own}::`]: "",
    "::": `${CRAN}#topic+{topic}`,
    ...Object.fromEntries(BASE_PACKAGES.map((p) => [`${p}::`, `${R}/help/{topic}.html`])),
});
function repositoryOf(links) {
    const m = /^(https?:\/\/(github|gitlab|codeberg)\.[a-z]+\/[^/]+\/[^/]+)(?:\/(?:-\/)?(?:tree|src\/branch)\/[^/]+\/(.+))?$/i.exec(links.repository ?? "");
    return m && { address: m[1], host: m[2].toLowerCase(), folder: m[3] ?? "" };
}
/** Gives a file's address where the package's code is, or null. `at` is an address of your own; `folder` is where the
 * package is in its repository. */
export function sourceLinker(links, at, folder) {
    const join = (...parts) => parts.join("/").split("/").filter((p) => p && p !== ".").map(encodeURIComponent).join("/");
    if (typeof at === "string")
        return (file) => (at.includes("{path}") ? at.replace("{path}", () => join(file)) : at.replace(/\/?$/, "/") + join(file));
    const repository = repositoryOf(links);
    if (at === false || !repository)
        return () => null;
    const branch = { github: "blob/HEAD", gitlab: "-/blob/HEAD", codeberg: "src/branch/HEAD" }[repository.host];
    return (file) => `${repository.address}/${branch}/${join(repository.folder || folder, file)}`;
}
/** Links "#12", "acme/tools#12" and "@someone" to where the package's issues are. */
export function linkMentions(text, links) {
    const bugs = /^(https?:\/\/(?:github|gitlab|codeberg)\.[a-z]+\/[^/]+\/[^/]+?)(?:\/-)?\/issues\/?$/i.exec(links.bugs ?? "")?.[1];
    const repository = repositoryOf({ ...links, repository: bugs ?? links.repository });
    if (!repository)
        return text;
    const { address, host } = repository;
    const site = new URL(address).origin;
    const issue = (at, n) => `${at}/${host === "gitlab" ? "-/" : ""}issues/${n}`;
    return outsideLinks(text, (t) => t.split(/(`+[^`]*`+|<[^>\s]*>)/).map((part, k) => (k % 2 ? part : part
        .replace(/(?<=^|[\s(,;])([A-Za-z\d][\w.-]*\/[\w.-]+)#(\d+)\b/gm, (all, name, n) => `[${all.replace(/_/g, "\\_")}](${issue(`${site}/${name}`, n)})`)
        .replace(/(?<=^|[\s(,;])#(\d+)\b/gm, (all, n) => `[${all}](${issue(address, n)})`)
        .replace(/(?<=^|[\s(,;])@([A-Za-z\d](?:-?[A-Za-z\d]){0,38})(?![\w/@-]|\.\w|\()/gm, (all, name) => `[${all}](${site}/${name})`))).join(""));
}
/** Puts the day CRAN had each version under its heading. `released` is "1.0.0=2026-01-31,1.1.0=…". */
export function releaseDates(text, released) {
    const days = new Map(released.split(",").map((r) => r.split("=")).filter(([, day]) => /^\d{4}-\d\d-\d\d$/.test(day ?? "")));
    if (!days.size)
        return text;
    return text.replace(/^#{1,3}[ \t]+[^\n]*?\bv?(\d+(?:[.-]\d+)+)\b[^\n]*$/gm, (heading, version) => (days.has(version) && !/\d{4}-\d\d-\d\d/.test(heading) ? `${heading}\n\nCRAN release: ${days.get(version)}` : heading));
}
