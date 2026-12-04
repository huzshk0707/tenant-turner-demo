# Buildium accounting: current-screen capture map

Use this with the [practice course](index.html) and the [39-frame research archive in PR #5](https://github.com/huzshk0707/tenant-turner-demo/pull/5). The archive includes historical screens, Help Center screenshots and report samples. It is not reliable visual evidence for what your own account shows today. The new lab uses fictional data and functional HTML. Match your current account from sanitized captures, not the historical UI.

## How to capture

- Use desktop, ideally at 100% browser zoom. Keep the whole application window in frame so the sidebar, breadcrumb, title, top actions, full form and footer buttons are visible. Scroll slowly to the bottom rather than making one long cropped screenshot. Keep tooltips and dropdowns open for a beat. Start each clip on its parent list.
- Use a company with fictional demo records. In a real account, open forms and inspect them, then **Cancel**. Do not post or edit transactions, print checks, trigger a payment, send a test to a real owner, or record login/security screens. Use demo or approved training data for after-save views. For existing transactions, inspect only if you can safely redact them.
- Mask tenant/owner/vendor contact details, addresses and names, real balances, bank routing/account and check details, signatures, company identifiers, and any credentials or sensitive URLs. Don't attach private shots to the public GitHub PR. Captures for this project should contain only fictional or adequately redacted records.
- For each action capture **before → action position → open form → expanded menus → validation (demo only) → save button → result (demo only)**. If a label differs, keep the real label in the clip; don't change settings or permissions to make it match this document. Mark “not visible in my account” if a feature is hidden.
- Suggested labels: C01-ledger, C02-charge, C03-payment, C04-banking, C05-bills, C06-pay-bills, C07–C15 reports, C16–C19 owner packet. A short clip per workflow or stills per state is enough. Optional mobile footage comes after the desktop reference.

## A. Rent, payments and bank deposits

| Capture | Navigate / click | Record these states |
|---|---|---|
| C01 | **Rentals → Rent roll → demo lease → Financials → Ledger** | Rent roll filter, lease header and tabs, date/account view, filter menu, row action menu, pagination or empty state if visible. |
| C02 | From Ledger, **Enter charge** | Date, GL account selection (Rent Income and Security Deposit Liability if visible), memo, amount, allocation/split if present, save/cancel labels, posted row in demo. |
| C03 | Ledger → **Receive payment** → **Apply payment to balances** | Full upper and lower form, payment methods, payer, check/reference field, how to split or choose an open charge, partial payment, receipt options, save/cancel, resulting balance and receipt row in demo. |
| C04 | **Accounting → Banking → demo operating account → Record deposit** | Register and account-picker list, dates, memo, undeposited-payment selector, amount, save/cancel, register row after demo save. Also show **Rentals → Outstanding lease balances** if present; if not, capture the nearest balance screen and its menu path. |

Official references: [lease ledger charge](https://help.buildium.com/hc/s/article/How-do-I-add-charges-to-a-tenant-s-lease-ledger-1557495015862), [lease receipt and deposit](https://help.buildium.com/hc/s/article/Property-Level-Banking), [security deposit lifecycle](https://help.buildium.com/hc/s/article/Security-deposit-lifecycle-1557493000858).

## B. Vendor bills

| Capture | Navigate / click | Record these states |
|---|---|---|
| C05 | **Accounting → Bills → Record bill** | Before list; Date/Due, Pay to, reference, memo, upload area, property → unit → expense account dropdowns, amount row, save actions; then the **unpaid list** and its property/vendor/status/filter menus. |
| C06 | **Accounting → Bills → Pay bills by check** | Vendor/property scope, **Generate list of bills**, bank account list, bill selection, date/check-number fields, totals, save button, and paid status/register result in demo only. If the menu wording differs, capture the actual menu. Do not pay or print in the live account. |

Official reference: [Record bills in Buildium](https://help.buildium.com/hc/s/article/How-do-I-enter-bills-into-Buildium). The old payment sequence is documented in [PR #5](https://github.com/huzshk0707/tenant-turner-demo/pull/5); confirm the present-day labels on C06.

## C. Reports (capture setup and result separately)

Open **Reports → Individual reports** if that tab appears. Search using the names below. For each report, show the search result, the initial form, expanded property/date/account/basis menus where relevant, **Run report**, column headers, one safe detail row, totals, the drill-down target if present, and the **Export** menu without exporting live data.

| Capture | Search and open | What matters |
|---|---|---|
| C07 | **Income statement** (P&L) | From/To or period, property, cash/accrual if offered, income/expense totals and net income. |
| C08 | **Balance sheet** | As-of date, property/basis if offered, assets and liabilities/equity totals. |
| C09 | **Cash flow statement** | Period, property, opening and ending cash, activity categories available in your account. |
| C10 | **Rent roll** (the report, separate from the Rentals page) | As-of date, units/leases, monthly rent, deposits and balances as available. |
| C11 | **Delinquent tenants**; also show **Accounts receivable summary** if present | What date the aging uses, per-tenant rows and the exact bucket names. |
| C12/C13 | **Unpaid bills by property** and **Unpaid bills by vendor** | Report switches, as-of date if shown, grouping, aging buckets, totals. |
| C14/C15 | **Income statement detailed** and **Income statement by unit** (or **Transaction details by account** if unit-level reporting is unavailable) | Show which expense accounts are selected, property/unit and date filters, row/column options, examples of detail and grouping. “Property Expense Report” is the training topic, not an assumed menu label. |

Official references: [Buildium report names](https://help.buildium.com/hc/s/article/Reports-available-for-batched-reporting), [unit-level accounting and report filters](https://help.buildium.com/hc/s/article/Unit-Accounting). Only capture a demo report result or a sanitized result the company allows you to share.

## D. Owner statement and batch

| Capture | Navigate / click | Record these states |
|---|---|---|
| C16 | **Reports → Rental owner statement** | Properties/owner scope, period, income statement and transaction details options, transaction order, statement message, run and result. If accessible, separately capture **Settings → Application settings → Rental owner statements** without altering settings. |
| C17 | **Reports → Batched reports → Create** (capture the real menu wording) | Type/entity picker, entities, select/order reports, report-by-report filters, add bill attachment, consolidated/separate output, review, and generated or recent report list in demo. |
| C18 | From recent batches, open **Share** | Recipients, property/owner filters, file-name review, save/share button, and sharing status in demo only. Stop before live sharing. |
| C19 | Open a **demo** notification and **Rental Owner Portal → Documents** if available | Email/portal destination, new document row and action menu. If not available, the lab will simulate the owner view rather than claim a match. |

Official references: [Rental owner statement](https://help.buildium.com/hc/s/article/Rental-owner-statement-1557494407490), [Batched Reports](https://help.buildium.com/hc/s/article/batched-reports), [bill-file attachment workflow](https://help.buildium.com/hc/s/article/How-to-Share-Bill-Files-with-Owners-via-Batched-Reports).

## Start with four clips

1. **C01–C03**: the lease ledger, charge and payment.
2. **C04**: bank register and deposit.
3. **C05–C06**: bill list, record bill and pay-by-check setup.
4. **C07 and C17–C18**: one report from search to result, then the batch/share wizard.

These settle the reusable menu, list, form, report and wizard patterns first. The remaining reports refine the labels, filters and columns. Keep the capture IDs in the filenames so the UI can be updated screen by screen.
