# Cache Atlas
An interactive streaming infrastructure investment study by Shubhi Singal. Choose where to add one local cache or keep current capacity. All traffic and economics are synthetic.

## Try it
Open docs/index.html directly in a browser. The site runs offline, including all scenario controls. Open the Method section to download the sample or read the baseline investment memo.

## Publish on GitHub Pages
1. Extract the ZIP. Put the docs and analysis folders and this README at the root of your repository on main.
2. In Settings → Pages, choose Deploy from a branch, select main and /docs, and save.
3. After the Pages deployment succeeds, use Visit site in Settings → Pages.

All web assets use relative paths, including on repository project sites. The checked-in dataset is ready to serve. No build command, dependencies, credentials, or backend required.

## Reproduce the analysis
Run python3 analysis/build.py from the repository root. It uses seeded synthetic demand, writes docs/demand.csv.gz and executes analysis/metrics.sql in SQLite to produce docs/data.js. The model uses one-hour plays, 80 fixed popularity ranks, and 672 hourly observations in each city. See docs/app.js for the interactive cost model and docs/memo.html for the baseline decision.

The upstream usage charge and peak capacity charge are separate assumed line items. Local power, equipment and operations for the new cache are represented by one annual cost. Existing common fixed costs are excluded. This is an independent portfolio study inspired by Netflix's public Open Connect description. The figures do not describe Netflix's infrastructure or prices.
