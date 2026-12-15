"""India Local Finance Data: a read-only MCP server and web page.

Every public function with type hints and a docstring becomes an MCP tool
(Gradio turns them into tools when launched with mcp_server=True).
All answers carry their source, year and quality notes so a model that
quotes them can say where the numbers came from.
"""
from __future__ import annotations

import json
from pathlib import Path

import gradio as gr
import pandas as pd

DATA = Path(__file__).parent / "data"

# Hugging Face's free ZeroGPU hardware refuses to start an app that has no GPU
# function. This one is never called and needs no GPU; it only satisfies that check.
try:
    import spaces

    @spaces.GPU
    def _zerogpu_placeholder() -> int:
        return 0
except ImportError:  # running locally
    pass


# name -> (file, one-line description, source, year coverage, level)
DATASETS = {
    "village_receipts_by_state": (
        "village_receipts_by_state.csv",
        "Gram panchayat receipts by state: total, grants, own revenue (OSR), own tax, interest. Rupees per panchayat.",
        "RBI, Finances of Panchayati Raj Institutions (2025), built from eGramSwaraj annual statements",
        "2022-23 to 2024-25 (2024-25 provisional)",
        "state average per panchayat",
    ),
    "village_expenditure_by_state": (
        "village_expenditure_by_state.csv",
        "Gram panchayat spending by state and function. Rupees per panchayat.",
        "RBI, Finances of Panchayati Raj Institutions (2025), eGramSwaraj",
        "2022-23 to 2024-25",
        "state average per panchayat",
    ),
    "village_xvfc_grants_by_state": (
        "village_xvfc_grants_by_state.csv",
        "Fifteenth Finance Commission grants to gram panchayats: tied and untied, opening, received, spent, closing.",
        "RBI, Finances of Panchayati Raj Institutions (2025)",
        "2022-23 to 2024-25",
        "state average per panchayat",
    ),
    "state_readiness": (
        "state_readiness.csv",
        "Per-state indicators: panchayat count, RBI coverage, own revenue per household and per person, and a pass/fail on four checks.",
        "Derived from the RBI tables and census-based population figures; see data_dictionary",
        "2022-23 to 2024-25",
        "state",
    ),
    "city_finances": (
        "city_finances.csv",
        "City government budget 2025-26: own share, property tax, fees, grants, income per person (43 cities).",
        "Praja Foundation and city budget documents",
        "2025-26 budget",
        "city",
    ),
    "odisha_own_revenue_state_series": (
        "odisha_panchayat_own_revenue_state_series.csv",
        "Own revenue (tax and non-tax) of all gram panchayats in Odisha, state total and per panchayat, 2015-16 to 2023-24 (five years published).",
        "Odisha 6th State Finance Commission report, volume I",
        "2015-16, 2018-19, 2021-22, 2022-23, 2023-24",
        "state total (6,794 gram panchayats)",
    ),
    "andhra_pradesh_panchayat_finances": (
        "andhra_pradesh_panchayat_finances_state_series.csv",
        "Property-tax demand and collection, tax and non-tax revenue, grants and total receipts of all Andhra Pradesh gram panchayats together, 2019-20 to 2023-24 (Rs crore).",
        "Andhra Pradesh 5th State Finance Commission report 2025-30, Tables 7.7 and 7.9 (source line: Commissioner PR&RD)",
        "2019-20 to 2023-24",
        "state total (13,325 gram panchayats)",
    ),
    "andhra_pradesh_osr_2025_26_press": (
        "andhra_pradesh_osr_2025-26_top_districts_press.csv",
        "Own-source-revenue demand and collection for five 'top performing' Andhra Pradesh districts in 2025-26 (Rs crore), as reported by a newspaper. Secondary source; tax and non-tax together.",
        "Deccan Chronicle, 27 April 2026 (citing state figures)",
        "2025-26",
        "district (five of 26 listed)",
    ),
    "haryana_pri_own_revenue": (
        "haryana_pri_own_revenue_state_series.csv",
        "Own tax and non-tax revenue of all panchayati raj institutions in Haryana, 2011-12 to 2020-21, with house-tax demand and collection 2015-16 to 2020-21 (Rs crore).",
        "Haryana 6th State Finance Commission report (Dec 2021), Chapter 5, Tables 5.1 and 5.3",
        "2011-12 to 2020-21",
        "state total, all tiers of panchayats",
    ),
    "mopr_expert_committee_osr_by_state": (
        "mopr_expert_committee_osr_by_state.csv",
        "State-wise own source revenue of rural local bodies: potential house tax and actual 2019-20 OSR (Rs crore), five-year average OSR 2017-22 (Rs lakh) and per-person OSR, for 28 states and 5 UTs.",
        "Report of the Expert Committee on OSR of Rural Local Bodies, Ministry of Panchayati Raj (2023), Tables 7.1 and 7.3",
        "2019-20 and 2017-18 to 2021-22",
        "state (rural local bodies; tier not stated)",
    ),
    "mopr_expert_committee_osr_all_india_series": (
        "mopr_expert_committee_osr_all_india_series.csv",
        "All-India own source revenue of rural local bodies against Central and State Finance Commission grants, 2017-18 to 2021-22 (Rs crore; 30 states and UTs).",
        "Report of the Expert Committee on OSR of Rural Local Bodies, Table 7.5",
        "2017-18 to 2021-22",
        "all-India",
    ),
    "kerala_panchayat_accounts": (
        "kerala_panchayat_accounts_2024-25.csv",
        "Income and expenditure statements of 38 Kerala grama panchayats, read from the published PDFs. Own revenue with and without interest.",
        "Local Self Government Department, Kerala (ILGMS-published statements)",
        "2024-25",
        "panchayat (38 of about 941)",
    ),
    "karnataka_collection_by_district": (
        "karnataka_collection_by_district.csv",
        "Property-related demand and collection in Karnataka by district, two years (2024-25 and 2025-26), each from a separate 1-in-6 sample of 989 of 5,933 panchayats. Lakh rupees per panchayat.",
        "Panchamitra, Panchatantra 2.0, Rural Development and Panchayat Raj Department, Karnataka",
        "2024-25 and 2025-26",
        "district (sample)",
    ),
    "karnataka_gp_sample_2024_25": (
        "karnataka_gp_property_collection_2024-25_sample.csv",
        "Named gram panchayats: demand, arrears, current-year demand and collection for 989 Karnataka panchayats in 2024-25, with taluk, villages and properties. Lakh rupees.",
        "Panchamitra, Panchatantra 2.0, Rural Development and Panchayat Raj Department, Karnataka",
        "2024-25",
        "gram panchayat (sample of 989 of 5,933)",
    ),
    "karnataka_state_estimates": (
        "karnataka_state_estimates.csv",
        "Estimated Karnataka state totals of property-related demand and collection for 2024-25 and 2025-26, with sampling errors.",
        "Estimated from the Panchamitra samples; see get_caveats('karnataka')",
        "2024-25 and 2025-26",
        "state (estimate with standard error)",
    ),
}

