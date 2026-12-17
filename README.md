# JPC steel dashboard

Single-file dashboard built from JPC Trade and Monthly Reports (FY 2026-27): a competitor tracker (producer-wise share), import/export by product and country, a crude-steel-to-downstream waterfall, and state capacity against JPC output.

- `jpc_dashboard.html` is the finished page. GitHub Actions publishes it as the site index on every push to `main`.
- `dashboard_build/` rebuilds it: `python refresh.py` (needs pymupdf, pandas, openpyxl, and the JPC PDFs, which are not in this repo). The interface source is in `dashboard_build/ui/`. Months without a Trade Report are read from the Monthly Report.
- `jpc_consolidated.xlsx` holds the extracted tables; `JPC_gist_Sep2026.xlsx` is the one-file gist.

To update: rebuild locally, then commit and push `jpc_dashboard.html`.
