# India Local Finance Tracker: data and data dictionary

Snapshot of data as of 11 December 2026. Five tables, one row per state (or state and year) or per city. Every field is defined in `data_dictionary.csv` and below.

## Read this first

- **Village figures are state averages, not individual panchayats.** Panchayat-wise accounts are not publicly available in one place. RBI publishes state averages for a balanced panel of about 2.25 lakh panchayats.
- **Villages and cities are not measured the same way.** The village headline ("raised locally") excludes interest and Panchayati Raj programme receipts. RBI's wider own-revenue measure (`osr`) includes them. The city own-revenue share includes interest, and its denominator includes capital grants and borrowing.
- **The years differ.** Villages: 2022-25 (three-year pooled, 2024-25 provisional). Cities: 2023-24.
- **Quality flags.** `quality` and `quality_note` mark rows with unusually large jumps, missing own revenue or portal errors. Check them before using a figure.
- **Cities.** 43 corporations are in the Praja study; 38 have usable revenue figures (`has_data` = yes).

## Tables

### Village panchayat receipts by state

`village_receipts_by_state.csv`: 104 rows, 26 columns. Years: 2022-23 to 2024-25.

Source: RBI, Finances of Panchayati Raj Institutions (19 Nov 2026), Appendix I: Total Receipts of Gram Panchayats; balanced panel of about 2.25 lakh panchayats. Derived columns computed by this tracker.

| Field | Unit | Definition |
|---|---|---|
| `state` | text | State name, or All-India for the total across the states in the RBI panel. Keralam is Kerala. |
| `year` | text | Financial year (2022-23 to 2024-25; 2024-25 is provisional). "2022-25 (3-yr)" is the pooled row: per-panchayat amounts are the mean of the three years and shares are computed from the three-year sums. |
| `total_receipts` | rupees per panchayat | All receipts of the average village (Gram) panchayat in the RBI balanced panel. |
| `grants` | rupees per panchayat | All grants received: from the Centre, the state and others. |
| `grants_centre` | rupees per panchayat | Grants from the Centre, including Finance Commission grants. |
| `grants_state` | rupees per panchayat | Grants from the state government. |
| `grants_others` | rupees per panchayat | Grants from other sources. |
| `other_receipts` | rupees per panchayat | Receipts RBI classes as neither grants nor own revenue. Blank where not reported. |
| `osr` | rupees per panchayat | RBI's own revenue: own tax plus own non-tax revenue. This wider measure includes interest receipts and Panchayati Raj programme receipts. |
| `own_tax` | rupees per panchayat | Own tax revenue. Blank where the state reported none. |
| `property_tax` | rupees per panchayat | Taxes on property other than agricultural land. A part of own_tax. |
| `own_nontax` | rupees per panchayat | Own non-tax revenue: fees, charges, rent, interest and Panchayati Raj programme receipts. |
| `interest` | rupees per panchayat | Interest receipts, mostly on bank balances. Included in own_nontax and osr. |
| `pr_programmes` | rupees per panchayat | Receipts under Panchayati Raj programmes. Included in own_nontax and osr. |
| `core_osr` | rupees per panchayat | Raised locally: own_tax + own_nontax - interest - pr_programmes. This tracker's headline measure. It excludes interest. |
| `osr_share_pct` | percent of total receipts | RBI's own revenue (osr) as a share of total_receipts. The 'closest match' to the city own-revenue share. |
| `core_osr_share_pct` | percent of total receipts | Raised locally (core_osr) as a share of total_receipts. The headline "of every 100 rupees" figure for villages. |
| `grant_share_pct` | percent of total receipts | Grants as a share of total_receipts. |
| `interest_share_of_osr_pct` | percent of osr | Interest as a share of own revenue (osr). |
| `quality` | text | Automated check: clean, caution or check. Rows marked check have a large year-on-year jump or missing own revenue and should be used carefully. |
| `quality_note` | text | Why a row was flagged, in words. |
| `total_receipts_lakh` | rupees lakh per panchayat | total_receipts divided by 100,000. |
| `grants_lakh` | rupees lakh per panchayat | grants divided by 100,000. |
| `osr_lakh` | rupees lakh per panchayat | osr divided by 100,000. |
| `core_osr_lakh` | rupees lakh per panchayat | core_osr divided by 100,000. |
| `own_tax_lakh` | rupees lakh per panchayat | own_tax divided by 100,000. |

### Village panchayat expenditure by state

`village_expenditure_by_state.csv`: 104 rows, 11 columns. Years: 2022-23 to 2024-25.

Source: RBI, Finances of Panchayati Raj Institutions (19 Nov 2026), Appendix II: Total Expenditure of Gram Panchayats.

