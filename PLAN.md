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

## How to use this document

- The **builder** implements exactly one phase, proves every Testing Gate with **real command output**, opens a PR, and stops. It never ticks checkboxes and never merges.
- A **fresh verifier** re-derives each gate from real output and returns PASS, CONDITIONAL PASS, FAIL or BLOCKED.
- **Max 3 build→verify rounds** per phase. The 3rd FAIL escalates to the human.
- **Checkboxes are ticked by the merger only**, inside the approved phase PR at merge time. Merges are human-gated.
- **TODO file paths are literal specs.** Build exactly what they say, where they say.
- **Deviations during BUILD:** stop and escalate to the human.
- Tests may inject **fixture** names. Fixture values are not production freezes.

## Environment capabilities

| Capability        | Available here? | Note                                                                                                                                                                                                                                   |
| ----------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chromium`        | local           | Component tests need a browser. Playwright's headless shell is on this Mac at the path in the gate. Pi Roam 1.12.0 does not find it by itself, so the gate sets `CHROMIUM_BIN`. GitHub's Ubuntu runners have `/usr/bin/google-chrome`. |
| `github-remote`   | local           | `gh` is signed in as `jmcombs`. The remote does not exist yet: the human approves "Before Phase 1" below first.                                                                                                                        |
| `github-settings` | local           | Reading a ruleset or a secret's name works with `gh`. The human sets them first ("Before Phase 2" below).                                                                                                                              |
| `merged-main`     | human           | Release Please runs only on a push to `main`, and only the human may merge.                                                                                                                                                            |

## Git & PR conventions

- `git-hygiene` applies: one branch per phase, Conventional Commits, commit type equal to the branch prefix, nothing on `main` after the first commit, a GitHub Issue per phase and `Closes #<n>` in the PR body, no AI attribution anywhere.
- One PR per phase, with green CI. Merges are human-gated. The merger ticks the checkboxes inside the approved phase PR.
- Scope a commit to the package folder where one applies, for example `chore(template): …`.
- PLAN.md is formatted by Biome like every other file. After ticking boxes or adding an Appendix E row, the merger runs `npm run format` before committing.

**Before Phase 1: the human approves, once.** No phase can open a PR until the GitHub repository exists and `main` has a commit. This creates a public repository and makes the one direct commit to `main` that `git-hygiene` allows. It contains this file only:

```sh
cd ~/Projects/pi-roam-plugins
git add PLAN.md
git commit -m "docs: add the repository plan"
gitleaks git --no-banner --redact .
gh repo create jmcombs/pi-roam-plugins --public --description "Pi Roam plugins by Jeremy Combs" --source . --remote origin --push
gh repo edit jmcombs/pi-roam-plugins --add-topic pi-roam-plugin --delete-branch-on-merge
```

**Before Phase 2: the human approves or does, once,** after Phase 1 is merged:

1. Ruleset "Protect main": the same rules as in `pi-extensions`, with this repository's three checks.

    ```sh
    mkdir -p .pi/scratch
    gh api repos/jmcombs/pi-extensions/rulesets/15933714 --jq '{name, target, enforcement, conditions, bypass_actors, rules: [.rules[] | if .type == "required_status_checks" then .parameters.required_status_checks = [{context: "Quality Gate (Node 26)"}, {context: "Commit Messages"}, {context: "Secrets"}] else . end]}' > .pi/scratch/ruleset.json
    gh api -X POST repos/jmcombs/pi-roam-plugins/rulesets --input .pi/scratch/ruleset.json
    rm -r .pi/scratch
    ```

2. Dependabot alerts and security updates: `gh api -X PUT repos/jmcombs/pi-roam-plugins/vulnerability-alerts`, then `gh api -X PUT repos/jmcombs/pi-roam-plugins/automated-security-fixes`.
3. By hand: give the GitHub App that `pi-extensions` releases with access to `pi-roam-plugins`, then add its two secrets with `gh secret set APP_CLIENT_ID --repo jmcombs/pi-roam-plugins` and `gh secret set APP_PRIVATE_KEY --repo jmcombs/pi-roam-plugins`. GitHub never shows a stored secret, so the values come from where the human keeps them.

