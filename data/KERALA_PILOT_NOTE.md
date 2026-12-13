# Kerala panchayat accounts, 2024-25: a check on the RBI/eGramSwaraj figures

Scope: only data already published online. No surveys, no requests to officials.

## What was done
1. Found the one state where every panchayat publishes full annual accounts online: Kerala (Local Self Government Department; accounts from the ILGMS software run by Information Kerala Mission).
2. Read the Income and Expenditure Statement for 2024-25 of 38 grama panchayats in 12 of Kerala's 14 districts (none from Pathanamthitta or Wayanad). Each is a public PDF on cdn.web.lsgkerala.gov.in.
3. Checked each reading: the nine income schedules (I-1 to I-9) add up exactly to the printed Total Income in all 38.
4. Compared with RBI's Kerala row, which comes from eGramSwaraj.

## How own revenue is counted
- Own revenue excluding interest = tax (I-1) + rent (I-3) + fees and user charges (I-4) + sales and hire (I-5) + other income (I-9).
- Including interest adds income from investments (I-7) and interest earned (I-8).
- Assigned revenue (I-2) and grants (I-6) are not own revenue. I-2 was zero in 37 of 38.
- Property tax columns add the residential and non-residential lines.

## Results (38 panchayats)
| Measure | Lowest | Median | Highest |
|---|---|---|---|
| Total income, ₹ crore | 10.2 | 20.1 | 51.6 |
| Tax revenue, ₹ crore | 0.20 | 0.72 | 8.62 |
| Own revenue excl. interest, ₹ crore | 0.35 | 1.23 | 19.76 |
| Own revenue excl. interest, % of income | 3.2 | 6.4 | 38.3 |
| Own revenue incl. interest, % of income | 3.4 | 6.8 | 41.4 |
| Grants, % of income | 58.6 | 93.2 | 96.6 |

Property tax is about three-quarters of tax revenue (median 74%). All 38 report at least ₹20 lakh of tax. The high end is one panchayat, Olavanna; without it the highest own-revenue share is about 15%.

## Against RBI's Kerala row
RBI's per-panchayat figures for Kerala (2022-25 average) are about ₹77.5 lakh of receipts, own revenue made up entirely of interest, and no own tax. The median panchayat here has about 26 times that income and about ₹72 lakh of tax. Kerala's row in the tracker, and the all-India figure that includes it, should be read as understated.

## Limits
- 38 of about 941 Kerala panchayats, picked from search results, not at random. Medians are indicative, not state figures.
- Kerala's published accounts are accrual; eGramSwaraj holds cash receipts. Part of the gap may be basis, not under-reporting. The years also differ (2024-25 here; a three-year average in RBI).
- Figures came through a web-fetch tool that returns a model-written extract, not the raw file. The sum check catches most errors but not ones that offset within a schedule. For about a dozen panchayats the tax total was also seen in raw search text and matched.
- Other states are not covered. The source register lists what was found and what is still unchecked.

## Next steps that stay online-only
1. Read the remaining ~900 Kerala panchayats. The files have random names, so each panchayat's page must be opened to find its link. That needs a browser session or a crawler, not search.
2. Open the Karnataka, Odisha, Rajasthan, Tamil Nadu and Maharashtra portals in a browser, one at a time, and update the register.