DOCS = {
    "data_dictionary": ("data_dictionary.csv", "Field definitions and units for every table"),
    "source_register": (
        "source_register.csv",
        "What each state and national source holds, whether it is panchayat-level, and how access was established",
    ),
}

NOTES = {
    "kerala": "KERALA_NOTE.md",
    "karnataka": "KARNATAKA_NOTE.md",
}

# Caveats that always apply, by topic
CAVEATS = {
    "general": [
        "Village (gram panchayat) figures are state averages per panchayat from RBI's balanced panel of about 2.25 lakh panchayats (85.4 percent). They are not figures for any one panchayat.",
        "2024-25 values are provisional.",
        "RBI's 'own source revenue' counts interest on bank balances as non-tax revenue. 'core_osr' removes interest and the panchayat's share of scheme programmes where the table says so; use core_osr to compare states.",
        "Rows flagged 'caution' or 'check' in the quality column should not be quoted without the quality_note.",
        "City and village tables cover different years and different definitions of own revenue; do not add them.",
    ],
    "kerala": [
        "Kerala (Keralam) keeps its own accounts; the RBI series for Kerala is not comparable with other states and is understated.",
        "The Kerala sample is 38 of about 941 grama panchayats, not a random sample. Read the Kerala note before generalising.",
    ],
    "karnataka": [
        "Karnataka's RBI figure (about Rs 27,000 own revenue per panchayat) is far below what the state's Panchamitra portal reports as collected.",
        "The Karnataka tables are 1-in-6 systematic samples of 989 of 5,933 panchayats, drawn separately for 2024-25 and 2025-26 (not the same panchayats). District rows rest on 14 to 83 panchayats. A state-level change between the two years is about 1.7 times its sampling error, so it is suggestive, not established.",
        "The named-panchayat table (2024-25) shows one reading per panchayat from the portal, unaudited; negative arrears in 12 panchayats are left as published.",
        "Collection includes arrears recovered, and the portal does not say which tax heads it covers.",
    ],
    "andhra_pradesh": [
        "Andhra Pradesh: the 5th State Finance Commission's table gives all-panchayat totals, not panchayat-wise figures. Its tax and non-tax revenue for 2023-24 (about Rs 770 crore) is well above what RBI's per-panchayat average for the state implies (about Rs 520 crore across 13,325 panchayats), so RBI's Andhra Pradesh row looks understated.",
        "The commission's property-tax collection fell from 76.9 percent of demand in 2022-23 to 64.7 percent in 2023-24. It says its sample data on panchayat finances were incomplete and inconsistent, and eGramSwaraj accounts do not always match manual accounts.",
        "The 2025-26 district figures come from a newspaper report, cover tax and non-tax revenue together, list only five top districts, and have not been checked against a state portal. Do not compare them with the property-tax series.",
    ],
    "haryana": [
        "Haryana: the 6th State Finance Commission's tables cover all tiers of panchayati raj institutions together, with no gram panchayat split. About 99 percent of own revenue is non-tax. House tax is the only own tax of gram panchayats, and its collection was about 20 percent of demand in 2020-21 (31 to 35 percent in the five years before).",
        "The series ends in 2020-21. RBI's per-panchayat averages for Haryana cannot be compared directly because they use a different panel and year.",
    ],
    "mopr_expert_committee": [
        "The Expert Committee's state tables are compiled by the Ministry of Panchayati Raj from state reports; the tier (gram, block, district) is not stated and is probably all tiers. Three states (Arunachal Pradesh, Maharashtra, Meghalaya) gave no 2019-20 data.",
        "A 0 in the 2019-20 column can mean not reported rather than no revenue: Haryana shows 0 there, yet its own State Finance Commission reports Rs 355 crore of panchayat own revenue for 2019-20. Andhra Pradesh shows Rs 685 crore against Rs 515 crore (tax plus non-tax) for gram panchayats in its State Finance Commission report, which is consistent with all tiers.",
        "In Table 7.3, the rows for six states (Bihar, Gujarat, Madhya Pradesh, Odisha, Uttar Pradesh, Tripura) differ from Table 7.6, and the printed Table 7.3 total matches Table 7.6, not the rows. Both values are shown. Odisha's Table 7.3 value is closer to the Odisha State Finance Commission series.",
        "Its potential house tax figures are the Committee's estimates, not collections.",
    ],
    "odisha": [
        "Odisha: only state-level own revenue for all panchayats is public (6th State Finance Commission report). Rs 97,000 per panchayat in 2023-24, about 3.5 percent of panchayat revenue. No panchayat-wise table was found.",
    ],
}


