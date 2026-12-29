# pi-roam-plugins: a repository for Jeremy's Pi Roam plugins

This plan turns the empty repository `~/Projects/pi-roam-plugins` into an npm workspaces monorepo for Pi Roam plugins, modelled on `~/Projects/pi-extensions`. It copies that repository's structure and standards where they fit, and replaces what only makes sense for Pi coding agent extensions with Pi Roam's own checks. It ends with a tested starter plugin, a quality gate in CI, release automation, and the contributor guides. It builds no real plugin; the first one has a plan of its own.

## Authoritative sources

House rules (binding):

- `~/.pi/agent/AGENTS.md`
- `~/.pi/agent/skills/`: `repo-layout`, `git-hygiene`, `testing-standards`, `typescript-standards`, `phase-build`, `phase-verify` (`SKILL.md` and `examples.md` in each)

The model repository, read only, never changed by this plan:

- `~/Projects/pi-extensions` at commit `ebe38cc`: `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `TEMPLATE.md`, `VERSIONING.md`, `docs/ci.md`, `package.json`, `packages/_template/`, `scripts/sync-versions.mjs`, `.github/`, `.husky/`, `release-please-config.json`, `commitlint.config.js`, `.npmrc`, `LICENSE`

Pi Roam, from the npm package `@earendil-works/pi-roam@1.12.0` (after `npm ci` these are under `node_modules/@earendil-works/pi-roam/`):

- `docs/writing-plugins.md` steps 1, 2 and 8: the files of a plugin, its scripts, how to share it
- `docs/plugins.md` section 1: the manifest, and "Layouts" (layout E, npm workspaces, is this repository's)
- `docs/testing.md`: which test to write, and the test loader for component tests
- `docs/target-api.md` "Plugin sources": what `npm:`, `git:` and folder sources accept
- `examples/hello/`: the starter plugin, the same files `pi-roam plugin new` writes
- `config/biome.plugin.json`, `config/tsconfig.plugin.json`: Pi Roam's own lint rules and compiler options

Release Please: `schemas/config.json` in <https://github.com/googleapis/release-please> (`extra-files`), and the first changelog heading it writes, seen in `~/Projects/pi-extensions/packages/omlx/CHANGELOG.md` line 3.

GitHub: "Troubleshooting required status checks" (a job skipped by a condition reports "Success") and "Events that trigger workflows" (the types `pull_request` runs on by default do not include `edited`), both on <https://docs.github.com>.

## How to use this document

- The **builder** implements exactly one phase, proves every Testing Gate with **real command output**, opens a PR, and stops. It never ticks checkboxes and never merges.
- A **fresh verifier** re-derives each gate from real output and returns PASS, CONDITIONAL PASS, FAIL or BLOCKED.
- **Max 3 build→verify rounds** per phase. The 3rd FAIL escalates to the human.
- **Checkboxes are ticked by the merger only**, inside the approved phase PR at merge time. Merges are human-gated.
- **TODO file paths are literal specs.** Build exactly what they say, where they say.
- **Deviations during BUILD:** stop and escalate to the human.
- Tests may inject **fixture** names. Fixture values are not production freezes.

## Environment capabilities

| Capability      | Available here? | Note                                                                                                                                                                                                                                   |
| --------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chromium`      | local           | Component tests need a browser. Playwright's headless shell is on this Mac at the path in the gate. Pi Roam 1.12.0 does not find it by itself, so the gate sets `CHROMIUM_BIN`. GitHub's Ubuntu runners have `/usr/bin/google-chrome`. |
| `github-remote` | local           | `gh` is signed in as `jmcombs`. The remote has existed since "Before Phase 1".                                                                                                                                                         |
| `merged-main`   | human           | Release Please runs only on a push to `main`, and only the human may merge.                                                                                                                                                            |

## Git & PR conventions

- `git-hygiene` applies: one branch per phase, Conventional Commits, commit type equal to the branch prefix, nothing on `main` after the first commit, a GitHub Issue per phase and `Closes #<n>` in the PR body, no AI attribution anywhere.
- One PR per phase, with green CI. Merges are human-gated. The merger ticks the checkboxes inside the approved phase PR.
- Scope a commit to the package folder where one applies, for example `chore(template): …`.
- PLAN.md is formatted by Biome like every other file. After ticking boxes or adding an Appendix E row, the merger runs `npm run format` before committing.
- **A PR by `jmcombs` always shows "review required".** The ruleset asks for a code owner's approval, `jmcombs` is the only one, and GitHub lets nobody approve their own PR. That is expected: it is no finding, and nobody changes the ruleset, `CODEOWNERS` or the bypass for it. The human merges with the admin bypass (`gh pr merge --admin`). The bypass skips the checks too, so first confirm that all three are green on the newest commit and that the branch is up to date with `main`.

**Before Phase 1:** done. The human approved the public repository `jmcombs/pi-roam-plugins` and its first commit.

