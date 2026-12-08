# Patrimoine — a 100% local wealth tracker

A small app to track your accounts (savings, investments, other assets), your income and your goals.
**Everything stays in your browser**: no server, no account, no Internet connection needed.

## Getting started
1. Unzip the folder, then **double-click `index.html`** (it opens in your browser, nothing to install).
2. On first launch, a welcome screen asks for your name, language (French or English), theme (dark, light or automatic) and **reference currency** (the one used for totals).
3. Then pick: **Add my first account**, **Load the sample data** (fictional, to explore) or **Import a backup**.

## Where is my data?
In your **browser's local storage** (`localStorage`), on this device only. Nothing is sent anywhere.

- **Switching browser, using a private window, or clearing the site's data = starting from scratch.** Always open the app in the same browser, and make backups.
- **On iPhone / iPad**, Safari may purge the storage of a rarely used site: **export a backup regularly**.
- Moving or renaming the folder may look like a "different site" to some browsers: when in doubt, export first.

## Backup and restore
- Menu **⋯ → Export (JSON backup)**: downloads a `patrimoine_YYYY-MM-DD_HHMM.json` file (with a checksum). Keep it somewhere safe (USB stick, personal cloud).
- Menu **⋯ → Import**: pick the file. The app checks it, shows a **summary** (profile, number of accounts, period, wealth…) compared with your current data, then asks you to confirm. **Import replaces everything** (no merge).
- Right before an import, a copy of your current state is kept: **⋯ → Restore previous state** (available even after a reload, as long as the copy exists).
- A discreet **reminder** appears at the bottom when your last backup is old and you changed data (delay adjustable in **Settings**, 30 days by default, or off).
- Menu **⋯ → Export as CSV**: 5 tables (current accounts, statement history, transactions, portfolio lines, income) for Excel or Google Sheets. Choose "Excel FR" (`;` separator, decimal comma) or "International" (`,` separator, decimal point).

## Starting over
- **⋯ → New blank profile**: offers to export first, asks you to retype the profile name, keeps a safety copy, then returns to the welcome screen.
- **Settings → Erase all data in this browser**: deletes everything, safety copies included (typed confirmation).
- While the sample data is loaded, a "Sample data (fictional)" banner with an **Erase all** button stays visible.

## Installable version (phone and computer)
When the app is published at an `https://` web address, it can be installed like a real app and **works offline**:
- **PC (Edge or Chrome) / Android**: ⋯ menu → **Install the app**.
- **iPhone / iPad**: open the address in Safari → **Share** → **Add to Home Screen** (⋯ menu → *How to install*).
- **Your data stays on your device.** A web address, a file opened from disk and the installed app are **separate** storages: export your backup (⋯ → Export, or *Share the backup* on a phone) and import it **inside the app you will use** (on iPhone: in the installed app, not in Safari).
- Settings → **Storage** shows whether the browser keeps your data persistently; Settings → **About** shows the version and offline status. Export a backup regularly.
- When a new version is published, a “New version available — Reload” banner appears: your data is not touched.
- Opened straight from disk (double-click `index.html`), the app works as before, with no installation.

## On a phone (mobile layout)
- Below 700 px wide the header becomes a fixed bar (name · "UPD" · ⋯ menu). "Add an account" is the round "+" button at the bottom right; "Transaction" is in the ⋯ menu.
- The accounts list becomes cards: tap a card for its details (paid in, portfolio lines), tap "⋯" for its actions.
- Dialogs slide up from the bottom and the confirm button always stays visible. Amounts accept a comma or a point.
- Chart tooltips appear when you touch the chart.

## Privacy
- No data leaves your device: no server, no analytics, no font or script loaded from the Internet (the folder contains no http(s) address: a script, `outils/verifier_reseau.py`, in the full version of the project can check it).
- The files you export are not encrypted: protect them like any financial document.
- Exchange rates are **entered by you** (Settings → Currencies and rates); the app downloads none.

## Limits
- Investment prices are not updated automatically: you enter the values (guided monthly update).
- No sync between devices: export on one side, import on the other.
- No PIN code; no automatic sync (see above).
- A personal tracking tool: not financial advice, not an accounting document.
