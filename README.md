# MCPDiet — Cut MCP Context Bloat & Audit Hardcoded Secrets Locally

> **Live Web App (100% Local-First, Zero Uploads):** https://mcpdiet-239.pages.dev

Connecting 5–10 MCP servers to Claude Code, Cursor, or Windsurf silently injects **35,000–80,000+ tokens** of tool schemas into every single prompt — burning API budget, degrading tool-call accuracy, and often exposing plaintext API keys (`ghp_`, `sk-`, `xoxb-`) in `mcp.json`.

## Free Local-First Browser Auditor (Included Here)
Open https://mcpdiet-239.pages.dev or open `index.html` locally in any browser:
- Paste your `claude_desktop_config.json`, `.cursor/mcp.json`, or `.mcp.json` (100% client-side, zero network calls).
- Instantly calculates per-server token overhead and monthly cost impact.
- Detects 12+ hardcoded secret patterns and rewrites them safely to `${ENV_VAR}` placeholders.
- Generates split task-specific lean profiles (`coding`, `research`, `ops`).

## MCPDiet Pro Toolkit ($12 One-Time)
Need live stdio MCP server probing, CI/CD automation, and Git secret blocking?
Get the **MCPDiet Pro Toolkit ($12 one-time)** at https://mcpdiet-239.pages.dev:
- Zero-dependency Node.js CLI (`mcpdiet.mjs`) that spawns your actual stdio MCP servers and probes exact `tools/list` schema token counts.
- Drop-in Git `pre-commit` secret guard hook blocking accidental credential commits in MCP configs.
- Curated lean profile templates for Claude Code, Cursor, and Windsurf.

## License
MIT (Free Web Auditor)