| Field | Unit | Definition |
|---|---|---|
| `state` | text | State name, or All-India. |
| `year` | text | Financial year, or the pooled "2022-25 (3-yr)" row (mean of the three years). |
| `total_expenditure` | rupees per panchayat | Total expenditure of the average village panchayat in the RBI panel. |
| `water_sanitation` | rupees per panchayat | Water supply and sanitation. |
| `pr_programmes` | rupees per panchayat | Panchayati Raj programmes. |
| `transport` | rupees per panchayat | Transportation (roads and related). |
| `electrification` | rupees per panchayat | Rural electrification, including streetlights. |
| `asset_maintenance` | rupees per panchayat | Maintenance of community assets. |
| `other_functions` | rupees per panchayat | Everything else: total_expenditure minus the five named functions. |
| `water_sanitation_share_pct` | percent of total_expenditure | Water and sanitation as a share of total expenditure. |
| `total_expenditure_lakh` | rupees lakh per panchayat | total_expenditure divided by 100,000. |

### XV Finance Commission grants to village panchayats by state

`village_xvfc_grants_by_state.csv`: 203 rows, 17 columns. Years: 2020-21 to 2026-27 (as published).

Source: eGramSwaraj, XV Finance Commission Receipt & Expenditure report (village panchayat tier), downloaded 11 Dec 2026.

| Field | Unit | Definition |
|---|---|---|
| `state` | text | State name, or All-India (28 states) as published on the portal. |
| `year` | text | Financial year. 2026-27 is in progress (data to 11 Dec 2026). |
| `untied_opening` | rupees crore | Untied XV Finance Commission grant: balance at the start of the year. |
| `untied_received` | rupees crore | Untied grant received in the year (direct plus automatic receipts). |
| `untied_spent` | rupees crore | Untied grant spent in the year. |
| `untied_closing` | rupees crore | Untied grant balance left at the end of the year. |
| `tied_opening` | rupees crore | Tied grant (ring-fenced for basic services such as sanitation and drinking water): balance at the start of the year. |
| `tied_received` | rupees crore | Tied grant received in the year. |
| `tied_spent` | rupees crore | Tied grant spent in the year. |
| `tied_closing` | rupees crore | Tied grant balance left at the end of the year. |
| `opening` | rupees crore | Untied plus tied opening balance. |
| `received` | rupees crore | Untied plus tied receipts. |
| `spent` | rupees crore | Untied plus tied expenditure. |
| `closing` | rupees crore | Untied plus tied balance left unspent at year end. |
| `utilisation_pct` | percent | spent divided by (opening + received). Blank where the row is unusable or nothing was reported. |
| `quality` | text | clean, caution or unusable. Unusable rows have portal entry errors and are excluded from analysis. |
| `quality_note` | text | Why a row was flagged. |

### State readiness for the 16th Finance Commission own-revenue floor

`state_readiness.csv`: 26 rows, 28 columns. Years: 2024-25 unless stated.

Source: Joins the RBI receipts above, the eGramSwaraj XV Finance Commission data, panchayat counts (Ministry of Panchayati Raj, 3 Dec 2025), RBI Table II.1 coverage, and Census 2011 rural population and households. Rule tested: 16th Finance Commission Report Vol I para 10.97.

| Field | Unit | Definition |
|---|---|---|
| `state` | text | State name, or All-India. |
| `gp_count` | count | Number of village panchayats (Ministry of Panchayati Raj, 3 Dec 2025). |
| `rbi_coverage_pct` | percent | Share of the state's panchayats in the RBI balanced panel (RBI Table II.1). Low coverage means small-sample averages. |
| `rural_pop_lakh` | lakh people | Rural population, Census 2011. |
| `rural_hh_lakh` | lakh households | Rural households, Census 2011. |
| `hh_per_gp` | households | Rural households per village panchayat (Census 2011 households divided by gp_count). |
| `osr_per_hh` | rupees per household a year | RBI's own revenue (osr) per rural household, 2024-25. |
| `core_per_hh` | rupees per household a year | Raised locally (core_osr, excluding interest) per rural household, 2024-25. Tested against the 1,200 rupee floor. |
| `floor_status` | text | Meets (core_per_hh at least 1,200), Only counting interest and programme receipts (osr_per_hh at least 1,200 but core_per_hh below), or Below. |
| `core_growth_pct` | percent a year | Yearly growth of raised-locally revenue per panchayat, 2022-23 to 2024-25. Blank where the 2022-23 base was under 1,000 rupees per panchayat. |
| `own_tax_years` | count (0-3) | Number of years from 2022-23 to 2024-25 with own tax reported. |
| `receipts_per_person` | rupees per rural resident a year | Pooled 2022-25 total receipts per rural resident. |
| `osr_per_person` | rupees per rural resident a year | Pooled 2022-25 own revenue (osr) per rural resident. |
| `state_receipts_cr` | rupees crore a year | Estimate for all the state's panchayats: pooled per-panchayat receipts times gp_count. Assumes the RBI panel average applies to every panchayat. |
| `state_osr_cr` | rupees crore a year | The same estimate for own revenue (osr). |
| `interest_per_gp_lakh` | rupees lakh per panchayat | Interest receipts per panchayat, 2024-25. |
| `interest_share_of_osr_pct` | percent of osr | Interest as a share of own revenue, 2024-25. |
| `xv_unspent_2425_cr` | rupees crore | XV Finance Commission grants unspent with village panchayats at the end of 2024-25. |
| `xv_unspent_per_gp_lakh` | rupees lakh per panchayat | xv_unspent_2425_cr per panchayat. |
| `xv_unspent_2526_cr` | rupees crore | XV Finance Commission grants unspent at the end of 2025-26. |
| `xv_util_2526_pct` | percent | Share of available XV Finance Commission grants spent in 2025-26. |
| `checks_passed` | count (0-4) | How many of the four readiness checks (floor, growth, own tax in all years, panel coverage) the state passes. |
| `status` | text | Meets the floor, Within reach (at least half the floor), Far off (at least 100 rupees), or Little or none reported. |
| `check_floor` | yes/no | core_per_hh at least 1,200 rupees (16th Finance Commission floor, Report Vol I para 10.97). |
| `check_growth` | yes/no | core_growth_pct at least 2.5 a year (same rule). |
| `check_tax` | yes/no | Own tax reported in all three years. |
| `check_cover` | yes/no | RBI panel covers at least 90 percent of the state's panchayats. |
| `small_sample` | yes/no | yes where the RBI panel covers under 60 percent of panchayats. |

