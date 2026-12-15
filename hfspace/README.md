---
title: India Local Finance Data (MCP)
emoji: 🏛️
colorFrom: gray
colorTo: green
sdk: gradio
app_file: app.py
pinned: false
short_description: India panchayat and city finance data, via MCP
---

# India Local Finance Data

Read-only access to the tables behind the India Local Finance Tracker, built from public sources:

- Village panchayat receipts, spending and Finance Commission grants by state (RBI, from eGramSwaraj statements), state averages per panchayat
- City government finances (Praja Foundation)
- Kerala: income and expenditure of 38 panchayats
- Karnataka: property demand and collection by district for 2024-25 and 2025-26, estimated state totals, and a named table of 989 panchayats for 2024-25 (Panchamitra portal)
- Odisha: own revenue of all panchayats, state series 2015-16 to 2023-24 (6th State Finance Commission)
- Andhra Pradesh: property-tax demand and collection and receipts of all panchayats, 2019-20 to 2023-24 (5th State Finance Commission), plus five top districts for 2025-26 from a newspaper report
- Haryana: own revenue of all panchayats 2011-12 to 2020-21 with house-tax demand and collection (6th State Finance Commission)
- All states: the Ministry of Panchayati Raj Expert Committee's state-wise own source revenue tables (2019-20 and 2017-22 averages)
- A register of what each state publishes, and how access was checked

It runs as a web page and as an MCP server at:

`https://jafri12-india-local-finance.hf.space/gradio_api/mcp/`

Tools: `list_datasets`, `describe_dataset`, `query_dataset`, `get_state_profile`, `compare_states`, `get_caveats`, `list_sources`. On this host each tool name starts with `india_local_finance_`.

Every answer carries its source and the caveats that apply. Read `get_caveats` before quoting a figure.
