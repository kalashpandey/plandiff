# PlanDiff

Compare subscription and access exports by customer ID. Find canceled plans that still have paid access and review exceptions without changing accounts.

[Live demo](https://plandiff-audit.heapedfox32.chatgpt.site/) · [Input format](API.md) · [Agent skill](skills/p25-plandiff/SKILL.md) · [MIT license](LICENSE)

## Try it locally

From this checkout, use Node.js 20 or later. No package installation or API key is needed.

```sh
node cli.mjs plandiff < examples/plandiff.json
node test.mjs
```

The included fictional example returns one match and one conflict. For your own data, redirect a JSON object on stdin. The [example](examples/plandiff.json) shows the required fields.

## Browser

This repository includes the reconciliation engine, CLI, skill and MCP server. Use the linked web demo for interactive review. Check service dates and grace periods before acting.

## Agent integration

Start `node server.mjs` for a local read-only MCP server offering only `plandiff`. See [setup and limits](API.md). Keep sensitive inputs in your local shell. Remote agent clients can retain arguments.

## Contribute

Use synthetic test cases, describe the expected result and run the tests above. Never include customer exports, access tokens or private links in issues or commits.

Part of [Project 25 Open Tools](https://github.com/kalashpandey/project-25-open-tools). This checkout runs independently. Retain the MIT notice when redistributing.
