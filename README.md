# kikit

kiki-ki's working kit.

## Install

```sh
/plugin marketplace add kiki-ki/kikit
/plugin install kikit@kikit
/plugin install rule-docs@kikit
```

## Plugins

- [kikit](plugins/kikit): Working principles and task skills for coding agents
- [rule-docs](plugins/rule-docs): A format and linter for rule documents such as CLAUDE.md and AGENTS.md, written in Japanese

## Development

Bump `version` in the plugin's `.claude-plugin/plugin.json` in every PR that changes the plugin. Installed copies update only when the version changes, and CI fails the PR without a bump.

Run `pnpm install` and `pnpm run check` to run the manifest, skill name, version and prose checks and the tests locally. CI also checks relative links.

## License

[MIT](LICENSE). Some skills are adapted from third-party work; each plugin's README lists their sources and licenses.
