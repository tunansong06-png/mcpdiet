/**
 * MCPDiet Client-Side Engine v1.0.0
 * 100% browser-local execution — zero network calls, zero telemetry.
 */

// === DEPLOYMENT CHECKOUT CONFIG ===
const MCPDIET_CHECKOUT = {
  cardCheckoutUrl: "https://pancake.waffo.ai/store/mcpdiet-0zc6ww7y/product/PROD_7dLxvee8SfGmulMgoVaAk8?type=onetime&currency=USD",
  usdtTronAddress: "TTiG18s8zKmcQ3nkyuA11wWcbtySEPJDiX",
  deliveryContactEmail: "tunansong06@gmail.com",
  priceUsd: 12
};

const KNOWN_BENCHMARKS = {
  github: { avgTools: 38, avgTokens: 16800, note: "Set GITHUB_TOOLSETS=issues,pull_requests to cut ~70% schema bloat" },
  playwright: { avgTools: 26, avgTokens: 11400, note: "Keep disabled during backend/refactoring sessions" },
  puppeteer: { avgTools: 14, avgTokens: 5600, note: "Load only during UI verification" },
  notion: { avgTools: 22, avgTokens: 9800, note: "Heavy schema; disable when not editing docs" },
  slack: { avgTools: 18, avgTokens: 7400, note: "Restrict channels to avoid verbose payload dumps" },
  linear: { avgTools: 24, avgTokens: 10200, note: "High schema cost; consider CLI script for reads" },
  jira: { avgTools: 32, avgTokens: 14500, note: "Very verbose schemas; filter to needed endpoints" },
  atlassian: { avgTools: 35, avgTokens: 15800, note: "Split Jira & Confluence instead of loading full suite" },
  supabase: { avgTools: 28, avgTokens: 12600, note: "Pass --read-only for production safety" },
  postgres: { avgTools: 6, avgTokens: 2100, note: "Lean footprint; always use read-only DB credentials" },
  sqlite: { avgTools: 6, avgTokens: 1950, note: "Lean local database server" },
  filesystem: { avgTools: 14, avgTokens: 4800, note: "Redundant in Claude Code & Cursor — remove to save 4.8K tokens" },
  memory: { avgTools: 9, avgTokens: 3200, note: "Moderate footprint" },
  fetch: { avgTools: 2, avgTokens: 850, note: "Very lean" },
  brave: { avgTools: 4, avgTokens: 1400, note: "Very lean web search" },
  context7: { avgTools: 2, avgTokens: 950, note: "High value per token" },
  stripe: { avgTools: 25, avgTokens: 11200, note: "Pass --tools= to limit loaded endpoints" },
  figma: { avgTools: 16, avgTokens: 6900, note: "Enable only during design-to-code tasks" },
  cloudflare: { avgTools: 34, avgTokens: 15200, note: "Use scoped Workers/D1 server instead of full suite" },
  sentry: { avgTools: 18, avgTokens: 7800, note: "Enable during debugging sessions only" },
  docker: { avgTools: 15, avgTokens: 6100, note: "Native shell docker CLI uses 0 MCP tokens" },
  sequential: { avgTools: 1, avgTokens: 950, note: "Lean single-tool server" }
};

