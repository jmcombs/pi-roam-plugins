# Add a plugin

This guide makes a new plugin from `packages/template`, a working counter with a view and tests. Read [CONTRIBUTING.md](CONTRIBUTING.md) first and do its setup.

Don't use `pi-roam plugin new` here. It writes a repository of its own, with its own Biome config and scripts, and adds the new folder to the Pi running on your machine.

## 1. Choose a slug

The slug names everything: the folder `packages/<slug>`, the npm package `@jmcombs/pi-roam-<slug>` and the plugin `jmcombs.<slug>`. Use lowercase letters, digits and dashes, and start with a letter. Prefer one word: in the names of agent tools a dash becomes an underscore.

The commands below use the slug `example`. Before you run them, put your own names in their place:

| In the commands | What it is                 | For the slug `reading-list` |
| --------------- | -------------------------- | --------------------------- |
| `example`       | the slug                   | `reading-list`              |
| `examplePlugin` | the slug in camel case     | `readingListPlugin`         |
| `Example`       | the title that people read | `Reading list`              |

Run them in order from the top of the repository, on a branch such as `feat/example`.

## 2. Copy the template

```sh
cp -R packages/template packages/example
```

## 3. Rename it

```sh
find packages/example -type f -exec sed -i.bak \
    -e 's/templatePlugin/examplePlugin/g' \
    -e 's/jmcombs\.template/jmcombs.example/g' \
    -e 's/pi-roam-template/pi-roam-example/g' \
    -e 's#packages/template#packages/example#g' \
    -e 's/Template/Example/g' {} +
find packages/example -name '*.bak' -delete
```

## 4. Register it for releases

The template is `private`, so it is never released. Your plugin is not:

```sh
npm pkg delete private --workspace packages/example
```

The next command adds the plugin to `release-please-config.json`, and to `.release-please-manifest.json` at `0.0.0`. It also adds the plugin's `CHANGELOG.md` to the one `overrides` entry of `biome.json`, because Release Please writes that file and does not follow Biome's format.

```sh
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from "node:fs";

const slug = "example";

function edit(file, change) {
    const json = JSON.parse(readFileSync(file, "utf8"));
    change(json);
    writeFileSync(file, JSON.stringify(json, null, 4) + "\n");
}

edit("release-please-config.json", (config) => {
    config.packages["packages/" + slug] = {
        "release-type": "node",
        component: slug,
        "package-name": "@jmcombs/pi-roam-" + slug,
        "changelog-path": "CHANGELOG.md",
        "extra-files": [{ type: "json", path: "plugin.json", jsonpath: "$.version" }],
    };
});
edit(".release-please-manifest.json", (versions) => {
    versions["packages/" + slug] = "0.0.0";
});
edit("biome.json", (biome) => {
    biome.overrides ??= [{ includes: [], formatter: { enabled: false } }];
    biome.overrides[0].includes.push("packages/" + slug + "/CHANGELOG.md");
});
EOF
```

## 5. Install, format and check

```sh
npm install --ignore-scripts
npm run format
npm run check
```

You now have a registered plugin that passes the quality gate. Its component tests run separately: see [Component tests](CONTRIBUTING.md#component-tests).

## 6. Describe it

Write one or two sentences that say what the plugin does. Put the same text in three places:

- `description` in `packages/<slug>/package.json`
- `description` in `packages/<slug>/plugin.json`
- the paragraph under the title of `packages/<slug>/README.md`

Keep the title and that paragraph at the top of the README and put badges below them. Pi Roam refuses a README that starts with a badge.

## 7. Build it

Replace the counter with your own kind, view and tests. Choose the kind's name with care: it is stored with people's data, and a renamed kind is a new one.

- `node_modules/@earendil-works/pi-roam/docs/recipes.md` has a recipe for each task, such as a page, a worker or agent tools.
- `node_modules/@earendil-works/pi-roam/docs/plugins.md` explains the files of a plugin and their rules.
- `node_modules/@earendil-works/pi-roam/docs/testing.md` says which kind of test to write.

To add a runtime dependency, run this after step 5:

```text
npm install <name> --workspace packages/<slug> --ignore-scripts
```

The order matters. npm does not save a dependency for a package that `package-lock.json` does not list yet, and it does not say so.

A plugin with a runtime dependency cannot pass a component test for now, so the test you copied from the template fails. This is [issue #5](https://github.com/jmcombs/pi-roam-plugins/issues/5). [CONTRIBUTING.md](CONTRIBUTING.md#known-limitation-component-tests-and-dependencies) says what works instead.

## 8. Open the pull request

Give the commit and the pull request this title:

```text
feat(<slug>): <what the plugin does>
```

`feat` makes Release Please open a release PR for the plugin after the merge. A plugin's first release is `1.0.0`.

## 9. Make the first release

Only the maintainer does this step, in this order:

1. Merge the plugin's pull request. Release Please then opens the release PR.
2. Do the [first publish](CONTRIBUTING.md#first-publish). The release cannot create the package on npm by itself.
3. In the release PR, change the first heading of `packages/<slug>/CHANGELOG.md` by hand:

    ```text
    before: ## 1.0.0 (2026-12-28)
    after:  ## [1.0.0] (2026-12-28)
    ```

    Pi Roam finds a version in the changelog only by the second form. Without it, "What's new" shows people who update from `1.0.0` the whole changelog instead of only the newer entries. Commit it as `chore(<slug>): mark the first release`. Do this last: Release Please may write the file again when `main` changes.

4. Wait for the checks, then merge the release PR.

[VERSIONING.md](VERSIONING.md) describes every release after that.
