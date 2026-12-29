// Checks what npm would publish: packs every plugin, installs each package as Pi Roam does, and builds all its parts on
// one real server. A dependency nobody declared or a file left out of the package shows only here.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { inspect } from "node:util";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/pi-roam/v1";
import { type ServerError, testServer, workerScripts } from "@earendil-works/pi-roam/v1/testing";

const INSTALL = ["install", "--omit=dev", "--legacy-peer-deps", "--ignore-scripts"];

function run(command: string, args: readonly string[], cwd: string): void {
    const { error, status, stdout, stderr } = spawnSync(command, args, { cwd, encoding: "utf8" });
    if (error !== undefined) {
        throw error;
    }
    if (status !== 0) {
        throw new Error(
            `${command} ${args.join(" ")} failed (exit ${status}):\n${stdout}${stderr}`,
        );
    }
}

/** Packs `packages/<slug>` and installs the package as `plugins/<slug>` in `folder`. */
function installPacked(repository: string, folder: string, slug: string): string {
    const packed = path.join(folder, "packed", slug);
    const plugin = path.join(folder, "plugins", slug);
    mkdirSync(packed, { recursive: true });
    mkdirSync(plugin, { recursive: true });
    const workspace = `packages/${slug}`;
    run("npm", ["pack", "--workspace", workspace, "--pack-destination", packed], repository);
    for (const tarball of readdirSync(packed)) {
        run("tar", ["-xzf", path.join(packed, tarball), "--strip-components=1"], plugin);
    }
    run("npm", INSTALL, plugin);
    return plugin;
}

function messageOf(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }
    return typeof error === "string" ? error : inspect(error);
}

function serverProblem(error: ServerError): string {
    if (error.kind === "plugin_failed") {
        return `${error.path}: ${error.lines.join("\n")}`;
    }
    return `${error.kind}: ${messageOf(error.error)}`;
}

async function workerProblems(pluginsRoot: string): Promise<string[]> {
    const scripts = await workerScripts(pluginsRoot, context);
    return scripts.flatMap(({ built }) =>
        built.kind === "failed"
            ? [
                  `${built.plugin}: its ${built.facet} part failed to build: ${built.errors.join("\n")}`,
              ]
            : [],
    );
}

async function serverProblems(plugins: readonly string[]): Promise<string[]> {
    const server = await testServer({ plugins }, context);
    try {
        // The first request builds the page parts, and is answered once they are built.
        const page = await fetch(`http://127.0.0.1:${server.port}/`);
        await page.text();
        return server.errors.map(serverProblem);
    } finally {
        await server.close(context);
    }
}

async function problemsIn(folder: string): Promise<string[]> {
    const repository = path.resolve(import.meta.dirname, "..");
    const slugs = readdirSync(path.join(repository, "packages"), { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();
    const plugins = slugs.map((slug) => installPacked(repository, folder, slug));
    const problems = await workerProblems(path.join(folder, "plugins"));
    try {
        problems.push(...(await serverProblems(plugins)));
    } catch (error) {
        problems.push(messageOf(error));
    }
    return problems;
}

async function main(): Promise<number> {
    const folder = realpathSync(mkdtempSync(path.join(tmpdir(), "check-packed-")));
    process.once("exit", () => rmSync(folder, { recursive: true, force: true }));
    process.once("SIGINT", () => process.exit(130));
    process.once("SIGTERM", () => process.exit(143));
    process.once("SIGHUP", () => process.exit(129));
    // The test server makes its own folders in the temporary folder: here, so they go with it.
    process.env.TMPDIR = folder;
    const problems = await problemsIn(folder).catch((error: unknown) => [messageOf(error)]);
    for (const problem of problems) {
        console.log(problem);
    }
    if (problems.length === 0) {
        console.log("Every package installs, and all its parts build.");
    }
    return problems.length === 0 ? 0 : 1;
}

process.exit(await main());