### City government revenue by city

`city_finances.csv`: 43 rows, 19 columns. Years: 2023-24.

Source: Praja Foundation, Fiscal Empowerment of City Governments Report 2026 (May 2026), city tables for 2023-24 and Annexure 3.4. https://praja.org

| Field | Unit | Definition |
|---|---|---|
| `city` | text | Municipal corporation, as named in the Praja Foundation report. |
| `state` | text | State of the city. |
| `size_group` | text | Over 30 lakh, 10 to 30 lakh, or under 10 lakh people (the grouping used in this tracker). |
| `has_data` | yes/no | no where the report gives no usable 2023-24 revenue figures. All other columns are then blank. |
| `budget_2025_26_cr` | rupees crore | 2025-26 budget amount (Praja Annexure 3.4). |
| `own_share_pct` | percent of total receipts | Own revenue (taxes plus non-tax revenue such as fees, charges, rent and interest) as a share of total municipal receipts, 2023-24. Includes interest. Denominator includes capital grants, borrowing and other capital receipts. |
| `property_tax_pct` | percent of total receipts | Property tax as a share of total receipts. For cities under 30 lakh people it is derived from the report's property-tax-to-own-revenue share. |
| `other_tax_pct` | percent of total receipts | Taxes other than property tax. |
| `fees_charges_pct` | percent of total receipts | Non-tax revenue: fees, charges, rent, interest and similar. |
| `revenue_grants_pct` | percent of total receipts | Revenue grants from the state and the Centre. |
| `capital_grants_pct` | percent of total receipts | Capital grants. |
| `grants_pct` | percent of total receipts | Revenue plus capital grants. |
| `other_receipts_pct` | percent of total receipts | The remainder: borrowings, deposits and other capital receipts. |
| `income_per_person` | rupees per resident a year | Total receipts per resident: own_per_person divided by own_share_pct. |
| `own_per_person` | rupees per resident a year | Own revenue per resident. |
| `property_tax_per_person` | rupees per resident a year | Property tax per resident. |
| `tax_per_person` | rupees per resident a year | All taxes per resident. |
| `fees_per_person` | rupees per resident a year | Non-tax revenue per resident. |
| `note` | text | Present only where the report does not show property tax separately. |

## Added tables: Karnataka and Odisha
Nine more tables sit beside the five above. Every field is defined in `data_dictionary.csv`.
- `karnataka_collection_by_district.csv`: demand and collection per panchayat by district, for two separate 1-in-6 samples (2024-25 and 2025-26).
- `karnataka_gp_property_collection_2024-25_sample.csv`: the 989 named panchayats behind the 2024-25 rows.
- `karnataka_state_estimates.csv`: state totals with standard errors. See `KARNATAKA_NOTE.md` for the method and limits.
- `andhra_pradesh_panchayat_finances_state_series.csv` and `andhra_pradesh_osr_2025-26_top_districts_press.csv`: all-panchayat totals from the 5th State Finance Commission (2019-20 to 2023-24), and five districts from a 2026 newspaper report.
- `haryana_pri_own_revenue_state_series.csv`: own revenue of all Haryana panchayat tiers, 2011-12 to 2020-21, with house-tax demand and collection (6th State Finance Commission).
- `mopr_expert_committee_osr_by_state.csv` and `mopr_expert_committee_osr_all_india_series.csv`: state-wise and all-India own revenue of rural local bodies from the Ministry's Expert Committee report. Read the notes column: a 0 can mean not reported.
- `odisha_panchayat_own_revenue_state_series.csv`: own revenue of all gram panchayats together, 2015-16 to 2023-24, from the 6th State Finance Commission report.

## How to cite

Cite the original publishers (RBI, Ministry of Panchayati Raj / eGramSwaraj, Praja Foundation, Sixteenth Finance Commission) and this tracker. Figures were transcribed and computed from their published tables; check the original publication before relying on a number for a decision. Contact the publishers about reuse terms.
