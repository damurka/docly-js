/** Searches docs from the site's own code: those with the same options, or those that another app serves. */
import { prepareIn, searchIn } from "./ask.js";
import { DocsHandler, report } from "./docs-handler.js";
import { resolvedOnce } from "./options.js";
import { RemoteCorpus } from "./remote.js";
function searchElsewhere(url, settings) {
    const docs = new RemoteCorpus(url, settings, report);
    const find = async (question, { language, budget } = {}) => searchIn(await docs.get(), question, { language, budget });
    const prepare = async (asked, now = {}) => prepareIn(await docs.get(), asked, { ...settings, ...now });
    return Object.assign(find, { prepare });
}
function searchHere(options, settings, from) {
    const docs = new DocsHandler(resolvedOnce(options));
    const find = (question, { request, ...rest } = {}) => docs.search(question, rest, request ? from(request) : null);
    const prepare = (asked, { request, ...now } = {}) => docs.prepare(asked, { ...settings, ...now }, request ? from(request) : null);
    return Object.assign(find, { prepare });
}
export const searchOf = (source, settings, from) => typeof source === "string" ? searchElsewhere(source, settings) : searchHere(source, settings, from);
