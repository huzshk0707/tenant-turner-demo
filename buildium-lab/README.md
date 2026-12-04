# Buildium accounting practice course

This is a working training app, not a photo index. It is separate from the root Tenant Turner sandbox and from the screenshot research in PR #5. The visual layout is a working reconstruction from public references; current-account labels, field order and spacing still need the redacted captures in [CAPTURE-MAP.md](CAPTURE-MAP.md).

## Start

Open `buildium-lab/index.html` in a browser, or run `python3 -m http.server 8000` from the repository root and visit `http://localhost:8000/buildium-lab/`. No npm install, account, credentials or server API are needed. When merged, the same relative path can be served by GitHub Pages without replacing the Tenant Turner home page.

- **Tutorial** gives you ten checkpoints and a single June 2026 scenario.
- **Free practice** hides the coach but uses the same fictional records.
- Changes are local to this browser. **Reset practice data** restores the starting records. The downloadable offline version, if used, has its own file origin.
- Start with **Lease ledger → Enter charge**. The later balance sheet, aging, bank register, owner statement and packet all read the practice entries you made.

### Expected case results

| Check | Expected at 18 Maple Court |
|---|---:|
| Start operating cash | $5,000.00 |
| Charge June rent | $1,200.00 open |
| Receive June 3 check and allocate to rent | $200.00 tenant balance, $1,000.00 undeposited |
| Deposit June 4 | $6,000.00 operating cash, $0.00 undeposited |
| Record Maple Plumbing bill before paying | $150.00 in both Unpaid bills views |
| Record June 10 check | $5,850.00 operating cash, $0.00 Maple payables |
| June net income, accrual | $1,050.00 |
| June net income, cash | $850.00 |
| Assets and liabilities/equity as of June 30 | Both $6,050.00 |
| Final | Share a simulated packet with Avery Morgan; open it in Documents and verify the supporting bill |

Use Property = **18 Maple Court** to check these numbers. The second property has seed receivables and bills for meaningful filters and aging. Deposits move funds already received; they do not record new income. Switching between cash and accrual changes recognition in the modeled income reports.

## Coverage and intentional differences

- Native HTML for Overview, Rent roll workspace, lease ledger, outstanding lease balances, bank register, bills, reporting, owner batches, preview notification, and owner Documents. No screenshots are used as UI.
- Ten report screens cover the seven topics from PR #5 (Income statement, Balance sheet, Cash flow statement, Rent roll, A/R aging, A/P, and property expenses), plus Rental owner statement. A/P has both property and vendor versions; property expenses have detailed and unit versions.
- Batch steps include property/entity, report picking and ordering, shared filters, supporting bill, consolidated/separate label, recipient, title, sharing status and simulated owner view. The lesson does not send mail, upload files or make payments. Attachment filenames are local metadata, not stored file contents. The output is a live simulated preview, not Buildium’s PDF, and only standalone report results support a CSV download.
- Single operating account. Receipt allocation is one charge per payment; split payments can be practiced as separate entries. Security-deposit receipts are tracked as liabilities but are not deposited into this operating account. No live bank feeds, bank reconciliation, company permissions, report scheduler, chart-of-accounts editing, or actual owner distribution logic.
- Current Buildium UI details that depend on plan, role or settings are not claimed to be identical. See the capture map.

Run the engine tests with `node --test buildium-lab/engine.test.cjs` from the repository root.