## Summary of phases

| Phase | Scope                                                  | Entry | Branch type |
| ----- | ------------------------------------------------------ | ----- | ----------- |
| 1     | Workspace, tooling, starter plugin, quality gate in CI | —     | `chore`     |
| 2     | Release Please, npm publishing workflow, Dependabot    | 1     | `chore`     |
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

- [ ] `.gitignore`: the lines `node_modules/`, `.claude/`, `.pi/`, `/logs/*`, `!/logs/.gitkeep`, `.env`, `.env.*`, `!.env.example`, `.DS_Store`, `coverage/`, `*.tgz`, `*.log`.
- [ ] `.nvmrc`: `26.15.1`.
- [ ] `.npmrc`: a copy of `~/Projects/pi-extensions/.npmrc` (`engine-strict=true`, `fund=false`, `package-lock=true`).
- [ ] `.editorconfig`: the house file, copied from `~/.pi/agent/skills/swift-standards/examples.md`, section "`.editorconfig`".
- [ ] `LICENSE`: a copy of `~/Projects/pi-extensions/LICENSE`.
- [ ] `README.md`: a title, one paragraph, and the line `Layout preset: Monorepo`. Phase 3 completes it.
- [ ] `package.json`: `name` `pi-roam-plugins`, `private` true, `type` `module`, `license` `MIT`, `author` `Jeremy Combs`, `workspaces` `["packages/*"]`, `engines.node` `>=26.15.1`, and:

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

- [ ] `package-lock.json`: written by `npm install --ignore-scripts`, committed.
- [ ] `tsconfig.json`: `extends` `@earendil-works/pi-roam/tsconfig.plugin.json`; `include` `packages/*/*.ts`, `packages/*/*.tsx`, `packages/*/test`, `scripts`, `vitest.config.ts`.
- [ ] `biome.json`:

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

