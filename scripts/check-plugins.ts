import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

const NPM_NAME_PREFIX = "@jmcombs/pi-roam-";
const PLUGIN_NAME_PREFIX = "jmcombs.";
const LICENSE = "MIT";
const AUTHOR = "Jeremy Combs";
const NODE_ENGINE = ">=26.15.1";
const KEYWORD = "pi-roam-plugin";
const RELEASE_CONFIG = "release-please-config.json";
const RELEASE_MANIFEST = ".release-please-manifest.json";

export interface PackageFields {
    readonly name?: unknown;
    readonly version?: unknown;
    readonly private?: unknown;
    readonly license?: unknown;
    readonly author?: unknown;
    readonly keywords?: readonly unknown[];
    readonly engines?: {
        readonly node?: unknown;
    };
    readonly repository?: {
        readonly directory?: unknown;
    };
}

export interface PluginFields {
    readonly name?: unknown;
}

export function conventionProblems(
    slug: string,
    packageJson: PackageFields,
    pluginJson: PluginFields,
): string[] {
    const problems: string[] = [];
    const npmName = `${NPM_NAME_PREFIX}${slug}`;
    if (packageJson.name !== npmName) {
        problems.push(`npm name must be ${npmName} (got ${JSON.stringify(packageJson.name)})`);
    }
    const pluginName = `${PLUGIN_NAME_PREFIX}${slug}`;
    if (pluginJson.name !== pluginName) {
        problems.push(`plugin name must be ${pluginName} (got ${JSON.stringify(pluginJson.name)})`);
    }
    if (packageJson.license !== LICENSE) {
        problems.push(
            `license must be ${JSON.stringify(LICENSE)} (got ${JSON.stringify(packageJson.license)})`,
        );
    }
    if (packageJson.author !== AUTHOR) {
        problems.push(
            `author must be ${JSON.stringify(AUTHOR)} (got ${JSON.stringify(packageJson.author)})`,
        );
    }
    const nodeEngine = packageJson.engines?.node;
    if (nodeEngine !== NODE_ENGINE) {
        problems.push(
            `engines.node must be ${JSON.stringify(NODE_ENGINE)} (got ${JSON.stringify(nodeEngine)})`,
        );
    }
    const directory = `packages/${slug}`;
    if (packageJson.repository?.directory !== directory) {
        problems.push(
            `repository.directory must be ${directory} (got ${JSON.stringify(packageJson.repository?.directory)})`,
        );
    }
    const keywords = Array.isArray(packageJson.keywords) ? packageJson.keywords : [];
    if (!keywords.includes(KEYWORD)) {
        problems.push(`keyword must include ${JSON.stringify(KEYWORD)}`);
    }
    return problems;
}

/** `packages` maps a slug to its `package.json`, `registered` is `packages` of the config, `versions` the manifest. */
export function releaseProblems(
    packages: Readonly<Record<string, PackageFields>>,
    registered: Readonly<Record<string, unknown>>,
    versions: Readonly<Record<string, unknown>>,
): string[] {
    const problems: string[] = [];
    const released = new Set<string>();
    for (const [slug, packageJson] of Object.entries(packages)) {
        if (packageJson.private === true) {
            continue;
        }
        const folder = `packages/${slug}`;
        released.add(folder);
        const entry = {
            "release-type": "node",
            component: slug,
            "package-name": packageJson.name,
            "changelog-path": "CHANGELOG.md",
            "extra-files": [{ type: "json", path: "plugin.json", jsonpath: "$.version" }],
        };
        if (!isDeepStrictEqual(registered[folder], entry)) {
            problems.push(
                `${RELEASE_CONFIG} ${folder} must be ${JSON.stringify(entry)} (got ${JSON.stringify(registered[folder])})`,
            );
        }
        if (versions[folder] === undefined || versions[folder] !== packageJson.version) {
            problems.push(
                `${RELEASE_MANIFEST} ${folder} must be ${JSON.stringify(packageJson.version)} (got ${JSON.stringify(versions[folder])})`,
            );
        }
    }
    for (const folder of Object.keys(registered)) {
        if (!released.has(folder)) {
            problems.push(`${RELEASE_CONFIG} ${folder} is registered, but is no public package`);
        }
    }
    return problems;
}

