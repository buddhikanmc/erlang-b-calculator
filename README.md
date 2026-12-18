# SLT-MOBITEL Erlang B Calculator — v3

A responsive, static Erlang B calculator designed for GitHub Pages. It runs entirely in the browser; no server, Python runtime, database, or build process is required.

## Features

- Single Erlang B calculation.
- Offered traffic range: **1–200,000 Erlangs**.
- Target GoS input as a percentage.
- Minimum required channel calculation using a numerically stable recurrence.
- Verification that the calculated channel count meets the target and one fewer channel does not.
- Excel batch mode for up to **four traffic values** pasted horizontally or vertically.
- Copy the four required channel values as tab-separated values on one row, ready for four consecutive Excel columns.
- Copy the full batch summary in a horizontal TSV layout.
- Uses the supplied SLT-MOBITEL logo stored locally in `assets/logo.png`; favicons are cropped from its symbol.
- Modern hero header, quick-pick GoS chips, animated result card.
- Responsive layout for desktop and mobile screens.

## Files

```text
erlang-b-slt-github-pages/
├── index.html
├── AGENTS.md
├── README.md
└── assets/
    ├── app.js
    ├── styles.css
    ├── logo.png
    ├── favicon-16.png / favicon-32.png
    ├── apple-touch-icon.png
    └── icon-192.png
(plus favicon.ico at the root)
```

## Run locally

Open `index.html` in a modern browser. Clipboard access is most reliable when served from `localhost` or HTTPS.

Optional local server (Python):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Deploy to GitHub Pages

1. Create a GitHub repository (for example, `erlang-b-calculator`).
2. Extract this ZIP file.
3. Upload the **contents** of the extracted folder to the repository root. `index.html` must be at the root, not inside another nested folder.
4. Commit and push the files to the `main` branch.
5. In GitHub, open **Settings → Pages**.
6. Under **Build and deployment**, select **Deploy from a branch**.
7. Select branch `main` and folder `/ (root)`, then click **Save**.
8. Wait for the Pages deployment to complete. GitHub will display the published URL in the Pages settings.

## Excel batch workflow

1. In Excel, select up to four cells containing offered traffic values.
2. Copy the cells.
3. Open the calculator and select **Excel batch mode**.
4. Paste into the Offered traffic values box. Horizontal and vertical selections are accepted.
5. Set the target GoS percentage and click **Calculate all values**.
6. Use **Copy channels (one Excel row)** to paste the channel counts into four adjacent cells on one Excel row. Tabs separate the values. Use **Copy full results (TSV)** for a horizontal summary table.

The batch mode applies one target GoS value to all traffic values in that batch. Blank cells are ignored. More than four non-empty values are rejected.

## Calculation notes

For each offered traffic value `A` and channel count `N`, the Erlang B blocking probability is calculated recursively:

`B(0, A) = 1`

`B(N, A) = (A × B(N−1, A)) / (N + A × B(N−1, A))`

The application increments the channel count until the blocking probability is less than or equal to the target GoS. It then verifies that the previous channel count does not meet the target.

## Branding

The header and favicons use the logo file supplied with v3 (`assets/logo.png`), so no external host is needed. SLT-MOBITEL name and logo are trademarks/brand assets of their respective owner. This calculator is an independently prepared internal utility and is not an official SLT-MOBITEL product. Confirm internal brand and logo usage approval before wider publication.

## Browser compatibility

Use a current version of Chrome, Edge, Firefox, or Safari. The page does not transmit calculator inputs to any server.


## Version 2 changes

- Replaced the recreated header artwork with the exact SLT-MOBITEL logo URL provided.
- Updated the favicon to crop the symbol from that logo.
- Removed the header kicker, tab number marks, prefilled single-mode example, actual GoS display, and footer utility label.
- Batch results are displayed horizontally; channel-only copy is tab-delimited on one row for four consecutive Excel cells.

## Version 3 changes

- Header logo and favicon replaced with the supplied logo (local files, dark header so the white lettering is visible).
- Full visual refresh: hero header, floating card tabs, larger inputs, GoS quick-pick chips, gradient result number with animation, dark Excel info card, clearer error messages.
- Improved mobile layout and reduced-motion support.
