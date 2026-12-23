# Narlinx AI

Skills and plugins that teach AI apps how to work with Narlinx, the IoT platform. One plugin, `narlinx`, holds the skills and points the app at the Narlinx MCP server.

- MCP server: `https://iot.narlinx.com/mcp` (streamable HTTP, sign in with your Narlinx account)
- Skills: `plugins/narlinx/skills/<name>/SKILL.md`
- npm package: `@narlinx/skills` on GitHub Packages (the layout of this repo, the skills under `plugins/narlinx/skills/`)

## Skills

Task skills say how to do a job in Narlinx with the server's tools:

| Skill                             | For                                                          |
| --------------------------------- | ------------------------------------------------------------ |
| `narlinx-org-setup`               | Setting up a whole project from a description or a file      |
| `narlinx-devices-and-profiles`    | Devices, device profiles, fields and decoders                |
| `narlinx-data-import`             | Importing devices or assets from a CSV or spreadsheet        |
| `narlinx-sites-and-locations`     | Sites, buildings, floors, geofences and site access          |
| `narlinx-rules-and-alerts`        | Rules that raise alerts, and handling those alerts           |
| `narlinx-notifications-and-flows` | Sending alerts to people and automating responses with flows |
| `narlinx-dashboard-design`        | Dashboards from the widget catalog                           |
| `narlinx-device-commands`         | Sending commands to devices with the member's approval       |
| `narlinx-fleet-triage`            | Finding and explaining problems across a fleet               |
| `narlinx-users-and-access`        | Roles, projects, invitations, teams and site-limited access  |

Every task skill starts with `list_projects` and names the `project` on each tool call; `search` spans the projects the connection may use.

Know-how skills hold the domain knowledge a job needs and name no tools:

| Skill                          | For                                                                                             |
| ------------------------------ | ----------------------------------------------------------------------------------------------- |
| `narlinx-lorawan-payloads`     | Reading payload documents: byte order, scales, envelopes, encoders, Class A downlinks           |
| `narlinx-cold-chain`           | Temperature monitoring to EU GDP: probes, defrosts, excursion reports, mean kinetic temperature |
| `narlinx-condition-monitoring` | Vibration: ISO 10816-3 zones and classes (and where ISO 20816-3 differs), trends and spikes     |
| `narlinx-water-networks`       | Water networks: night flow and leaks, reservoir levels, stuck sensors, pressure zones           |
| `narlinx-fleet-telematics`     | Vehicle tracking: speed units, dwell at customers, delivery windows and time zones              |
| `narlinx-returnable-packaging` | Returnable packaging pools: loops, holding times, swaps, and what Narlinx does not record       |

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
npm run check   # formatting and tests, also the pre-push hook
```

The tests check every skill (name, description, size, links, plain markdown) and the plugin manifests.

## License

Apache-2.0, see [LICENSE](LICENSE).
