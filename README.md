# Panchayat Finance Tracker: state benchmarks

A state-by-state view of how India's Gram Panchayats are funded and how much they raise themselves.

**Live site:** https://codex0786.github.io/panchayat-finance-tracker/

What it shows:
- Four headline findings, a 'where every ₹100 comes from' grid (All-India vs any state) and a clickable India map
- Receipts per Gram Panchayat, and the share that is grants, own revenue, and money raised locally (2022-23 to 2024-25)
- How each state's panchayat money breaks down by source
- Readiness for the 16th Finance Commission rule that ties the performance grant to own revenue of at least ₹1,200 per household and growth of at least 2.5% a year (from 2028-29)
- XV Finance Commission grants left unspent, and interest earned on them
- How complete the data is for each state
- A profile for each state

## Data
- Reserve Bank of India, *Finances of Panchayati Raj Institutions* (November 2026): Appendix I (receipts), Appendix II (expenditure), Table II.1 (panchayat counts and sample coverage)
- Ministry of Panchayati Raj, eGramSwaraj XV Finance Commission grant reports
- Census of India 2011: rural population and households
- State boundaries: [DataMeet India](https://github.com/datameet/maps) (CC BY 4.0), simplified
- 16th Finance Commission Report, Volume I, Chapter 10

The figures are state averages from RBI's balanced panel of 2.25 lakh panchayats. They are not figures for individual panchayats. Data as of 11 December 2026.

## Files
Static site with no build step: `index.html`, `page.js` and `extra.js` (the charts), `data.js` (embedded data), `dash-shim.js`, and `d3.min.js` (D3 v7, ISC licence). The state outlines are pre-drawn SVG paths inside `data.js`.

## Cities

The Cities section covers 43 city governments from Praja Foundation's *Fiscal Empowerment of City Governments Report 2026* (May 2026): how each one's 2023-24 income splits between property tax, other taxes, fees and charges, grants and loans, income per resident, and 2025-26 budget size. Code: `extra3.js`; data: the `cities` table in `data.js`.
