import { describe, expect, it } from "vitest";
import {
    conventionProblems,
    type PackageFields,
    type PluginFields,
    releaseProblems,
} from "./check-plugins.ts";

const slug = "template";

function correctPackage(): PackageFields {
    return {
        name: "@jmcombs/pi-roam-template",
        license: "MIT",
        author: "Jeremy Combs",
        engines: { node: ">=26.15.1" },
        repository: { directory: "packages/template" },
        keywords: ["pi-roam-plugin"],
    };
}

function correctPlugin(): PluginFields {
    return { name: "jmcombs.template" };
}

describe("conventionProblems", () => {
    it("a correct package has no problem", () => {
        expect(conventionProblems(slug, correctPackage(), correctPlugin())).toEqual([]);
    });

    it("a wrong npm name is one problem that names it", () => {
        const problems = conventionProblems(
            slug,
            { ...correctPackage(), name: "wrong" },
            correctPlugin(),
        );
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain("npm name");
    });

    it("a wrong plugin name is one problem that names it", () => {
        const problems = conventionProblems(slug, correctPackage(), { name: "acme.hello" });
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain("plugin name");
    });

    it("a wrong license is one problem that names it", () => {
        const problems = conventionProblems(
            slug,
            { ...correctPackage(), license: "Apache-2.0" },
            correctPlugin(),
        );
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain("license");
    });

    it("a wrong author is one problem that names it", () => {
        const problems = conventionProblems(
            slug,
            { ...correctPackage(), author: "Someone Else" },
            correctPlugin(),
        );
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain("author");
    });

    it("a wrong engines.node is one problem that names it", () => {
        const problems = conventionProblems(
            slug,
            { ...correctPackage(), engines: { node: ">=22.0.0" } },
            correctPlugin(),
        );
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain("engines.node");
    });

    it("a wrong repository.directory is one problem that names it", () => {
        const problems = conventionProblems(
            slug,
            { ...correctPackage(), repository: { directory: "packages/other" } },
            correctPlugin(),
        );
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain("repository.directory");
    });

    it("a missing keyword is one problem that names it", () => {
        const problems = conventionProblems(
            slug,
            { ...correctPackage(), keywords: ["other"] },
            correctPlugin(),
        );
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain("pi-roam-plugin");
    });
});

describe("releaseProblems", () => {
    const folder = "packages/notes";
    const packages = { notes: { name: "@jmcombs/pi-roam-notes", version: "1.2.0" } };
    const entry = {
        "release-type": "node",
        component: "notes",
        "package-name": "@jmcombs/pi-roam-notes",
        "changelog-path": "CHANGELOG.md",
        "extra-files": [{ type: "json", path: "plugin.json", jsonpath: "$.version" }],
    };

    it("a registered package has no problem", () => {
        expect(releaseProblems(packages, { [folder]: entry }, { [folder]: "1.2.0" })).toEqual([]);
    });

    it("a package with no config entry is one problem that names its path", () => {
        const problems = releaseProblems(packages, {}, { [folder]: "1.2.0" });
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain(`release-please-config.json ${folder}`);
    });

    it("another manifest version is one problem that names its path", () => {
        const problems = releaseProblems(packages, { [folder]: entry }, { [folder]: "1.1.0" });
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain(`.release-please-manifest.json ${folder}`);
    });

    it("a registered path with no package is one problem that names it", () => {
        const problems = releaseProblems({}, { [folder]: entry }, { [folder]: "1.2.0" });
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain(`release-please-config.json ${folder}`);
    });

    it("a private package needs no entry", () => {
        const template = { name: "@jmcombs/pi-roam-template", version: "0.0.0", private: true };
        expect(releaseProblems({ template }, {}, {})).toEqual([]);
    });
});
