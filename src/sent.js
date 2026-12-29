export const NO_STORE = { "cache-control": "no-store" };
export const refused = (status, error, more = {}) => ({
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...NO_STORE, ...more.headers },
    body: JSON.stringify({ error, ...(more.code ? { code: more.code } : {}) }),
});
/** `what` is its name for people: "question" or "feedback". `allowed` is for a page of another site that may send it. */
export async function readJson(req, most, what, allowed = false) {
    // A page of another site can't send this type without asking first, and gets no answer to that.
    if ((req.header("content-type") ?? "").split(";")[0].trim().toLowerCase() !== "application/json")
        return { refusal: refused(415, `The ${what} has the wrong type`) };
    if (!allowed && !["same-origin", null].includes(req.header("sec-fetch-site")))
        return { refusal: refused(403, "Only pages of these docs can do that") };
    const body = await req.body?.();
    if (!body || body.length > most)
        return { refusal: refused(413, `The ${what} is too long`) };
    try {
        const sent = JSON.parse(new TextDecoder().decode(body));
        if (sent && typeof sent === "object")
            return { sent };
    }
    catch { /* said below */ }
    return { refusal: refused(400, `The ${what} isn't complete`) };
}
