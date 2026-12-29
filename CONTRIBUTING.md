# Contributing

This guide holds the rules for work in this repository. To add a plugin, read it first, then follow [TEMPLATE.md](TEMPLATE.md).

## Setup

You need Node 26.15.1 or newer (`.nvmrc` names the version CI uses) and [gitleaks](https://github.com/gitleaks/gitleaks), which the commit hook runs.

```sh
npm ci --ignore-scripts
npm run prepare
npm run check
```

`npm run prepare` turns on the two Git hooks in `.githooks/`. Before a commit, one looks for secrets and runs Biome on the staged files. The other checks the commit message.

## Branches and commits

- Work on a branch and open a pull request into `main`.
- Name the branch `<type>/<what>`, where the type is `feat`, `fix`, `chore`, `docs` or `refactor`. Use the same type in the commit.
- Write [Conventional Commits](https://www.conventionalcommits.org/) of at most 100 characters in the first line. Use the package's folder as the scope, for example `fix(template): …`.
- The pull request's title follows the same rules, because it can become the commit on `main`.
- Link the issue in the pull request's text, for example `Closes #12`.
- Mark a breaking change with `!` or a `BREAKING CHANGE:` footer. [VERSIONING.md](VERSIONING.md) says what counts as one.

## The quality gate

`npm run check` runs these steps in order and stops at the first that fails:

| Step                     | What it checks                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `npm run lint`           | Biome: lint rules, format and import order. `npm run format` fixes what it can                                     |
| `npm run typecheck`      | TypeScript, with Pi Roam's compiler options                                                                        |
| `npm run test`           | every `*.test.ts`, in Vitest                                                                                       |
| `npm run check:plugins`  | each plugin with `pi-roam plugin check`, the names and fields below, and the release registration                  |
| `npm run check:packed`   | packs each plugin as npm does, installs the packages, starts a Pi Roam server with them and builds all their parts |
| `npm run security:audit` | `npm audit` for all but development dependencies                                                                   |

[docs/ci.md](docs/ci.md) says what CI runs and what a green result proves.

## Tests

`node_modules/@earendil-works/pi-roam/docs/testing.md` says which kind of test to write and how. Here a `*.test.ts` file runs in Vitest, and a `*.test.tsx` file is a component test.

Never fake a service you don't own: no mock, no recorded answer, no stand-in server. Test your own code that reads an answer with input you write by hand. To prove that the service works, run a live check and put its command and output in the pull request.

### Component tests

A component test runs in a real browser on a real Pi Roam server. It is not part of `npm run check`, but CI runs it:

```sh
npm run test:page
```

Pi Roam looks for Chrome or Chromium by itself. If it finds none, the tests fail and say so. Then name a browser yourself:

```sh
CHROMIUM_BIN=/path/to/chrome npm run test:page
```

Playwright's headless shell works too, but Pi Roam 1.12.0 finds it only through `CHROMIUM_BIN`.

### Known limitation: component tests and dependencies

With Pi Roam 1.12.0, a component test fails if its plugin has a runtime dependency: `resolves outside the node_modules its package.json installs to`. This is a limit of Pi Roam's test kit, tracked in [issue #5](https://github.com/jmcombs/pi-roam-plugins/issues/5). The plugin itself installs and runs.

Such a test turns CI red. Do not skip, delete or hide it to get a green check. Ask the maintainer how to go on.

A server test with `kindServer`, like the template's, still works. A test with `testServer` works if it loads the whole repository and not the plugin's folder:

```ts
const server = await testServer({ plugins: ["."] }, context);
```

## Plugins

### Names and fields

| What             | Value                     |
| ---------------- | ------------------------- |
| Folder           | `packages/<slug>`         |
| npm package      | `@jmcombs/pi-roam-<slug>` |
| Name of a plugin | `jmcombs.<slug>`          |

`plugin.json`, `plugin.ts` and the files of the plugin's parts, such as `server.ts` and `web.tsx`, sit at the top of the package. Tests go in `test/`. Do not add a `src/` folder: the component tests of Pi Roam 1.12.0 look for `web.tsx` only beside `plugin.json`.

Each `package.json` needs:

- `name` as above, `version` and `description`
- `license`: `MIT`, with a copy of `LICENSE` in the package
- `author`: `Jeremy Combs`
- `keywords` with `pi-roam-plugin`
- `engines.node`: `>=26.15.1`
- `repository.directory`: `packages/<slug>`
- `@earendil-works/pi-roam` in `peerDependencies` and `devDependencies`

`plugin.json` has the same version. After the first release, only Release Please changes versions.

### Pi Roam's API

Use only the API that Pi Roam gives plugins: its `/v1` entry points and the host packages of a page, such as React and Elanor. Do not import Pi Roam's internal files, and do not build a way around the API. If it lacks something you need, stop and ask the maintainer.

The peer range of `@earendil-works/pi-roam` says which versions a plugin runs on. Pi Roam refuses to install a plugin whose range does not include the running version. Raise the range in the pull request that first uses something newer, in `peerDependencies` and `devDependencies`.

### Dependencies

Add a runtime dependency to the plugin that needs it:

```sh
npm install <name> --workspace packages/<slug> --ignore-scripts
```

Commit `package-lock.json` with it. For a new plugin, run `npm install --ignore-scripts` once before this, or npm saves nothing and does not say so.

- Never put `@earendil-works/pi-roam`, React, Elanor or another host package in `dependencies`. The running Pi provides them, and Pi Roam refuses a plugin that lists one.
- Pi Roam installs dependencies without their install scripts, so a dependency that needs one does not work.
- Read the known limitation above first.

Do not add an `.npmrc` file. Pi Roam refuses a `git:` source that has one: "a source may not configure npm".

### Secrets

Never put a secret in a file, a log or a text that an agent reads. A plugin keeps a credential in Pi Roam's vault: see "I want to keep a secret for a thing" in `node_modules/@earendil-works/pi-roam/docs/recipes.md`. gitleaks looks for secrets before each commit and in CI, but it knows only common formats.

## Branch Protection

The GitHub ruleset "Protect main" protects `main`:

- Nobody deletes the branch or force-pushes to it, and its history is linear, so merge with squash or rebase.
- Every change needs a pull request with one approval from a code owner. `.github/CODEOWNERS` names `@jmcombs`. A new push cancels earlier approvals.
- `Quality Gate (Node 26)`, `Commit Messages` and `Secrets` must be green, and the branch must be up to date with `main`. The ruleset knows the checks by these names, so do not rename them.

Repository admins can bypass the ruleset. GitHub lets nobody approve their own pull request, so one by `@jmcombs` always shows "review required" and he merges it with the bypass. The bypass skips the checks too. Before he uses it, he confirms that all three are green on the newest commit and that the branch is up to date.

Do not change the ruleset or `CODEOWNERS` without the maintainer.

## First publish

Release Please publishes to npm from GitHub Actions through [Trusted Publishing](https://docs.npmjs.com/trusted-publishers), so no npm token is stored. npm can set that up only for a package that exists. The maintainer therefore publishes each new plugin once by hand, after its pull request is merged and before its first release PR is.

1. Publish the plugin from `main`, where its version is still `0.0.0`:

    ```sh
    git checkout main
    git pull --ff-only
    npm whoami
    npm publish --workspace=packages/<slug> --access public
    npm view @jmcombs/pi-roam-<slug> version
    ```

    `npm whoami` must print your npm user; if it does not, run `npm login`. The last command must print `0.0.0`.

2. On npmjs.com, open the package's settings and add a **Trusted Publisher** for GitHub Actions:

    | Field                | Value                |
    | -------------------- | -------------------- |
    | Organization or user | `jmcombs`            |
    | Repository           | `pi-roam-plugins`    |
    | Workflow filename    | `release-please.yml` |
    | Environment name     | leave it empty       |
    | Allowed actions      | allow `npm publish`  |

3. Merge the release PR within two days. npm drops a new Trusted Publisher that has not published by then. [TEMPLATE.md](TEMPLATE.md#9-make-the-first-release) names the one change to make in that release PR first.

Every later release needs only the merge of its release PR.
