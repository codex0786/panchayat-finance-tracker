# Karnataka gram panchayat revenue collection: two 1-in-6 samples, 2025-26 and 2024-25

## What this is
Property-based revenue demand and collection for a systematic 1-in-6 sample of Karnataka gram panchayats (989 of 5,933), read from the state's public Panchamitra lookup (Panchatantra 2.0). No login or CAPTCHA is needed. Pulled on 13 Dec 2026 for financial year 2025-26, which is complete. Every district is covered.

## How it was read
- The lookup page asks a data service for each panchayat: district, taluk, panchayat and year in, one row per village out (properties, total demand, arrears, current demand, collection, balance).
- District, taluk and panchayat lists came from the same page. The full list holds 5,933 panchayats in 31 districts and 237 taluks.
- One request at a time per worker, three workers, 0.6 second pause between requests, run from a normal browser session. No errors, refusals or blocks occurred.
- Sample: every sixth panchayat in district, taluk, panchayat order (989). Remaining order was shuffled partway through; all 989 completed.

## Checks run
- In all 989 panchayats, total demand = arrears + current demand and balance = demand - collection (to within Rs 2). No failures.
- No panchayat returned zero villages or zero demand. Largest village count in a panchayat: 29 (the request allowed up to 300).
- 11 panchayats show a negative arrears figure (overpayment or adjustment). Left as published.

## Results (estimates for all 5,933 panchayats; district-weighted)
- Total demand: about Rs 4,276 crore (standard error about Rs 203 crore). Arrears about Rs 2,806 crore, current-year demand about Rs 1,470 crore.
- Collection: about Rs 1,237 crore (standard error about Rs 56 crore). That is 28.9 per cent of total demand (standard error 0.5 point).
- Per panchayat: median collection Rs 11.6 lakh; mean Rs 20.9 lakh; 10th to 90th percentile Rs 5.4 to 32.9 lakh.
- Median panchayat collects 29 per cent of its total demand; 10th to 90th percentile 14 to 79 per cent.
- Bengaluru Urban, Bengaluru Rural and Bengaluru South districts (312 panchayats, 5 per cent of all) account for about Rs 394 crore, 32 per cent of collection.
- Collection as share of total demand is highest in Uttara Kannada (89%), Dakshina Kannada (83%) and Udupi (72%), and lowest in Bidar (15%), Kalaburagi (16%) and Vijayapura (17%).

## Compared with RBI's Karnataka row
RBI's report (2022-23) shows about Rs 0.27 lakh of own revenue and Rs 46.8 lakh of total receipts per Karnataka panchayat, with no own tax reported. The portal implies about Rs 21 lakh of collection per panchayat. The years differ and the portal's heads are not broken down, but the gap is of the order of 75 times. As with Kerala, the RBI-based village figures for Karnataka (and so the all-India totals) look understated.

## Limits
- This is a sample, not a census. Estimates carry sampling error (shown above); district rows rest on 14 to 83 panchayats each.
- Field meanings come from the portal's Kannada labels and its own arithmetic (demand = arrears + current demand). The portal does not say which tax heads are included; treat it as property-based demand and collection, not strictly property tax.
- "Collection" in a year includes arrears recovered, so it cannot be split into current-year and arrears collection.
- Arrears are as recorded by panchayats. Old, disputed or unrealistic arrears would lower the collection share.
- 2026-27 was visible but is part-year. 2024-25 was pulled later (below); earlier years were not.
- The per-panchayat rows for 2025-26 were not saved; only the district summary is available for that year.


## Second year: 2024-25 (added December 2026)

The same pull was repeated for financial year 2024-25 with the same rule (every sixth panchayat in the portal's district, taluk, name order, 989 of 5,933). The 2025-26 panchayat list was not saved, so this is a separate draw of the same size and rule, not the same panchayats. The two years are therefore two samples, not a panel.

Checks run on all 989: demand equals arrears plus current-year demand and balance equals demand minus collection, with no exceptions; no panchayat has zero demand; 12 have a small negative arrears figure, left as published. All 989 returned data; 15 lookups were repeated after a network drop and none was refused.

Estimates (stratified by district, with sampling error):
- Total demand about Rs 3,942 crore (error about 172); arrears about 2,478; current-year demand about 1,464.
- Collection about Rs 1,111 crore (error about 48), 28.2 percent of demand. The 2025-26 sample gave about Rs 1,237 crore (error about 56), 28.9 percent.
- The difference of about Rs 126 crore is 1.7 times its combined sampling error, so it suggests growth of roughly 11 percent but does not establish it. 24 of 31 districts have a higher mean collection in 2025-26.
- District collection shares are very stable between the two samples (correlation 0.98). Uttara Kannada, Dakshina Kannada and Udupi are highest; Bidar and Kalaburagi lowest.

A per-panchayat table for 2024-25 (names, taluk, villages, properties, demand, arrears, collection) is provided, so individual panchayats can be looked up. Each value is one panchayat's reading from the portal, unaudited; treat large or negative values as portal entries, not verified accounts.
