---
title: India Local Finance Data (MCP)
emoji: 🏛️
colorFrom: gray
colorTo: green
sdk: gradio
app_file: app.py
pinned: false
short_description: Query India's panchayat and city finance data, as an MCP server
---

# India Local Finance Data

Read-only access to the tables behind the India Local Finance Tracker: village panchayat receipts, spending and Finance Commission grants by state (RBI, eGramSwaraj), city government revenue (Praja Foundation), a Kerala panchayat sample, a Karnataka panchayat sample, and a register of what each state publishes.

It runs as a web page and as an MCP server. Connect an MCP client to:

`https://<your-username>-<space-name>.hf.space/gradio_api/mcp/`

(or open the "Use via API or MCP" link in the page footer for the exact URL and tool list).

Tools: `list_datasets`, `describe_dataset`, `query_dataset`, `get_state_profile`, `compare_states`, `get_caveats`, `list_sources`.

Every answer carries its source and the caveats that apply. Village figures are state averages per panchayat. Kerala and Karnataka figures in the RBI-based tables are understated; see `get_caveats`.
