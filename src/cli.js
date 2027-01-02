#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { _closest as closest, _isSetting, clientConfig, DoclyCore } from "./index.js";
import { explain, fail, parseArgs, USAGE } from "./args.js";
import { missing } from "./closest.js";
import { explainPartial, guidesFolder, readAllGuides, readChangelog, readSite, specFile } from "./site.js";
import { build } from "./build.js";
import { dev } from "./dev.js";
import { mcp } from "./mcp-command.js";
/** The standalone program has no package.json beside it, so its build writes the version in instead. */
const version = () => process.env.DOCLY_VERSION ?? JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
/** The site for `docly dev`: files are read again whenever something changes. */
async function devSite(args) {
    const site = await readSite(args);
    const { opts, dir } = site;
    const files = [site.configFile && resolve(site.configFile), site.cssFile, site.rDir, guidesFolder(site), opts.publicDir && resolve(dir, opts.publicDir)];
    if (typeof opts.changelog === "string")
        files.push(resolve(dir, opts.changelog));
    const documents = opts.documents.map((doc) => {
        const spec = doc.spec;
        if (typeof spec !== "string" || /^https?:/i.test(spec))
            return { name: doc.name, spec };
        const file = specFile(dir, spec);
        if (!existsSync(file))
            missing("spec file", spec, file);
        files.push(file);
        try {
            return { name: doc.name, spec: DoclyCore.parseSpec(readFileSync(file, "utf8")) };
        }
        catch (e) {
            return fail(`${spec} isn't valid JSON or YAML: ${e.message}`);
        }
    });
    const guides = await readAllGuides(site);
    const changelog = readChangelog(site);
    const { problems } = DoclyCore.inspect({ cfg: clientConfig(opts), spec: { openapi: "3.1.0", info: { title: "", version: "" }, paths: {} }, guides, route: "" });
    return {
        options: {
            ...Object.fromEntries(Object.entries(site.config).filter(([name]) => _isSetting(name))),
            basePath: opts.basePath || "/",
            content: false,
            // Links stay on this computer.
            siteUrl: undefined,
            spec: site.config.spec === false ? false : undefined,
            documents,
            guides: guides ?? undefined,
            changelog: changelog === null ? undefined : { source: changelog },
            publicDir: opts.publicDir ? resolve(dir, opts.publicDir) : undefined,
        },
        watch: files.filter((f) => !!f),
        files: new Map((site.rPackage?.files ?? []).map((f) => [f.to, f.from])),
        notes: [...site.problems, ...problems.map(explainPartial)],
    };
}
async function main() {
    const args = parseArgs(process.argv.slice(2));
    if (args.version)
        return console.log(version());
    const [command] = args._;
    if (args.help || !command) {
        console.log(USAGE);
        process.exitCode = command || args.help ? 0 : 1;
        return;
    }
    if (command === "build")
        return build(args);
    if (command === "mcp")
        return mcp(args._[1]);
    if (command !== "dev") {
        const near = closest(command, ["build", "dev", "mcp"]);
        fail(`unknown command "${command}".${near ? ` Did you mean "docly ${near}"?` : `\n\n${USAGE}`}`);
    }
    const port = Number(args.port ?? 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535)
        fail(`--port needs a number from 1 to 65535, not "${args.port}".`);
    return dev(() => devSite(args), port, explain);
}
try {
    await main();
}
catch (e) {
    console.error(`docly: ${explain(e)}`);
    process.exit(1);
}
