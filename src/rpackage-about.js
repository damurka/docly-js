// What a package says about itself, as the "About" pages: its authors, how to cite it, its licence, and the guides to
// contributing and getting help that many keep beside the README.
import { RCode, readPeople } from "./rpackage-code.js";
import { isPlainLicense, licenseToMarkdown } from "./rpackage-license.js";
const ROLES = {
    aut: "Author", com: "Compiler", cph: "Copyright holder", cre: "Maintainer", ctb: "Contributor", ctr: "Contractor",
    dtc: "Data contributor", fnd: "Funder", rev: "Reviewer", ths: "Thesis advisor", trl: "Translator",
};
// The licences R knows by a short name. "GPL (>= 2)" is about versions of the same one.
const LICENSES = [
    [/^AGPL\b/, "AGPL-3"], [/^LGPL(-3| \(>= 3)/, "LGPL-3"], [/^LGPL(-2\.1| \(>= 2\.1)/, "LGPL-2.1"], [/^LGPL/, "LGPL-2"],
    [/^GPL(-2| \(>= 2)/, "GPL-2"], [/^GPL/, "GPL-3"], [/^MIT\b/, "MIT"], [/^BSD_2_clause/, "BSD_2_clause"], [/^BSD_3_clause/, "BSD_3_clause"], [/^Artistic-2/, "Artistic-2.0"],
];
const OTHER_LICENSES = [
    [/^Apache License/, "https://www.apache.org/licenses/LICENSE-2.0"], [/^CC0/, "https://creativecommons.org/publicdomain/zero/1.0/"],
    [/^CC BY 4\.0/, "https://creativecommons.org/licenses/by/4.0/"], [/^CC BY-SA 4\.0/, "https://creativecommons.org/licenses/by-sa/4.0/"],
];
const text = (s) => s.replace(/[\\`*_[\]<>|$]/g, "\\$&");
const link = (label, url) => `[${text(label)}](<${url}>)`;
const web = (url) => /^https?:\/\/[^\s<>"]+$/i.test(url);
const fullName = (p) => [...p.given, p.family].filter(Boolean).join(" ");
const table = (head, rows) => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");
export function packageLinks(info) {
    const urls = (info.URL ?? "").split(/[\s,]+/).filter(web);
    const bugs = web(info.BugReports ?? "") ? info.BugReports : null;
    const source = [bugs?.replace(/(\/-)?\/issues\/?$/, ""), ...urls].find((u) => u && /^https?:\/\/(github|gitlab|codeberg)\.[a-z]+\/[^/]+\/[^/]+/i.test(u));
    const cran = info.Repository === "CRAN" || urls.some((u) => /cran\.r-project\.org/i.test(u)) ? `https://CRAN.R-project.org/package=${info.Package}` : null;
    return { repository: source ? source.replace(/\/+$/, "").replace(/\.git$/, "") : null, bugs, cran };
}
function licenseName(field) {
    return field.split("|").map((part) => {
        const name = part.replace(/\+?\s*file LICEN[CS]E/i, "").trim();
        if (!name)
            return "";
        const known = LICENSES.find(([p]) => p.test(name));
        const url = known ? `https://www.r-project.org/Licenses/${known[1]}` : OTHER_LICENSES.find(([p]) => p.test(name))?.[1];
        return url ? link(name, url) : text(name);
    }).filter(Boolean).join(" or ");
}
const MIT = (year, holder) => `Copyright (c) ${year} ${text(holder)}

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;
const fenced = (code, lang = "") => { const f = "`".repeat(Math.max(3, ...[...code.matchAll(/`+/g)].map((m) => m[0].length + 1))); return `${f}${lang}\n${code}\n${f}`; };
async function firstOf(read, names) {
    for (const name of names) {
        const found = await read(name);
        if (found?.trim())
            return [name, found.trim()];
    }
    return null;
}
const splitHeading = (md) => { const m = /^\s*#\s+(.+?)\s*#*\n/.exec(md + "\n"); return { heading: m ? m[1] : "", rest: m ? md.slice(m[0].length).trim() : md }; };
async function license(info, read) {
    const page = { path: "about/license.md", title: "License" };
    const lead = licenseName(info.License ?? "");
    const intro = lead ? `${text(info.Package)} is under the ${lead} license.\n\n` : "";
    const full = await firstOf(read, ["LICENSE.md", "LICENCE.md"]);
    if (full && isPlainLicense(full[1]))
        return { ...page, body: intro + licenseToMarkdown(full[1], text), file: full[0] };
    if (full)
        return { ...page, body: `${intro}${splitHeading(full[1]).rest}`, file: full[0] };
    const plain = await firstOf(read, ["LICENSE", "LICENCE"]);
    if (!plain)
        return null;
    // A licence of the package's own is often written in Markdown, though its file has no ".md".
    if (/^#{1,6} \S/.test(plain[1]))
        return { ...page, body: `${intro}${splitHeading(plain[1]).rest}`, file: plain[0] };
    // For CRAN, that file has only a year and a name; the rest is the licence everyone knows.
    const [year, holder] = [/^YEAR:\s*(.+)$/m, /^COPYRIGHT HOLDER:\s*(.+)$/m].map((p) => p.exec(plain[1])?.[1].trim());
    if (year && holder && /\bMIT\b/.test(info.License ?? ""))
        return { ...page, body: intro + MIT(year, holder) };
    return { ...page, body: intro + (isPlainLicense(plain[1]) ? licenseToMarkdown(plain[1], text) : fenced(plain[1])) };
}
function authors(all, extra) {
    if (!all.length && !extra)
        return null;
    const about = (p) => p.comment.map(({ name, text: t }) => {
        const id = t.replace(/^https?:\/\/(orcid|ror)\.org\//i, "");
        if (/^ORCID$/i.test(name) && /^[\d-]+[\dX]$/.test(id))
            return link("ORCID", `https://orcid.org/${id}`);
        if (/^ROR$/i.test(name) && /^\w+$/.test(id))
            return link("ROR", `https://ror.org/${id}`);
        return web(t) ? link(t.replace(/^https?:\/\//, ""), t) : text(t);
    }).join(", ");
    const notes = all.some((p) => p.comment.length);
    const rows = all.map((p) => [text(fullName(p)), p.roles.map((r) => ROLES[r] ?? text(r)).join(", ").replace(/, [A-Z]/g, (m) => m.toLowerCase()), ...(notes ? [about(p)] : [])]);
    return {
        path: "about/authors.md", title: "Authors",
        body: [all.length ? table(["Name", "Role", ...(notes ? ["More"] : [])], rows) : "", extra ? fenced(extra) : ""].filter(Boolean).join("\n\n"),
    };
}
// "Bates D": how R shortens a name in a reference.
const shortName = (p) => (p.family ? `${p.family} ${p.given.flatMap((g) => g.split(/[\s.]+/)).filter(Boolean).map((g) => g[0]).join("")}`.trim() : fullName(p));
const LATEX = { '"': "\u0308", "'": "\u0301", "`": "\u0300", "^": "\u0302", "~": "\u0303", c: "\u0327", v: "\u030c", "=": "\u0304", ".": "\u0307" };
/** BibTeX's text without its marks: "M{\"a}chler" is "Mächler". */
export const plain = (s) => s.replace(/\\(["'`^~=.]|[cv](?=[\s{]))\s*\{?\\?([A-Za-z])\}?/g, (_, mark, c) => (c + LATEX[mark]).normalize("NFC")).replace(/\\([&%$#_])/g, "$1").replace(/[{}]/g, "").replace(/--+/g, "–");
export function reference(c) {
    if (c.text)
        return text(c.text).replace(/(https?:\/\/[^\s,<>]+?)(?=[.,;)]*(?:\s|$))/g, (u) => `[${u}](<${u.replace(/\\/g, "")}>)`);
    const f = Object.fromEntries(c.fields.map(([k, v]) => [k.toLowerCase(), plain(v)]));
    const title = text(f.title ?? "").replace(/\.$/, "");
    const whole = /^(manual|book|misc|phdthesis|mastersthesis|techreport|proceedings)$/i.test(c.type);
    const volume = f.volume ? ` *${text(f.volume)}*${f.number ? `(${text(f.number)})` : ""}` : "";
    const doi = f.doi?.replace(/^https?:\/\/(dx\.)?doi\.org\//, "");
    const source = f.journal ?? f.booktitle;
    return [
        `${c.authors.map((p) => text(plain(shortName(p)))).join(", ")}${f.year ? ` (${text(f.year)})` : ""}.`,
        whole ? `*${title}*.` : `“${title}.”`,
        source && `*${text(source)}*${volume ? `,${volume}` : ""}${f.pages ? `, ${text(f.pages)}` : ""}.`,
        (f.publisher ?? f.school ?? f.institution) && `${text((f.publisher ?? f.school ?? f.institution))}.`,
        f.note && `${text(f.note).replace(/\.$/, "")}.`,
        doi && `${link(`doi:${doi}`, `https://doi.org/${doi}`)}.`,
        f.url && web(f.url) && !(doi && f.url.endsWith(doi)) && `${link(f.url, f.url)}.`,
    ].filter(Boolean).join(" ");
}
function bibtex(c) {
    const names = c.authors.map((p) => (p.family ? fullName(p) : `{${fullName(p)}}`)).join(" and ");
    const fields = [...c.fields.filter(([k]) => k === "title"), ...(names ? [["author", names]] : []), ...c.fields.filter(([k]) => k !== "title")];
    return `@${c.type}{${c.key},\n${fields.map(([k, v]) => `  ${k} = {${v}},`).join("\n")}\n}`;
}
function ownCitation(info, all, url, today) {
    const writers = all.filter((p) => p.roles.includes("aut"));
    return {
        type: "Manual", key: "", text: "", header: "",
        authors: writers.length ? writers : all.filter((p) => p.roles.includes("cre") || !p.roles.length),
        fields: [
            ["title", `${info.Package}: ${info.Title ?? ""}`], ["year", (info["Date/Publication"] ?? info.Date ?? today).slice(0, 4)],
            ["note", `R package version ${info.Version ?? ""}`], ["url", url ?? ""],
        ].filter(([, v]) => v),
    };
}
/** One line for every page: who wrote the package, under which licence, how to cite it, and its code of conduct. */
function footer(info, all, pages) {
    const to = (label, page) => (pages.some((p) => p.path === page) ? `[${label}](${page})` : label);
    const writers = all.filter((p) => p.roles.includes("aut"));
    const names = (writers.length ? writers : all.filter((p) => p.roles.includes("cre") || !p.roles.length)).map((p) => text(fullName(p)));
    const more = names.length > 4 ? names.length - 3 : 0;
    const shown = more ? [...names.slice(0, 3), `${more} others`] : names;
    const by = shown.length > 1 ? `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}` : shown[0];
    const name = licenseName(info.License ?? "");
    const own = pages.some((p) => p.path === "about/license.md");
    // Its own page rather than R's copy of the licence, which that page links to.
    const licensed = !name ? own && to("License", "about/license.md") : `${own ? to(name.replace(/\[([^\]]*)\]\(<[^>]*>\)/g, "$1"), "about/license.md") : name} license`;
    const page = (label, path) => pages.some((p) => p.path === path) && to(label, path);
    return [by && `By ${to(by, "about/authors.md")}`, licensed, page("Cite this package", "about/citation.md"), page("Code of conduct", "about/code-of-conduct.md")].filter(Boolean).join(" · ");
}
/** The pages, and the links to the package's other places. */
export async function aboutPages(info, read, warn, today = new Date().toISOString().slice(0, 10)) {
    const links = packageLinks(info);
    const all = info["Authors@R"] ? new RCode(info, today).people(info["Authors@R"]) : readPeople(info.Author ?? "");
    if (info["Authors@R"] && !all.length)
        warn("DESCRIPTION: the authors in Authors@R couldn't be read.");
    const code = await read("inst/CITATION");
    const cited = new RCode(info, today);
    if (code !== null)
        cited.run(code);
    const own = ownCitation(info, all, (info.URL ?? "").split(/[\s,]+/).find(web) ?? links.cran ?? links.repository ?? undefined, today);
    // Many take these from DESCRIPTION, in ways only R can follow.
    for (const c of cited.citations)
        if (c.fields.some(([k, v]) => k === "title" && (/^manual$/i.test(c.type) || plain(v).startsWith(`${info.Package}:`)))) {
            if (!c.authors.length)
                c.authors = own.authors;
            if (!c.fields.some(([k]) => k === "year"))
                c.fields.push(["year", own.fields.find(([k]) => k === "year")[1]]);
        }
    for (const c of cited.citations)
        c.fields = c.fields.map(([k, v]) => [k, k === "year" ? v.replace(/^(\d{4})-\d\d-\d\d.*$/, "$1") : v]);
    const complete = cited.citations.filter((c) => c.text || (c.authors.length && c.fields.some(([k]) => k === "title")));
    const lost = cited.citations.length - complete.length;
    if (lost && complete.length)
        warn(`inst/CITATION: ${lost === 1 ? "one citation" : `${lost} citations`} couldn't be read without R, so the Citation page leaves ${lost === 1 ? "it" : "them"} out.`);
    if (code !== null && !cited.auto && !complete.length)
        warn("inst/CITATION couldn't be read without R, so the Citation page has the citation R makes from DESCRIPTION.");
    if (!complete.length || cited.auto)
        complete.unshift(own);
    const pages = [];
    const people = authors(all, (await read("inst/AUTHORS"))?.trim() || null);
    if (people)
        pages.push(people);
    if (all.length || code !== null)
        pages.push({
            path: "about/citation.md", title: "Citation", description: `How to cite ${info.Package} in your work.`,
            body: complete.map((c) => [c.header && text(c.header), reference(c), fenced(bibtex(c), "bibtex")].filter(Boolean).join("\n\n")).join("\n\n")
                + `\n\nIn R, get it with:\n\n${fenced(`citation("${info.Package}")`, "r")}`,
        });
    const licensed = await license(info, read);
    if (licensed)
        pages.push(licensed);
    for (const [name, title] of [["CONTRIBUTING", "Contributing"], ["CODE_OF_CONDUCT", "Code of conduct"], ["SUPPORT", "Getting help"], ["SECURITY", "Security"]]) {
        const found = await firstOf(read, [`${name}.md`, `.github/${name}.md`]);
        if (!found)
            continue;
        const { heading, rest } = splitHeading(found[1]);
        // A heading with a link or code in it wouldn't do as a title.
        pages.push({ path: `about/${title.toLowerCase().replace(/ /g, "-")}.md`, title: /^[^[\]`<*]+$/.test(heading) ? heading : title, label: title, body: rest, file: found[0] });
    }
    const maintainer = all.find((p) => p.roles.includes("cre"));
    const needs = /(?:^|,)\s*R \(>=?\s*([\d.]+)\)/.exec(info.Depends ?? "")?.[1];
    const facts = [
        ["Version", text(info.Version ?? "")], ["License", licenseName(info.License ?? "")], ["Needs", needs ? `R ${needs} or later` : ""], ["Maintainer", maintainer ? text(fullName(maintainer)) : ""],
    ].filter(([, v]) => v);
    const places = [
        links.repository && link("Source code", links.repository), links.bugs && link("Report a problem", links.bugs), links.cran && link("View on CRAN", links.cran),
    ].filter(Boolean);
    const line = footer(info, all, pages);
    if (!facts.length && !places.length && !pages.length)
        return { pages, links, footer: line };
    pages.unshift({
        path: "about/index.md", title: "About", label: "Overview",
        body: [
            text(info.Description ?? "").replace(/\\<(https?:[^\\\s]+)\\>/g, "<$1>"),
            facts.length ? table(["", ""], facts.map(([k, v]) => [`**${k}**`, v])) : "",
            places.length ? `## Links\n\n${places.map((p) => `- ${p}`).join("\n")}` : "",
            pages.length ? `## Pages\n\n${pages.map((p) => `- [${p.label ?? p.title}](./${p.path.slice("about/".length)})`).join("\n")}` : "",
        ].filter(Boolean).join("\n\n"),
    });
    return { pages, links, footer: line };
}
