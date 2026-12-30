---
trigger: model_decision
description: "Activate when exploring codebase architecture, tracing symbol callers/callees, checking refactor impact, or running codebase-memory-mcp graph tools."
---

# Codebase Memory Graph Verification Tiers

When `codebase-memory-mcp` MCP tools are active for this session:
- **Tier 1 (Scout):** Fast provisional discovery (3-4 narrow `search_graph` / `trace_path` calls). Label findings provisional; never make exhaustive or dead-code claims.
- **Tier 2 (Verify, default):** Task-directed `search_graph`, `trace_path`, and `get_code_snippet` with `check_index_coverage` on all cited paths.
- **Tier 3 (Auditor):** Bounded-scope full verification with complete relevant pagination, both call directions, `check_index_coverage` across scopes, and direct source read/grep fallback for any reported coverage gap.
