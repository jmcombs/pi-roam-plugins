# pi-roam-plugins

Plugins for [Pi Roam](https://pi.dev) by Jeremy Combs. Each folder of `packages/` is one plugin with its own version and its own npm package. No plugin is released yet.

## Requirements

- Pi Roam 1.12 or newer
- Node 26.15.1 or newer

## Install

Install one plugin from npm. The command shows what it found and asks before it installs:

```sh
pi-roam plugin install npm:@jmcombs/pi-roam-<slug>
```

Or open the Plugins page in Pi Roam, press **Add plugin** and enter `npm:@jmcombs/pi-roam-<slug>`.

To install every plugin of this repository at once, use the repository as the source:

```sh
pi-roam plugin install git:github.com/jmcombs/pi-roam-plugins
```

A plugin's server code runs on your Pi's machine and can reach all of that Pi's data. Install only plugins you trust.

## Repository

Layout preset: Monorepo

```text
packages/
  template/     the starter plugin: copied for each new one, never released
docs/
  ci.md         what each automated check proves
scripts/        the checks for plugins and their npm packages
logs/           output of local tools, not committed
```

A plugin's files sit at the top of its package, with its tests in `test/`. Plugins ship as TypeScript source, so there is no build.

## Develop

```sh
npm ci --ignore-scripts
npm run prepare
npm run check
```

`npm run check` is the quality gate. CI runs it on every pull request.

- [CONTRIBUTING.md](CONTRIBUTING.md): setup, rules, checks and the first publish
- [TEMPLATE.md](TEMPLATE.md): add a plugin, step by step
- [VERSIONING.md](VERSIONING.md): versions and releases
- [docs/ci.md](docs/ci.md): what a green check proves, and what it does not
- [AGENTS.md](AGENTS.md): the rules for coding agents

## Sponsor

If these plugins help you, you can support the work through [GitHub Sponsors](https://github.com/sponsors/jmcombs) or [Ko-fi](https://ko-fi.com/jmcombs).

## License

[MIT](LICENSE)
