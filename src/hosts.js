/** Which hosts a request may name, for a document that comes from the host that was asked for. */
/** The port a URL has, but for the usual ones. */
const portOf = (port) => (port === "80" || port === "443" ? "" : port);
/** An entry of `allowedHosts`, written as isAllowedHost() compares it. An entry that isn't a host is an error. */
export function hostRule(entry) {
    if (entry === "*")
        return entry;
    const [, wildcard = "", host = "", port = ""] = /^(\*\.)?([^\s/\\@?#:*]+|\[[^\]\s]+\])(?::(\d+))?$/.exec(String(entry)) ?? [];
    try {
        if (!host)
            throw new Error();
        return `${wildcard}${new URL(`http://${host}`).hostname}:${portOf(port)}`;
    }
    catch {
        throw new Error(`docly: "${entry}" in allowedHosts isn't a host. Write it like "docs.acme.dev", "*.acme.dev" or "localhost:3000".`);
    }
}
export function isAllowedHost(url, rules) {
    const host = `${url.hostname}:${portOf(url.port)}`;
    return rules.some((rule) => rule === "*" || rule === host || (rule.startsWith("*.") && host.endsWith(rule.slice(1))));
}
/** This computer, where a site is written and tried. */
export const isLocalHost = ({ hostname }) => /^(localhost|.+\.localhost|127(\.\d+){3}|\[::1\])$/.test(hostname);
