# Narlinx AI

Skills and plugins that teach AI apps how to work with Narlinx, the IoT platform. One plugin, `narlinx`, holds the skills and points the app at the Narlinx MCP server.

- MCP server: `https://iot.narlinx.com/mcp` (streamable HTTP, sign in with your Narlinx account)
- Skills: `plugins/narlinx/skills/<name>/SKILL.md`
- npm package: `@narlinx/skills` on GitHub Packages (the layout of this repo, the skills under `plugins/narlinx/skills/`)

## Install

### Claude Code

```
/plugin marketplace add narlinx/iot-skills
/plugin install narlinx@narlinx
```

Or add the server alone:

```
claude mcp add --transport http narlinx https://iot.narlinx.com/mcp
```

### Codex

Add the `narlinx` plugin from this repository (`plugins/narlinx`, manifest in `.codex-plugin/plugin.json`), or add the server alone:

```
codex mcp add narlinx --url https://iot.narlinx.com/mcp
```

### ChatGPT

Add Narlinx as an app with the address `https://iot.narlinx.com/mcp` and sign in with your Narlinx account. The skills come with the app.

### Claude Desktop and other apps

Add a custom connector with the address `https://iot.narlinx.com/mcp`. Apps that support skills over MCP read the skills from the server.

## Codex manifest

`plugins/narlinx/.codex-plugin/plugin.json` follows OpenAI's plugin guide (https://developers.openai.com/codex/plugins/build) as read on 2026-12-17. The guide prefers a root `plugin.json`; `.codex-plugin/plugin.json` is the supported compatibility manifest this repository uses. It holds the required fields (name, version, description, author, `interface`) plus `skills` and `mcpServers`. The `category` is Productivity until the owner confirms it at directory submission.

## Checks

```
npm install
npm test
npm run lint:check
```

The tests check every skill (name, description, size, links, plain markdown) and the plugin manifests.

## License

Apache-2.0, see [LICENSE](LICENSE).
