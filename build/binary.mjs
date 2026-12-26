// The command line as one program that needs no Node.js, made with Bun: node build/binary.mjs [folder]
// Makes docly-<system>-<processor>.zip for the computer it runs on, with its SHA-256 beside it.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const out = resolve(process.argv[2] ?? "binaries");
const windows = process.platform === "win32";
const mac = process.platform === "darwin";
const name = `docly-${windows ? "windows" : mac ? "macos" : "linux"}-${process.arch}`;
const folder = join(out, name);
const program = join(folder, windows ? "docly.exe" : "docly");
const run = (command, args, options) => execFileSync(command, args, { stdio: "inherit", ...options });

rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });
// "baseline" also runs on processors without AVX2.
const target = `bun-${windows ? "windows" : process.platform}-${process.arch}${process.arch === "x64" ? "-baseline" : ""}`;
run(process.env.BUN ?? "bun", [
  "build", "--compile", `--target=${target}`, "--no-compile-autoload-dotenv", "--no-compile-autoload-bunfig",
  "--define", `process.env.DOCLY_VERSION=${JSON.stringify(version)}`, join(root, "src", "cli.js"), "--outfile", program,
]);
// macOS stops unsigned programs on Apple silicon.
if (mac) run("codesign", ["--force", "--sign", "-", program]);
for (const file of ["LICENSE", "THIRD-PARTY-NOTICES.txt"]) cpSync(join(root, file), join(folder, file));

const found = execFileSync(program, ["--version"], { encoding: "utf8" }).trim();
if (found !== version) throw new Error(`The program says it is ${found}, not ${version}.`);

const zip = `${name}.zip`;
const contents = [windows ? "docly.exe" : "docly", "LICENSE", "THIRD-PARTY-NOTICES.txt"];
rmSync(join(out, zip), { force: true });
if (windows) run(join(process.env.SystemRoot, "System32", "tar.exe"), ["-a", "-cf", join("..", zip), ...contents], { cwd: folder });
else run("zip", ["-q", join("..", zip), ...contents], { cwd: folder });
writeFileSync(join(out, `${zip}.sha256`), createHash("sha256").update(readFileSync(join(out, zip))).digest("hex") + "\n");
console.log(`${join(out, zip)}: docly ${version}`);