def _load(name: str) -> pd.DataFrame:
    file = DATASETS[name][0]
    return pd.read_csv(DATA / file, encoding="utf-8-sig")


def _meta(name: str) -> dict:
    f, desc, src, years, level = DATASETS[name]
    return {"dataset": name, "description": desc, "source": src, "years": years, "level": level}


def _caveats_for(name: str, state: str | None = None) -> list[str]:
    out = list(CAVEATS["general"])
    if name == "kerala_panchayat_accounts" or (state and state.lower() in ("kerala", "keralam")):
        out += CAVEATS["kerala"]
    if name.startswith("karnataka") or (state and state.lower() == "karnataka"):
        out += CAVEATS["karnataka"]
    if state and state.lower() == "odisha":
        out += CAVEATS["odisha"]
    if name.startswith("haryana") or (state and state.lower() == "haryana"):
        out += CAVEATS["haryana"]
    if name.startswith("mopr_expert"):
        out += CAVEATS["mopr_expert_committee"]
    if name.startswith("andhra_pradesh") or (state and state.lower() == "andhra pradesh"):
        out += CAVEATS["andhra_pradesh"]
    return out


def _json(obj) -> str:
    return json.dumps(obj, ensure_ascii=False, indent=2, default=str)


def list_datasets() -> str:
    """List every dataset in this server with a one-line description, source, years and level.

    Start here. Then call describe_dataset for the columns of one dataset.
    """
    return _json([_meta(n) for n in DATASETS])


def describe_dataset(dataset: str) -> str:
    """Describe one dataset: its columns, units, row count and the source.

    Args:
        dataset: A dataset name from list_datasets, for example "village_receipts_by_state".
    """
    if dataset not in DATASETS:
        return _json({"error": f"Unknown dataset '{dataset}'.", "available": list(DATASETS)})
    df = _load(dataset)
    f = DATASETS[dataset][0]
    dd = pd.read_csv(DATA / "data_dictionary.csv", encoding="utf-8-sig")
    fields = dd[dd["file"].str.replace(".csv", "", regex=False) == f.replace(".csv", "")]
    defs = fields.set_index("field")[["unit", "definition"]].to_dict("index") if len(fields) else {}
    cols = [{"column": c, **defs.get(c, {})} for c in df.columns]
    return _json({**_meta(dataset), "rows": len(df), "columns": cols, "caveats": _caveats_for(dataset)})


