// Citations in a vignette, "[@smith2020]", from its BibTeX files: the name and year in the text, and a list at the end.
import { DoclyCore } from "../dist/core.js";
import { plain, reference } from "./rpackage-about.js";
import { outsideCode } from "./rpackage-output.js";
const MONTHS = Object.fromEntries("January February March April May June July August September October November December".split(" ").map((m) => [m.slice(0, 3).toLowerCase(), m]));
/** The parts of a text that a word parts, but not inside braces. */
function split(text, by) {
    const out = [];
    let depth = 0;
    let from = 0;
    const sign = new RegExp(`[{}]|${by.source}`, "gi");
    for (let m = sign.exec(text); m; m = sign.exec(text)) {
        if (m[0] === "{")
            depth++;
        else if (m[0] === "}")
            depth--;
        else if (!depth) {
            out.push(text.slice(from, m.index));
            from = m.index + m[0].length;
        }
    }
    return [...out, text.slice(from)].map((s) => s.trim()).filter(Boolean);
}
function person(text) {
    const at = (given, family) => ({ given: given ? [given] : [], family, roles: [], comment: [] });
    const name = plain(text);
    if (/^\{[^{}]*\}$/.test(text))
        return at("", name); // an organisation
    const parts = split(text, /,/).map(plain);
    if (parts.length > 1)
        return at(parts[parts.length - 1], parts[0]); // "Smith, Jane", "Smith, Jr., Jane"
    // "Ludwig van Beethoven": the family name starts at the first small letter.
    const words = name.split(/\s+/);
    const small = words.findIndex((w, n) => n > 0 && n < words.length - 1 && /^\p{Ll}/u.test(w));
    const cut = small > 0 ? small : words.length - 1;
    return at(words.slice(0, cut).join(" "), words.slice(cut).join(" "));
}
/** Reads BibTeX. What isn't an entry, or is broken, is skipped. */
export function readBibtex(text) {
    const out = new Map();
    const names = new Map(Object.entries(MONTHS));
    let at = 0;
    const space = () => { while (/\s/.test(text[at] ?? ""))
        at++; };
    const word = () => { space(); const m = /[^\s{}(),="#]*/y; m.lastIndex = at; const w = m.exec(text)[0]; at += w.length; space(); return w; };
    const group = () => {
        const from = ++at;
        for (let depth = 1; at < text.length; at++) {
            if (text[at] === "\\") {
                at++;
                continue;
            }
            if (text[at] === "{")
                depth++;
            else if (text[at] === "}" && !--depth)
                return text.slice(from, at++);
        }
        return text.slice(from);
    };
    const quoted = () => {
        const from = ++at;
        for (let depth = 0; at < text.length; at++) {
            if (text[at] === "\\") {
                at++;
                continue;
            }
            if (text[at] === "{")
                depth++;
            else if (text[at] === "}")
                depth--;
            else if (text[at] === '"' && !depth)
                return text.slice(from, at++);
        }
        return text.slice(from);
    };
    const value = () => {
        let v = "";
        for (;;) {
            space();
            if (text[at] === "{")
                v += group();
            else if (text[at] === '"')
                v += quoted();
            else {
                const w = word();
                v += names.get(w.toLowerCase()) ?? w;
            }
            space();
            if (text[at] !== "#")
                return v.replace(/\s+/g, " ").trim();
            at++;
        }
    };
    for (at = text.indexOf("@"); at >= 0 && at < text.length; at = text.indexOf("@", at)) {
        at++;
        const type = word().toLowerCase();
        if (!type || (text[at] !== "{" && text[at] !== "("))
            continue;
        if (type === "comment" || type === "preamble") {
            if (text[at] === "{")
                group();
            continue;
        }
        at++;
        const key = type === "string" ? "" : word();
        const fields = [];
        for (;;) {
            space();
            while (text[at] === ",") {
                at++;
                space();
            }
            const name = word().toLowerCase();
            if (!name || text[at] !== "=")
                break;
            at++;
            fields.push([name, value()]);
        }
        if (text[at] === "}" || text[at] === ")")
            at++;
        if (type === "string") {
            for (const [name, v] of fields)
                names.set(name, v);
            continue;
        }
        if (!key || out.has(key))
            continue;
        const has = (name) => fields.find(([k]) => k === name)?.[1];
        const add = (name, v) => { if (v && !has(name))
            fields.push([name, v]); };
        add("year", has("date")?.slice(0, 4)); // BibLaTeX's names
        add("journal", has("journaltitle"));
        out.set(key, { type, key, fields, authors: split(has("author") ?? has("editor") ?? "", /\s+and\s+/).map(person), text: "", header: "" });
    }
    return out;
}
const KEY = "[\\p{L}\\p{N}_](?:[\\p{L}\\p{N}_]|[:.#$%&+?<>~/-](?=[\\p{L}\\p{N}_]))*";
const GROUP = new RegExp(`\\[([^\\[\\]]*(?<![\\p{L}\\p{N}_])@\\{?${KEY}[^\\[\\]]*)\\](?![(\\[:])`, "gu");
const PART = new RegExp(`^([\\s\\S]*?)(-)?@\\{?(${KEY})\\}?([\\s\\S]*)$`, "u");
const NARRATIVE = new RegExp(`(?<![\\p{L}\\p{N}_@/\\\\.-])@(${KEY})(?:\\s*\\[([^\\]@]+)\\](?!\\())?`, "gu");
const EMPTY_LAST = /(?:^|\n)#{1,6}[ \t]+([^\n]+?)[ \t#]*\n*(?:<div id="refs"[^>]*>\s*<\/div>\s*)?$/;
/** The text with its citations written out, and the list of what they cite at its end. */
export function cite(md, library, missing) {
    const used = new Map();
    const about = (key) => {
        const known = used.get(key);
        if (known)
            return known;
        const c = library.get(key);
        if (!c) {
            missing(key);
            return null;
        }
        const names = c.authors.map((p) => p.family || p.given.join(" "));
        const title = plain(c.fields.find(([k]) => k === "title")?.[1] ?? key);
        const entry = {
            c, year: plain(c.fields.find(([k]) => k === "year")?.[1] ?? "n.d."),
            names: !names.length ? title : names.length > 2 ? `${names[0]} et al.` : names.join(" and "),
        };
        used.set(key, entry);
        return entry;
    };
    // Not in code, nor the line that starts a tab.
    const text = (fn) => outsideCode(md, (t) => t.split(/(`+[^`]*`+|^@tab(?::active)?[ \t].*$)/m).map((part, n) => (n % 2 ? part : fn(part))).join(""));
    // First which works are cited: two by the same people in one year are 2020a and 2020b.
    text((t) => { for (const m of t.matchAll(new RegExp(`(?<![\\p{L}\\p{N}_@/\\\\.])@\\{?(${KEY})`, "gu")))
        about(m[1]); return t; });
    if (!used.size)
        return md;
    const list = [...used.values()].sort((a, b) => a.names.localeCompare(b.names) || a.year.localeCompare(b.year));
    const labels = list.map((e) => `${e.names} ${e.year}`);
    list.forEach((e, n) => {
        if (labels.indexOf(labels[n]) !== labels.lastIndexOf(labels[n]))
            e.year += String.fromCharCode(97 + ((n - labels.indexOf(labels[n])) % 26));
    });
    // The list's heading is like the page's largest one.
    let level = 7;
    outsideCode(md, (t) => { for (const m of t.matchAll(/^(#{1,6})[ \t]+\S/gm))
        level = Math.min(level, m[1].length); return t; });
    const last = EMPTY_LAST.exec(md);
    const to = `#${last ? DoclyCore.T.headingSlug(last[1]) : "references"}`;
    const safe = (s) => s.replace(/[\\`*_[\]<>|$]/g, "\\$&");
    const link = (label) => `[${safe(label)}](${to})`;
    // A group with an unknown work stays as it is, so that it stands out.
    const kept = [];
    const body = text((t) => t
        .replace(GROUP, (all, inside) => {
        const parts = inside.split(";").map((p) => PART.exec(p));
        if (parts.some((p) => !p || !used.has(p[3])))
            return `\u0002${kept.push(all) - 1}\u0002`;
        return `(${parts.map((p) => {
            const e = used.get(p[3]);
            return `${p[1].trimStart()}${link(p[2] ? e.year : `${e.names} ${e.year}`)}${p[4].trimEnd()}`;
        }).join("; ")})`;
    })
        .replace(NARRATIVE, (all, key, where) => {
        const e = used.get(key);
        return e ? `${safe(e.names)} (${link(e.year)}${where ? `, ${where.trim()}` : ""})` : all;
    })).replace(/\u0002(\d+)\u0002/g, (_, n) => kept[+n]).replace(/<div id="refs"[^>]*>\s*<\/div>\s*$/, "").trimEnd();
    const references = list.map(({ c, year }) => reference({ ...c, fields: [...c.fields.filter(([k]) => k !== "year"), ["year", year]] }));
    return `${body}${last ? "" : `\n\n${"#".repeat(level > 6 ? 2 : level)} References`}\n\n${references.join("\n\n")}\n`;
}