function readJson(filePath: string): unknown {
    const parsed: unknown = JSON.parse(readFileSync(filePath, "utf8"));
    return parsed;
}

function asPackageFields(value: unknown): PackageFields {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return {};
    }
    const record = value as {
        readonly name?: unknown;
        readonly version?: unknown;
        readonly private?: unknown;
        readonly license?: unknown;
        readonly author?: unknown;
        readonly keywords?: unknown;
        readonly engines?: unknown;
        readonly repository?: unknown;
    };
    return {
        name: record.name,
        version: record.version,
        private: record.private,
        license: record.license,
        author: record.author,
        keywords: Array.isArray(record.keywords) ? record.keywords : undefined,
        engines: objectField(record.engines),
        repository: objectField(record.repository),
    };
}

function asPluginFields(value: unknown): PluginFields {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return {};
    }
    return { name: (value as { readonly name?: unknown }).name };
}

function objectField(
    value: unknown,
): { readonly node?: unknown; readonly directory?: unknown } | undefined {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return undefined;
    }
    const record = value as { readonly node?: unknown; readonly directory?: unknown };
    return { node: record.node, directory: record.directory };
}

function asRecord(value: unknown, what: string): Readonly<Record<string, unknown>> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new Error(`${what} must be an object (got ${JSON.stringify(value)})`);
    }
    return { ...value };
}

function packageSlugs(packagesDir: string): string[] {
    return readdirSync(packagesDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();
}

function main(): number {
    const root = path.resolve(fileURLToPath(new URL(".", import.meta.url)), "..");
    const packagesDir = path.join(root, "packages");
    const piRoam = path.join(root, "node_modules/.bin/pi-roam");
    const packages: Record<string, PackageFields> = {};
    let failed = false;
    for (const slug of packageSlugs(packagesDir)) {
        const folder = path.join("packages", slug);
        const absolute = path.join(packagesDir, slug);
        const problems: string[] = [];
        if (!existsSync(path.join(absolute, "LICENSE"))) {
            problems.push("missing LICENSE");
        }
        const packagePath = path.join(absolute, "package.json");
        const pluginPath = path.join(absolute, "plugin.json");
        if (!existsSync(packagePath)) {
            problems.push("missing package.json");
        }
        if (!existsSync(pluginPath)) {
            problems.push("missing plugin.json");
        }
        const packageJson = existsSync(packagePath) ? asPackageFields(readJson(packagePath)) : {};
        const pluginJson = existsSync(pluginPath) ? asPluginFields(readJson(pluginPath)) : {};
        packages[slug] = packageJson;
        problems.push(...conventionProblems(slug, packageJson, pluginJson));
        const check = spawnSync(piRoam, ["plugin", "check", folder], {
            cwd: root,
            encoding: "utf8",
        });
        const output = `${check.stdout ?? ""}${check.stderr ?? ""}`;
        if (output.length > 0) {
            process.stdout.write(output.endsWith("\n") ? output : `${output}\n`);
        }
        if (check.error !== undefined) {
            console.error(check.error.message);
            failed = true;
        } else if (check.status !== 0) {
            failed = true;
        }
        for (const problem of problems) {
            console.log(`${folder}: ${problem}`);
            failed = true;
        }
    }
    const config = asRecord(readJson(path.join(root, RELEASE_CONFIG)), RELEASE_CONFIG);
    const registered = asRecord(config.packages, `${RELEASE_CONFIG} packages`);
    const versions = asRecord(readJson(path.join(root, RELEASE_MANIFEST)), RELEASE_MANIFEST);
    for (const problem of releaseProblems(packages, registered, versions)) {
        console.log(problem);
        failed = true;
    }
    return failed ? 1 : 0;
}

if (import.meta.main) {
    process.exit(main());
}