def query_dataset(
    dataset: str,
    state: str = "",
    year: str = "",
    columns: str = "",
    max_rows: int = 50,
) -> str:
    """Return rows from a dataset, optionally filtered by state, year and columns.

    Args:
        dataset: A dataset name from list_datasets.
        state: Text to match against state, city, district, taluk or panchayat name (case-insensitive, partial match). Leave empty for all rows.
        year: Financial year such as "2024-25" or "2022-25 (3-yr)". Leave empty for all years; ignored for tables with no year column.
        columns: Comma-separated column names to return. Leave empty for all columns.
        max_rows: Maximum rows to return (1 to 200).
    """
    if dataset not in DATASETS:
        return _json({"error": f"Unknown dataset '{dataset}'.", "available": list(DATASETS)})
    df = _load(dataset)
    keys = [c for c in ("state", "city", "district", "taluk", "gram_panchayat", "panchayat") if c in df.columns]
    key = keys[0] if keys else None
    if state and keys:
        hit = pd.Series(False, index=df.index)
        for c in keys:
            hit |= df[c].astype(str).str.contains(state.strip(), case=False, regex=False)
        df = df[hit]
    ycol = next((c for c in ("year", "fy") if c in df.columns), None)
    if year and ycol:
        df = df[df[ycol].astype(str).str.strip() == year.strip()]
    if columns:
        want = [c.strip() for c in columns.split(",") if c.strip()]
        bad = [c for c in want if c not in df.columns]
        if bad:
            return _json({"error": f"Unknown columns {bad}.", "columns": list(df.columns)})
        keep = [c for c in (key, ycol) if c and c not in want] + want
        qcols = [c for c in ("quality", "quality_note") if c in df.columns and c not in keep]
        df = df[keep + qcols]
    n = max(1, min(int(max_rows), 200))
    total = len(df)
    df = df.head(n)
    return _json({
        **_meta(dataset),
        "rows_matched": total,
        "rows_returned": len(df),
        "rows": json.loads(df.to_json(orient="records")),
        "caveats": _caveats_for(dataset, state),
    })


def get_state_profile(state: str, year: str = "2022-25 (3-yr)") -> str:
    """One state's village-panchayat finance profile: receipts, grants, own revenue, spending and readiness checks.

    Args:
        state: State name, for example "Maharashtra". Kerala may be written "Keralam".
        year: "2022-23", "2023-24", "2024-25" or "2022-25 (3-yr)" (the pooled default).
    """
    rec = _load("village_receipts_by_state")
    s = state.strip().lower().replace("keralam", "kerala")
    names = rec["state"].str.lower().str.replace("keralam", "kerala")
    r = rec[(names == s) & (rec["year"] == year)]
    if r.empty:
        return _json({"error": f"No receipts row for '{state}' in {year}.",
                      "states": sorted(rec["state"].unique()), "years": sorted(rec["year"].unique())})
    row = r.iloc[0].dropna().to_dict()
    ready = _load("state_readiness")
    rn = ready["state"].str.lower().str.replace("keralam", "kerala")
    rd = ready[rn == s]
    exp = _load("village_expenditure_by_state")
    en = exp["state"].str.lower().str.replace("keralam", "kerala")
    ex = exp[(en == s) & (exp["year"] == year)]
    return _json({
        "state": row.get("state"),
        "year": year,
        "unit": "rupees per panchayat unless a column says lakh or pct",
        "receipts": row,
        "spending": ex.iloc[0].dropna().to_dict() if len(ex) else None,
        "readiness": rd.iloc[0].dropna().to_dict() if len(rd) else None,
        "sources": [DATASETS["village_receipts_by_state"][2], DATASETS["state_readiness"][2]],
        "caveats": _caveats_for("village_receipts_by_state", state),
    })


