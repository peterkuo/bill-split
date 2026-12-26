# Bill Split

[Open Bill Split](https://peterkuo.github.io/bill-split/) · [Public App Directory](https://peterkuo.github.io/webApps/) · [Source Code](https://github.com/peterkuo/bill-split)

**v001 · Beta** — A fast, offline-first bill splitter for dining, delivery, group orders, and karaoke nights on iPhone, iPad, Android phones and tablets, and desktop browsers. Features thermal-receipt aesthetics, itemized or multi-payer splitting, and a face-saving **Goodwill Adjustment** mode for treating the table or quietly softening a tight budget.

## Features

- **Two Everyday Split Modes (Shared Member List):**
  - **Itemized Split:** Assign dishes to specific people or everyone, plus one-tap **Treat** claiming so anyone can cover a specific dish or the service fee.
  - **Multi-Payer:** Log who paid for what and compress N-way IOUs into the minimum number of transfers.
- **Practical Dining Rules:** Quick `0%` / `10%` / custom service fee (pre-discount or post-discount), discount or delivery fee split (proportional or equal), and `$1` / `Up $5` / `Up $10` rounding with transparent payer protection so the person who fronted the bill never loses money.
- **Goodwill Adjustment (Treat & Soften):**
  - **Pass Phone Privately (Table Mode):** Identical-step blind selection so nobody can tell from screen timing who stayed at original price, softened their share, or pledged backup support.
  - **Fairness & Face-Saving Safeguards:** Configurable soften cap (`30%` / `50%` / none), optional `≥2 backers` co-funding threshold, silent evaporation of unused backup pledges, default revert-to-original if pool is short, optional 2-shape geometric unlock key (`○ △ □ ◇`) for personal slips, and a **zero-error balance stamp** on public receipts.
  - **Dual-View Receipts:** Automatically hides per-person amounts on public receipts whenever anonymous softening or backup funding applies; includes a **Host Check-off** masked view and an optional **Cash Blind-Envelope** note.
- **Fast Group Sharing & Offline Export:** One-tap LINE-friendly plain-text summary copy and crisp `2×` thermal receipt PNG export via Canvas 2D. Optional local payment note stays strictly on-device (`localStorage`) and is never encoded in URLs or analytics.

## Privacy & Page Views

All bills, members, goodwill adjustments, and local payment notes stay **100% on your device** with zero server uploads.

On the official GitHub Pages site (`https://peterkuo.github.io/bill-split/`), [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/bill-split/` with a fixed title and random cache buster. URL parameters, bill contents, payment notes, and user actions are never sent. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates and Offline Use

- **Browser tabs & directory launches:** Automatically check for updates when opened or reloaded online.
- **Installed home-screen app:** Keeps an isolated cached copy and updates only when you tap **? → Check for updates and install**. Active bills prevent forced reloads.
- **Offline HTML file:** Press **Ctrl+S** / **⌘S** or use **? → Download offline HTML** to save a standalone single-file copy that works offline without auto-updating.
- **iPhone / iPad:** Open in Safari and tap **Share → Add to Home Screen → Add**.
- **Android:** Open in Chrome, tap **⋮**, and choose **Install** or **Add to Home screen**.

## Languages

Automatic mode follows the browser's primary language (falling back to English if unsupported). Beta `v001` provides full UI translations in Traditional Chinese (Taiwan) and English alongside the 18-language kit shell and localized directory names; full 18-language UI translation will be completed before graduating from Beta.

## Version History

Open **? → Version history** while online to inspect archived releases in isolated tabs.

## Development

Requires Node.js 22.15+ (or 24+) and Git.

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## License

[MIT License](./LICENSE) — I write under the pen name TaiOne, which sounds like Taiwan.
