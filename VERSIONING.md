# Versioning

Each plugin has its own version and follows [Semantic Versioning](https://semver.org/). [Release Please](https://github.com/googleapis/release-please) works out the next version from the commits on `main` that change files of the plugin's folder.

## Which commit makes which release

| Commit                                           | Release | Example           |
| ------------------------------------------------ | ------- | ----------------- |
| any type with `!` or a `BREAKING CHANGE:` footer | major   | `1.4.2` → `2.0.0` |
| `feat`                                           | minor   | `1.4.2` → `1.5.0` |
| `fix`, `perf`                                    | patch   | `1.4.2` → `1.4.3` |

Other types, such as `chore`, `docs` and `refactor`, make no release by themselves. If people should get a change, give it a type from the table. That holds for a new version of a runtime dependency too.

## First release

A new plugin is registered at `0.0.0`. Its first release is `1.0.0`, whichever type of the table starts it. Before that release, do the [first publish](CONTRIBUTING.md#first-publish).

`packages/template` is private and is never released.

## What is public API

For a plugin, the public API is all that people, their agents and other plugins rely on:

- **Contract files.** What `contract.ts` and the other `contract.*.ts` files export through `exports` in `package.json`.
- **Kinds.** Their names, and the name and shape of their state.
- **Ticks and methods.** Their names, what a tick gives, who has it by default, and what a method takes and answers.
- **Agent tools.** Their names, input and output. A tool's name contains the names of its plugin and kind.
- **Settings.** Their names, values and defaults.
- **Stored data.** What people already have in their Pi.

To remove or rename any of these, or to change what it means, is a breaking change. To add a kind, a method, a tool or an optional input is a feature.

Stored data has a rule of its own. Once a version has run somewhere, its data changes only through a new version of the stored definition and a migration, with a test that opens the old data. Never edit a stored definition in place: Pi Roam then refuses the store and the data stays unread. A renamed kind or table is a new one, and the old data does not follow. `node_modules/@earendil-works/pi-roam/docs/data.md` says how to write the migration.

## Release flow

1. A pull request with a commit from the table is merged into `main`.
2. Release Please opens a release PR for each plugin it changed, or updates the open one. It sets the version in `package.json`, `plugin.json` and `.release-please-manifest.json`, and writes `CHANGELOG.md`.
3. The maintainer reviews the release PR and merges it. Nothing is published before that.
4. Release Please creates the tag and the GitHub Release, and the job `Publish @jmcombs/pi-roam-<slug>` publishes the package to npm.

Tags are `<slug>/v<version>`, for example `example/v1.2.0`.

Do not change versions by hand, and do not create tags or publish by hand after the first publish.

### If the publish fails

The tag and the GitHub Release exist by then. Fix the cause, then re-run only the failed job, on the run's page in GitHub or with:

```sh
gh run rerun <run-id> --failed
```

Do not re-run the whole workflow. Release Please would find nothing new to release, so nothing would be published.

## Release notes

They are the same entries in three places:

- `CHANGELOG.md` in the plugin's package
- the GitHub Release of the tag
- "What's new" on the plugin's page in Pi Roam, after an update. It shows the entries of `CHANGELOG.md` that are newer than the version before the update.

The subjects of `feat`, `fix` and `perf` commits become these entries, so write them for the people who use the plugin.
