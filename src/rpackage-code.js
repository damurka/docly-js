// The R code that says who wrote a package and how to cite it: Authors@R and inst/CITATION. R itself never runs. This
// reads the few functions such files use, and gives `null` for whatever else they hold.
const TOKEN = /\s+|#[^\n]*|[rR]"\(([\s\S]*?)\)"|"((?:\\[\s\S]|[^"\\])*)"|'((?:\\[\s\S]|[^'\\])*)'|`([^`]*)`|(\d+(?:\.\d+)?(?:e[+-]?\d+)?L?)|([A-Za-z.\u0080-\uffff][\w.\u0080-\uffff]*)|(<-|:::?|&&|\|\||[=!<>]=|\|>|%[^%\n]*%|[\s\S])/y;
const ESCAPES = { n: "\n", t: "\t", r: "\r" };
const unescape = (s) => s.replace(/\\(?:u\{?([0-9a-fA-F]{1,4})\}?|x([0-9a-fA-F]{1,2})|([\s\S]))/g, (_, u, x, c) => (u || x ? String.fromCharCode(parseInt(u || x, 16)) : ESCAPES[c] ?? c));
function tokens(code) {
    const out = [];
    TOKEN.lastIndex = 0;
    for (let m = TOKEN.exec(code); m; m = TOKEN.exec(code)) {
        if (m[1] !== undefined)
            out.push({ type: "string", text: m[1] });
        else if (m[2] !== undefined || m[3] !== undefined)
            out.push({ type: "string", text: unescape(m[2] ?? m[3]) });
        else if (m[4] !== undefined)
            out.push({ type: "name", text: m[4] });
        else if (m[5] !== undefined)
            out.push({ type: "number", text: m[5].replace(/L$/, "") });
        else if (m[6] !== undefined)
            out.push({ type: "name", text: m[6] });
        else if (m[7] !== undefined)
            out.push({ type: "sign", text: m[7] });
    }
    return out;
}
class Parser {
    all;
    at = 0;
    constructor(all) {
        this.all = all;
    }
    is(text) { const t = this.all[this.at]; return t?.type === "sign" && t.text === text; }
    take(text) { if (!this.is(text))
        return false; this.at++; return true; }
    program() {
        const body = [];
        while (this.at < this.all.length)
            if (!this.take(";"))
                body.push(this.expression());
        return body;
    }
    expression() {
        const left = this.operand();
        if (this.is("<-") || this.is("=")) {
            this.at++;
            const value = this.expression();
            return left.kind === "name" ? { kind: "assign", name: left.name, value } : { kind: "other" };
        }
        let plain = true;
        while (this.all[this.at]?.type === "sign" && /^([-+*/^<>~:?&|]|&&|\|\||[=!<>]=|\|>|%.*%)$/.test(this.all[this.at].text)) {
            this.at++;
            this.operand();
            plain = false;
        }
        return plain ? left : { kind: "other" };
    }
    operand() {
        const token = this.all[this.at++];
        if (!token)
            return { kind: "other" };
        let node = { kind: "other" };
        if (token.type === "string" || token.type === "number")
            node = { kind: "value", text: token.text };
        else if (token.type === "name") {
            if (token.text === "if")
                return this.condition();
            if (token.text === "function") {
                this.args();
                this.expression();
                return { kind: "other" };
            }
            node = { kind: "name", name: token.text };
        }
        else if (token.text === "(") {
            node = this.expression();
            this.take(")");
        }
        else if (token.text === "{") {
            const body = [];
            while (this.at < this.all.length && !this.is("}"))
                if (!this.take(";"))
                    body.push(this.expression());
            this.take("}");
            return { kind: "block", body };
        }
        else if (/^[-+!~]$/.test(token.text)) {
            this.operand();
            return { kind: "other" };
        }
        for (;;) {
            if (this.take("::") || this.take(":::"))
                node = { kind: "name", name: this.all[this.at++]?.text ?? "" };
            else if (this.take("$"))
                node = { kind: "field", of: node, name: this.all[this.at++]?.text ?? "" };
            else if (this.is("(")) {
                const args = this.args();
                node = node.kind === "name" ? { kind: "call", fn: node.name, args } : { kind: "other" };
            }
            else if (this.is("[")) {
                this.args("[", "]");
                node = { kind: "other" };
            }
            else
                return node;
        }
    }
    condition() {
        this.take("(");
        const test = this.expression();
        this.take(")");
        const yes = this.expression();
        const next = this.all[this.at];
        if (next?.type !== "name" || next.text !== "else")
            return { kind: "if", test, yes, no: null };
        this.at++;
        return { kind: "if", test, yes, no: this.expression() };
    }
    args(open = "(", close = ")") {
        const out = [];
        this.take(open);
        while (this.at < this.all.length && !this.is(close)) {
            if (this.take(",")) {
                out.push({ name: "", value: null });
                continue;
            }
            const [token, next] = [this.all[this.at], this.all[this.at + 1]];
            let name = "";
            if (token.type !== "sign" && next?.type === "sign" && next.text === "=") {
                name = token.text;
                this.at += 2;
            }
            out.push({ name, value: this.is(",") || this.is(close) ? null : this.expression() });
            if (!this.is(close))
                this.take(",");
        }
        this.take(close);
        return out;
    }
}
const vector = (...items) => ({ items, names: items.map(() => "") });
const texts = (v) => (v ? v.items.filter((i) => typeof i === "string") : []);
const people = (v) => (v ? v.items.flatMap((i) => (typeof i === "string" ? readPeople(i) : [i])) : []);
/** Names written as text: "Ann Lee [aut, cre] (ORCID: <…>), Example Ltd [cph]", or "Ann Lee and Bo Berg". */
export function readPeople(text) {
    // The commas and "and"s that part people, not those inside brackets.
    let depth = 0;
    let marked = "";
    for (const c of text.replace(/\s+/g, " ")) {
        if ("[(<".includes(c))
            depth++;
        marked += depth && c === "," ? "\u0001" : depth && c === " " ? "\u0002" : c;
        if ("])>".includes(c))
            depth = Math.max(0, depth - 1);
    }
    return marked.split(/,\s*(?:and\s+)?|\s+and\s+/).map((part) => part.replaceAll("\u0001", ",").replaceAll("\u0002", " ").trim()).filter(Boolean).map((part) => {
        const roles = /\[([^\]]*)\]/.exec(part)?.[1].split(",").map((r) => r.trim()).filter(Boolean) ?? [];
        const orcid = /\b(\d{4}-\d{4}-\d{4}-\d{3}[\dX])\b/.exec(part)?.[1];
        const words = part.replace(/\[[^\]]*\]|\(.*\)|<[^>]*>/g, "").trim().split(/\s+/);
        // Roles say who holds the copyright: "Example Software Ltd" has no family name.
        const whole = words.length === 1 || (roles.length > 0 && roles.every((r) => r === "cph" || r === "fnd"));
        return {
            given: whole ? [words.join(" ")] : words.slice(0, -1), family: whole ? "" : words[words.length - 1], roles,
            comment: orcid ? [{ name: "ORCID", text: orcid }] : [],
        };
    }).filter((p) => p.given.join("") || p.family);
}
const PERSON_ARGS = ["given", "family", "middle", "email", "role", "comment", "first", "last"];
const MAX_STEPS = 20000;
/** Reads R code. `info` is the package's DESCRIPTION, which CITATION files know as `meta`. */
export class RCode {
    info;
    today;
    citations = [];
    /** `citation(auto = meta)`: the file asks for the citation R makes by itself. */
    auto = false;
    header = "";
    vars = new Map();
    steps = 0;
    constructor(info, today) {
        this.info = info;
        this.today = today;
    }
    run(code) {
        let last = null;
        for (const node of new Parser(tokens(code)).program())
            last = this.value(node);
        return last;
    }
    people(code) { return people(this.run(code)).filter((p) => p.given.length || p.family); }
    value(node) {
        if (!node || ++this.steps > MAX_STEPS)
            return null;
        switch (node.kind) {
            case "value": return vector(node.text);
            case "name": return node.name === "NULL" ? vector() : this.vars.get(node.name) ?? null;
            case "assign": {
                const v = this.value(node.value);
                this.vars.set(node.name, v);
                return v;
            }
            case "block": return node.body.reduce((_, n) => this.value(n), null);
            case "field": return this.field(node.name, node.of);
            case "call": return this.call(node.fn, node.args);
            case "if": return this.condition(node);
            default: return null;
        }
    }
    field(name, of) {
        const described = (of.kind === "name" && of.name === "meta") || (of.kind === "call" && of.fn === "packageDescription")
            || (of.kind === "name" && this.vars.get(of.name)?.names[0] === "\u0000meta");
        if (!described)
            return null;
        const found = this.info[name];
        return found ? vector(found) : name === "Date" ? vector((this.info["Date/Publication"] ?? this.today).slice(0, 10)) : vector();
    }
    // Such files test for what DESCRIPTION lacks: if (is.null(x)), if (!length(year)).
    condition(node) {
        const { test, yes, no } = node;
        if (test.kind !== "call" || test.fn !== "is.null")
            return no ? this.value(no) : null;
        const v = this.value(test.args[0]?.value ?? null);
        return this.value(v && !v.items.length ? yes : no);
    }
    call(fn, given) {
        if (fn === "person")
            return vector(this.person(given));
        if (fn === "packageDescription")
            return { items: [""], names: ["\u0000meta"] };
        if (fn === "citation") {
            this.auto = true;
            return null;
        }
        const args = given.map((a) => ({ name: a.name, value: this.value(a.value) }));
        const plain = args.filter((a) => !a.name).map((a) => a.value);
        const named = (name) => args.find((a) => a.name === name)?.value ?? null;
        const first = plain[0] ?? args[0]?.value ?? null;
        switch (fn) {
            case "c":
            case "list":
            case "personList":
            case "as.personList": return {
                items: args.flatMap((a) => a.value?.items ?? []),
                names: args.flatMap((a) => (a.value?.items ?? []).map((_, i) => a.name || a.value.names[i])),
            };
            case "as.person": return first && vector(...people(first));
            case "paste":
            case "paste0": {
                if (plain.some((v) => !v))
                    return null;
                const parts = plain.flatMap(texts);
                return vector(parts.join(texts(named("sep"))[0] ?? (fn === "paste" ? " " : "")));
            }
            case "sprintf":
            case "gettextf": {
                if (plain.some((v) => !v?.items.length))
                    return null;
                const values = plain.slice(1).map((v) => texts(v)[0] ?? "");
                return vector(texts(first)[0].replace(/%(?:(\d+)\$)?[sdi]|%%/g, (m, n) => (m === "%%" ? "%" : n ? values[+n - 1] ?? "" : values.shift() ?? "")));
            }
            case "sub":
            case "gsub": return this.replace(plain, fn === "gsub");
            case "substr":
            case "substring": {
                const [t] = texts(first);
                return t === undefined ? null : vector(t.slice(+(texts(plain[1])[0] ?? 1) - 1, +(texts(plain[2])[0] ?? t.length)));
            }
            case "Sys.Date":
            case "Sys.time": return vector(this.today);
            case "packageVersion": return vector(this.info.Version ?? "");
            case "format":
            case "strftime": {
                const [text] = texts(first);
                const how = texts(plain[1] ?? null)[0] ?? texts(named("format"))[0];
                return text === undefined ? null : how === "%Y" ? vector(text.slice(0, 4)) : how ? null : vector(text);
            }
            case "as.character":
            case "as.Date":
            case "I":
            case "unlist":
            case "toupper":
            case "invisible":
            case "suppressWarnings":
            case "enc2utf8": return first;
            case "citHeader":
                this.header = texts(first).join(" ");
                return null;
            case "bibentry":
            case "citEntry": return this.citation(args, first);
            default: return null;
        }
    }
    replace([pattern, by, text], all) {
        const [p, b, t] = [pattern, by, text].map((v) => texts(v)[0]);
        if (p === undefined || b === undefined || t === undefined)
            return null;
        // Only the plain patterns such files use: a file mustn't hold up a build.
        if (p.length > 40 || /[()|{}]/.test(p))
            return null;
        try {
            return vector(t.slice(0, 500).replace(new RegExp(p, all ? "g" : ""), b));
        }
        catch {
            return null;
        }
    }
    person(given) {
        const found = {};
        const free = PERSON_ARGS.slice(0, 6).filter((n) => !given.some((a) => a.name && n.startsWith(a.name)));
        for (const a of given) {
            const name = a.name ? PERSON_ARGS.find((n) => n.startsWith(a.name)) : free.shift();
            if (name)
                found[name] = this.value(a.value);
        }
        const comment = found.comment ?? null;
        return {
            given: [...texts(found.given ?? found.first ?? null), ...texts(found.middle ?? null)].filter(Boolean),
            family: texts(found.family ?? found.last ?? null).join(" "),
            roles: texts(found.role ?? null),
            comment: (comment?.items ?? []).flatMap((text, i) => (typeof text === "string" && text ? [{ name: comment.names[i], text }] : [])),
        };
    }
    citation(args, first) {
        const one = (...names) => texts(args.find((a) => names.includes(a.name))?.value ?? null).join(" ");
        const own = /^(bibtype|entry|key|header|footer|textVersion|author|editor|encoding|mheader|mfooter|other)$/;
        this.citations.push({
            type: one("bibtype", "entry") || texts(first)[0] || "Misc",
            key: one("key"),
            authors: people(args.find((a) => a.name === "author")?.value ?? null),
            fields: args.filter((a) => a.name && !own.test(a.name) && texts(a.value).length).map((a) => [a.name, texts(a.value).join(" ")]),
            text: one("textVersion"),
            header: one("header") || this.header,
        });
        this.header = "";
        return null;
    }
}
/** What the \Sexpr code of a help page gives: from R when it ran, as "%% docly: <code>" and the Rd it gave, else worked
 * out when it's simple enough. */
export function evaluator(info, results, onUnknown) {
    const same = (code) => code.replace(/[\s\\]+/g, "");
    const given = new Map(results.split(/^%% docly: /m).slice(1)
        .map((part) => { const end = part.indexOf("\n"); return [same(part.slice(0, end)), part.slice(end + 1).replace(/\n$/, "")]; }));
    return (code, options) => {
        const known = given.get(same(code));
        if (known !== undefined)
            return { text: known, isRd: true };
        if (/results\s*=\s*"?hide/.test(options))
            return { text: "", isRd: false };
        const items = new RCode(info, new Date().toISOString().slice(0, 10)).run(code)?.items ?? [];
        if (items.length && items.every((i) => typeof i === "string"))
            return { text: items.join("\n"), isRd: /results\s*=\s*"?rd/.test(options) };
        onUnknown();
        return null;
    };
}
