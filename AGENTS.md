# AGENTS.md — Erlang B Calculator v3

## Project purpose

Maintain a static, browser-based Erlang B calculator intended for GitHub Pages deployment. The application is used for telecom traffic engineering calculations.

## Project structure

- `index.html`: page structure and accessible controls.
- `assets/styles.css`: visual styling and responsive layout.
- `assets/app.js`: Erlang B algorithm, input validation, single mode, batch mode, and clipboard operations.
- `assets/logo.png`: SLT-MOBITEL logo (white wordmark; must be shown on the dark navy header).
- `favicon.ico`, `assets/favicon-16.png`, `assets/favicon-32.png`, `assets/apple-touch-icon.png`, `assets/icon-192.png`: favicons cropped from the logo symbol.
- `README.md`: setup, usage, and GitHub Pages deployment instructions.

## Functional requirements

1. Support offered traffic from 1 through 200,000 Erlangs inclusive.
2. Target GoS must be greater than 0% and less than 100%.
3. Calculate the minimum integer channel count for which Erlang B blocking probability is less than or equal to the target GoS.
4. Verify the result by checking that one fewer channel does not satisfy the target.
5. Use the stable Erlang B recurrence. Do not replace it with factorial-based calculations.
6. Single mode must allow copying only the required channel count.
7. Batch mode must accept up to four non-empty traffic values pasted from Excel, either horizontally (tabs) or vertically (newlines).
8. Batch mode uses one target GoS value for every row in the batch.
9. Batch mode must provide:
   - Copy required channel values as tab-separated values on one line, so they paste into four consecutive Excel columns.
   - Copy complete results as a horizontal tab-separated summary.
10. Reject invalid values with a clear error message. Do not silently clamp, round, or discard invalid non-empty values.
11. Keep all calculations client-side. Do not add analytics, external APIs, data collection, or a backend.

## Engineering guidance

- Keep the application dependency-free. Do not add a framework or build step unless explicitly requested.
- Preserve semantic HTML, keyboard usability, visible focus states, and responsive behavior.
- Use `textContent` for displaying user-provided values; do not inject pasted input through `innerHTML`.
- Keep the maximum traffic constant in one clearly named location in `assets/app.js` and keep the UI/help text synchronized.
- Keep copy output tab-separated for Excel compatibility.
- If changing the batch limit, update the UI, validation, README, and this file together.
- Do not change the mathematical recurrence without adding test cases and documenting the numerical reason.

## Validation checklist

Before delivery, verify:

- 1 Erlang at 1% GoS returns a valid positive channel count.
- A representative larger load (e.g. 200,000 Erlangs at 1% GoS) completes.
- The returned blocking probability is at or below the target.
- The previous channel count has blocking probability above the target.
- Exactly four batch values are accepted.
- Five batch values are rejected with a clear message.
- Horizontal tab-separated and vertical newline-separated paste both work.
- Channels-only copy contains only channel values.
- Full TSV copy includes headers and four columns.
- Invalid traffic and invalid GoS values are rejected.
- The page works on narrow mobile viewports and from a GitHub Pages project URL.

## Branding

Use the blue/green SLT-MOBITEL-inspired palette already defined in `assets/styles.css`. Do not claim that this independently created utility is an official SLT-MOBITEL product. Obtain appropriate internal approval before external distribution of company branding.

## v2 presentation requirements

- Do not show the `NETWORK ENGINEERING TOOL` header kicker.
- Do not show the `01` / `02` tab corner numbers.
- Leave single-mode inputs blank initially and provide concise guidance text.
- Do not display actual GoS or blocking-probability values in the user-facing result.
- Do not show the `SLT-MOBITEL · Network Engineering Utility` footer label.

## v3 presentation requirements

- Logo and favicons are local files cropped from the supplied `logo.png`; do not hotlink the logo.
- Keep the logo on the dark navy hero header (it has white lettering and is invisible on white).
- Keep all v2 presentation rules above.
- v3 adds a hero header, card-style tabs, GoS quick-pick chips (0.1/0.5/1/2/5 %), a gradient result number, and a dark Excel info card.
