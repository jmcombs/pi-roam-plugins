# Continuous integration

This page says when each automated check runs, what a green result proves and what it does not. The rules that require the checks are in [CONTRIBUTING.md](../CONTRIBUTING.md#branch-protection).

| Name                     | When it runs                                 | Needed to merge |
| ------------------------ | -------------------------------------------- | --------------- |
| `Quality Gate (Node 26)` | on a pull request into `main`                | yes             |
| `Commit Messages`        | on a pull request into `main`                | yes             |
| `Secrets`                | on a pull request into `main`                | yes             |
| Release Please           | after a push to `main` that changes a plugin | no              |
| Dependabot               | every Monday                                 | no              |

The first three are jobs of [`ci.yml`](../.github/workflows/ci.yml). They run when a pull request is opened, reopened, gets a new commit or is edited, for example its title. All three run in full each time, because GitHub counts a skipped job as passed.

A push straight to `main` starts none of them. Only a pull request is checked.

## Quality Gate (Node 26)

It runs `npm run check`, then the component tests with `npm run test:page` in Chrome. [CONTRIBUTING.md](../CONTRIBUTING.md#the-quality-gate) lists the steps.

**Green proves** that:

- the code passes Biome and TypeScript, and all tests pass;
- each plugin follows Pi Roam's rules and this repository's names, and is registered for releases;
- each plugin, packed as npm would publish it, installs, and Pi Roam builds all its parts;
- npm knows no vulnerability in the dependencies, apart from development ones.

**It does not prove** that:

- a plugin does what it should where no test looks;
- an outside service works or still answers the same way;
- there is nothing to improve: warnings of `pi-roam plugin check` are printed and do not fail;
- a plugin works on another system than the Ubuntu runner, or with another version of Pi Roam than the one in `package-lock.json`.

A plugin with a runtime dependency cannot pass a component test for now: see the [known limitation](../CONTRIBUTING.md#known-limitation-component-tests-and-dependencies).

## Commit Messages

It runs commitlint on every commit of the pull request and on the pull request's title.

**Green proves** that they are Conventional Commits of at most 100 characters in the first line, so Release Please can read them.

**It does not prove** that the type is right. A `chore` that should be a `fix` is green, and then makes no release.

## Secrets

It runs gitleaks on every commit in the repository's history, not only on the new ones.

**Green proves** that gitleaks finds no secret in a format it knows.

**It does not prove** that there is none: a password without a known format passes. If a secret was ever pushed, replace it at its source. To delete it from the code is not enough.

## Release Please

[`release-please.yml`](../.github/workflows/release-please.yml) runs after a push to `main` that changes `packages/`, the two Release Please files or the workflow itself. It opens or updates the release PRs. After the merge of a release PR it creates the tag and the GitHub Release and publishes the package to npm. [VERSIONING.md](../VERSIONING.md#release-flow) describes the flow.

A GitHub App opens the release PRs, so the three checks run on them as on any other pull request.

**Green proves** that the workflow ran. If it has a job `Publish @jmcombs/pi-roam-<slug>` that is green, npm accepted the package.

**It does not prove** that:

- anything was released: it is also green when there was nothing to release;
- the code is good: it runs no lint, type check or test, and trusts the checks on the pull requests.

## Dependabot

[`dependabot.yml`](../.github/dependabot.yml) looks for new versions of the npm packages and GitHub Actions every Monday. It puts minor and patch updates together in groups, and opens one pull request for each major update. It also opens pull requests for known vulnerabilities, at any time.

Its pull requests run the three checks and need the maintainer's merge like any other. Nothing merges by itself.

**Green on such a pull request proves** the same as on any other.

**It does not prove** that people get the update. Dependabot's commits have the type `chore` or `ci`, which makes no release. To ship a new version of a plugin's runtime dependency, use `fix`.

`Commit Messages` fails if Dependabot's title is longer than 100 characters. Shorten the title by hand.