**Before Phase 2:** the ruleset "Protect main" (`30734845`, the rules of `pi-extensions` with this repository's three checks), Dependabot alerts and security updates, and the secrets `APP_CLIENT_ID` and `APP_PRIVATE_KEY` are in place. The human gives the GitHub App that `pi-extensions` releases with access to this repository before he merges Phase 2.

## Summary of phases

| Phase | Scope                                                  | Entry | Branch type |
| ----- | ------------------------------------------------------ | ----- | ----------- |
| 1     | Workspace, tooling, starter plugin, quality gate in CI | —     | `chore`     |
| 2     | Releases, Dependabot, and what a real plugin needs     | 1     | `chore`     |
| 3     | Contributor guides                                     | 1, 2  | `docs`      |

## Phase 1 — Workspace, starter plugin and quality gate

- **Entry:** none. "Before Phase 1" is done.
- **Shippable as:** a repository where `npm run check` and CI prove a working starter plugin.

**Skills:** phase-build, testing-standards, git-hygiene, repo-layout, typescript-standards

### Objectives & Scope

Set up the npm workspace and its tooling, one starter plugin in `packages/template/` that every check covers, and the CI that runs those checks. Branch: `chore/repository-scaffold`.

**Out:**

- oh-my-pi and pi load checks, `docker/`, `extension-host-exceptions.json`, `scripts/*host-compat*`, `register-tool-parameters.test.ts`, the `pi-package` keyword and the `pi` manifest: a Pi Roam plugin loads in neither host. `pi-roam plugin check` and a component test on a real Pi Roam server replace them.
- 1Password shell plugin data, dashboards, acceptance artifacts, `assets/`, design files: each serves one extension or the pi.dev gallery.
- `secretlint`: `git-hygiene` already requires gitleaks, which does the same job.
- Husky: its hook folder holds only wrappers, so `git-hygiene`'s hook check fails with it. Two committed scripts and `core.hooksPath` do the same with no dependency.
- `tsx`, `typecheck.mjs`, `check-biome-config.mjs`, `check-audit.mjs`, `check-dependabot-ignores.mjs`, `exception-expiry.mjs`: Node 26 runs TypeScript itself, there is always a TypeScript file, `biome.json` names no schema version, and there are no exceptions to expire. Add one back when a real exception appears.
- Node 22 and 24 in CI: Pi Roam needs Node 26.15.1 or newer.
- Any real plugin, and tests that need a virtual machine.

### Architectural Constraints

- **Names.** Folder `packages/<slug>`, npm package `@jmcombs/pi-roam-<slug>`, plugin name `jmcombs.<slug>`. Prefer a one-word slug: `pi-roam plugin check` warns that a dash reads as an underscore in tool names.
- **Preset.** `repo-layout` Monorepo, without `apps/`, because nothing here is deployed.
- **A package is flat.** `plugin.json`, `plugin.ts` and the facet files sit at the package's top, tests in `test/`, as Pi Roam's starter does. `repo-layout`'s `src/` cannot be used: the component test loader of Pi Roam 1.12.0 looks for `web.tsx` only beside `plugin.json` (`dist/src/api/v1/testing/in-page/bundle.js` line 214), and with `src/` those tests time out. The "tests mirror src" row does not apply.
- **`chord.plugins` in the root `package.json` is required.** Without it, Pi Roam refuses the repository as a `git:` or folder source: "no plugin found: list your plugins in chord.plugins". The template is excluded there, so nobody installs it.
- **`@earendil-works/pi-roam`** is a peer and a dev dependency, both `^1.12.0`, never a dependency. The same goes for React, Elanor and the other host packages. The committed `package-lock.json` keeps CI repeatable.
- **No build.** Plugins ship as TypeScript source.
- **`plugin.json` and `package.json` have the same version.** The template stays at `0.0.0` and `private`.
- **A package's `README.md` starts with `# <title>`, then a paragraph.** Pi Roam refuses a badge block above it. Badges go below.
- **Format.** 4 spaces and 100 columns, from `typescript-standards`. One `biome.json` with no `extends`. It carries Pi Roam's React and `useMakeState` rules by hand, but not its `noNonNullAssertion: off`.
- **Two test runners, one for each kind of test.** `*.test.ts` runs in Vitest. `*.test.tsx` runs in a real browser through Pi Roam's own loader, because nothing else can run it.
- **The check names** `Quality Gate (Node 26)`, `Commit Messages` and `Secrets` are named in the ruleset. Do not rename them.
- **Never run `pi-roam plugin new` here.** It adds the new folder to the Pi that is running on the machine. Copy the starter's files from `node_modules` instead.

### Actionable TODOs

- [x] `.gitignore`: the lines `node_modules/`, `.claude/`, `.pi/`, `/logs/*`, `!/logs/.gitkeep`, `.env`, `.env.*`, `!.env.example`, `.DS_Store`, `coverage/`, `*.tgz`, `*.log`.
- [x] `.nvmrc`: `26.15.1`.
- [x] `.npmrc`: a copy of `~/Projects/pi-extensions/.npmrc` (`engine-strict=true`, `fund=false`, `package-lock=true`).
- [x] `.editorconfig`: the house file, copied from `~/.pi/agent/skills/swift-standards/examples.md`, section "`.editorconfig`".
- [x] `LICENSE`: a copy of `~/Projects/pi-extensions/LICENSE`.
- [x] `README.md`: a title, one paragraph, and the line `Layout preset: Monorepo`. Phase 3 completes it.
- [x] `package.json`: `name` `pi-roam-plugins`, `private` true, `type` `module`, `license` `MIT`, `author` `Jeremy Combs`, `workspaces` `["packages/*"]`, `engines.node` `>=26.15.1`, and:

    ```json
    {
        "chord": { "plugins": ["packages/*", "!packages/template"] },
        "scripts": {
            "lint": "biome ci --error-on-warnings .",
            "format": "biome check --write .",
            "typecheck": "tsc --noEmit",
            "test": "vitest run --no-cache --no-fsModuleCache",
            "test:page": "node --disable-warning=ExperimentalWarning --import @earendil-works/pi-roam/v1/testing/register --test --test-timeout=120000 --test-force-exit \"packages/*/test/**/*.test.tsx\"",
            "check:plugins": "node scripts/check-plugins.ts",
            "security:audit": "npm audit --omit=dev",
            "check": "npm run lint && npm run typecheck && npm run test && npm run check:plugins && npm run security:audit",
            "prepare": "git config core.hooksPath .githooks"
        },
        "devDependencies": {
            "@biomejs/biome": "^2.6.12",
            "@commitlint/cli": "^21.3.0",
            "@commitlint/config-conventional": "^21.3.0",
            "@earendil-works/pi-roam": "^1.12.0",
            "@testing-library/dom": "^10.4.2",
            "@types/node": "^26.6.12",
            "typescript": "^7.1.2",
            "vitest": "^5.1.2"
        }
    }
    ```

- [x] `package-lock.json`: written by `npm install --ignore-scripts`, committed.
- [x] `tsconfig.json`: `extends` `@earendil-works/pi-roam/tsconfig.plugin.json`; `include` `packages/*/*.ts`, `packages/*/*.tsx`, `packages/*/test`, `scripts`, `vitest.config.ts`.
- [x] `biome.json`:

    ```json
    {
        "vcs": { "enabled": true, "clientKind": "git", "useIgnoreFile": true },
        "formatter": { "indentStyle": "space", "indentWidth": 4, "lineWidth": 100 },
        "json": { "formatter": { "expand": "always" } },
        "linter": {
            "domains": { "react": "recommended" },
            "rules": {
                "preset": "recommended",
                "correctness": {
                    "useExhaustiveDependencies": {
                        "level": "error",
                        "options": { "hooks": [{ "name": "useMakeState", "closureIndex": 1, "dependenciesIndex": 2 }] }
                    }
                }
            }
        }
    }
    ```

    `expand: always` is there because npm and Release Please write every list over several lines. Run `npm run format` once all files exist; it lays out this file and the others.

- [x] `vitest.config.ts`: `test.include` is `packages/*/test/**/*.test.ts` and `scripts/**/*.test.ts`.
- [x] `.commitlintrc.json`: `extends` `["@commitlint/config-conventional"]`; `rules` `"scope-enum": [0]` and `"header-max-length": [2, "always", 100]`. The rules of `pi-extensions`, as JSON because `repo-layout` allows no script file at the top.
- [x] `.githooks/pre-commit`: executable `sh`, `set -e`, then `gitleaks git --pre-commit --staged --redact --no-banner .`, then `./node_modules/.bin/biome check --staged --error-on-warnings --no-errors-on-unmatched`.
- [x] `.githooks/commit-msg`: executable `sh`, `exec ./node_modules/.bin/commitlint --edit "$1"`.
- [x] `packages/template/package.json`: `name` `@jmcombs/pi-roam-template`, `version` `0.0.0`, `private` true, `description` `A starter plugin: a counter with a view.`, `keywords` `["pi-roam-plugin"]`, `homepage` `https://github.com/jmcombs/pi-roam-plugins/tree/main/packages/template#readme`, `bugs.url` `https://github.com/jmcombs/pi-roam-plugins/issues`, `repository` (`type` `git`, `url` `git+https://github.com/jmcombs/pi-roam-plugins.git`, `directory` `packages/template`), `license` `MIT`, `author` `Jeremy Combs`, `type` `module`, `exports` `{"./contract": "./contract.ts"}`, `files` `["/*.ts", "/*.tsx", "plugin.json", "CHANGELOG.md"]`, `engines.node` `>=26.15.1`, `peerDependencies` `{"@earendil-works/pi-roam": "^1.12.0"}`, `devDependencies` `{"@earendil-works/pi-roam": "^1.12.0"}`.
- [x] `packages/template/plugin.json`: `$schema` `https://pi.dev/schemas/pi-roam-plugin.schema.json`, `name` `jmcombs.template`, `version` `0.0.0`, `title` `Template`, `description` as in `package.json`.
- [x] `packages/template/tsconfig.json`: `extends` `@earendil-works/pi-roam/tsconfig.plugin.json`; `include` `*.ts`, `*.tsx`, `test`.
- [x] `packages/template/README.md`: `# Template`, then the description as its paragraph.
- [x] `packages/template/LICENSE`: a copy of the root `LICENSE`.
- [x] `packages/template/plugin.ts`, `packages/template/contract.ts` and `packages/template/messages.ts`: copied from `node_modules/@earendil-works/pi-roam/examples/hello/`, with `acme.hello` changed to `jmcombs.template` and `helloPlugin` to `templatePlugin`.
- [x] `packages/template/server.ts`: copied and renamed the same way. For the explicit types rule, `implement` takes `({ thing, self }: Args)` with `type Args = ThingImplementArgs<typeof CounterKind.contract, IdOf<typeof CounterKind>>`, and `increment` takes `(ctx: Ctx<PiRoamPrincipal>)`. `ThingImplementArgs` comes from `@earendil-works/pi-roam/v1/server`; `Ctx`, `IdOf` and `PiRoamPrincipal` from `@earendil-works/pi-roam/v1`.
- [x] `packages/template/web.tsx`: copied and renamed the same way. `CounterScreen` returns `ReactNode`, a type import from `react`.
- [x] `packages/template/test/server.test.ts`: copied from `examples/hello/test/` and renamed. `afterEach`, `beforeEach` and `it` come from `vitest`. Each `!` becomes an `assert.ok` that the member is there (or, for a Viewer's `increment`, is not) before it is used.
- [x] `packages/template/test/counter-view.test.tsx`: copied from `examples/hello/test/` and renamed. It keeps `it` from `node:test`.
- [x] `scripts/check-plugins.ts`: exports `conventionProblems(slug, packageJson, pluginJson): string[]`, one problem for each of these that is wrong: npm name, plugin name, `license` `MIT`, `author` `Jeremy Combs`, `engines.node` `>=26.15.1`, `repository.directory`, keyword `pi-roam-plugin`. Run directly (`import.meta.main`), it goes through every folder of `packages/`, runs `node_modules/.bin/pi-roam plugin check <folder>`, adds the convention problems and a missing `LICENSE`, prints each problem, and exits 1 if there is any or if a plugin check failed. Warnings of `plugin check` are printed and do not fail: Release Please writes a package's first changelog heading without brackets, which it warns about.
- [x] `scripts/check-plugins.test.ts`: 8 Vitest cases for `conventionProblems`: a correct package has no problem, and each of the seven rules, broken alone, gives exactly one problem that names it.
- [x] `.github/CODEOWNERS`: `* @jmcombs`, with the comment of `pi-extensions` naming this repository.
- [x] `.github/workflows/ci.yml`: on `pull_request` to `main`, `permissions: contents: read`, `actions/checkout@v7` with `fetch-depth: 0`, `actions/setup-node@v7` with `node-version-file: .nvmrc` and `cache: npm`, installs with `npm ci --ignore-scripts`, and three jobs on `ubuntu-latest`:
    - `Quality Gate (Node 26)`: `npm run check`, then `npm run test:page` with `CHROMIUM_BIN: /usr/bin/google-chrome`.
    - `Commit Messages`: `./node_modules/.bin/commitlint --from ${{ github.event.pull_request.base.sha }} --to ${{ github.event.pull_request.head.sha }}`.
    - `Secrets`: no Node. It downloads `https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz`, checks its SHA-256 `551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb`, and runs `gitleaks git --no-banner --redact .`.

### Testing Gates

| Criterion                                                   | Command                                                                                                                                                                                                       | Expected                                                                                                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Clean install                                               | `npm ci --ignore-scripts`                                                                                                                                                                                     | Exit 0                                                                                                                                         |
| Quality gate                                                | `npm run check`                                                                                                                                                                                               | Exit 0; prints `Tests  10 passed (10)`, `packages/template: no findings` and `found 0 vulnerabilities`                                         |
| Component tests on a real Pi Roam server; needs: `chromium` | `CHROMIUM_BIN="$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell" npm run test:page`                                                      | Exit 0; `pass 2`, `fail 0`, `skipped 0`                                                                                                        |
| The plugin check can fail                                   | `(S="$(mktemp -d)" && trap 'rm -rf "$S"' EXIT && git clone -q . "$S/r" && cd "$S/r" && npm ci --ignore-scripts --silent && npm pkg set version=9.9.9 --workspace packages/template && npm run check:plugins)` | Exit 1; `version "9.9.9" is not plugin.json's 0.0.0`                                                                                           |
| The npm package holds the plugin and no tests               | `npm pack --dry-run --json --workspace packages/template`                                                                                                                                                     | `files` lists exactly `LICENSE`, `README.md`, `contract.ts`, `messages.ts`, `package.json`, `plugin.json`, `plugin.ts`, `server.ts`, `web.tsx` |
| Explicit types                                              | `./node_modules/.bin/biome lint --only=nursery/useExplicitType .`                                                                                                                                             | Exit 0                                                                                                                                         |
| A bad commit message is refused                             | `./node_modules/.bin/commitlint <<< 'bad message'`                                                                                                                                                            | Exit 1; `type may not be empty`                                                                                                                |
| Hooks are on in the working clone                           | `npm run prepare && grep -c 'gitleaks git --pre-commit' "$(git rev-parse --git-path hooks)/pre-commit"`                                                                                                       | Exit 0; `1`                                                                                                                                    |
| Nothing left of the extension checks                        | `git grep -n -e 'oh-my-pi' -e 'pi-package' -e 'pi-coding-agent' -- . ':!PLAN.md' ':!package-lock.json'`                                                                                                       | No output, exit 1                                                                                                                              |
| CI is green; needs: `github-remote`                         | `gh pr checks`                                                                                                                                                                                                | `Quality Gate (Node 26)`, `Commit Messages` and `Secrets` all `pass`                                                                           |

## Phase 2 — Releases, and what a real plugin needs

- **Entry:** Phase 1 merged. "Before Phase 2" is done, but for the App's access, which the last gate proves.
- **Shippable as:** a repository that can test, pack and release a plugin with subfolders and runtime dependencies, but for the component tests of a plugin with a runtime dependency (issue #5).

**Skills:** phase-build, testing-standards, git-hygiene, repo-layout, typescript-standards

### Objectives & Scope

Add Release Please with one release per package, publishing to npm without a stored token, and Dependabot. Fix what would ship a broken plugin or block its installation. Branch: `chore/release-automation`.

**Out:**

- For the first plugin's plan: npm Trusted Publishing, the first manual publish of `0.0.0`, and the proof of a release. A release PR needs a registered package on `main`, and a publish needs npm, so both stay **unproven** until then. Its precondition: the installed `typescript-standards` skill accepts `CHANGELOG.md` in the `overrides` entry of `biome.json` before the plugin is registered.
- `last-release-sha`, the Dependabot ignore for `@types/node`, `update-1p-shell-plugins.yml` and `extension-load.yml`: they belong to `pi-extensions`. `npm run check:packed` replaces the last one.

### Architectural Constraints

- Release Please owns `version` in `package.json` and `plugin.json` once a package is registered. `packages/template` is never registered.
- Tags are `<slug>/v<version>`, as in `pi-extensions`. A `git:` source installs every plugin of this repository; npm installs one.
- **No `.npmrc`.** Pi Roam refuses a `git:` source that has one: "a source may not configure npm". This replaces Phase 1's file.
- **npm's normal workspace layout,** as in `pi-extensions`. This phase adds no dependency, so `package-lock.json` stays as it is on `main`.
- **Known limitation, issue #5.** With Pi Roam 1.12.0, a component test of a plugin with a runtime dependency fails: "resolves outside the node_modules its package.json installs to". Its server tests work when they load the repository, `testServer({ plugins: ["."] })`. Until Pi Roam is fixed, such a component test turns CI red, and nothing here may skip or hide it.
- **Component test files run one at a time.** Each builds Pi Roam's page first, 23 to 32 seconds on this Mac. Two at once took 218 seconds instead of 46.
- **Release Please writes each plugin's `CHANGELOG.md`,** which Pi Roam shows as "What's new". It does not pass Biome's formatter, so registering a plugin adds `packages/<slug>/CHANGELOG.md` to the one `overrides` entry of `biome.json`: `{"includes": ["packages/<slug>/CHANGELOG.md"], "formatter": {"enabled": false}}`, exact paths only. This is allowed once the installed `typescript-standards` skill accepts `CHANGELOG.md` in that entry, which must be so before the first plugin is registered. No plugin is registered yet, so this phase adds no entry. If a path is missing, `npm run lint` fails on that plugin's release PR.
- **A PR title is untrusted** and may become the squash commit's subject. It reaches commitlint only through the environment variable `PR_TITLE`. A title over 100 characters, such as a long one of Dependabot's, is shortened by hand.
- **On `edited`, all three jobs run in full.** GitHub counts a skipped job as passed, so an `if` on a job could turn a red check green.

### Actionable TODOs

- [x] `.npmrc`: deleted.
- [x] `package.json`: `test:page` takes `packages/**/*.test.tsx` and `--test-concurrency=1`; add `"check:packed": "node --disable-warning=ExperimentalWarning scripts/check-packed.ts"`; `check` runs `check:packed` after `check:plugins`.
- [x] `tsconfig.json` and `packages/template/tsconfig.json`: `include` becomes `["."]`.
- [x] `packages/template/package.json`: `files` becomes `["*", "!**/.*", "!test", "!**/*.test.*", "!tsconfig.json"]`.
- [x] `biome.json`: add `"nursery": { "useExplicitType": "error" }` to `linter.rules`.
- [x] `vitest.config.ts`: `include` becomes `packages/**/*.test.ts` and `scripts/**/*.test.ts`; `testTimeout` and `hookTimeout` are `120_000`, the limit Pi Roam's own scripts use.
- [x] `scripts/check-packed.ts`: in a temporary folder outside the repository, it packs every package of `packages/`, unpacks each into `plugins/<slug>`, and runs `npm install --omit=dev --legacy-peer-deps --ignore-scripts` there, as Pi Roam does. With `workerScripts` and `testServer` from `@earendil-works/pi-roam/v1/testing` it builds the worker parts, starts a server with all the plugins, and fetches `/` once, which builds the page parts. It prints one problem for each failed worker part, each entry of the server's `errors`, and a start that rejects, and exits 1 if there is any. It removes the folder on every path, also when SIGINT, SIGTERM or SIGHUP ends it.
- [x] `scripts/check-plugins.ts`: also exports `releaseProblems(packages, registered, versions): string[]`, where `packages` maps a slug to its `package.json`, `registered` is `packages` of the config, and `versions` is the manifest. A package that is not `private` must be registered under `packages/<slug>` with exactly `release-type` `node`, `component` `<slug>`, `package-name` its npm name, `changelog-path` `CHANGELOG.md` and `extra-files` `[{"type": "json", "path": "plugin.json", "jsonpath": "$.version"}]`, and its manifest version must equal its `package.json`'s. A registered path with no such package is a problem. The script prints these problems too and exits 1 on any.
- [x] `scripts/check-plugins.test.ts`: 5 more cases, for `releaseProblems`: a registered package has no problem; one with no config entry, one with another manifest version, and a registered path with no package each give one problem naming the path; a `private` package needs no entry.
- [x] `release-please-config.json`: the file of `pi-extensions` without `last-release-sha`, and with `"packages": {}`.
- [x] `.release-please-manifest.json`: `{}`.
- [x] `.github/workflows/release-please.yml`: the workflow of `pi-extensions` with `pi-roam-plugins` as the App token's repository, `@jmcombs/pi-roam-${{ matrix.package.name }}` in the publish job's name, `npm ci --ignore-scripts`, its comment pointing to `CONTRIBUTING.md`, "First publish", and indented with 4 spaces, as `.editorconfig` asks.
- [x] `.github/dependabot.yml`: the file of `pi-extensions` without the `ignore` block and its comments, the mention of `headroom-ai`, and both `labels` lists, which name labels this repository lacks, and indented with 4 spaces, as `.editorconfig` asks.
- [x] `.github/FUNDING.yml`: a copy of the one in `pi-extensions`.
- [x] `.github/workflows/ci.yml`: `on.pull_request` gets `types` `opened`, `synchronize`, `reopened` and `edited`. The `Commit Messages` job ends with the step `Validate the pull request title`: `env` `PR_TITLE: ${{ github.event.pull_request.title }}` and, on one line, `run: ./node_modules/.bin/commitlint <<< "$PR_TITLE"`. Once the PR is open and green, set its title to `Bad title`, wait for `Commit Messages` to fail, set the right title again and wait for green, with no push in between.

### Testing Gates

| Criterion                                                                                          | Command                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Expected                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Quality gate                                                                                       | `npm run check`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Exit 0; prints `Tests  15 passed (15)` and `packages/template: no findings`                                                                                  |
| Component tests still pass; needs: `chromium`                                                      | `CHROMIUM_BIN="$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell" npm run test:page`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Exit 0; `pass 2`, `fail 0`, `skipped 0`                                                                                                                      |
| No npm configuration                                                                               | `test ! -e .npmrc`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Exit 0                                                                                                                                                       |
| Nothing is left of the shallow install                                                             | `git fetch -q origin main; git diff --quiet origin/main -- package-lock.json; echo "lockfile $?"; grep -n -e '"deps"' -e '"paths"' -e '"\.\./\.\./tsconfig\.json"' package.json tsconfig.json packages/template/tsconfig.json`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `lockfile 0` and nothing else; exit 1                                                                                                                        |
| A subfolder and a runtime dependency work in the package and on a server that loads the repository | `(S="$(mktemp -d)" && trap 'rm -rf "$S"' EXIT && git clone -q . "$S/r" && cd "$S/r" && npm ci --ignore-scripts --silent && cp -R packages/template packages/demo && sed -i.bak -e 's/jmcombs\.template/jmcombs.demo/' -e 's/pi-roam-template/pi-roam-demo/' packages/demo/{package.json,plugin.json,plugin.ts} && rm packages/demo/*.bak && npm install --ignore-scripts && npm install ms --workspace packages/demo --ignore-scripts && mkdir packages/demo/lib && printf 'import ms from "ms";\n\nexport const minute = ms(60_000);\n' > packages/demo/lib/minute.ts && printf '\nexport { minute } from "./lib/minute.ts";\n' >> packages/demo/server.ts && printf 'import { BACKGROUND_CONTEXT as context } from "@earendil-works/pi-roam/v1";\nimport { testServer } from "@earendil-works/pi-roam/v1/testing";\nimport { it } from "vitest";\n\nit("starts", async () => {\n    const server = await testServer({ plugins: ["."] }, context);\n    await server.close(context);\n});\n' > packages/demo/test/repository.test.ts && npm run check:packed && npm run test -- packages/demo/test/repository.test.ts)` | Exit 0; `Tests  1 passed (1)`                                                                                                                                |
| An undeclared dependency and a file left out of the package fail                                   | `(S="$(mktemp -d)" && trap 'rm -rf "$S"' EXIT && git clone -q . "$S/r" && cd "$S/r" && npm ci --ignore-scripts --silent && npm install ms --workspace packages/template --ignore-scripts && mkdir packages/template/lib && printf 'import ms from "ms";\n\nexport const minute = ms(60_000);\n' > packages/template/lib/minute.ts && printf '\nexport { minute } from "./lib/minute.ts";\n' >> packages/template/server.ts && npm pkg delete dependencies --workspace packages/template; npm run check:packed; echo "undeclared $?"; npm pkg set 'dependencies.ms=^2.1.3' 'files[]=!lib' --workspace packages/template; npm run check:packed; echo "left out $?")`                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `"ms": neither a host package nor in the dependencies`, `undeclared 1`, `Could not resolve "./lib/minute.ts"`, `left out 1`; no stack trace                  |
| A page and a worker that cannot be built fail                                                      | `(S="$(mktemp -d)" && trap 'rm -rf "$S"' EXIT && git clone -q . "$S/r" && cd "$S/r" && npm ci --ignore-scripts --silent && printf '\nexport * from "./lib/none.ts";\n' >> packages/template/web.tsx && printf 'import { defineFacet } from "@earendil-works/pi-roam/v1";\nimport "./lib/none.ts";\n\nexport default defineFacet(() => undefined);\n' > packages/template/worker.ts && npm run check:packed)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Exit 1; one problem names `worker.ts`, one `web.tsx`                                                                                                         |
| Tests and dotfiles stay out of the package                                                         | `(S="$(mktemp -d)" && trap 'rm -rf "$S"' EXIT && git clone -q . "$S/r" && cd "$S/r" && npm ci --ignore-scripts --silent && mkdir packages/template/lib && touch packages/template/.env packages/template/lib/a.test.ts packages/template/lib/a.css && npm pack --dry-run --json --workspace packages/template)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `files` holds `lib/a.css`, and neither `.env`, `lib/a.test.ts`, anything of `test/` nor `tsconfig.json`                                                      |
| A missing return type, a type error and a failing test in a subfolder each fail                    | `(S="$(mktemp -d)" && trap 'rm -rf "$S"' EXIT && git clone -q . "$S/r" && cd "$S/r" && npm ci --ignore-scripts --silent && mkdir packages/template/lib && printf 'export function one() {\n    return 1;\n}\n' > packages/template/lib/a.ts && printf 'export const one: number = "one";\n' > packages/template/lib/b.ts && printf 'import { expect, it } from "vitest";\n\nit("fails", () => {\n    expect(1).toBe(2);\n});\n' > packages/template/lib/c.test.ts; npm run lint; echo "lint $?"; npm run typecheck; echo "types $?"; npm run test; echo "test $?")`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `lib/a.ts:1:8 lint/nursery/useExplicitType` and `lint 1`; `lib/b.ts(1,14): error TS2322` and `types 2`; `FAIL  packages/template/lib/c.test.ts` and `test 1` |
| A public package that is not registered fails                                                      | `(S="$(mktemp -d)" && trap 'rm -rf "$S"' EXIT && git clone -q . "$S/r" && cd "$S/r" && npm ci --ignore-scripts --silent && npm pkg delete private --workspace packages/template && npm run check:plugins)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Exit 1; one problem names `release-please-config.json packages/template`, one `.release-please-manifest.json packages/template`                              |
| CI's own title step refuses a bad title                                                            | `PR_TITLE='Bad title' bash -e <(sed -n 's/^ *run: \(.*PR_TITLE.*\)$/\1/p' .github/workflows/ci.yml)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Exit 1; `type may not be empty`                                                                                                                              |
| The title is only in the environment                                                               | `grep -n -e 'pull_request.title' .github/workflows/ci.yml`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | One line: `PR_TITLE: ${{ github.event.pull_request.title }}`                                                                                                 |
| No job can be skipped                                                                              | `grep -nE -e '^ *(- )?if:' .github/workflows/ci.yml`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | No output, exit 1                                                                                                                                            |
| Nothing is left of the other repository                                                            | `grep -rn -e 'pi-extensions' -e 'Adding a New Extension' .github release-please-config.json`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | No output, exit 1                                                                                                                                            |
| Editing the title runs CI again; needs: `github-remote`                                            | `gh run list --workflow ci.yml --branch chore/release-automation --json conclusion,headSha; grep -c 'PR_TITLE: Bad title' <(gh run view "$(gh run list --workflow ci.yml --branch chore/release-automation --status failure --limit 1 --json databaseId --jq '.[0].databaseId')" --log-failed)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | A run with `failure`, and a newer one with `success` and the same `headSha`; then `1` or more. GitHub shows the PR's current title on every run              |
| CI is green; needs: `github-remote`                                                                | `gh pr checks`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `Quality Gate (Node 26)`, `Commit Messages` and `Secrets` all `pass`                                                                                         |
| Release Please runs on `main`; needs: `merged-main`                                                | `gh run list --repo jmcombs/pi-roam-plugins --workflow release-please.yml --limit 1`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | After the merge: `completed`, `success`, and no release PR, because no package is registered                                                                 |

## Phase 3 — Contributor guides

- **Entry:** Phases 1 and 2 merged.
- **Shippable as:** documentation from which a person or an agent can add a plugin.

**Skills:** phase-build, testing-standards, git-hygiene, repo-layout

### Objectives & Scope

Write the guides of `pi-extensions` for this repository: what holds here, and nothing that holds only there. Branch: `docs/contributor-guides`.

**Out:**

- Sections of `pi-extensions` on host exceptions, the expected surface of each extension, prompt-enhancer evidence, the 1Password credential API, bordered popups and gallery images.
- A list of plugins in `README.md`: there is none yet. The first plugin's plan adds it.

### Architectural Constraints

- Point to Pi Roam's docs by path instead of repeating them.
- `TEMPLATE.md` is runnable: its `sh` code fences, run in order from the repository's top, make a registered plugin named `example` that passes `npm run check`. Any other code in it uses a `text` or `json` fence.
- Commands use `npm` or `./node_modules/.bin/`, never `npx`.
- A path under `node_modules` is written in backticks, never as a link: it is dead on GitHub.

### Actionable TODOs

- [x] `README.md`: what this is; installing one plugin (`pi-roam plugin install npm:@jmcombs/pi-roam-<slug>`, or **Add plugin** on the Plugins page) or all (`git:github.com/jmcombs/pi-roam-plugins`); requirements (Node 26.15.1 or newer, Pi Roam 1.12 or newer); the folder tree and `Layout preset: Monorepo`; `npm run check`; links to the other guides; sponsor links; license.
- [x] `CONTRIBUTING.md`: setup (`npm ci --ignore-scripts`, `npm run prepare`); branches and commits; the steps of `npm run check`; component tests and `CHROMIUM_BIN`; names and required `package.json` fields; adding a dependency with `npm install <name> --workspace packages/<slug>`; why there is no `.npmrc`; the known limitation of component tests, with a link to issue #5, and how a server test loads the repository instead; use only Pi Roam's `/v1` API, and stop and ask when it lacks something; raise the peer range in the PR that first uses something newer; no fakes of outside services (`testing-standards`); no secret in a file, a log or an agent's text; the "Protect main" ruleset; and "First publish", the one-time manual publish and npm Trusted Publishing, from `pi-extensions` with this repository's names.
- [x] `TEMPLATE.md`: choosing a slug; in `sh` fences, copying `packages/template` to `packages/example`, replacing `jmcombs.template`, `pi-roam-template`, `packages/template`, `templatePlugin` (camel case for a dashed slug) and the title `Template`, removing `private`, registering the package in `release-please-config.json` and `.release-please-manifest.json` at `0.0.0` and its `CHANGELOG.md` in the `overrides` of `biome.json`, `npm install`, `npm run format` and `npm run check`; then the description in both manifests and the README; `npm install` comes before adding a dependency, because npm silently saves none for a package its lockfile does not know; a runtime dependency makes the copied component test fail until issue #5 is fixed, with a link to it; `node_modules/@earendil-works/pi-roam/docs/recipes.md` for a page, a worker or agent tools; the PR title `feat(<slug>): …`, which makes the first release `1.0.0`; "First publish" before that release PR is merged; and, last thing before merging it, changing the changelog's first heading by hand from `## 1.0.0 (…)` to `## [1.0.0] (…)`: Pi Roam reads only the second form, and without it shows no "What's new" to whoever updates from that version. It says why `pi-roam plugin new` is not used.
- [x] `VERSIONING.md`: the semver policy, first release, release flow and tags of `pi-extensions`; where the release notes are (`CHANGELOG.md`, the GitHub Release and "What's new"); a failed publish is re-run from its job. "What is public API" is rewritten for a plugin: contract files, kinds, ticks and methods, agent tools, settings, and stored data, which changes only by a new version and a migration (Pi Roam's `docs/data.md`).
- [x] `docs/ci.md`: for each of the three checks, Release Please and Dependabot: when it runs, what a green result proves, and what it does not.
- [x] `AGENTS.md`: the sources of truth, the architecture in one paragraph, the rules (names, flat packages, peer dependency, no `.npmrc`, the limitation of issue #5, only the `/v1` API, no `pi-roam plugin new`, no work on `main`, no change to the ruleset or `CODEOWNERS`, release PRs are the human's), and the useful commands.

### Testing Gates

| Criterion                              | Command                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Expected                                                             |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `TEMPLATE.md` works as written         | `(S="$(mktemp -d)" && trap 'rm -rf "$S"' EXIT && git clone -q . "$S/r" && cd "$S/r" && npm ci --ignore-scripts --silent && bash -e <(awk '/^\140\140\140sh$/{p=1;next} /^\140/{p=0} p' TEMPLATE.md) && test -d packages/example && jq -e '."packages/example" == "0.0.0"' .release-please-manifest.json && printf '# Changelog\n\n## 1.0.0 (2026-12-28)\n\n\n### Features\n\n* first\n' > packages/example/CHANGELOG.md && npm run lint && rm packages/example/CHANGELOG.md && ./node_modules/.bin/pi-roam plugin check .)` | Exit 0; the last line ends with `no findings`                        |
| Every relative link has a target       | `node -e 'const fs=require("fs"),p=require("path");let n=0,bad=0;for(const f of ["README.md","CONTRIBUTING.md","TEMPLATE.md","VERSIONING.md","AGENTS.md","docs/ci.md"])for(const m of fs.readFileSync(f,"utf8").matchAll(/\]\((?!https?:)([^)#]+)/g)){n++;if(!(!/node_modules/.test(m[1])&&fs.existsSync(p.join(p.dirname(f),m[1])))){bad++;console.log(f,m[1])}}console.log(n+" links, "+bad+" broken");process.exit(bad>0?1:0)'`                                                                                          | Exit 0; the last line ends with `0 broken`                           |
| Nothing that holds only for extensions | `grep -nE -e 'oh-my-pi' -e 'pi-package' -e 'npx ' -e '_template' -e 'Node 2[24]' README.md CONTRIBUTING.md TEMPLATE.md VERSIONING.md AGENTS.md docs/ci.md`                                                                                                                                                                                                                                                                                                                                                                  | No output, exit 1                                                    |
| The preset is named                    | `grep -n 'Layout preset: Monorepo' README.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | One line                                                             |
| The limitation is in the three guides  | `grep -L -e 'issues/5' CONTRIBUTING.md AGENTS.md TEMPLATE.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                               | No output                                                            |
| Quality gate                           | `npm run check`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Exit 0                                                               |
| CI is green; needs: `github-remote`    | `gh pr checks`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `Quality Gate (Node 26)`, `Commit Messages` and `Secrets` all `pass` |

## Appendix A — Asset/source map

`PX` is `~/Projects/pi-extensions`. `PR` is `node_modules/@earendil-works/pi-roam`.

| Phase | Source                                                                                                                                                                 | Destination                                      |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| 1     | `PX/.npmrc`, `PX/LICENSE`                                                                                                                                              | `.npmrc`, `LICENSE`, `packages/template/LICENSE` |
| 1     | `~/.pi/agent/skills/swift-standards/examples.md`                                                                                                                       | `.editorconfig`                                  |
| 1     | `~/.pi/agent/skills/typescript-standards/examples.md`, `PR/config/biome.plugin.json`                                                                                   | `biome.json`                                     |
| 1     | `PX/commitlint.config.js`                                                                                                                                              | `.commitlintrc.json`                             |
| 1     | `PX/.husky/`, `~/.pi/agent/skills/git-hygiene/examples.md`                                                                                                             | `.githooks/`                                     |
| 1     | `PR/examples/hello/`                                                                                                                                                   | `packages/template/`                             |
| 1     | `PX/packages/_template/package.json`, `PR/examples/hello/package.json`                                                                                                 | `packages/template/package.json`                 |
| 1     | `PX/scripts/sync-versions.mjs`                                                                                                                                         | `scripts/check-plugins.ts`                       |
| 1     | `PX/.github/workflows/ci.yml`, `PX/.github/CODEOWNERS`                                                                                                                 | the same paths                                   |
| 2     | `PX/release-please-config.json`, `PX/.release-please-manifest.json`, `PX/.github/workflows/release-please.yml`, `PX/.github/dependabot.yml`, `PX/.github/FUNDING.yml`  | the same paths                                   |
| 2     | `PX/scripts/validate-extension-load.sh`                                                                                                                                | `scripts/check-packed.ts`                        |
| 2     | Phase 1's `package.json`, `biome.json`, `tsconfig.json`, `vitest.config.ts`, `packages/template/`, `scripts/check-plugins.ts` and its test, `.github/workflows/ci.yml` | the same paths                                   |
| 3     | `PX/README.md`, `PX/CONTRIBUTING.md`, `PX/TEMPLATE.md`, `PX/VERSIONING.md`, `PX/AGENTS.md`, `PX/docs/ci.md`                                                            | the same paths                                   |

## Appendix C — Master TODO index

- [x] Phase 1 — Workspace, starter plugin and quality gate
- [x] Phase 2 — Releases, and what a real plugin needs
- [x] Phase 3 — Contributor guides

## Appendix D — Definition of Done

- `git-hygiene`: every row of its proof table passes for the branch and the PR.
- The rows of `repo-layout` and, in Phases 1 and 2, `typescript-standards` pass. The "tests mirror src" row does not apply (Phase 1, "A package is flat").
- `npm run check` exits 0.
- Full-repo regression is green: the gates of earlier phases still pass, but for test counts a later phase states anew.
- Every gate is re-run with **real** output, or is HUMAN-VERIFY.
- Every literal TODO path exists, but for `.npmrc`, which Phase 2 removes.
- `.pi/scratch/` is gone.
- The PR is open with green CI. The merge is human-gated.

## Appendix E — Deferred-gate ledger

| Gate                          | Deferred at | Needs       | Discharge by        | Status                           |
| ----------------------------- | ----------- | ----------- | ------------------- | -------------------------------- |
| Release Please runs on `main` | Phase 2     | merged-main | human (out-of-band) | DONE 2026-12-29, run 52577679723 |
