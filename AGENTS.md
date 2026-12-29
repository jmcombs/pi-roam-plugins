# Instructions for coding agents

## Sources of truth

| File                               | What it holds                                                |
| ---------------------------------- | ------------------------------------------------------------ |
| [CONTRIBUTING.md](CONTRIBUTING.md) | setup, checks, tests, names, dependencies, branch protection |
| [TEMPLATE.md](TEMPLATE.md)         | how to add a plugin, step by step                            |
| [VERSIONING.md](VERSIONING.md)     | versions, public API, stored data and releases               |
| [docs/ci.md](docs/ci.md)           | what each automated check proves, and what it does not       |

Pi Roam's own docs are in `node_modules/@earendil-works/pi-roam/docs/` after the install. Start with `writing-plugins.md`, `plugins.md`, `recipes.md` and `testing.md`. Read them instead of guessing how Pi Roam behaves.

Read CONTRIBUTING.md before you change code, and TEMPLATE.md before you add a plugin.

## Architecture

This is an npm workspaces repository. Each folder of `packages/` is one Pi Roam plugin and one npm package, `@jmcombs/pi-roam-<slug>`, and ships as TypeScript source without a build. `packages/template` is the private starter that new plugins are copied from. `chord.plugins` in the root `package.json` tells Pi Roam which folders are plugins when it loads the whole repository, and leaves the template out. `scripts/` holds the checks for the plugins and their packages. Release Please gives each plugin its own version, tag and npm release.

## Rules

- **Names.** Folder `packages/<slug>`, package `@jmcombs/pi-roam-<slug>`, plugin `jmcombs.<slug>`. Prefer a slug of one word.
- **Flat packages.** The plugin's files sit at the top of the package, tests in `test/`. No `src/`.
- **Pi Roam is a peer and a development dependency,** never in `dependencies`. The same goes for React, Elanor and the other host packages.
- **No `.npmrc`.** Pi Roam refuses a `git:` source that has one.
- **Known limitation.** A component test fails if its plugin has a runtime dependency: [issue #5](https://github.com/jmcombs/pi-roam-plugins/issues/5). Do not skip, delete or hide such a test. A server test with `testServer` loads the repository: `plugins: ["."]`.
- **Only Pi Roam's `/v1` API.** If it lacks something, stop and ask. Do not build a way around it.
- **Never run `pi-roam plugin new`.** It adds the new folder to the Pi running on this machine. Follow TEMPLATE.md.
- **No fakes of outside services.** No mock, recorded answer or stand-in server.
- **No secrets** in a file, a log or your own text.
- **Never work on `main`.** Use a branch and a pull request, with Conventional Commits. Do not name an agent as author or helper in a commit or pull request.
- **Never weaken a check** or skip a hook to get a green result.
- **Do not change the ruleset "Protect main" or `.github/CODEOWNERS`,** and do not rename the jobs in `ci.yml`. "Review required" on a pull request by `@jmcombs` is expected.
- **Release PRs are the maintainer's.** Do not merge one, publish, tag or change a version.

## Commands

| Command                   | What it does                                                |
| ------------------------- | ----------------------------------------------------------- |
| `npm ci --ignore-scripts` | installs the dependencies                                   |
| `npm run prepare`         | turns on the Git hooks                                      |
| `npm run check`           | the whole quality gate; run it before you finish            |
| `npm run format`          | fixes format, import order and what else Biome can          |
| `npm run test`            | the `*.test.ts` files                                       |
| `npm run test:page`       | the component tests; `CHROMIUM_BIN` names the browser       |
| `npm run check:plugins`   | names, fields, release registration and Pi Roam's own rules |
| `npm run check:packed`    | the packages as npm would publish them                      |