def compare_states(metric: str = "core_osr_lakh", year: str = "2022-25 (3-yr)", top: int = 10, ascending: bool = False) -> str:
    """Rank states on one village-panchayat metric.

    Args:
        metric: A numeric column of village_receipts_by_state, for example "core_osr_lakh", "osr_lakh", "total_receipts_lakh", "grant_share_pct", "osr_share_pct".
        year: "2022-23", "2023-24", "2024-25" or "2022-25 (3-yr)".
        top: How many states to return (1 to 30).
        ascending: True to list the lowest first.
    """
    rec = _load("village_receipts_by_state")
    num = [c for c in rec.columns if pd.api.types.is_numeric_dtype(rec[c])]
    if metric not in num:
        return _json({"error": f"'{metric}' is not a numeric column.", "metrics": num})
    d = rec[rec["year"] == year]
    if d.empty:
        return _json({"error": f"No rows for {year}.", "years": sorted(rec["year"].unique())})
    d = d.dropna(subset=[metric]).sort_values(metric, ascending=ascending).head(max(1, min(int(top), 30)))
    out = d[["state", metric, "quality", "quality_note"]].to_dict("records")
    return _json({
        "metric": metric, "year": year, "ranking": out,
        "source": DATASETS["village_receipts_by_state"][2],
        "caveats": CAVEATS["general"] + CAVEATS["kerala"] + CAVEATS["karnataka"],
        "note": "Ranks use state averages per panchayat. Rows with quality 'caution' or 'check' are included but flagged.",
    })


def get_caveats(topic: str = "general") -> str:
    """The limits that apply to this data, by topic.

    Args:
        topic: "general", "kerala", "karnataka", "odisha", "andhra_pradesh", "haryana", "mopr_expert_committee", or "all". For Kerala and Karnataka the full method note is included.
    """
    t = topic.strip().lower()
    if t == "all":
        return _json(CAVEATS)
    if t not in CAVEATS:
        return _json({"error": f"Unknown topic '{topic}'.", "topics": list(CAVEATS) + ["all"]})
    out: dict = {"topic": t, "caveats": CAVEATS[t]}
    if t in NOTES:
        out["method_note"] = (DATA / NOTES[t]).read_text(encoding="utf-8")
    return _json(out)


def list_sources(scope: str = "") -> str:
    """The register of what each state and national source publishes about panchayat and city finances, and how access was checked.

    Args:
        scope: Filter by state or scope text, for example "Odisha" or "national". Leave empty for all rows.
    """
    df = pd.read_csv(DATA / "source_register.csv", encoding="utf-8-sig")
    if scope:
        m = df["state_or_scope"].astype(str).str.contains(scope, case=False, regex=False) | \
            df["level"].astype(str).str.contains(scope, case=False, regex=False)
        df = df[m]
    return _json({"rows": json.loads(df.to_json(orient="records")),
                  "note": "access_status says whether the source was opened and read, or only found."})


with gr.Blocks(title="India Local Finance Data") as demo:
    gr.Markdown(
        "# India Local Finance Data\n"
        "Read-only data on panchayat and city finances, built from public sources. "
        "Use it here, or connect an AI assistant through MCP (see the link at the foot of the page).\n\n"
        "Village figures are state averages per panchayat. Read the caveats before quoting a number."
    )
    with gr.Tab("Datasets"):
        gr.Button("List datasets").click(list_datasets, None, gr.Code(language="json", label="Datasets"), api_name=False)
    with gr.Tab("Query"):
        ds = gr.Dropdown(list(DATASETS), value="village_receipts_by_state", label="Dataset")
        st = gr.Textbox(label="State, city or district (optional)")
        yr = gr.Textbox(label="Year (optional)", placeholder="2024-25")
        cl = gr.Textbox(label="Columns (optional, comma-separated)")
        mr = gr.Number(value=20, label="Max rows", precision=0)
        out = gr.Code(language="json", label="Result")
        gr.Button("Run").click(query_dataset, [ds, st, yr, cl, mr], out, api_name=False)
    with gr.Tab("State profile"):
        s2 = gr.Textbox(label="State", value="Maharashtra")
        y2 = gr.Dropdown(["2022-25 (3-yr)", "2022-23", "2023-24", "2024-25"], value="2022-25 (3-yr)", label="Year")
        o2 = gr.Code(language="json", label="Profile")
        gr.Button("Show").click(get_state_profile, [s2, y2], o2, api_name=False)
    with gr.Tab("Caveats"):
        t3 = gr.Dropdown(["general", "kerala", "karnataka", "odisha", "andhra_pradesh", "haryana", "mopr_expert_committee", "all"], value="general", label="Topic")
        o3 = gr.Code(language="json", label="Caveats")
        gr.Button("Show").click(get_caveats, t3, o3, api_name=False)

    # Register every tool with an explicit API name so MCP clients see stable names.
    gr.api(list_datasets, api_name="list_datasets")
    gr.api(describe_dataset, api_name="describe_dataset")
    gr.api(query_dataset, api_name="query_dataset")
    gr.api(get_state_profile, api_name="get_state_profile")
    gr.api(compare_states, api_name="compare_states")
    gr.api(get_caveats, api_name="get_caveats")
    gr.api(list_sources, api_name="list_sources")

if __name__ == "__main__":
    demo.launch(mcp_server=True)
