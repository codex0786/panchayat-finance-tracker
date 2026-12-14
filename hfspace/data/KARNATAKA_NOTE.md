# Karnataka gram panchayat revenue collection: 1-in-6 sample, 2025-26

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
- 2026-27 was visible but is part-year; 2024-25 and earlier years were not pulled.
- Per-panchayat rows were not saved to a file here; the district summary is in the accompanying CSV.