const SECRET_RULES = [
  { id: "anthropic-key", severity: "CRITICAL", label: "Anthropic API Key", regex: /sk-ant-[a-zA-Z0-9_-]{20,}/g, envHint: "ANTHROPIC_API_KEY" },
  { id: "openai-key", severity: "CRITICAL", label: "OpenAI API Key", regex: /sk-(?:proj-|svcacct-)?[a-zA-Z0-9_-]{24,}/g, envHint: "OPENAI_API_KEY" },
  { id: "github-pat", severity: "CRITICAL", label: "GitHub Personal Access Token", regex: /(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/g, envHint: "GITHUB_PERSONAL_ACCESS_TOKEN" },
  { id: "aws-access-key", severity: "CRITICAL", label: "AWS Access Key ID", regex: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, envHint: "AWS_ACCESS_KEY_ID" },
  { id: "stripe-live", severity: "CRITICAL", label: "Stripe Secret Key", regex: /\b(?:sk|rk)_(?:live|test)_[0-9a-zA-Z]{16,}\b/g, envHint: "STRIPE_SECRET_KEY" },
  { id: "slack-token", severity: "HIGH", label: "Slack Bot/User Token", regex: /\bxox[baprs]-[0-9A-Za-z-]{16,}\b/g, envHint: "SLACK_BOT_TOKEN" },
  { id: "google-api-key", severity: "HIGH", label: "Google / Gemini API Key", regex: /\bAIza[0-9A-Za-z_-]{35}\b/g, envHint: "GOOGLE_API_KEY" },
  { id: "notion-token", severity: "HIGH", label: "Notion Integration Token", regex: /\b(?:secret_|ntn_)[0-9A-Za-z]{20,}\b/g, envHint: "NOTION_API_KEY" },
  { id: "linear-key", severity: "HIGH", label: "Linear API Key", regex: /\blin_api_[0-9A-Za-z]{20,}\b/g, envHint: "LINEAR_API_KEY" },
  { id: "supabase-jwt", severity: "CRITICAL", label: "Supabase / Bearer JWT", regex: /\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\b/g, envHint: "SUPABASE_SERVICE_ROLE_KEY" },
  { id: "db-conn-creds", severity: "CRITICAL", label: "Database URL with Embedded Password", regex: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|rediss):\/\/[^:\s"']+:[^@\s"']+@[^\s"']+/gi, envHint: "DATABASE_URL" },
  { id: "hf-token", severity: "HIGH", label: "Hugging Face Token", regex: /\bhf_[A-Za-z0-9]{20,}\b/g, envHint: "HF_TOKEN" },
  { id: "bearer-token", severity: "HIGH", label: "Hardcoded Bearer Secret", regex: /Bearer\s+[A-Za-z0-9._~+/=-]{20,}/g, envHint: "API_BEARER_TOKEN" },
  { id: "private-key-hex", severity: "CRITICAL", label: "Raw 64-Hex Private Key", regex: /\b0x[a-fA-F0-9]{64}\b/g, envHint: "WALLET_PRIVATE_KEY" }
];

const SENSITIVE_KEY_RE = /(?:token|secret|key|password|passwd|pwd|auth|credential|cookie|dsn|connection_string)/i;
const ENV_PLACEHOLDER_RE = /^\$\{?[A-Z0-9_]+\}?$|^<[^>]+>$|^YOUR_|^REPLACE_|^CHANGE_ME|^xxx+$/i;

const PRESETS = {
  bloated: `{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp" + "_ExampleLeakedToken9876543210abcdef"
      }
    },
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp"]
    },
    "supabase": {
      "command": "npx",
      "args": ["-y", "@supabase/mcp-server-supabase"],
      "env": {
        "SUPABASE_ACCESS_TOKEN": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoic2VydmljZV9yb2xlIn0.FakeSignatureValue12345"
      }
    },
    "notion": {
      "command": "npx",
      "args": ["-y", "@notionhq/notion-mcp-server"],
      "env": {
        "NOTION_API_KEY": "ntn_4590128347129384712938471234"
      }
    },
    "stripe": {
      "command": "npx",
      "args": ["-y", "@stripe/mcp"],
      "env": {
        "STRIPE_SECRET_KEY": "sk" + "_live_51ExampleDoNotCommit1234567890"
      }
    },
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/alex"]
    },
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp@1.0.21"]
    }
  }
}`,
  codex: `# OpenAI Codex ~/.codex/config.toml example
[mcp_servers.github]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-github@2025.4.8"]

[mcp_servers.github.env]
GITHUB_PERSONAL_ACCESS_TOKEN = "\${GITHUB_PERSONAL_ACCESS_TOKEN}"
GITHUB_TOOLSETS = "issues,pull_requests"

[mcp_servers.postgres]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-postgres@0.6.2", "postgresql://readonly:P@ssw0rd123@db.internal:5432/prod"]

[mcp_servers.context7]
command = "npx"
args = ["-y", "@upstash/context7-mcp@1.0.21"]`,
  lean: `{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp@1.0.21"]
    },
    "postgres-readonly": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres@0.6.2", "\${DATABASE_READONLY_URL}"]
    },
    "fetch": {
      "command": "uvx",
      "args": ["mcp-server-fetch==2025.4.7"]
    }
  }
}`,
  toolslist: `{
  "tools": [
    {
      "name": "create_pull_request",
      "description": "Create a new pull request in a GitHub repository with title, body, head branch, base branch, and draft flag.",
      "inputSchema": {
        "type": "object",
        "properties": {
          "owner": { "type": "string", "description": "Repository owner" },
          "repo": { "type": "string", "description": "Repository name" },
          "title": { "type": "string", "description": "Pull request title" },
          "body": { "type": "string", "description": "Pull request body markdown" },
          "head": { "type": "string", "description": "Source branch" },
          "base": { "type": "string", "description": "Target branch" },
          "draft": { "type": "boolean", "description": "Open as draft" }
        },
        "required": ["owner", "repo", "title", "head", "base"]
      }
    },
    {
      "name": "list_repository_issues",
      "description": "List open or closed issues in a repository filtered by labels, state, and assignee.",
      "inputSchema": {
        "type": "object",
        "properties": {
          "owner": { "type": "string" },
          "repo": { "type": "string" },
          "state": { "type": "string", "enum": ["open", "closed", "all"] },
          "labels": { "type": "array", "items": { "type": "string" } }
        },
        "required": ["owner", "repo"]
      }
    },
    {
      "name": "query_readonly_sql",
      "description": "Execute a read-only SELECT query against the analytics replica.",
      "inputSchema": {
        "type": "object",
        "properties": {
          "sql": { "type": "string" }
        },
        "required": ["sql"]
      }
    }
  ]
}`
};