- [ ] `vitest.config.ts`: `test.include` is `packages/*/test/**/*.test.ts` and `scripts/**/*.test.ts`.
- [ ] `.commitlintrc.json`: `extends` `["@commitlint/config-conventional"]`; `rules` `"scope-enum": [0]` and `"header-max-length": [2, "always", 100]`. The rules of `pi-extensions`, as JSON because `repo-layout` allows no script file at the top.
- [ ] `.githooks/pre-commit`: executable `sh`, `set -e`, then `gitleaks git --pre-commit --staged --redact --no-banner .`, then `./node_modules/.bin/biome check --staged --error-on-warnings --no-errors-on-unmatched`.
- [ ] `.githooks/commit-msg`: executable `sh`, `exec ./node_modules/.bin/commitlint --edit "$1"`.
- [ ] `packages/template/package.json`: `name` `@jmcombs/pi-roam-template`, `version` `0.0.0`, `private` true, `description` `A starter plugin: a counter with a view.`, `keywords` `["pi-roam-plugin"]`, `homepage` `https://github.com/jmcombs/pi-roam-plugins/tree/main/packages/template#readme`, `bugs.url` `https://github.com/jmcombs/pi-roam-plugins/issues`, `repository` (`type` `git`, `url` `git+https://github.com/jmcombs/pi-roam-plugins.git`, `directory` `packages/template`), `license` `MIT`, `author` `Jeremy Combs`, `type` `module`, `exports` `{"./contract": "./contract.ts"}`, `files` `["/*.ts", "/*.tsx", "plugin.json", "CHANGELOG.md"]`, `engines.node` `>=26.15.1`, `peerDependencies` `{"@earendil-works/pi-roam": "^1.12.0"}`, `devDependencies` `{"@earendil-works/pi-roam": "^1.12.0"}`.
- [ ] `packages/template/plugin.json`: `$schema` `https://pi.dev/schemas/pi-roam-plugin.schema.json`, `name` `jmcombs.template`, `version` `0.0.0`, `title` `Template`, `description` as in `package.json`.
- [ ] `packages/template/tsconfig.json`: `extends` `@earendil-works/pi-roam/tsconfig.plugin.json`; `include` `*.ts`, `*.tsx`, `test`.
- [ ] `packages/template/README.md`: `# Template`, then the description as its paragraph.
- [ ] `packages/template/LICENSE`: a copy of the root `LICENSE`.
- [ ] `packages/template/plugin.ts`, `packages/template/contract.ts` and `packages/template/messages.ts`: copied from `node_modules/@earendil-works/pi-roam/examples/hello/`, with `acme.hello` changed to `jmcombs.template` and `helloPlugin` to `templatePlugin`.
- [ ] `packages/template/server.ts`: copied and renamed the same way. For the explicit types rule, `implement` takes `({ thing, self }: Args)` with `type Args = ThingImplementArgs<typeof CounterKind.contract, IdOf<typeof CounterKind>>`, and `increment` takes `(ctx: Ctx<PiRoamPrincipal>)`. `ThingImplementArgs` comes from `@earendil-works/pi-roam/v1/server`; `Ctx`, `IdOf` and `PiRoamPrincipal` from `@earendil-works/pi-roam/v1`.
- [ ] `packages/template/web.tsx`: copied and renamed the same way. `CounterScreen` returns `ReactNode`, a type import from `react`.
- [ ] `packages/template/test/server.test.ts`: copied from `examples/hello/test/` and renamed. `afterEach`, `beforeEach` and `it` come from `vitest`. Each `!` becomes an `assert.ok` that the member is there (or, for a Viewer's `increment`, is not) before it is used.
- [ ] `packages/template/test/counter-view.test.tsx`: copied from `examples/hello/test/` and renamed. It keeps `it` from `node:test`.
- [ ] `scripts/check-plugins.ts`: exports `conventionProblems(slug, packageJson, pluginJson): string[]`, one problem for each of these that is wrong: npm name, plugin name, `license` `MIT`, `author` `Jeremy Combs`, `engines.node` `>=26.15.1`, `repository.directory`, keyword `pi-roam-plugin`. Run directly (`import.meta.main`), it goes through every folder of `packages/`, runs `node_modules/.bin/pi-roam plugin check <folder>`, adds the convention problems and a missing `LICENSE`, prints each problem, and exits 1 if there is any or if a plugin check failed. Warnings of `plugin check` are printed and do not fail: Release Please writes a package's first changelog heading without brackets, which it warns about.
- [ ] `scripts/check-plugins.test.ts`: 8 Vitest cases for `conventionProblems`: a correct package has no problem, and each of the seven rules, broken alone, gives exactly one problem that names it.
- [ ] `.github/CODEOWNERS`: `* @jmcombs`, with the comment of `pi-extensions` naming this repository.
- [ ] `.github/workflows/ci.yml`: on `pull_request` to `main`, `permissions: contents: read`, `actions/checkout@v7` with `fetch-depth: 0`, `actions/setup-node@v7` with `node-version-file: .nvmrc` and `cache: npm`, installs with `npm ci --ignore-scripts`, and three jobs on `ubuntu-latest`:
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

## Phase 2 — Releases and dependency updates

- **Entry:** Phase 1 merged. "Before Phase 2" is done.
- **Shippable as:** release automation that waits for its first plugin.

**Skills:** phase-build, testing-standards, git-hygiene, repo-layout, typescript-standards

### Objectives & Scope

Add Release Please with one release per package, publishing to npm without a stored token, and Dependabot. The gate then refuses a public package that is not registered for release. Branch: `chore/release-automation`.

**Out:**

- npm Trusted Publishing and the first manual publish of `0.0.0`: npm sets them per package, so they belong to the first plugin's plan. Phase 3 writes the steps down.
- `last-release-sha`: it marks a point in `pi-extensions`' history.
- The Dependabot ignore for `@types/node`: it held the types at Node 22.
- `update-1p-shell-plugins.yml` and `extension-load.yml`: extension only.

### Architectural Constraints

- Release Please owns `version` in `package.json` and `plugin.json` once a package is registered. Nobody edits them by hand.
- Tags are `<slug>/v<version>`, as in `pi-extensions`. Pi Roam accepts such a tag after `@` in a `git:` source.
- A `git:` source installs every plugin of this repository at once. npm is the way to install one.
- `packages/template` is never registered.
- No npm token is stored anywhere. Publishing uses GitHub's identity (`id-token: write`).

### Actionable TODOs

- [ ] `release-please-config.json`: the `$schema`, `separate-pull-requests`, `tag-separator`, `include-component-in-tag`, `include-v-in-tag` and `bump-minor-pre-major` values of `pi-extensions`, and `"packages": {}`.
- [ ] `.release-please-manifest.json`: `{}`.
- [ ] `scripts/check-plugins.ts`: also exports `releaseProblems(packages, registered, versions): string[]`, where `packages` maps a slug to its `package.json`, `registered` is `packages` of the config, and `versions` is the manifest. A package that is not `private` must be registered under `packages/<slug>` with exactly `release-type` `node`, `component` `<slug>`, `package-name` its npm name, `changelog-path` `CHANGELOG.md` and `extra-files` `[{"type": "json", "path": "plugin.json", "jsonpath": "$.version"}]`, and its manifest version must equal its `package.json`'s. A registered path with no such package is a problem. The script prints these problems too and exits 1 on any.
- [ ] `scripts/check-plugins.test.ts`: 5 more cases, for `releaseProblems`: a registered package has no problem; one with no config entry, one with another manifest version, and a registered path with no package each give a problem naming the path; a `private` package needs no entry.
- [ ] `.github/workflows/release-please.yml`: the workflow of `pi-extensions` with `pi-roam-plugins` as the App token's repository, `@jmcombs/pi-roam-${{ matrix.package.name }}` in the publish job's name, and `npm ci --ignore-scripts`.
- [ ] `.github/dependabot.yml`: the file of `pi-extensions` without the `ignore` block and the comments that belong to it, and without the mention of `headroom-ai`.
- [ ] `.github/FUNDING.yml`: a copy of the one in `pi-extensions`.

### Testing Gates

| Criterion                                           | Command                                                                                                                                                                                                    | Expected                                                                                                                        |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Quality gate                                        | `npm run check`                                                                                                                                                                                            | Exit 0; prints `Tests  15 passed (15)`                                                                                          |
| Component tests still pass; needs: `chromium`       | `CHROMIUM_BIN="$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell" npm run test:page`                                                   | Exit 0; `pass 2`, `fail 0`, `skipped 0`                                                                                         |
| A public package that is not registered fails       | `(S="$(mktemp -d)" && trap 'rm -rf "$S"' EXIT && git clone -q . "$S/r" && cd "$S/r" && npm ci --ignore-scripts --silent && npm pkg delete private --workspace packages/template && npm run check:plugins)` | Exit 1; one problem names `release-please-config.json packages/template`, one `.release-please-manifest.json packages/template` |
| Nothing points at the other repository              | `grep -rn -e 'pi-extensions' .github release-please-config.json`                                                                                                                                           | No output, exit 1                                                                                                               |
| `main` is protected; needs: `github-settings`       | `gh api repos/jmcombs/pi-roam-plugins/rules/branches/main --jq '[.[].parameters.required_status_checks[]?.context]'`                                                                                       | `["Quality Gate (Node 26)","Commit Messages","Secrets"]`                                                                        |
| The release secrets exist; needs: `github-settings` | `gh secret list --repo jmcombs/pi-roam-plugins`                                                                                                                                                            | Lists `APP_CLIENT_ID` and `APP_PRIVATE_KEY`                                                                                     |
| CI is green; needs: `github-remote`                 | `gh pr checks`                                                                                                                                                                                             | `Quality Gate (Node 26)`, `Commit Messages` and `Secrets` all `pass`                                                            |
| Release Please runs on `main`; needs: `merged-main` | `gh run list --repo jmcombs/pi-roam-plugins --workflow release-please.yml --limit 1`                                                                                                                       | After the merge: `completed`, `success`, and no release PR, because no package is registered                                    |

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

- Link to Pi Roam's docs instead of repeating them.
- `TEMPLATE.md` is runnable: its `sh` code fences, run in order from the repository's top, turn the template into a registered plugin named `example` that passes `npm run check`. Any other code in it uses a `text` or `json` fence.
- Commands use `npm run` or `./node_modules/.bin/`, never `npx`.

### Actionable TODOs

- [ ] `README.md`: the title and one paragraph; how to install a plugin (`pi-roam plugin install npm:@jmcombs/pi-roam-<slug>`, or **Add plugin** on the Plugins page) and the whole repository (`git:github.com/jmcombs/pi-roam-plugins`); requirements (Node 26.15.1 or newer, Pi Roam 1.12 or newer); the folder tree and `Layout preset: Monorepo`; the quality gate; links to the other guides; sponsor links; license.
- [ ] `CONTRIBUTING.md`: setup (`npm ci --ignore-scripts`, `npm run prepare`); branches and commits; a table of the steps of `npm run check`; component tests and `CHROMIUM_BIN`; the naming rules; the required `package.json` fields; what may be tested and how (`testing-standards`, no fakes of outside services); the "Protect main" ruleset with its three checks; adding a plugin; the one-time first publish and npm Trusted Publishing, from `pi-extensions` with this repository's names; dependency updates; security.
- [ ] `TEMPLATE.md`: choosing a slug; copying `packages/template`; renaming `jmcombs.template`, `pi-roam-template`, `packages/template`, `templatePlugin` and the title; removing `private`; `npm install --ignore-scripts`; registering the package in `release-please-config.json` and `.release-please-manifest.json` at `0.0.0`; `npm run format`; `npm run check`; then `./node_modules/.bin/pi-roam plugin check .` for the whole repository. It says why `pi-roam plugin new` is not used, and that `node_modules/@earendil-works/pi-roam/docs/recipes.md` shows what to build next.
- [ ] `VERSIONING.md`: the semver policy, first release `1.0.0`, the release flow and the tags of `pi-extensions`. "What is public API" is rewritten for a plugin: its contract files, kinds, ticks and methods, agent tools, settings, and stored data, which changes only by a new version and a migration (`docs/data.md` of Pi Roam).
- [ ] `docs/ci.md`: for each of the three checks, Release Please and Dependabot: when it runs, what a green result proves, and what it does not.
- [ ] `AGENTS.md`: the sources of truth, the architecture in one paragraph, the rules an agent must follow (names, flat packages, peer dependency, no `pi-roam plugin new`, no direct work on `main`, no change to the ruleset or `CODEOWNERS`, release PRs are the human's), and the useful commands.

### Testing Gates

| Criterion                              | Command                                                                                                                                                                                                                                                                                                                                                                                              | Expected                                                             |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `TEMPLATE.md` works as written         | `(S="$(mktemp -d)" && trap 'rm -rf "$S"' EXIT && git clone -q . "$S/r" && cd "$S/r" && npm ci --ignore-scripts --silent && bash -e <(awk '/^\140\140\140sh$/{p=1;next} /^\140/{p=0} p' TEMPLATE.md) && test -d packages/example && ./node_modules/.bin/pi-roam plugin check .)`                                                                                                                      | Exit 0; the last line ends with `no findings`                        |
| Every relative link has a target       | `node -e 'const fs=require("fs"),p=require("path");let n=0,bad=0;for(const f of ["README.md","CONTRIBUTING.md","TEMPLATE.md","VERSIONING.md","AGENTS.md","docs/ci.md"])for(const m of fs.readFileSync(f,"utf8").matchAll(/\]\((?!https?:)([^)#]+)/g)){n++;if(!fs.existsSync(p.join(p.dirname(f),m[1]))){bad++;console.log(f,m[1])}}console.log(n+" links, "+bad+" broken");process.exit(bad>0?1:0)'` | Exit 0; the last line ends with `0 broken`                           |
| Nothing that holds only for extensions | `grep -nE -e 'oh-my-pi' -e 'pi-package' -e 'npx ' -e '_template' -e 'Node 2[24]' README.md CONTRIBUTING.md TEMPLATE.md VERSIONING.md AGENTS.md docs/ci.md`                                                                                                                                                                                                                                           | No output, exit 1                                                    |
| The preset is named                    | `grep -n 'Layout preset: Monorepo' README.md`                                                                                                                                                                                                                                                                                                                                                        | One line                                                             |
| Quality gate                           | `npm run check`                                                                                                                                                                                                                                                                                                                                                                                      | Exit 0                                                               |
| CI is green; needs: `github-remote`    | `gh pr checks`                                                                                                                                                                                                                                                                                                                                                                                       | `Quality Gate (Node 26)`, `Commit Messages` and `Secrets` all `pass` |

## Appendix A — Asset/source map

`PX` is `~/Projects/pi-extensions`. `PR` is `node_modules/@earendil-works/pi-roam`.

| Phase | Source                                                                                                                            | Destination                                      |
| ----- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| 1     | `PX/.npmrc`, `PX/LICENSE`                                                                                                         | `.npmrc`, `LICENSE`, `packages/template/LICENSE` |
| 1     | `~/.pi/agent/skills/swift-standards/examples.md`                                                                                  | `.editorconfig`                                  |
| 1     | `~/.pi/agent/skills/typescript-standards/examples.md`, `PR/config/biome.plugin.json`                                              | `biome.json`                                     |
| 1     | `PX/commitlint.config.js`                                                                                                         | `.commitlintrc.json`                             |
| 1     | `PX/.husky/`, `~/.pi/agent/skills/git-hygiene/examples.md`                                                                        | `.githooks/`                                     |
| 1     | `PR/examples/hello/`                                                                                                              | `packages/template/`                             |
| 1     | `PX/packages/_template/package.json`, `PR/examples/hello/package.json`                                                            | `packages/template/package.json`                 |
| 1     | `PX/scripts/sync-versions.mjs`                                                                                                    | `scripts/check-plugins.ts`                       |
| 1     | `PX/.github/workflows/ci.yml`, `PX/.github/CODEOWNERS`                                                                            | the same paths                                   |
| 2     | `PX/release-please-config.json`, `PX/.github/workflows/release-please.yml`, `PX/.github/dependabot.yml`, `PX/.github/FUNDING.yml` | the same paths                                   |
| 3     | `PX/README.md`, `PX/CONTRIBUTING.md`, `PX/TEMPLATE.md`, `PX/VERSIONING.md`, `PX/AGENTS.md`, `PX/docs/ci.md`                       | the same paths                                   |

## Appendix C — Master TODO index

- [ ] Phase 1 — Workspace, starter plugin and quality gate
- [ ] Phase 2 — Releases and dependency updates
- [ ] Phase 3 — Contributor guides

## Appendix D — Definition of Done

- `git-hygiene`: every row of its proof table passes for the branch and the PR.
- The rows of `repo-layout` and, in Phases 1 and 2, `typescript-standards` pass. The "tests mirror src" row does not apply (Phase 1, "A package is flat").
- `npm run check` exits 0.
- Full-repo regression is green: the gates of earlier phases still pass, but for test counts a later phase states anew.
- Every gate is re-run with **real** output, or is HUMAN-VERIFY.
- Every literal TODO path exists.
- `.pi/scratch/` is gone.
- The PR is open with green CI. The merge is human-gated.

## Appendix E — Deferred-gate ledger

| Gate | Deferred at | Needs | Discharge by | Status |
| ---- | ----------- | ----- | ------------ | ------ |
