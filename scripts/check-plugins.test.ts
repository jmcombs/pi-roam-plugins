import { describe, expect, it } from "vitest";
import { conventionProblems, type PackageFields, type PluginFields } from "./check-plugins.ts";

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