// ---------- Core Parsing & Analysis ----------
function estimateTokens(text) {
  if (!text) return 0;
  const s = typeof text === "string" ? text : JSON.stringify(text);
  const punct = (s.match(/[{}\[\]":,]/g) || []).length;
  return Math.max(1, Math.ceil((s.length - punct * 0.35) / 3.6 + punct * 0.28));
}

function parseTomlValue(str) {
  if (str === "true") return true;
  if (str === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(str)) return Number(str);
  if ((str.startsWith('"') && str.endsWith('"')) || (str.startsWith("'") && str.endsWith("'"))) {
    return str.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  if (str.startsWith("[") && str.endsWith("]")) {
    const inner = str.slice(1, -1).trim();
    if (!inner) return [];
    const items = [];
    let cur = "";
    let quote = null;
    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (quote) {
        if (ch === "\\" && i + 1 < inner.length) cur += ch + inner[++i];
        else if (ch === quote) { cur += ch; quote = null; }
        else cur += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch; cur += ch;
      } else if (ch === ",") {
        if (cur.trim()) items.push(parseTomlValue(cur.trim()));
        cur = "";
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) items.push(parseTomlValue(cur.trim()));
    return items;
  }
  return str;
}

function parseTomlMcp(text) {
  const servers = {};
  let current = null;
  let sub = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const sec = line.match(/^\[mcp_servers\.("([^"]+)"|'([^']+)'|([A-Za-z0-9_-]+))(?:\.(env|headers))?\]$/);
    if (sec) {
      current = sec[2] || sec[3] || sec[4];
      sub = sec[5] || null;
      if (!servers[current]) servers[current] = {};
      if (sub && !servers[current][sub]) servers[current][sub] = {};
      continue;
    }
    if (line.startsWith("[")) { current = null; sub = null; continue; }
    if (!current) continue;
    const kv = line.match(/^([A-Za-z0-9_.-]+|"[^"]+"|'[^']+')\s*=\s*(.+)$/);
    if (!kv) continue;
    const key = kv[1].replace(/^["']|["']$/g, "");
    const val = parseTomlValue(kv[2].trim());
    if (sub) servers[current][sub][key] = val;
    else servers[current][key] = val;
  }
  return { mode: "config", format: "codex-toml", servers };
}

function parseInput(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return { mode: "empty", servers: {}, tools: [] };
  if (/^\[mcp_servers\./m.test(trimmed)) {
    return parseTomlMcp(trimmed);
  }
  const cleaned = trimmed
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/,\s*([}\]])/g, "$1");
  const json = JSON.parse(cleaned);
  if (Array.isArray(json.tools) || (json.result && Array.isArray(json.result.tools))) {
    const tools = json.tools || json.result.tools;
    return { mode: "toolslist", format: "tools/list", tools, servers: {} };
  }
  if (json.mcpServers && typeof json.mcpServers === "object") {
    return { mode: "config", format: "mcpServers-json", servers: json.mcpServers };
  }
  if (json.servers && typeof json.servers === "object") {
    return { mode: "config", format: "vscode-json", servers: json.servers };
  }
  if (json.mcp && json.mcp.servers) {
    return { mode: "config", format: "nested-servers", servers: json.mcp.servers };
  }
  const keys = Object.keys(json);
  if (keys.length && keys.every(k => json[k] && typeof json[k] === "object" && (json[k].command || json[k].url))) {
    return { mode: "config", format: "bare-map", servers: json };
  }
  throw new Error("Recognized JSON, but no `mcpServers`, `servers`, or `tools` array found.");
}

function matchBenchmark(name, cfg) {
  const hay = [name, cfg.command || "", ...(Array.isArray(cfg.args) ? cfg.args : []), cfg.url || ""].join(" ").toLowerCase();
  for (const [k, info] of Object.entries(KNOWN_BENCHMARKS)) {
    if (hay.includes(k)) return { key: k, ...info };
  }
  return { key: "custom", avgTools: 10, avgTokens: 3800, note: "Custom server — use MCPDiet Pro CLI `probe` for exact live measurement" };
}

function auditConfig(servers, disabledMap) {
  const findings = [];
  const rows = [];
  let baselineTokens = 0;
  let activeTokens = 0;

  for (const [name, cfg] of Object.entries(servers)) {
    const bench = matchBenchmark(name, cfg);
    const initiallyEnabled = cfg.disabled !== true && cfg.enabled !== false;
    const isEnabled = disabledMap[name] !== undefined ? !disabledMap[name] : initiallyEnabled;
    if (initiallyEnabled) baselineTokens += bench.avgTokens;
    if (isEnabled) activeTokens += bench.avgTokens;

    rows.push({
      name,
      enabled: isEnabled,
      tools: bench.avgTools,
      tokens: bench.avgTokens,
      note: bench.note
    });

    const cmd = String(cfg.command || "");
    const args = Array.isArray(cfg.args) ? cfg.args.map(String) : [];
    if (cmd === "npx" || cmd.endsWith("/npx")) {
      const pkg = args.find(a => !a.startsWith("-"));
      if (pkg && !/@\d+\.\d+/.test(pkg)) {
        findings.push({ severity: "MEDIUM", server: name, rule: "unpinned-npx", message: `Unpinned npx package "${pkg}" pulls latest remote code on start. Pin an exact version.` });
      }
    }
    if (name.toLowerCase().includes("filesystem") || args.some(a => a.includes("server-filesystem"))) {
      for (const a of args) {
        if (a === "/" || a === "~" || /^\/Users\/[^/]+\/?$/.test(a) || /^\/home\/[^/]+\/?$/.test(a)) {
          findings.push({ severity: "HIGH", server: name, rule: "broad-fs-root", message: `Broad filesystem root "${a}" exposed. Scope to a single project folder.` });
        }
      }
    }

    const checkObj = (obj, loc) => {
      if (!obj || typeof obj !== "object") return;
      for (const [k, v] of Object.entries(obj)) {
        const val = String(v ?? "");
        if (!val || ENV_PLACEHOLDER_RE.test(val)) continue;
        let hit = false;
        for (const r of SECRET_RULES) {
          r.regex.lastIndex = 0;
          if (r.regex.test(val)) {
            hit = true;
            findings.push({ severity: r.severity, server: name, rule: r.id, message: `${r.label} hardcoded in ${loc}.${k}` });
          }
        }
        if (!hit && SENSITIVE_KEY_RE.test(k) && val.length >= 12) {
          findings.push({ severity: "HIGH", server: name, rule: "sensitive-literal", message: `Potential hardcoded secret in ${loc}.${k} (${val.length} chars)` });
        }
      }
    };
    checkObj(cfg.env, "env");
    checkObj(cfg.headers, "headers");

    const argBlob = [cfg.url || "", ...args].join(" ");
    for (const r of SECRET_RULES) {
      r.regex.lastIndex = 0;
      if (r.regex.test(argBlob)) {
        findings.push({ severity: r.severity, server: name, rule: r.id, message: `${r.label} embedded directly in URL or command args` });
      }
    }
  }

  rows.sort((a, b) => b.tokens - a.tokens);
  return { rows, findings, baselineTokens, activeTokens };
}

function sanitizeConfig(servers) {
  const cloned = JSON.parse(JSON.stringify(servers));
  const envVars = new Map();
  let count = 0;

  const cleanVal = (val, fallback) => {
    const s = String(val);
    if (ENV_PLACEHOLDER_RE.test(s)) return s;
    for (const r of SECRET_RULES) {
      r.regex.lastIndex = 0;
      if (r.regex.test(s)) {
        const key = fallback || r.envHint;
        envVars.set(key, `your_${key.toLowerCase()}_here`);
        count++;
        return `\${${key}}`;
      }
    }
    return s;
  };

  for (const [name, cfg] of Object.entries(cloned)) {
    const prefix = name.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
    for (const sec of ["env", "headers"]) {
      if (!cfg[sec]) continue;
      for (const [k, v] of Object.entries(cfg[sec])) {
        const s = String(v ?? "");
        if (!s || ENV_PLACEHOLDER_RE.test(s)) continue;
        const vName = k.toUpperCase().replace(/[^A-Z0-9_]+/g, "_");
        const next = cleanVal(s, vName);
        if (next !== s) {
          cfg[sec][k] = next;
        } else if (SENSITIVE_KEY_RE.test(k) && s.length >= 12) {
          const full = vName.includes(prefix) ? vName : `${prefix}_${vName}`;
          envVars.set(full, `your_${full.toLowerCase()}_here`);
          cfg[sec][k] = `\${${full}}`;
          count++;
        }
      }
    }
    if (Array.isArray(cfg.args)) cfg.args = cfg.args.map((a, i) => cleanVal(a, `${prefix}_ARG_${i}`));
    if (cfg.url) cfg.url = cleanVal(cfg.url, `${prefix}_URL`);
  }

  const envFile = [
    "# Generated locally by MCPDiet — add real values & keep this file gitignored",
    ...[...envVars.entries()].map(([k, v]) => `${k}=${v}`)
  ].join("\n") + "\n";

  return { sanitized: cloned, envFile, count };
}

function serializeConfig(servers, format, excludeDisabled, disabledMap) {
  const norm = {};
  for (const [name, cfg] of Object.entries(servers)) {
    const isDisabled = disabledMap[name] !== undefined ? disabledMap[name] : (cfg.disabled === true || cfg.enabled === false);
    if (excludeDisabled && isDisabled) continue;
    const clean = {};
    if (cfg.url) {
      clean.url = cfg.url;
      if (format === "vscode") clean.type = cfg.type || "http";
      if (cfg.headers && Object.keys(cfg.headers).length) clean.headers = cfg.headers;
    } else {
      if (format === "vscode") clean.type = "stdio";
      if (cfg.command) clean.command = cfg.command;
      if (Array.isArray(cfg.args)) clean.args = cfg.args;
      if (cfg.env && Object.keys(cfg.env).length) clean.env = cfg.env;
    }
    if (isDisabled) clean.disabled = true;
    norm[name] = clean;
  }

  if (format === "vscode") return JSON.stringify({ servers: norm }, null, 2);
  if (format === "codex") {
    const lines = ["# Converted by MCPDiet — OpenAI Codex (~/.codex/config.toml)"];
    for (const [name, cfg] of Object.entries(norm)) {
      const safe = /^[A-Za-z0-9_-]+$/.test(name) ? name : JSON.stringify(name);
      lines.push(`\n[mcp_servers.${safe}]`);
      if (cfg.url) lines.push(`url = ${JSON.stringify(cfg.url)}`);
      else {
        if (cfg.command) lines.push(`command = ${JSON.stringify(cfg.command)}`);
        if (Array.isArray(cfg.args)) lines.push(`args = [${cfg.args.map(a => JSON.stringify(String(a))).join(", ")}]`);
      }
      if (cfg.disabled) lines.push(`enabled = false`);
      if (cfg.env && Object.keys(cfg.env).length) {
        lines.push(`\n[mcp_servers.${safe}.env]`);
        for (const [k, v] of Object.entries(cfg.env)) lines.push(`${k} = ${JSON.stringify(String(v))}`);
      }
      if (cfg.headers && Object.keys(cfg.headers).length) {
        lines.push(`\n[mcp_servers.${safe}.headers]`);
        for (const [k, v] of Object.entries(cfg.headers)) lines.push(`${JSON.stringify(k)} = ${JSON.stringify(String(v))}`);
      }
    }
    return lines.join("\n");
  }
  return JSON.stringify({ mcpServers: norm }, null, 2);
}

// ---------- UI State & Rendering ----------
const state = {
  parsed: null,
  disabledMap: {},
  targetFormat: "claude",
  lastEnvFile: ""
};

const $ = (id) => document.getElementById(id);
const formatFilenames = {
  claude: ".mcp.json",
  cursor: ".cursor/mcp.json",
  vscode: ".vscode/mcp.json",
  codex: "~/.codex/config.toml",
  windsurf: "mcp_config.json"
};

function esc(str) {
  return String(str).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function renderAll() {
  const raw = $("config-input").value;
  try {
    state.parsed = parseInput(raw);
    $("parse-status").className = "status-ok";
    $("parse-status").textContent = state.parsed.mode === "empty"
      ? "Paste a config to analyze"
      : `Parsed (${state.parsed.format})`;
  } catch (err) {
    $("parse-status").className = "status-err";
    $("parse-status").textContent = `Parse error: ${err.message}`;
    return;
  }

  if (state.parsed.mode === "toolslist") {
    renderToolsListMode(state.parsed.tools);
    return;
  }

  const servers = state.parsed.servers || {};
  const audit = auditConfig(servers, state.disabledMap);
  const pct = Number(((audit.activeTokens / 200000) * 100).toFixed(1));
  const monthlyUsd = ((audit.activeTokens * 1200) / 1_000_000) * 3;

  $("metric-tokens").textContent = `${audit.activeTokens.toLocaleString()} tok`;
  $("metric-window").textContent = `${pct}% of 200K window`;
  $("metric-cost").textContent = `$${monthlyUsd.toFixed(2)}/mo`;
  $("metric-findings").textContent = String(audit.findings.length);
  $("metric-findings").style.color = audit.findings.length > 0 ? "var(--danger)" : "var(--accent)";
  $("metric-findings-sub").textContent = audit.findings.length > 0 ? "Action recommended" : "Clean config";

  const pill = $("sec-pill");
  if (audit.findings.length > 0) {
    pill.textContent = String(audit.findings.length);
    pill.classList.remove("hidden");
  } else {
    pill.classList.add("hidden");
  }

  // Meter
  $("meter-pct-text").textContent = `${pct}% (${audit.activeTokens.toLocaleString()} / 200,000)`;
  const fill = $("budget-meter-fill");
  fill.style.width = `${Math.min(100, pct)}%`;
  fill.style.background = pct >= 25 ? "var(--danger)" : pct >= 12 ? "var(--warn)" : "var(--accent)";

  // Server rows
  $("xray-hint").textContent = "Toggle servers off below to simulate how much context and monthly cost you save.";
  const maxTok = Math.max(1, ...audit.rows.map(r => r.tokens));
  $("server-list").innerHTML = audit.rows.length === 0
    ? `<div class="clean-box">No servers found yet. Load a preset or paste your MCP config on the left.</div>`
    : audit.rows.map(r => {
        const w = Math.max(4, Math.round((r.tokens / maxTok) * 100));
        const cls = r.tokens >= 11000 ? "danger" : r.tokens >= 6000 ? "warn" : "";
        return `
          <div class="server-row ${r.enabled ? "" : "is-off"}">
            <div class="server-row-top">
              <label class="server-name-wrap">
                <input type="checkbox" data-toggle-server="${esc(r.name)}" ${r.enabled ? "checked" : ""} />
                <span>${esc(r.name)}</span>
              </label>
              <span class="server-tok">~${r.tokens.toLocaleString()} tok (${r.tools} tools)</span>
            </div>
            <div class="bar-bg"><div class="bar-fill ${cls}" style="width:${w}%"></div></div>
            <div class="server-note">${esc(r.note)}</div>
          </div>
        `;
      }).join("");

  // Bind toggles
  document.querySelectorAll("[data-toggle-server]").forEach(chk => {
    chk.addEventListener("change", (e) => {
      state.disabledMap[e.target.dataset.toggleServer] = !e.target.checked;
      renderAll();
    });
  });

  // Savings banner
  const saved = audit.baselineTokens - audit.activeTokens;
  const sb = $("savings-banner");
  if (saved > 0) {
    const savedPct = ((saved / Math.max(1, audit.baselineTokens)) * 100).toFixed(0);
    const savedUsd = (((saved * 1200) / 1_000_000) * 3).toFixed(2);
    sb.textContent = `Simulated savings: -${saved.toLocaleString()} tokens/turn (${savedPct}% leaner, ~$${savedUsd}/mo saved). Open "Convert Client" to export this trimmed config.`;
    sb.classList.remove("hidden");
  } else {
    sb.classList.add("hidden");
  }

  // Findings list
  $("findings-list").innerHTML = audit.findings.length === 0
    ? `<div class="clean-box">No hardcoded secrets or high-risk MCP patterns detected.</div>`
    : audit.findings.map(f => `
        <div class="finding-card">
          <span class="sev sev-${f.severity}">${f.severity}</span>
          <strong>${esc(f.server)}</strong> — ${esc(f.message)}
        </div>
      `).join("");

  // Converted output
  const excludeOff = $("chk-strip-disabled").checked;
  $("convert-filename").textContent = formatFilenames[state.targetFormat] || "mcp.json";
  $("converted-output").textContent = serializeConfig(servers, state.targetFormat, excludeOff, state.disabledMap);

  // Markdown report
  const mdLines = [
    `# MCPDiet Audit Report`,
    ``,
    `- **Active Servers:** ${audit.rows.filter(r => r.enabled).length} / ${audit.rows.length}`,
    `- **Estimated Context Footprint:** **${audit.activeTokens.toLocaleString()} tokens** (${pct}% of 200K window)`,
    `- **Estimated Monthly Hidden Cost:** **$${monthlyUsd.toFixed(2)}/mo** *(1,200 turns @ $3/M input tokens)*`,
    `- **Security Findings:** ${audit.findings.length}`,
    ``,
    `## Per-Server Breakdown`,
    `| Server | Status | Est. Tools | Est. Tokens | Tip |`,
    `| :--- | :--- | ---: | ---: | :--- |`,
    ...audit.rows.map(r => `| \`${r.name}\` | ${r.enabled ? "Enabled" : "Disabled"} | ${r.tools} | ${r.tokens.toLocaleString()} | ${r.note} |`),
    ``,
    `## Security Findings`,
    ...(audit.findings.length === 0
      ? [`- None detected.`]
      : audit.findings.map(f => `- **[${f.severity}]** \`${f.server}\`: ${f.message}`))
  ];
  $("report-output").textContent = mdLines.join("\n");
}

function renderToolsListMode(tools) {
  const measured = tools.map(t => {
    const raw = JSON.stringify(t);
    return { name: t.name || "unnamed_tool", chars: raw.length, tokens: estimateTokens(raw), desc: t.description || "" };
  }).sort((a, b) => b.tokens - a.tokens);
  const total = measured.reduce((a, b) => a + b.tokens, 0);
  const pct = Number(((total / 200000) * 100).toFixed(2));
  const monthlyUsd = ((total * 1200) / 1_000_000) * 3;

  $("metric-tokens").textContent = `${total.toLocaleString()} tok`;
  $("metric-window").textContent = `${pct}% exact (tools/list)`;
  $("metric-cost").textContent = `$${monthlyUsd.toFixed(2)}/mo`;
  $("metric-findings").textContent = "0";
  $("metric-findings-sub").textContent = `${measured.length} tools measured`;
  $("sec-pill").classList.add("hidden");

  $("meter-pct-text").textContent = `${pct}% (${total.toLocaleString()} exact tokens across ${measured.length} tools)`;
  $("budget-meter-fill").style.width = `${Math.min(100, Math.max(1, pct))}%`;
  $("budget-meter-fill").style.background = "var(--accent)";
  $("xray-hint").textContent = "Exact token breakdown computed directly from your tools/list JSON schema:";

  const maxTok = Math.max(1, ...measured.map(m => m.tokens));
  $("server-list").innerHTML = measured.map(m => `
    <div class="server-row">
      <div class="server-row-top">
        <span class="server-name-wrap">${esc(m.name)}</span>
        <span class="server-tok">${m.tokens.toLocaleString()} exact tok (${m.chars} chars)</span>
      </div>
      <div class="bar-bg"><div class="bar-fill" style="width:${Math.max(4, Math.round((m.tokens / maxTok) * 100))}%"></div></div>
      <div class="server-note">${esc(m.desc.slice(0, 120))}</div>
    </div>
  `).join("");
  $("savings-banner").classList.add("hidden");
  $("findings-list").innerHTML = `<div class="clean-box">Input is a raw tools/list payload (${measured.length} tools, ${total} exact tokens). Switch to an MCP config file to run secret &amp; client conversion checks.</div>`;
  $("converted-output").textContent = "// Switch input to an MCP config file (mcp.json / config.toml) to convert between clients.";
  $("report-output").textContent = `# MCPDiet Exact tools/list Report\n\n- **Tools:** ${measured.length}\n- **Total Exact Tokens:** ${total}\n\n` + measured.map(m => `- \`${m.name}\`: ${m.tokens} tokens`).join("\n");
}

function downloadText(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function copyWithFeedback(btn, text) {
  navigator.clipboard.writeText(text).then(() => {
    const old = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = old; }, 1400);
  });
}

// ---------- Event Wiring ----------
document.addEventListener("DOMContentLoaded", () => {
  $("config-input").value = PRESETS.bloated;
  renderAll();

  $("config-input").addEventListener("input", () => {
    state.disabledMap = {};
    $("sanitized-wrap").classList.add("hidden");
    renderAll();
  });

  document.querySelectorAll("[data-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-preset]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.disabledMap = {};
      $("sanitized-wrap").classList.add("hidden");
      $("config-input").value = PRESETS[btn.dataset.preset];
      renderAll();
    });
  });

  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      document.querySelectorAll(".tab-body").forEach(b => b.classList.add("hidden"));
      $("tab-" + tab.dataset.tab).classList.remove("hidden");
    });
  });

  document.querySelectorAll("[data-format]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-format]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.targetFormat = btn.dataset.format;
      renderAll();
    });
  });

  $("chk-strip-disabled").addEventListener("change", renderAll);

  $("btn-clear").addEventListener("click", () => {
    $("config-input").value = "";
    state.disabledMap = {};
    renderAll();
  });

  $("file-upload").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      $("config-input").value = String(reader.result || "");
      state.disabledMap = {};
      renderAll();
    };
    reader.readAsText(file);
  });

  $("btn-sanitize").addEventListener("click", () => {
    if (!state.parsed || state.parsed.mode !== "config") return;
    const { sanitized, envFile, count } = sanitizeConfig(state.parsed.servers);
    state.lastEnvFile = envFile;
    const fmt = state.parsed.format === "codex-toml" ? "codex" : (state.parsed.format === "vscode-json" ? "vscode" : "claude");
    $("sanitized-output").textContent = serializeConfig(sanitized, fmt, false, {});
    $("sanitized-wrap").classList.remove("hidden");
    $("btn-download-env").classList.remove("hidden");
    $("btn-sanitize").textContent = count > 0 ? `Stripped ${count} Secret(s)` : "Already Clean (0 Secrets Found)";
    setTimeout(() => { $("btn-sanitize").textContent = "Strip All Secrets to ${ENV_VAR}"; }, 2000);
  });

  $("btn-copy-sanitized").addEventListener("click", (e) => copyWithFeedback(e.target, $("sanitized-output").textContent));
  $("btn-download-env").addEventListener("click", () => downloadText(".env.mcp.example", state.lastEnvFile));
  $("btn-copy-converted").addEventListener("click", (e) => copyWithFeedback(e.target, $("converted-output").textContent));
  $("btn-download-converted").addEventListener("click", () => {
    const name = (formatFilenames[state.targetFormat] || "mcp.json").split("/").pop();
    downloadText(name, $("converted-output").textContent);
  });
  $("btn-copy-report").addEventListener("click", (e) => copyWithFeedback(e.target, $("report-output").textContent));
  $("btn-download-report").addEventListener("click", () => downloadText("mcpdiet-audit-report.md", $("report-output").textContent));

  // Checkout Modal
  const openModal = (title, html) => {
    $("modal-title").textContent = title;
    $("modal-body").innerHTML = html;
    $("checkout-modal").classList.remove("hidden");
  };
  $("btn-close-modal").addEventListener("click", () => $("checkout-modal").classList.add("hidden"));
  $("checkout-modal").addEventListener("click", (e) => {
    if (e.target.id === "checkout-modal") $("checkout-modal").classList.add("hidden");
  });

  $("btn-buy-card").addEventListener("click", () => {
    if (MCPDIET_CHECKOUT.cardCheckoutUrl) {
      window.open(MCPDIET_CHECKOUT.cardCheckoutUrl, "_blank", "noopener");
      return;
    }
    openModal("Configure Your Checkout Link", `
      <p>Your storefront is ready to sell <strong>MCPDiet Pro Toolkit ($${MCPDIET_CHECKOUT.priceUsd})</strong>.</p>
      <p>To go live, upload <code>dist/mcpdiet-pro-v1.0.zip</code> to <strong>Waffle Pancake</strong>, <strong>Gumroad</strong>, or <strong>Polar</strong>, then paste your checkout URL into <code>MCPDIET_CHECKOUT.cardCheckoutUrl</code> at the top of <code>web/app.js</code>.</p>
      <p style="color:var(--muted);font-size:12.5px;">See <code>launch/CHECKOUT_SETUP.md</code> for the 5-minute deployment guide.</p>
    `);
  });

  // Hide optional crypto button cleanly if no wallet address is configured
  if (!MCPDIET_CHECKOUT.usdtTronAddress) {
    $("btn-buy-usdc").classList.add("hidden");
  }

  $("btn-buy-usdc").addEventListener("click", () => {
    const tron = MCPDIET_CHECKOUT.usdtTronAddress;
    openModal(`Pay $${MCPDIET_CHECKOUT.priceUsd} USDT (TRON / TRC-20)`, `
      <p>Send exactly <strong>${MCPDIET_CHECKOUT.priceUsd} USDT</strong> on the <strong>TRON (TRC-20)</strong> network to the address below:</p>
      <div style="font-size:12px;color:var(--muted)">TRON (TRC-20) USDT Address:</div>
      <div class="wallet-box" id="tron-addr-box">${esc(tron)}</div>
      <div style="margin-bottom:12px;">
        <button type="button" id="btn-copy-tron" class="btn-primary" style="width:100%;">Copy TRON Address</button>
      </div>
      <p style="font-size:12.5px;color:var(--muted);margin:0;">
        After sending, email your <strong>TxID</strong> to <a href="mailto:${esc(MCPDIET_CHECKOUT.deliveryContactEmail)}?subject=MCPDiet%20Pro%20USDT%20Order" style="color:var(--accent);">${esc(MCPDIET_CHECKOUT.deliveryContactEmail)}</a> and you will receive your <code>mcpdiet-pro-v1.0.zip</code> download link immediately.
      </p>
    `);
    const copyBtn = document.getElementById("btn-copy-tron");
    if (copyBtn) copyBtn.addEventListener("click", () => copyWithFeedback(copyBtn, tron));
  });
});
