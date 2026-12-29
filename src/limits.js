/** How often something may happen: for each reader, and for all of them together. */
export function checkAskAi(ai) {
    if (typeof ai?.answer !== "function")
        throw new Error("docly: askAi needs answer, a function that gives the question to your AI.");
    for (const name of ["perReaderPerHour", "perDay"])
        if (ai[name] != null && !(Number.isInteger(ai[name]) && ai[name] > 0))
            throw new Error(`docly: askAi.${name} must be a whole number, 1 or more.`);
}
/** At most this many readers are remembered, so that a script with many addresses can't fill the memory. */
const READERS = 20_000;
/** Counts in the memory of this server, from the first time in each period. */
export class Limit {
    most;
    period;
    seen = new Map();
    constructor(most, period) {
        this.most = most;
        this.period = period;
    }
    /** The seconds until there is room again; 0 when there is some now. */
    wait(who) {
        const at = this.seen.get(who);
        const left = at && at.count >= this.most ? at.until - Date.now() : 0;
        return left > 0 ? Math.ceil(left / 1000) : 0;
    }
    count(who) {
        const now = Date.now();
        const at = this.seen.get(who);
        if (at && at.until > now)
            return void at.count++;
        this.seen.delete(who);
        if (this.seen.size >= READERS)
            this.forget(now);
        this.seen.set(who, { count: 1, until: now + this.period });
    }
    forget(now) {
        // They are in the order they came in, so the first ones are over soonest.
        for (const [who, { until }] of this.seen) {
            if (until > now && this.seen.size < READERS)
                break;
            this.seen.delete(who);
        }
    }
}
/** One reader's address. A home or office has a whole /64 of IPv6 addresses, so those count as one. */
export function readerOf(address) {
    const ip = String(address ?? "").trim().toLowerCase().split("%")[0];
    const v4 = /^(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/.exec(ip);
    if (v4)
        return v4[1];
    if (!ip.includes(":"))
        return ip;
    const [start, end] = ip.split("::");
    const before = start ? start.split(":") : [];
    const after = end ? end.split(":") : [];
    const groups = end === undefined ? before : [...before, ...Array(Math.max(0, 8 - before.length - after.length)).fill("0"), ...after];
    return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":");
}
