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

## Entering and updating (“+ Add”)
One **“Update”** sheet does everything: a support's new value, a deposit / withdrawal, or both at once.
- **Computer**: the **“+ Add”** button in the header → *Update a value*, *Deposit / withdrawal*, then *Add an account*. **Phone**: the round **“+”** button at the bottom right (same choices). While no account exists, only “Add an account” is offered, large.
- **Straight from the detail view**: click an account's amount (pencil on hover; always visible on phones) or open its **⋯ menu → Update value**. In a “by lines” portfolio, click a line's **price** to edit it in place (Enter validates, Esc cancels): the account value is recalculated.
- In the sheet, the **preview** shows value before → after (in € and %), total paid in, gain and overall wealth. Warnings (withdrawal above the value, change > 30 %, identical operation on the same day) **do not block** saving; a future date, a closed account or an invalid number do.
- **Save** records and closes; **Save and next** keeps the date and returns to the account choice. Enter validates, Esc closes, “1,234.56” is accepted. After saving, **Undo** (message at the bottom) reverts the operation in one gesture.
- A **deposit** raises the value *and* the total paid in: the gain does not move. A **new value alone** records a statement only (no transaction).

## Account types, tracked separately, and native currency
- **Three families**: *Savings*, *Investments* and *Personal belongings* (car, bike, computer, equipment, jewellery / watch…). The investment catalogue also offers *Superannuation (Australia)* and *Retirement / PER*.
- **Tracked separately**: in “Add an account” or “Edit account”, choose **“Counted in net worth”** or **“Tracked separately, not counted”** (with an optional reason). A separately tracked account enters no total, pie chart, allocation or “total” goal; it shows in the **“Other / tracked separately”** card and in the table with a **“not in total”** badge, in its own currency plus a converted equivalent. All usual actions still work (update value, edit, close, delete).
- **Personal belongings**: purchase price, purchase date (or just the year), estimated value, note. The app shows the **difference since purchase** (in money and %) and how long you have owned it, never an investment “gain”. The **“with personal belongings”** box decides whether they count towards your net worth.
- **Native currency**: an account can be held in its own currency (e.g. Crypto in USD). In “Edit account”, changing the currency starts a wizard: past values converted at the current rate, before / after preview, confirmation, undoable in one gesture; transactions keep their original currency. If the rate is missing, the wizard points you to **Settings → Currencies**. In the “Update” sheet you type in the account's currency (converted equivalent shown) or pick **“Enter in: EUR”**.
- Total paid in and gain for a foreign-currency account are **estimates**: they depend on the fixed rate you enter. A banner warns you when a rate in use is over 60 days old.
- Data from an earlier version is migrated automatically (the old “outside total” lines become real accounts, nothing is lost).

## Global goal, deadline display, sharing and in-app browsers (v1.0.5)
- **Global goal independent of the view**: in “Global goal”, tick what the goal counts (*Savings*, *Investments*, *Personal belongings*). Card title: “Goal — Complete wealth” (three boxes) or “Goal — Savings + Investments”, etc. The value and the bar **never** change when you tick or untick “with personal belongings”: that box only changes the “Gross wealth” amount (the grey subtitle says “with” or “excluding personal belongings”). Accounts tracked separately are never counted.
- **Display by deadline**: with 31 days or less, the app writes “X left to raise by DD/MM/YYYY (in N days)” and, from 7 days, “≈ Y / week” (no Monthly | Yearly switch). Between 1 and 12 months: monthly pace, Yearly button greyed out. At 12 months or more: the Monthly | Yearly switch is active. A line “At your current pace (X/month): reached around …” (or “goal not reached” when the pace is 0) replaces the old “Reached around” date.
- **Share the backup** (phone): ⋯ menu → *Share the backup*. If sharing is refused, the file is downloaded instead with a message and expandable “technical details”; closing the share sheet shows nothing.
- **Another app's browser** (Instagram, Facebook, TikTok, Snapchat, LinkedIn, Line, WeChat, Messenger): a banner warns that installing and remembering your data may not work, with “Copy link”. Open the link in Safari (iPhone) or Chrome (Android). A confirmation is asked before the first data entry.
- Data from an earlier version is migrated automatically (format 6: the global goal's scope becomes a choice of families).

## Backup and restore
- Menu **⋯ → Export (JSON backup)**: downloads a `patrimoine_YYYY-MM-DD_HHMM.json` file (with a checksum). Keep it somewhere safe (USB stick, personal cloud).
- Menu **⋯ → Import**: pick the file. The app checks it, shows a **summary** (profile, number of accounts, period, wealth…) compared with your current data, then asks you to confirm. **Import replaces everything** (no merge).
- Right before an import, a copy of your current state is kept: **⋯ → Restore previous state** (available even after a reload, as long as the copy exists).
- A discreet **reminder** appears at the bottom when your last backup is old and you changed data (delay adjustable in **Settings**, 30 days by default, or off).
- Menu **⋯ → Export as CSV**: 5 tables (current accounts, statement history, transactions, portfolio lines, income) for Excel or Google Sheets. Choose "Excel FR" (`;` separator, decimal comma) or "International" (`,` separator, decimal point).

## Using several devices (merge)

Your data stays on each device. To bring them together: **⋯ → Export** on the first device, then **⋯ → Import** on the other and choose **Merge with my data**. Before anything is applied, the app lists what will be added, changed, deleted, and any conflicts (an item changed on both sides where the most recent cannot be told: you pick "Keep mine" or "Keep the imported one").

- Nothing is lost silently: a safety copy is made (⋯ → Restore) and **Undo** puts everything back in one tap.
- **Replace my data** is still available (the previous behaviour: the file replaces everything).
- Language, theme and cents display stay specific to each device; a merge never changes them.
- **⋯ → Device** lets you name the device ("Android · Chrome" by default); the name appears in exports and in "Last merge: with …".
- An export from an older version is accepted, but its modification dates are unknown: differences are then treated as conflicts.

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
