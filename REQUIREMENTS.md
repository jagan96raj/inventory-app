# Inventory & Billing — Requirements (Snapshot)

**Last updated:** 11 Dec 2026
**Spec range:** v5 (bills / payments / edit) through **v17.3.39** (bills list always loads the current page; v17.3.38 ignores a blank snapshot; v17.3.37 keeps place on view, desktop saved login, break-even worksheet; v17.3.36 UI polish); inventory **v14.2.1**; money accounts **v17.2.0–v17.2.4**; backend **v12.21** + **v12.22** amendments
**Project:** `C:\Users\Jagan Raj\Projects\inventory-app`  
**Local snapshot:** `C:\Users\Jagan Raj\inventory-app-SPEC.md.txt`  
**Desktop copy:** `C:\Users\Jagan Raj\Desktop\Inventory and Billing AI\inventory-app-SPEC.md.txt`  
**Repo snapshot:** `inventory-app-SPEC.md.txt`  
**Manual tests:** `TEST_PLAN.md`

## Changelog
- **v17.3.39** — **Bills list always loads the current page.** Sales and purchase lists fetch from the API every time they open, including a browser refresh and Back from a bill. Saved rows in `v17.billsList.place.sales` / `.purchase` are not shown and do not skip that fetch, so Paid / Unpaid and Not delivered / Delivered match the server after a payment void, a delivery, a receive, a return, or a fulfillment void. Offset, filters, scroll, and the opened bill are restored after the fetch, so a view (dialog close or full page then Back) does not jump to the top. A saved place with no rows still cannot block the fetch or show a blank list. **Create** returns to that bill type’s list on page 1 at the top and refetches, so the new bill is the first row, and does not open the bill. **Edit, pay, or void** from the bill refetch the same page and stay near that row. No bill math, stock, payment-rule, or Alembic changes. See **Spec v17.3.39** below.
- **v17.3.38** — **Bills list place does not restore a blank page.** A saved sales or purchase place (`v17.billsList.place.sales` / `.purchase`) is used only when it has rows, or a real offset that is not a stale empty write. If the saved place has no rows, the list always loads from the API. An empty snapshot is not written over a snapshot that already has rows unless the API has confirmed there are zero bills. View still does not jump to the top. Edit, pay, or void still refreshes on the same page, near the same row. No bill math, stock, or payment-rule changes. See **Spec v17.3.38** below.
- **v17.3.37** — (1) **Bills list keeps your place.** Sales and purchase lists: closing the bill dialog or going Back from the full bill page does not reload and does not jump to the top. Page, filters, and scroll stay. After edit, pay, or void, the list refreshes amounts and status but stays on the same page and near the same row. No bill math, stock, or payment-rule changes. (2) Windows desktop shell only: after a successful password sign-in in the .exe, ask once to save the email and password with Electron `safeStorage` (Windows DPAPI). Next launch fills the login fields. **Forget saved login** clears them. Browsers are unchanged. Rebuild: `cd desktop-shell && npm run dist`. No Lightsail deploy. (2) Processing **Break even** worksheet can be reopened: the snapshot ₹/kg is clickable and opens the same page read-only, filled with the saved Input, Salable rejection, and Salable output lines. **Edit** unlocks the fields. Save recalculates `(Input amounts − Rejection amounts) / Salable output kg` and stores both the lines (`break_even_worksheet` JSON, Alembic **065**) and the snapshot ₹/kg. Type list keeps fresh input, finished output, powder, waste, and misc, and offers **only** **Remaining unclean balance** = max(0, balance return kg − balance reprocess kg) — not separate Balance return or Reprocess totals (100 kg returned and 80 kg reused → 20 kg). Empty rejection = ₹0. Zero salable kg = “—”. Jobs that already have a number but no lines say the old lines were not saved. No stock, batch, mass-balance, or void changes. See **Spec v17.3.37** below.
- **v17.3.36** — UI polish only (display). No stock, void rules, filter math, or calculation changes. (1) **Cash book notes:** truncated one-line ellipsis; click expands/collapses in place. No “View note” button. (2) **Open processing job** footer: Cancel | Open job horizontal. (3) **Dashboard collapse chevron** vertically centered; `localStorage` unchanged. (4) **Break even:** used lines green / unused amber; each type once. (5) **Reinstate / processing history** layout polish (Output kg one line; Actions reserved). (6) **Delivery / return dialog** shows **Billed** date next to bill number (`bill_date` on line detail — display only). (7) **Fulfillment audit log:** Event badges stay one line; **Status** column removed (no Active/Voided status column). Status filter still available. (8) Processing snapshot: no **Powder** header badge. See **Spec v17.3.36** below.
- **v17.3.35** — (1) Processing **Break even** UX: **Add line** at the bottom of each section (like bill lines); larger full-width dialog; **Save to snapshot** stores break-even ₹/kg on the processing job (`break_even_per_kg`, Alembic **064**) so the snapshot shows it until recalculated. Formula unchanged. No stock/batch/mass-balance/void changes. (2) Dashboard major blocks minimize/maximize; open/closed remembered in `localStorage` (`v17.dashboard.collapsedSections`); default expanded. (3) **Year-wise comparison**: current FY vs previous FYs (3 years) with sales ₹ + kg, purchase ₹ + kg, gross profit, net profit — table plus Graph view (bar / line / pie). Same money/kg bases and Self Withdrawal gross/net rules as today. Month selector and single-FY month tables unchanged. See **Spec v17.3.35** below.
- **v17.3.34** — (1) Business dashboard: current-FY month-wise **sales kg** and **purchase kg** table (ordered kg on finalized non-void bills, company-scoped, same basis as month qty cards) with FY total, plus a **Graph view** (bar, line, pie) for that kg data. Existing money cards and profit math unchanged. No Alembic. (2) Processing job snapshot shows **Remaining unclean balance** = max(0, total balance return kg − total balance reprocess kg). Labels read as remaining balance, not cumulative return only. Stock movements, mass-balance allowance, and void rules unchanged. (3) Processing snapshot **Break even** opens a calculator (not persisted): Input and Salable rejection (type · kg · price · amount = kg×price, multi-line + Add line); Salable output (type · kg); break-even = (Input amounts − Rejection amounts) ÷ Salable output kg. Empty rejection → ₹0; zero output kg → “—” / clear message; empty unused Add-line rows do not count. See **Spec v17.3.34** below.
- **v17.3.33** — (1) Processing list splits open jobs into **Active** above **Inactive** (full width, not side by side). A button on each open job moves it to the other section. The flag is saved on the job (`is_open_inactive`, Alembic 063). Existing open jobs start Active. This is a label only: it does not complete the job, void batches, or change stock. Completed jobs stay on the completed list. (2) Inventory gains a **Products** view next to Summary and Detail: one button per product that has stock; clicking it shows that product’s rows with **Owner** first, then brand, bag type, bags, kg, and location. Switching products replaces the list. Summary and Detail are unchanged. (3) A completed processing job has **Reinstate**. It uses the same void password. A wrong password does nothing. A correct password sets the job back to open under Active open jobs, clears `completed_at`, and does not void batches or reverse stock, output, waste, or balance return. If another open job already exists for the same product and brand, reinstate is blocked. The existing “void a batch reopens the job” path is unchanged. (4) Delivery/return dialog header: customer name in bold, then location, with the bill number still in the header and not repeated in the body. See **Spec v17.3.33** below.
- **v17.3.32** — UI only. No API, calculation, stock, or save changes. (1) Lists and the delivery/return dialog show a short rotating loading line (“Data incoming” / “Weighing the books” / “Pulling the ledger”) instead of a blank area. Save buttons that already spin are unchanged. (2) Fulfillment lines (desktop table and phone cards): **Product · Brand · Bag type** on one row. Ordered, fulfilled, remaining, status, and actions unchanged. (3) Delivery/return dialog: location name sits above **Product · Brand · Bag type** (sales delivery uses the billed-from location). Bill number stays in the header and is not repeated in the body. Quantity form, dates, and save stay on the side. (4) Fulfillment bill header: **Billed from {location}** is bold and larger, directly above the customer name, and those two lines share a left edge. See **Spec v17.3.32** below.
- **v17.3.31** — Two behavior fixes. (1) Idle logout persists last user activity (`mousemove` / `mousedown` / `keydown` / `click` / `touchstart` / `scroll`) in `localStorage` (`idle:lastActivity`). On load, if signed in and now − last activity **> 10 minutes**, `POST /api/auth/logout` and go to `/login` immediately — closing the app or locking the phone no longer resets the timer (JWT cookie is still 24h). The open-tab 10-minute check is unchanged. Background API polling is not activity. Fresh login/OTP/register stamps activity so the new session is not expired immediately. (2) Processing allowance **100 kg → 300 kg**: `PROCESSING_OUTPUT_TOLERANCE_KG` in `backend/app/services/processing/constants.py` and `frontend/src/lib/processingSummary.ts`. Submit may allow outflow up to input + 300 kg. Output percentage stays **outflow ÷ input × 100** and does **not** include the 300 kg (25000 kg in and 25000 kg out → 100%). UI copy updated. No Alembic. See **Spec v17.3.31** below.
- **v17.3.30** — Public marketing homepage for apex **`rajagro.org`** (not the inventory app). Static site in repo `landing/` (zero JS, no build step): brand-first first viewport (wordmark + “Whole grain, honest weight.” + one support line + single CTA → `https://app.rajagro.org/login`); one below-fold section (What we trade + phone `73733 34343` + Coimbatore). Self-hosted Fraunces / Manrope / JetBrains Mono; olive `#737c50` / cream `#faf7f0` matching Aurora primary (v17.3.15); line-drawn wheat silhouette. Deploy: Nginx site for apex + www→apex 301 + Certbot; inventory at **`app.rajagro.org` untouched** (APIs/auth/DB/frontend unchanged). See **Spec v17.3.30** below and `landing/README.md`.
- **v17.3.29** — Security follow-up: production **Nginx security headers** snippet for `app.rajagro.org` (`docs/nginx-security-headers.md`, `scripts/nginx-security-headers.snippet.conf`) — HSTS (after HTTPS), nosniff, DENY frames, Referrer-Policy, Permissions-Policy; CSP deferred Phase 2 with draft allowlist. FastAPI `SecurityHeadersMiddleware` mirrors non-CSP headers (HSTS when `COOKIE_SECURE`). Auth-only **Cloudflare Turnstile** behind `BOT_PROTECTION_ENABLED` (default false): Login, OTP login, company register; server verifies token; site key from `GET /api/auth/bot-protection-status`. No captcha on bills/payments/fulfillment. Does **not** open company registration. RLS still deferred. See **Spec v17.3.29** below.
- **v17.3.28** — Security hardening package (checklist gaps; **does not** unlock `ALLOW_COMPANY_REGISTRATION`). (1) Company isolation / IDOR: inventory create FK company asserts; JW receive + sales-return location company checks; notes use `company_id_for_user`; automated cross-company GET/mutate tests. Isolation remains **API `company_id` scoping** (Postgres RLS deferred — see Spec). (2) Light IP rate limits on OTP login/request, company register (when enabled), payment create, dashboard-bundle — env-tunable, 429 message. Login email lockout (v15.5) unchanged. (3) `.gitignore` dumps/env variants; CI **gitleaks** + `scripts/scan_secrets.sh`. (4) Header/body log sanitize helpers; audit metadata redacts OTP/tokens; no request-logging middleware that prints Authorization/cookies. (5) Confirm User/Auth payloads still omit passwords (v17.3.6). See **Spec v17.3.28** below.
- **v17.3.27** — Customers list **Pay debit** / **Pay credit** (cash/bank only, FIFO across open sales or purchase bills). Full pages `/customers/:id/pay-debit` and `/pay-credit` (PaymentPage-style). `POST /api/customers/{id}/pay-balance` + preview GET; cap = min(balance, open dues); `payments_manage`; Idempotency-Key; no set-off on this page; no Alembic. See **Spec v17.3.27** below.
- **v17.3.26** — Sales stock hint: Available / Reserved are **this SKU only** (product + brand + bag type + location + owned/job-work). Available = physical on hand (drops only on Deliver). Reserved = remaining on **other** open sales bills of that SKU (not the current bill). Packed bag type shows bags; loose shows kg. If reserved is 0, show Available only. No “Not delivered” line; no oldest-bill exclusion. No Alembic. See **Spec v17.3.26** below.
- **v17.3.25** — Sales create: hydrate bag types before Submit so billed qty is not treated as 0 / “Invalid bag type”; over-on-hand warning banner (“You can still submit this bill”) does not block save. Stock still moves only on Deliver. No Alembic. See **Spec v17.3.25** below.
- **v17.3.24** — Sales bill **stock hints** (display only) + 0-qty / missing-row SKUs. Create/edit uses master product/brand/bag search (not stock-at-location qty > 0). Hint: Available (on hand) / Reserved / Not delivered. Billing never changes on_hand; oldest open sales bill is excluded from reserved; 2+ open bills → reserved = on_hand − later_qty (can be negative). Over-on-hand create is a warning only (submit allowed). Fulfillment: first Deliver wins; other open dialogs refetch stock; deliver still cannot exceed physical on_hand. `GET /api/bills/sales-stock-hints` read helper. No Alembic. See **Spec v17.3.24** below.
- **v17.3.23** — Bill **Total bags / Total kg** live on form next to Products billed; same counters on detail (+ print header). `BillListItemOut` adds computed `total_ordered_bags` / `total_ordered_kg` (sum of lines; no migration). List: hover bill number → “X bags · Y kg”; click → `BillDetailDialog` (Modal xl, maximize ≈ fullscreen) with Open full page / Edit / Pay / Print; refresh list after close. See **Spec v17.3.23** below.
- **v17.3.22** — **Notes** board (`/notes`, Overview sidebar): company-scoped soft-paper cards. Default **owner-only**; owner sets per-note `viewer_roles` (writer / stock_manager / factory_manager) via `company_note_role_access`. Owner CRUD; other roles read-only when shared. Migration `062`. See **Spec v17.3.22** below.
- **v17.3.21** — Dashboard **Money now** snapshot cards (not month P&L / not an FY column): Amount in hand = M (cash + all bank + cash accounts = accounts `total_money`); After credit = M − C; After debit = M + D; After settlement = M − C + D. C/D are customer credit/debit sums. Do not use M − D for in hand; card 4 is not profit. `money_now` on `GET /api/reports/dashboard-bundle` via `get_accounts_summary`. See **Spec v17.3.21** below.
- **v17.3.20** — `/customers` KPI cards: **Total credit (I owe)** = `SUM(credit_balance)`, **Total debit (they owe)** = `SUM(debit_balance)` over the full filtered set (search), not the current page. Same meaning as Accounts dashboard. `GET /api/customers` returns `credit_total` / `debit_total` on `CustomerPageOut`. Same totals on Customer balances (`GET /api/accounts/customers`). No migration. See **Spec v17.3.20** below.
- **v17.3.19** — In-app **Download backup** (owner / `users_manage` only) on Profile: `GET /api/admin/backup` dumps via `pg_dump -Fc` to a file in the Postgres container, then `docker compose cp` to the API host (same pattern as `scripts/backup_db.ps1`). `pg_dump -Fc -f -` is empty on Lightsail. Saves `graintrack-YYYY-MM-DD_HHmm.dump` on the device. No restore API. See **Spec v17.3.19** below.
- **v17.3.18** — Processing batch void: reverse by equivalent kg when the original bag type is empty but the same product/brand/owner still has the kg (same location first, then other locations). Names the failing line. Transfer/bag-change/disposal voids stay location-strict. See **Spec v17.3.18** below.
- **v17.3.17** — App icons (clip + invert): rebuild centered emblem-only `logo-icon.png` (four-grain mark, no tractor scraps); OS icons on visiting-card cream `#E7E8E3` with dark olive `#586038` ink and ~24% pad so rounded masks don’t clip tips. See **Spec v17.3.17** below.
- **v17.3.16** — App icons: regenerate Windows `desktop-shell/icon.png` + `icon.ico` and add `apple-touch-icon.png` from emblem-only `logo-icon.png` — square canvas, letterboxed (~15% pad) on solid `#586038` (no stretch / no full-transparency). Favicon padded the same way. Script: `scripts/generate_app_icons.py`. See **Spec v17.3.16** below.
- **v17.3.15** — Brand theme: replace indigo/violet/blue-lavender with Raj Agro logo olive/sage greens (Tailwind `primary`, CSS tokens, AuthShell/PageHeader/FAB gradients, legacy Aurora CSS aliases, `theme-color`). Light canvas warm-green tinted; dark olive-readable. No business logic. See **Spec v17.3.15** below.
- **v17.3.14** — Custom app logo: transparent `frontend/public/logo-mark.png` (tractor + circular grain mark only; company wordmark cropped out); `AppBrand` shows mark + `VITE_APP_NAME` (**GrainTrack**); wired in Sidebar + AuthShell; favicon + desktop-shell `icon.ico`. See **Spec v17.3.14** below.
- **v17.3.13** — Responsive UI **Phase 7** (layout only — final polish): Shared Modal/`CardFooter`/`PageHeader`/`EmptyState` mobile stacking; money-accounts + expense-category cards; audit/login history cards; sticky submit on Bill/JW/ops/cash-book forms; inventory/processing dialog button stacks. No new features. See **Spec v17.3.13** below.
- **v17.3.12** — Responsive UI **Phase 6** (layout only): Customer balances + statement cards below `lg`; Users/Profile touch targets + stacked modal/save actions; AuthShell phone padding + wider register; Pending access stacked CTAs. Desktop tables unchanged. No Phase 7+. See **Spec v17.3.12** below.
- **v17.3.11** — Responsive UI **Phase 5** (layout only): Masters lists (products/brands via `MasterCrud`; customers/locations via `PartyMasterCrud`; bag types) use cards below `lg` + Add FAB; book settings Save full-width on phone + `min-w-0` comboboxes; `AddCustomerDialog` footer stacks on xs. Desktop tables unchanged. No Phase 6+. See **Spec v17.3.11** below.
- **v17.3.10** — Responsive UI **Phase 4** (layout only): Inventory stock line cards below `lg` + Add-stock FAB; Summary/Detail SegmentedControl; bag-change / transfer / disposal history mobile cards via shared `OperationHistoryPage`; OperationPageHeader shortens History CTA. Desktop tables unchanged. No Phase 5+. See **Spec v17.3.10** below.
- **v17.3.9** — Responsive UI **Phase 3** (layout only): Fulfillment + JW fulfillment line cards below `lg`; processing open-job FAB + history log cards; job-work list FAB / detail line cards + header CTAs; SegmentedControl wrap on filters/allocation. Desktop tables unchanged. No Phase 4+. See **Spec v17.3.9** below.
- **v17.3.8** — Responsive UI **Phase 2** (layout only): Payments list mobile cards + FAB; Payment form stack/`min-w-0`; Cash book list cards + FAB; cash-book entry type segment wrap + stacked footer actions; Accounts dashboard bank/recent-entry cards + shorter header CTAs on phone. Desktop tables unchanged. No Phase 3+. See **Spec v17.3.8** below.
- **v17.3.7** — Responsive UI **Phase 1** (layout only): AppShell mobile drawer (full labels, body scroll-lock, theme/density in user menu on narrow); Dashboard card headers / summary-table min-widths; Bills list payment segment + FAB clearance; Bill detail product + linked-expense mobile cards; desktop tables unchanged. No Phase 2+. See **Spec v17.3.7** below.
- **v17.3.6** — Production security hardening: stop storing/returning `users.password_plain` (migration `061` NULLs existing values); Users API/UI set-new-password only (never display passwords); `DISABLE_API_DOCS=true` hides `/docs`, `/redoc`, `/openapi.json`; startup **WARNING** when `COOKIE_SECURE` is false. See **Spec v17.3.6** below.
- **v17.3.5** — Dashboard: cash-book **Expense** excludes category **Self Withdrawal** (case-insensitive trim); expose `self_withdrawal_total`; **gross_profit** = sales − purchase − expense (excl. SW); **net_profit** = sales − purchase − all expenses (incl. SW) on month + FY (+ monthly FY rows). UI Net profit cards + Self WD column. Auth: auto-logout after **10 minutes** idle (mousemove/keydown/click/touch/scroll); hidden/minimized time counts toward the same limit (wall clock); calls `POST /api/auth/logout` then `/login`. See **Spec v17.3.5** below.
- **v17.3.4** — UX polish matching live lists: bills list `product_id` filter (`EXISTS` line); payments list newest-first + post-create `?created=` highlight (`paymentCreated`); cash-book / payments tables `stickyHeader={false}`; `formatCustomerName` collapses whitespace on Customers / balances / statement. See **Spec v17.3.4** below.
- **v17.3.3** — Cash book list: filter card above table (incl. money **Account** filter); response totals `amount_total` / `expense_total` / `income_total` / `transfer_total` over full filtered set (not page only); KPI cards between filters and table; post-create “Just recorded” highlight. See **Spec v17.3.3** below.
- **v17.3.2** — Dashboard reflects current app: month KPIs = Sales / Purchase / **Expenses (cash book)** / **Gross profit** (`sales − purchase − expenses`); Indian **FY Apr–Mar** strip + monthly table via bundle `fiscal_year` and `GET /api/reports/fiscal-year-summary`; **Job order** qty breakdown (`job_work`); optional `customer_id` on product + JW sections only; qty-first tables (no money columns / charts / MoM strip in UI). See **Spec v17.3.2** below.
- **v17.3.1** — Processing: voiding a batch on a **completed** job **always reopens** it. Empty open sibling for same product/brand is auto-closed in the same void; non-empty open sibling → **400**. Open jobs with **zero active batches** may be closed (UI **Close empty process**). Snapshot metrics = active batches only. See **Spec v17.3.1** below.
- **v17.3.0** — Processing Job snapshot UI: Fresh in, latest balance return, output-by-brand, powder (hover), waste excl. powder, misc, total loss (no reprocess/allowance/net-unclean rows); fulfillment bills product + brand filters; bill form layout/line UX (customer row, qty before rate, products-billed counter). See **Spec v17.3.0** below.
- **v17.2.4** — Money accounts cutover: `source_account_id` required on cash book; drop legacy cash/bank mode + bank FK columns on cash book; drop `payments.bank_account_id` (keep `payment_mode` + `account_id`). Migration `060`. See **Spec v17.2.4** below.
- **v17.2.3** — Money accounts API: `GET/POST /api/bank-accounts?kind=bank|cash|all`; Cash opening edits sync `book_settings`; Payment + Cash Book forms pick unified accounts. See **Spec v17.2.3** below.
- **v17.2.2** — Account balances from unified FKs (`get_account_balance`: opening ± payments ± cash-book ± transfers; voids excluded). See **Spec v17.2.2** below.
- **v17.2.1** — Dual-write `payments.account_id` + cash-book `source_account_id`/`dest_account_id` (migration `059`). See **Spec v17.2.1** below.
- **v17.2.0** — `bank_accounts.kind` (`cash`|`bank`); one Cash account per company seeded from book settings (migration `058`). See **Spec v17.2.0** below.
- **v17.1.5** — `jw_number_counters` PK = `company_id` (migration `057`; fixes 2nd-company JW counter UniqueViolation). Also: bill money fields always persist at **2 decimal places**. See **Spec v17.1.5** below.
- **v17.1.4** — Idempotency unique on `(user_id, idempotency_key, route_key)` (migration `056`). See **Spec v17.1.4** below.
- **v17.1.3** — Seed expense/income/transfer categories for every company; system transfer label **Transfer** (migration `055`). See **Spec v17.1.3** below.
- **v17.1.2** — At most one default bank account **per company** (migration `054`). See **Spec v17.1.2** below.
- **v17.1.1** — Expense-category active-name uniqueness scoped by `company_id` (migration `053`). See **Spec v17.1.1** below.
- **v17.1.0** — Drop till opening/closing snapshot columns on payments/cash book (migration `052`). See **Spec v17.1.0** below.
- **v17.0.9** — *(superseded by v17.1.0)* Till balance snapshot columns (migration `051`). Not live behavior. See **Spec v17.0.9** below.
- **v17.0.8** — Widen `book_settings.company_address_line` to 2000 (migration `050`). See **Spec v17.0.8** below.
- **v17.0.7** — Optional `bills.notes` on create/edit/list/detail/print (migration `049`). See **Spec v17.0.7** below.
- **v17.0.6** — Detailed company address + GSTIN on `companies` (line2, district, state, PIN, GSTIN; migration `048`); Profile / register / bill-print. See **Spec v17.0.6** below.
- **v17.0.5** — Profile page at `/profile`: logged-in person (view) + company details; company editable by owner only via `PATCH /api/companies/me`; syncs `book_settings` company_* for bill print. Removed company header from Book Settings UI (cash opening + powder unchanged). Topbar Profile no longer goes to Home. See **Spec v17.0.5** below.
- **v17.0.4** — Multi-tenant Phase 5: `POST /api/companies/register` creates company + owner (`role=owner`) atomically; seeds per-company book settings + bill/JW counters; feature flag `ALLOW_COMPANY_REGISTRATION` (default false); `/register` UI. Existing staff allowlist (`ALLOWED_EMAILS`) unchanged for Raj Agro lockdown. See **Spec v17.0.4** below.
- **v17.0.3** — Multi-tenant Phase 4: per-company `book_settings`, `bill_number_counters`, and `jw_number_counters` (migration `047`); remove Phase 3 default-company-only book-settings guard; bill/JW numbers and cash opening isolated per company; Raj Agro sequences preserved. Registration still deferred (Phase 5). See **Spec v17.0.3** below.
- **v17.0.2** — Multi-tenant Phase 3: all list/get/detail/report/audit APIs filter by `current_user.company_id`; cross-company access returns **404**; child rows via scoped parents. Book settings + number counters still single-tenant until Phase 4. No registration. See **Spec v17.0.2** below.
- **v17.0.1** — Multi-tenant Phase 2: `company_id` on business tables (migration `046`); backfill to company 1; per-company unique indexes; create paths stamp user's `company_id`; cross-company FK validation on write. Child tables / list filters / registration deferred. See **Spec v17.0.1** below.
- **v17.0.0** — Multi-tenant Phase 1: `Company` model + `users.company_id` (migration `045`); default company seeded from `book_settings`; `GET /api/companies/me`; `UserOut` / `AuthUser` include `company_id`; admin user create inherits company; signup assigns default company. Raj Agro unchanged — no tenant filters yet. See **Spec v17.0.0** below.
- **v16.0.22** — Hybrid master picker: async word search retained; dropdown open with empty query shows first page only (MASTER_SEARCH_LIMIT), with hint "Showing first N — type to filter"; no bulk full-list load. See **Spec v16.0.22** below.
- **v16.0.21** — App-wide list pagination default page size **25** (was 50): frontend `DEFAULT_PAGE_LIMIT` and backend `DEFAULT_LIMIT`. Inventory still paginates by **stock rows** (product/brand/bag/location/owner), not by product group — nearby rows for the same product can land on consecutive pages. See **Spec v16.0.21** below.
- **v16.0.20** — Fulfillment deliver/receive dialog UX polish: keep billed location on top, show product context and delivery/receive form side-by-side on larger screens, and keep quantity values (e.g. `10 bags`) on one line in stat cards. Also fixed bill edit save crash by switching to `idempotencyHeadersOptionalAuth(...)` in `BillFormPage` update flow. See **Spec v16.0.20** below.
- **v16.0.19** — Backdated transaction dates: optional date on **payments**, **bill fulfillment**, **cash book** (new entry), **job work receive/return**, **bill create**, and **job work order create** — defaults to today, past dates allowed with **authorization password** (same as void: admin void password or login password), future blocked (client + API). See **Spec v16.0.19** below.
- **v16.0.18** — Processing input: remove optional **Job work order** picker (`JW-000001` etc.) from input lines — stock filters by `owner_type` + `customer_id` only; DB column `job_work_order_id` retained for API/legacy rows but UI no longer sets it. See **Spec v16.0.18** below.
- **v16.0.15** — CI pipeline (go-live drawback #38): `.github/workflows/ci.yml` — backend `unittest discover` + frontend `npm run build` on push/PR to `main`/`master`; optional `pip-audit` / `npm audit` (non-blocking). No production DB or deploy. See **Spec v16.0.15** below.
- **v16.0.14** — Pin backend dependencies (go-live drawback #37): `requirements.txt` direct deps with `==` pins; `requirements.lock` full transitive freeze; README install/upgrade policy and optional `pip-audit`. No API, schema, or business logic changes. See **Spec v16.0.14** below.
- **v16.0.13** — Split `processing.py` monolith (go-live drawback #36): `app/services/processing/` package (`allocation`, `powder`, `batch`, `batch_helpers`, `mass_balance`, `serialization`, `constants`, `deps`); `app.services.processing` facade re-exports unchanged public API. No migrations or business rule changes. See **Spec v16.0.13** below.
- **v16.0.12** — Consolidate duplicate API layer (go-live drawback #35): migrate remaining `../api` imports to `api/client.ts`; `formatINR`/`displayQty` removed in favour of `lib/format.ts` (`formatInr`, `formatQtyKg`); `api.ts` is a re-export shim only. No backend or URL behaviour change. See **Spec v16.0.12** below.
- **v16.0.11** — Fix `seed_bag_types.py` (go-live drawback #34): replace broken `names_equal` import with same case-insensitive existence check as `POST /api/seed/bag-types`; same `SEEDS` list; skip-if-exists only. API unchanged. See **Spec v16.0.11** below.
- **v16.0.10** — Dead code cleanup (go-live drawback #33): remove confirmed unused backend helpers (`routers/helpers.py`, `list_processing_jobs`, `aggregate_owner_weights`) and frontend dead files (`Icons.tsx`, `pageTheme.ts`, `Drawer`, `ui/Tooltip`). No behavior change. See **Spec v16.0.10** below.
- **v16.0.9** — Bill print & PDF (no GST, no e-invoice): company header on book settings (migration `044`); Print / Download PDF on bill detail; dedicated print layout with VOIDED watermark; client-side PDF via `html2pdf.js`. See **Spec v16.0.9** below.
- **v16.0.8** — Scheduled PostgreSQL backup (go-live drawback #30): Windows PowerShell scripts `scripts/backup_db.ps1`, `register_backup_task.ps1`, `restore_db.ps1`; `BACKUP_DIR` / retention / schedule in `.env`; daily `pg_dump` via Docker; Task Scheduler helper. Ops scripts only — no in-app UI; cloud managed DB replaces this later. See **Spec v16.0.8** below.
- **v16.0.7** — Disable user / soft ban (go-live drawback #29): `users.is_active` (migration `043`); inactive users blocked at login (403) and on next API call (401); owner Disable/Enable on Users page; DELETE unchanged; audit `user_disabled` / `user_enabled`. See **Spec v16.0.7** below.
- **v16.0.6** — Login history (go-live drawback #28): append-only `login_events` table (migration `042`); `record_login_event` on sign-in/signup/OTP success and failures; `GET /api/login-history/events` (owner `AUDIT_VIEW`); `/histories/logins` UI. Complements v16.0.5 audit log — business mutations stay on audit only. See **Spec v16.0.6** below.
- **v16.0.5** — Central audit log (go-live drawback #27): append-only `audit_events` table (migration `041`); `record_audit_event` on sensitive voids/edits/master deletes/user admin; `GET /api/audit/events` (owner `AUDIT_VIEW`); `/histories/audit` UI. Complements fulfillment audit — deliver/receive create events stay there only. See **Spec v16.0.5** below.
- **v16.0.4** — Database connection pool tuning (go-live drawback #26): configurable `DB_POOL_SIZE`, `DB_MAX_OVERFLOW`, `DB_POOL_TIMEOUT`, `DB_POOL_RECYCLE` via `.env`; `create_db_engine()` in `database.py` with `pool_pre_ping=True`; startup logs effective pool settings (no password). See **Spec v16.0.4** below.
- **v16.0.3** — Idempotency retention cleanup (go-live drawback #25): auto-delete old `idempotency_records` guard rows — completed older than `IDEMPOTENCY_RETENTION_DAYS` (90), stuck `in_progress` older than `IDEMPOTENCY_STALE_IN_PROGRESS_HOURS` (24); startup cleanup + throttled hourly on `claim_idempotency`; optional `scripts/cleanup_idempotency.py` for Task Scheduler. Guard table only — not bills/payments. See **Spec v16.0.3** below.
- **v16.0.2** — Dashboard bundle API (go-live drawback #24): `GET /api/reports/dashboard-bundle` returns all six dashboard datasets in one response; `DashboardPage` uses single call instead of six parallel report requests; shared `_month_bill_totals` for summary + compare; individual `/api/reports/*` endpoints unchanged. See **Spec v16.0.2** below.
- **v16.0.1** — Async master search on heavy forms (go-live drawback #23): form pages no longer bulk-fetch `BULK_FETCH_LIMIT` (500) masters on mount; `AsyncSearchCombobox` + `MASTER_SEARCH_LIMIT` (30) debounced server search; `masterSearch.ts` helpers; migrated BillForm, ProcessingJob/List, Inventory, operations pages, job work, book settings, fulfillment dialogs, `StockOwnerFields`; GET-by-id for products/brands/bag-types when label needed. See **Spec v16.0.1** below.
- **v16.0** — Processing job list performance (go-live drawback #22): `GET /api/operations/processing` returns lightweight `ProcessingJobListItemOut` (`batches: []`, SQL aggregate summary `batch_count` + `total_output_kg`); no batch line joinedloads; detail `GET /api/operations/processing/{id}` unchanged full fidelity. See **Spec v16.0** below.
- **v15.9** — Conditional bill void (go-live drawback #19): owner may void a finalized bill only when zero active payments, zero net fulfillment, and zero active linked cash-book entries; **409** with clear block messages otherwise; `BillStatus.voided` + `bills.voided_at` (migration `040`); `POST /api/bills/{id}/void` (idempotent, `X-Void-Authorization`, `X-Expected-Bill-Version`); extended `GET /api/bills/{id}/void-precheck` (`can_void`, `block_reasons[]`); voided bills excluded from lists/KPIs/reports/balances/picker; customer statement `bill_voided` event; `BillDetailPage` void UI. See **Spec v15.9** below.
- **v15.8** — Atomic idempotency / anti double-submit (go-live drawback #14): `claim_idempotency` inserts `in_progress` row before mutation; concurrent duplicate `Idempotency-Key` gets **409** “Request already in progress”; completed replay returns cached response; business failure clears `in_progress` for retry; migration `039`; frontend `useSubmitGuard` disables Save while in flight. See **Spec v15.8** below.
- **v15.7** — Destructive dev scripts locked (go-live drawback #12): `reset_db.py` and `clear_transactional_data.py` blocked unless `ALLOW_DESTRUCTIVE_SCRIPTS=true` **and** `DESTRUCTIVE_SCRIPT_CONFIRM=I_UNDERSTAND_DELETE_DATA` in `.env`, and `DATABASE_URL` host is localhost; default **disabled**; never on production; `seed_sample_data.py` documented dev-only (unguarded). See **Spec v15.7** below.
- **v15.6** — Strong password policy (go-live drawback #9): new passwords require 8+ chars, uppercase, lowercase, digit, special character; `validate_password_strength` in `app/core/password_policy.py`; enforced on signup, user create/update, OTP new password; **400** on failure; existing weak passwords may still **login** until changed; UI hints on password fields. See **Spec v15.6** below.
- **v15.5** — Login rate limit (go-live drawback #8): after `LOGIN_MAX_FAILED_ATTEMPTS` (default **5**) wrong passwords for an email, block further login/signup for `LOGIN_LOCKOUT_MINUTES` (default **15**); table `login_rate_limits` (migration `038`); `429` with retry message; successful login clears counter; allowlist **403** does not count as failure; complements **ALLOWED_EMAILS** (v15.1). See **Spec v15.5** below.
- **v15.5.1** — Processing powder stock line per waste batch (amends **v14.7**): `ProcessingBatchSubmit.powder_line` (`brand_id`, `location_id`, `bag_type_id`, `bag_count`, `loose_kg`); persisted on `processing_batches` (migration `037`); inventory posts to chosen location; product resolved from masters (**Powder**) or book settings; legacy `powder_kg` + book-settings destination still supported for API compat. Waste tab **Powder stock** section; summary shows powder separate from audit waste with storage location. **Dashboard** Top customers / Sales by location tables: single-line labels (truncate + tooltip), nowrap numbers, `dashboard-summary-table` CSS. **Fix:** `ProcessingJobPage` blank screen (`completed` status guard). See **Spec v15.5.1** below.
- **v15.4** — Logout revokes session immediately (go-live drawback #7): JWT includes `jti`; logout inserts into `revoked_tokens`; revoked tokens rejected on every request; migration `036`. `JWT_EXPIRE_HOURS` still applies to sessions never logged out. See **Spec v15.4** below.
- **v15.3** — Master delete void authorization (go-live drawback #5): `DELETE` on products, brands, locations, bag types, customers requires `X-Void-Authorization` (owner + `masters_manage` RBAC unchanged); reference guards (v12.2) unchanged; UI uses `VoidConfirmDialog`. Bank accounts / expense categories out of scope. See **Spec v15.3** below.
- **v15.2** — No inventory row hard-delete (go-live drawback #4): `DELETE /api/inventory/{id}` returns **403** for all roles including owner; stock removal only via stock disposal, bag change, fulfillment, processing, job work, transfers, and related voids; `prune_zero_inventory` after operations unchanged; `inventory_delete` permission removed. See **Spec v15.2** below.
- **v15.1** — Signup lockdown (go-live drawback #2): `ALLOWED_EMAILS` allowlist blocks non-listed signup/login (403); optional `REQUIRE_ALLOWED_EMAILS=true` refuses startup when allowlist empty; login page hides public signup (“contact owner”); staff onboarded via allowlist + **Users** page (RBAC v15.0). See **Spec v15.1** below.
- **v15.0** — Role-based access control (RBAC): `users.role` enum (`owner`, `writer`, `stock_manager`, `factory_manager`); backend `require_permission` guards (403); owner-only voids + user management API; frontend sidebar/route filtering, Users page, 403 toasts; migration `033`. See **Spec v15.0** below.
- **v14.7** — Processing consolidated powder: `powder_kg` in waste section posts to configured book-settings inventory tuple (generic product, not job input product); powder in job Waste summary not Output by brand; reject Powder as output brand line; migration `029`. See **Spec v14.7** below.
- **v14.2.1** — Inventory **Detail** table: **Owner** column first, **Product** second; both use **rowspan per product block** (owner + product pair only spans that product’s brand/bag lines — not one owner cell across all products). Summary view unchanged (owner in expand header). Frontend only — `InventoryStockViews.tsx` `OwnerProductGroupedTable`. See **Spec v14.2.1** below.
- **v14.6.1** — Amends **v14.6**: mixed-job **output allocation choice on the input batch that creates the mix** (not first output batch). **Proportional** mode fully closes further input; **single owner 100%** allows more input from chosen owner only. Reuses migration `028` columns (`output_allocation_mode`, `single_allocation_owner_*`). API `ProcessingJobOut` adds `input_allowed_owner`; `input_locked` = mixed + proportional only. UI on Input tab (`ProcessingJobPage`); Output tab has no allocation UI. See **Spec v14.6.1** below.
- **v14.6** — Mixed processing **output allocation choice** on first output batch: **proportional** (default; v14.4 bag/kg split) or **single owner 100%** (default owner = highest input kg; tie → owned over job_work; job_work tie → higher `customer_id`). Persist `output_allocation_mode` + `single_allocation_owner_*` on `processing_jobs` (migration `028`); lock for all later output batches. API `ProcessingBatchSubmit` allocation fields; `ProcessingJobOut` `output_allocation_locked`, `output_allocation_hint`. UI on Output tab (`ProcessingJobPage`). Billing manual — inventory attribution only. **Timing/UI superseded by v14.6.1** — see **Spec v14.6** below (migration unchanged).
- **v14.5.2** — Fulfillment **audit log** (`GET /api/fulfillment/audit`, `/histories/fulfillment`): all deliver/receive/return events with bill, customer, product, location, void status; filters by bill type, event, status, bill number; void from audit page. Fix job-work **stock on hand** in deliver dialog (`serialize_fulfillment_line` uses line `stock_source` owner). Inventory: **Actions** header single-line alignment; **hide 0 kg rows** by default with **Zero kg rows** chip to show all. Frontend + minor API — no schema change. See **Spec v14.5.2** below.
- **v14.5.1** — Sales bill job work stock UX: remove Charge type dropdown (auto `line_charge_type`: job_work → `processing_charge`, owned → `product_sale`); fix product/brand/bag pickers when `stock_source=job_work` (preserve stock source on line reset; shared `filterStockForOwner` with numeric-safe `customer_id` match); warn when bill customer has no custody stock at location; `GET /inventory/stock-at-location` optional `owner_type` + `customer_id` filters; qty/% display **2 decimal places** in processing + shared formatters. Frontend + minor API — no schema change. See **Spec v14.5.1** below.
- **v14.5** — Processing job owner-mode rules: derive `single_owner` vs `mixed` from recorded input; lock further input on mixed jobs; single-owner exception (one different-owner batch before output); reject different owner after output; mixed owners only on first input batch; API `owner_mode`, `input_locked`, `has_output`, `input_rules_hint`. Logic-only — no schema change. See **Spec v14.5** below.
- **v14.4.2** — Fix mixed processing output split when stored `processing_input_lines.owner_type` is read as string from PostgreSQL (job_work misclassified as owned). Enum-safe `_owner_type_value` / `_owner_key_from_stored_input`; fail-loud guards when weights collapse or job_work output missing; multi-owner support (owned + multiple internal `job_work` customers, each `customer_id` = separate owner key); `inventory_lock.py` + `fulfillment.get_inventory_row` enum-safe WHERE; API `owner_allocation_weights`; output-tab input-mix banner. Logic-only — no schema change. See **Spec v14.4.2** below.
- **v14.4.1** — Processing mixed-owner split fix: owner weights for output/waste allocation use **cumulative job input kg** across all batches (not only current batch `input_lines`). Fixes UI workflow where input and output are submitted as separate batches (`input_lines: []` on output batch previously sent all output to owned). Logic-only — no schema change. See **Spec v14.4.1** below.
- **v14.4** — Mixed processing owner split: bagged outputs use integer **bag** largest-remainder (`proportional_split_bags`); loose outputs, balance returns, and waste use **kg** largest-remainder (unchanged). Fixes mixed batches leaving fractional loose instead of whole bags (e.g. 113 bags → 86 owned + 27 job_work). Logic-only — **no schema change**. See **Spec v14.4** below.
- **v14.3** — Job Work quantity UX + unified activity log: UI shows Ordered / In custody / Remaining (hides gross Received/Returned columns); returns persisted as `job_work_receipts` rows with `entry_type` (`receive` | `return`); activity log badges; void receive only. Migration `027_spec_v143_jw_activity_type`. See **Spec v14.3** below.
- **v14.2** — Inventory page readability: Summary (default) vs Detail view toggle (`localStorage` `v14.inventory.view`); summary cards collapsed by location (`v14.inventory.collapsedLocations`); detail view one calm table per location with Owner column; clickable stat tiles and quick owner chips; client + API search. Frontend only — no schema changes. See **Spec v14.2** below.
- **v14.1** — Bag change, product transfer, and stock disposal pass `owner_type` + `customer_id` (default `owned`); UI stock owner + customer select; bag change TO lines inherit FROM owner. Migration `026_spec_v141_operations_owner`. See **Spec v14.1** below.
- **v14.0** — Job Work orders (receive for processing, no purchase bill / no customer balance on receive); owner-tagged inventory (`owned` | `job_work`); proportional owner split on processing batches; sales bill `stock_source` + `line_charge_type`; customer `party_type` (`internal` | `external`); JW statement API; **JW fulfillment** separated from JW orders (`/job-work/fulfillment`) for role-based access — bill fulfillment (`/fulfillment`) unchanged. Migration `025_spec_v14_job_work`. See **Spec v14.0** below.
- **v13.2** — Void authorization on destructive actions; customer `alternate_phone` + name/phone search; bill create single-page form with optional past-only `bill_date`; authorized inventory qty edit with linked-activity warning; bank closing balance on list; accounts dashboard (`Stat` KPI tiles 3+2 grid, full-width single-line tables); cash book table alignment; payments/inventory/customer UI polish. See **Spec v13.2** below.
- **v12.22** — Amendments to v12.1/v12.16: inventory quantity edit allowed with `X-Void-Authorization`; bill create accepts optional `bill_date` (≤ today). Migration `024_customer_alternate_phone`.
- **v12.21** — Accounts dashboard, Cash Book, and multi-bank accounts. New `bank_accounts`, `expense_categories`, `cash_book_entries`, `book_settings` tables; `payments.bank_account_id` added with backfill. Customer Statement page; bill-linked expenses (e.g. freight); voidable entries, optimistic concurrency, idempotency, system timestamps, pagination.
- **v12.20** — Health and readiness checks; `/health/ready` pings database (#32).
- **v12.19** — Configurable CORS origins via `CORS_ORIGINS` env var (#31).
- **v12.18** — App-wide list pagination; slim bills list + summary; no N+1 opposite_due on list (#30).
- **v12.17** — Void bag change / product transfer / stock disposal; reverse inventory (#28).
- **v12.16** — System timestamps only; server sets bill date and event times on create (#26).
- **v12.15** — Idempotency keys on mutation POSTs; replay-safe duplicate submit protection (#25).
- **v12.14** — Remove `abs(adjustment)`; enforce non-negative adjustment in recalc + DB CHECK (#23).
- **v12.13** — Complete bill concurrency protection: row lock + optimistic `version` stale-write check (#22 follow-on).
- **v12.12** — Schema `ge=0` / `gt=0` guards on input quantities, rates, money (#22).
- **v12.11** — Bill row lock on concurrent edit/payment/fulfillment/void writes; blocked concurrent writer gets clear retry message (#21).
- **v12.10** — GET bills read-only; no `recalc_bill_totals` on list/detail (#20).
- **v12.9** — Bag type `weight_per_bag_kg` and `is_loose` immutable after creation (#19). Name-only PUT; create flow review & confirm in UI.
- **v13.1** — Frontend readability polish and modal-first workflows. Larger typography, tables, and tabs; sales/purchase visual differentiation; fulfillment grouping and action modals; inventory location/product grouping; master, add-stock, and processing-job forms in dialogs; processing job summary redesigned (compact At a glance + collapsible batch log). No backend changes.
- **v13.0** — Full frontend redesign. No backend or business-rule changes. All v5.x–v12.x guards preserved and visualized in the new UI.

## Snapshot index

| Area | Spec | Implementation |
|------|------|----------------|
| Auth | v10, **v15.1**, **v15.4**, **v15.5**, **v15.6**, **v17.0.0**, **v17.3.5**, **v17.3.6**, **v17.3.28**, **v17.3.29**, **v17.3.31** | JWT httpOnly cookie; allowlist; logout revoke; login rate limit + light API rate limits; optional Turnstile on auth; password policy; no plaintext passwords; idle logout persisted across close/lock; optional hide API docs; gitleaks CI; Nginx security headers |
| Marketing landing | **v17.3.30** | Static `landing/` for apex `rajagro.org` → CTA to `app.rajagro.org/login`; app domain unchanged |
| Multi-tenant | **v17.0.0**–**v17.0.6** | Phase 1–5 + Profile company header; detailed address + GSTIN on `companies` |
| Dashboard | v11.1, **v15.5.1**, **v16.0.2**, **v17.3.2**, **v17.3.5**, **v17.3.7**, **v17.3.21**, **v17.3.34**, **v17.3.35**, **v17.3.36** | `dashboard-bundle` (+ FY, job work, Money now snapshot); expenses excl. Self Withdrawal; gross + net profit; qty-first UI; Phase 1 responsive; FY month-wise kg + graphs; collapsible sections (left titles, Expand/Minimize); year-wise FY comparison |
| Processing | v9–v9.4, **v14.0**, **v14.4**–**v14.7**, **v15.5.1**, **v16.0**, **v17.3.0**, **v17.3.1**, **v17.3.9**, **v17.3.31**, **v17.3.33**, **v17.3.34**, **v17.3.35**, **v17.3.36** | list aggregates; snapshot UI; void reopen + close empty; Phase 3 responsive; mass-balance allowance **300 kg**; active/inactive; reinstate; remaining unclean balance; break-even ₹/kg on snapshot; no Powder header badge |
| Payments | v5.1–v5.4, v12.12, v13.2, **v17.2.1**–**v17.2.4**, **v17.3.4**, **v17.3.8**, **v17.3.27** | `account_id` money account; void + set-off; customer pay-balance FIFO; newest-first list + just-recorded highlight; Phase 2 responsive |
| Bills | v5.5, v12.4, v12.7, v12.10–v12.14, v12.22, v13.2, **v14.0**, **v14.5.1**, **v17.0.7**, **v17.3.0**, **v17.3.4**, **v17.3.7**, **v17.3.24**, **v17.3.25**, **v17.3.26** | sales lines: `stock_source`; notes; list `product_id` filter; form UX; Phase 1 responsive; stock hints; over-on-hand submit |
| Fulfillment | v6–v6.2, v12.5, v12.12, v13.2, **v14.0**, **v14.5.2**, **v17.3.0**, **v17.3.9**, **v17.3.32**, **v17.3.33** | deliver/return; audit log; product + brand filters on bills list; Phase 3 responsive; line identity on one row; billed-from above customer; dialog header is bold customer, then location, bill number in the header |
| Inventory | v12.1–v12.3, v12.22, v13.2, **v14.0–v14.2**, **v14.2.1**, **v14.5.1**, **v14.5.2**, **v17.3.10**, **v17.3.33** | owner filters; Detail view Owner→Product grouped rowspan; hide zero-kg rows by default; table header alignment; Phase 4 responsive; Products buttons filter to one product, Owner first |
| Customers | v12.2, v13.2, **v14.0**, **v17.3.4** | `party_type`; `formatCustomerName` display |
| Job Work orders | **v14.0**, **v14.3** | `services/job_work.py`, `routers/job_work.py`, JW-000001 counter; `/job-work` list/create/detail; activity log (receive + return events) |
| Job Work fulfillment | **v14.0**, **v14.3** | `GET /api/job-work/fulfillment/orders`; receive/return/void receive on `/job-work/fulfillment`; `entry_type` on receipt rows — **not** bill `/fulfillment` |
| Operations | v7, v12.17, **v14.1** | bag change / transfer / disposal owner-aware; `StockOwnerFields`; migration 026 |
| Accounts | v12.21, v13.2, **v17.1.1**–**v17.1.3**, **v17.2.0**–**v17.2.4**, **v17.3.3**, **v17.3.8** | unified money accounts (`kind` + `account_id`); cash book filter totals; Phase 2 responsive |
| Cleanup | v12.6 | Removed legacy `bill_service`, `fulfillment_service`, `inventory_calc`, `models.py` |

**Stack:** React + Vite + TypeScript (port 5173) | FastAPI (port 8000) | PostgreSQL | `VITE_API_URL` optional (Vite proxy recommended) | Static marketing `landing/` on apex `rajagro.org` (**v17.3.30**)

## Codebase layout (active, post v12.6)

### Marketing landing (`landing/` — v17.3.30)

| Path | Responsibility |
|------|----------------|
| `landing/index.html` | Public homepage markup (hero + What we trade + phone + footer) |
| `landing/assets/styles.css` | Atmospheric cream/olive CSS; Fraunces/Manrope/JetBrains Mono `@font-face` |
| `landing/assets/logo-mark.png` | Copy of app mark (tractor + grain medallion) |
| `landing/favicon.png` | Favicon reused from `frontend/public` |
| `landing/fonts/*.woff2` | Self-hosted latin subsets (no CDN at runtime) |
| `landing/README.md` | Lightsail Nginx + Certbot deploy / rollback |

### Backend services (`backend/app/services/`)

| Module | Responsibility |
|--------|----------------|
| `bills.py` | Finalize, edit, void (v15.9), totals, `next_bill_number` / `preview_bill_number` (v12.7) |
| `fulfillment.py` | Deliver/receive/return, void (v12.5), stock changes |
| `payments.py` | Create payment, set-off, void (v5.4) |
| `operations.py` | Bag change, transfer, disposal, inventory add/subtract; void reverse (v12.17); owner-aware ops (v14.1) |
| `processing.py` | Jobs, batches, mass-balance (v9.3), reprocess guards (v9.4), owner split (v14.0); list serializer (v16.0) |
| `job_work.py` | JW orders, receive/return events, void receive, customer statement (v14.0, v14.3 activity log) |
| `owner_allocation.py` | Largest-remainder proportional kg split (v14.0) + bag split (v14.4) |
| `reports.py` | Business dashboard (v11.1) + legacy sales reports |
| `inventory_lock.py` | `SELECT … FOR UPDATE` helpers (v12.3); enum-safe `Inventory.owner_type` compare (v14.4.2) |
| `bill_lock.py` | Bill row lock helpers for write paths (v12.11) |
| `bill_concurrency.py` | Bill version stale-write checks (v12.13) |
| `audit_log.py` | Central audit trail `record_audit_event` + list query (v16.0.5) |
| `login_history.py` | Sign-in attempt history `record_login_event` + list query (v16.0.6) |
| `idempotency.py` | Atomic idempotency claim + replay cache for mutation POSTs (v12.15, **v15.8**, **v16.0.3** retention cleanup) |
| `utils/time.py` | `business_today`, `utc_now` — server timestamp source (v12.16) |
| `master_delete.py` | Master delete guards (v12.2) |
| `void_auth.py` | Shared void/edit authorization gate (v13.2) |
| `inventory_usage.py` | Linked activity counts for inventory row (v13.2) |
| `customer_search.py` | Customer name + phone search helper (v13.2) |
| `login_rate_limit.py` | Per-email failed-login counter and lockout (v15.5) |
| `destructive_guard.py` | Block wipe scripts unless explicit `.env` flags (v15.7) |

### Models (`backend/app/models/`)

- **`entities.py`** — all ORM models (single source of truth)
- **`__init__.py`** — re-exports for `from app.models import …`
- **Removed (v12.6):** orphan `backend/app/models.py`

### Database migrations (`alembic upgrade head`)

| Revision | Spec | Change |
|----------|------|--------|
| 013 | v10 | users / auth |
| 014 | v10.1 | password_hash |
| 015 | v5.4 | payments.voided_at |
| 016 | v12.3 | inventory CHECK non-negative |
| 017 | v12.5 | fulfillment_entries.voided_at |
| 018 | v12.7 | bill_number_counters |
| 023 | v12.21 | bank_accounts, expense_categories, cash_book_entries, book_settings; payments.bank_account_id |
| 024 | v12.22 | customers.alternate_phone |
| 025 | v14.0 | owner-tagged inventory, job work tables, bill/processing owner fields |
| 026 | v14.1 | owner on bag_changes, product_transfers, stock_disposals |
| 027 | v14.3 | `job_work_receipts.entry_type` (`receive` \| `return`); index `(line_id, entry_type, received_at)` |
| 028 | v14.6 | `processing_jobs.output_allocation_mode`, `single_allocation_owner_*` |
| 029 | v14.7 | `processing_batches.powder_kg`; `book_settings.powder_*` destination FKs |
| 030 | v14.7 | Seed powder destination in `book_settings` |
| 031 | v14.8 | `processing_batches.voided_at` |
| 032 | v14.9 | `processing_waste_allocations.powder_kg` (owner split) |
| 033 | v15.0 | `users.role` enum; seed `jaganraj@rajagro.com` → owner |
| 034 | v15.1 | `users.login_otp_*` columns |
| 035 | v15.1 | `users.password_plain` (cleared / unused after **v17.3.6**) |
| 036 | v15.4 | `revoked_tokens` (logout JWT jti blocklist) |
| 037 | v15.5.1 | `processing_batches.powder_*` line columns (brand, location, bag type, bag count, loose kg) |
| 038 | v15.5 | `login_rate_limits` (per-email failed attempts + lockout) |
| 039 | v15.8 | `idempotency_records.status` (`in_progress` \| `completed`); nullable response until complete |
| 040 | v15.9 | `BillStatus.voided`; `bills.voided_at` |
| 041 | v16.0.5 | `audit_events` (central audit log) |
| 042 | v16.0.6 | `login_events` (login history) |
| 043 | v16.0.7 | `users.is_active` (disable user / soft ban) |
| 044 | v16.0.9 | `book_settings` company header (bill print) |
| 045 | v17.0.0 | `companies`; `users.company_id` |
| 046 | v17.0.1 | `company_id` on business tables + per-company uniques |
| 047 | v17.0.3 | per-company `book_settings`, bill/JW counters |
| 048 | v17.0.6 | `companies` address_line_2, district, state, pin_code, gstin |
| 049 | v17.0.7 | `bills.notes` |
| 050 | v17.0.8 | widen `book_settings.company_address_line` to 2000 |
| 051 | v17.0.9 | *(superseded)* till opening/closing on payments + cash book |
| 052 | v17.1.0 | drop till balance columns |
| 053 | v17.1.1 | expense category unique active name per company |
| 054 | v17.1.2 | default bank unique per company |
| 055 | v17.1.3 | seed expense categories for all companies |
| 056 | v17.1.4 | idempotency unique `(user_id, key, route_key)` |
| 057 | v17.1.5 | `jw_number_counters` PK = `company_id` |
| 058 | v17.2.0 | `bank_accounts.kind`; seed Cash per company |
| 059 | v17.2.1 | `payments.account_id`; cash-book `source_account_id` / `dest_account_id` |
| 060 | v17.2.4 | drop legacy cash-book mode/bank columns; drop `payments.bank_account_id` |
| 061 | v17.3.6 | NULL out `users.password_plain` (stop retaining plaintext) |

## API surface (summary)

**Auth:** `POST /api/auth/signup|login|logout`, `GET /api/auth/me` (Google endpoint reserved); **v15.4** logout revokes JWT `jti` server-side; **v15.5** login rate limit (`429` when locked)

**Masters:** CRUD `/api/products`, `/brands`, `/locations`, `/bag-types`, `/customers`

**Inventory:** `GET/POST /api/inventory`, `GET /api/inventory/stock-at-location`, `GET /api/inventory/{id}/usage`, `PUT /api/inventory/{id}` — qty change requires `X-Void-Authorization` + idempotency (v12.22); identity fields immutable

**Bills:** `GET /api/bills`, `GET /api/bills/next-number` (preview), `POST /api/bills`, `PATCH /api/bills/{id}`, `GET /api/bills/{id}/void-precheck`, `POST /api/bills/{id}/void` (owner + `X-Void-Authorization`, v15.9)

**Payments:** `GET/POST /api/payments`, `GET /api/payments/setoff-preview`, `POST /api/payments/{id}/void` (requires `X-Void-Authorization`); **v17.3.27** `GET /api/customers/{id}/pay-balance-preview`, `POST /api/customers/{id}/pay-balance`

**Fulfillment (bills):** `GET /api/fulfillment/bills|lines|entries`, `POST /api/fulfillment`, `POST /api/fulfillment/bill-event`, `POST /api/fulfillment/{id}/void`

**Job Work:** `GET/POST /api/job-work`, `GET /api/job-work/{id}`, `GET /api/job-work/fulfillment/orders`, `POST /api/job-work/receive`, `POST /api/job-work/receipts/{id}/void`, `POST /api/job-work/return`, `GET /api/job-work/customers/{id}/statement`

**Operations:** `POST/GET /api/operations/bag-change|product-transfer|stock-disposal|processing/…`

**Reports:** `GET /api/reports/dashboard-bundle` (v16.0.2 + **v17.3.2**/**v17.3.5** — summary with expense/self_withdrawal/gross/net, compare, daily, by_product, by_customer, by_location, **fiscal_year**, **job_work**; optional `customer_id` on product/JW); `GET /api/reports/fiscal-year-summary`; `GET /api/reports/business-*`, `by-*`, `bills-export`; legacy `sales-*` retained

## Frontend routes (summary)

`/dashboard` (default) · `/home` · masters (`/products` … `/inventory`) · `/sales-bills`, `/purchase-bills` (+ `/new`, `/:id`, `/:id/edit`, `/:id/payment`) · `/payments` · `/customers/:id/pay-debit`, `/customers/:id/pay-credit` · `/job-work` (+ `/new`, `/:id`) · `/job-work/fulfillment` · `/fulfillment` (bill deliver/receive) · `/histories/fulfillment` (bill fulfillment audit log) · `/operations/*` · `/histories/*` · `/login`, `/signup`

Bill list: client-side payment + delivery filters (v12.4). Bill detail: payments void (v5.4) + fulfillment history void (v12.5).

## Spec v13.0 — Frontend UI overhaul ("Inventory App v2 UI")

**Scope:** `frontend/` only. **No backend, schema, validation, or business-rule changes.** Every API call, payload shape, error code, and guard from v5–v12.x is preserved and surfaced in the new UI.

### Design direction
- Light + **dark mode**, user-toggleable, persisted in `localStorage` (`v13.theme`), default = system preference. CSS custom-properties tokenize surfaces, ink, and lines via Tailwind's `data-theme="dark"` selector.
- **Density:** `comfortable` (default) and `compact`, toggleable from the topbar, persisted (`v13.density`) on `<html data-density>`.
- **Palette:** Indigo→Violet primary (`#6366F1 → #8B5CF6` gradient), Emerald accent for positive/paid/delivered, Amber for partial/warning, Rose for danger/void/overdue, Zinc neutrals.
- **Typography:** Inter (UI) + JetBrains Mono (numbers, bill numbers, IDs), loaded via `@fontsource/inter` and `@fontsource/jetbrains-mono`.
- **Corners:** `2xl` (16px) on cards, `xl` on inputs, `full` on chips.
- **Elevation:** soft, layered shadows (`shadow-soft`, `shadow-lg`, glow on primary CTAs, glass blur on topbar).
- **Animations:** framer-motion page transition (180 ms fade + slide), spring modals/drawers, count-up on stat cards via `requestAnimationFrame`. All bypassed when `prefers-reduced-motion: reduce`.

### Dependencies added (frontend)
| Package | Why |
|---|---|
| `tailwindcss`, `postcss`, `autoprefixer`, `@tailwindcss/forms`, `@tailwindcss/typography` | Design system styling |
| `framer-motion` | Page + element animations |
| `@headlessui/react` | Accessible modal, popover, listbox, menu, combobox |
| `lucide-react` | Icon set |
| `sonner` | Toast notifications |
| `clsx`, `tailwind-merge` | `cn()` className helper |
| `@fontsource/inter`, `@fontsource/jetbrains-mono` | Self-hosted UI + mono fonts |

No state library, router, or data-fetching library was added. Single `fetch`-based client: `src/api/client.ts` (`src/api.ts` re-exports it since v16.0.12).

### Files created
- `frontend/tailwind.config.ts`, `frontend/postcss.config.js`
- `frontend/src/styles/index.css` — Tailwind base + theme tokens (`--surface`, `--ink`, `--line`, `--shadow-*`), density variables, `body.app-shell-v2` resets, `v2-card`, `v2-input`, `v2-mono`, `v2-skeleton` helpers, dark-mode Recharts overrides, `prefers-reduced-motion` rules.
- `frontend/src/lib/cn.ts` — `cn(...inputs)` (clsx + tailwind-merge).
- `frontend/src/lib/theme.tsx` — `ThemeProvider`, `useTheme()`, `light | dark | system`.
- `frontend/src/lib/density.tsx` — `DensityProvider`, `useDensity()`.
- `frontend/src/lib/format.ts` — extended with `formatInrCompact`, `formatDate`, `formatDateTime`, `formatRelative` (Intl-based).
- `frontend/src/components/ui/` — primitive library (see below).
- `frontend/src/components/AppShell.tsx` — replaces the legacy `Layout.tsx` (shim removed).
- `frontend/src/components/Sidebar.tsx` — collapsible sidebar with grouped sections, mobile drawer, persisted (`v13.sidebar.collapsed`).
- `frontend/src/components/Topbar.tsx` — sticky glass topbar with breadcrumbs, global search (`Cmd/Ctrl+K`), theme toggle (cycles light/dark/system), density toggle, user menu.
- `frontend/src/components/CommandPalette.tsx` — Headless UI Combobox listing bills (sales + purchase), customers, products, plus quick navigation and quick-action items.

### Files modified
- `frontend/src/main.tsx` — wraps in `ThemeProvider`, `DensityProvider`, mounts `Toaster`, imports new + legacy stylesheets.
- `frontend/src/App.tsx` — uses `AppShell` instead of legacy `Layout` (route paths unchanged; AnimatePresence transitions live inside the shell).
- `frontend/index.html` — drops Google-Fonts `<link>` in favour of self-hosted fontsource imports.
- `frontend/src/components/AuthShell.tsx` — split-screen hero + auth card.
- `frontend/src/components/MasterCrud.tsx`, `PartyMasterCrud.tsx`, `BagTypesPage.tsx`, `OperationPageHeader.tsx` — rebuilt on UI primitives; master delete uses `VoidConfirmDialog` + `X-Void-Authorization` (v15.3); surfaces v12.2 backend guard messages via `Banner` + toast.
- Icons — `lucide-react` directly (legacy `Icons.tsx` removed in v16.0.10).
- Every page under `frontend/src/pages/` — see §"Per-page redesign" below.

### UI primitive inventory (`frontend/src/components/ui/`)
`Button`, `IconButton`, `Input`, `NumberInput`, `Textarea`, `Select`, `Combobox`, `FormField`, `Card` + `CardHeader/Body/Footer`, `Badge`, `StatusPill` (`PaymentPill`, `DeliveryPill`, `VoidPill`), `Skeleton` + `SkeletonRows`, `EmptyState`, `PageHeader` (with breadcrumbs), `Stat`, `KpiSparkline`, `Modal`, `ConfirmDialog`, `Tabs` + `Tab`, `Banner`, `SegmentedControl`, `Toaster` (wraps sonner).

### Per-page redesign — all routes preserved
| Route | Page | UI work | QA hardening surfaced |
|---|---|---|---|
| `/login`, `/register` (`/signup` redirects to `/register`) | `LoginPage`, `CompanyRegisterPage`, `AuthShell` | Split-screen with animated rotating value props; auth card uses new `FormField` + `Banner` + `Button`. ALLOWED_EMAILS rejection text rendered via `Banner`. **v17.3.12** phone padding / register wide. | — |
| `/home` | `HomePage` | Hero, animated quick-action grid with gradient cards, ops chip row, tips. | — |
| `/profile` | `ProfilePage` | Account (view) + company details; owner edits company (v17.0.5). Owner **Download backup** (v17.3.19). **v17.3.12** full-width Save on phone. | — |
| `/dashboard` | `DashboardPage` | Month KPIs: Sales / Purchase / Expenses (excl. Self Withdrawal) / Gross profit / Net profit; **v17.3.21** Money now snapshot row (independent of year/month); FY Apr–Mar strip + monthly table (Self WD + net columns); product qty breakdown (optional customer filter) + job-order qty table; top customers/locations qty-first; CSV export. No charts/MoM strip in UI. | **#9 v11.1** bill-date accrual; **v16.0.2** bundle; **v17.3.2** FY/JW; **v17.3.5** SW / net profit |
| `/notes` | `NotesPage` | Soft paper Notes board; owner CRUD + per-note role visibility; others read-only when shared (**v17.3.22**). | — |
| `/sales-bills`, `/purchase-bills` | `BillsListPage` | Summary cards; filter card; sales/purchase `PAGE_THEME`; table + mobile cards; **Add customer** dialog. **v17.3.23:** bill number hover bags·kg; click opens `BillDetailDialog` (not navigate). | **#13 v12.4** — payment + delivery filters, AND logic, clear filters, empty state. |
| `/…/new`, `/…/edit` | `BillFormPage` | Customer `Select` + **Add customer** modal (`AddCustomerDialog`); two-column form, line items, totals, v5.5 validation. **v17.3.23:** live Total bags + Total kg beside Products billed. **v17.3.24:** sales master SKU search (0-qty OK). **v17.3.25:** hydrate bag types on Submit; warning does not block save. **v17.3.26:** Available / Reserved per SKU (bags or kg); reserved = other open bills only. | **#5 v5.5** adjustment ≥ 0, grand_total ≥ 0; **#18 v12.7** preview shown next to title. |
| `/sales-bills/:id`, `/purchase-bills/:id` | `BillDetailPage` | Full redesign with `Tabs` (Overview / Payments / Fulfillment), big mono bill number, money card, payments tab with **Void** + `ConfirmDialog` (cascade explained), fulfillment tab with per-line history and **Void** (stock-reversal explained), `VoidPill` on voided rows. **v13.1:** Overview shows product lines; Lines tab removed; larger payment/fulfillment layouts. **v15.9:** **Void bill** when `void-precheck.can_void`; disable Edit / Record payment / fulfillment void when bill is voided. **v17.3.23:** header Total bags + Total kg; print header Ordered bags·kg. | **#4 v5.4** payment void cascade; **#14 v12.5** fulfillment void with stock reverse; **v15.9** conditional bill void; statuses recomputed from active entries. |
| `/payments`, `/payments/new`, `/…/:id/payment` | `PaymentsPage`, `PaymentPage` | New listing with `Table` + per-row Void; record form with bill snapshot, set-off allocation preview, balance-mode autofill, validation banners. **v13.1:** full-row sales/purchase tint via `BILL_TYPE_THEME`. **v17.3.27:** customer pay-balance pages are separate routes under `/customers/:id/pay-*`. | **#4 v5.4** void from list; **v5.2** set-off allocations. |
| `/fulfillment`, `/fulfillment/deliver/:id`, `/fulfillment/return/:id` | `FulfillmentPage`, `FulfillmentDeliverPage`, `FulfillmentReturnPage` | New `PageHeader` + grouped bill cards; deliver/receive/return via `FulfillmentActionDialog` modal. Deep-link routes redirect to `/fulfillment?action=…`. **v13.1:** sales/purchase row colors; bill grouping by number + customer. **v17.3.24:** no soft-lock on open; refetch on_hand after another deliver (first Deliver wins); API still rejects over physical. | **#12 v12.3** row-locked stock mutations (server-side). |
| `/inventory` | `InventoryPage` | Location-grouped tables with product `rowspan` column; low-stock amber highlight; add opening stock via `Modal` only. **v13.1:** larger product names; canvas background. | **#3 v12.1** opening qty only; PUT rejected; **#12 v12.3** row locking. |
| `/operations/processing`, `/operations/processing/:id` | `ProcessingListPage`, `ProcessingJobPage` | Open job in `Modal`; job detail with compact summary strip, **At a glance** In/Out/Balance panel, collapsible batch log. | **#8 v9.4** reprocess guard hidden when no balance returned; **v9.3** mass-balance enforced. |
| `/operations/bag-change`, `/operations/product-transfer`, `/operations/stock-disposal` and their `/histories/*` | `BagChangePage`, `ProductTransferPage`, `StockDisposalPage` + history pages | Sectioned forms via `OperationFormBlocks` (`OperationSection`, balance/flow hints, sticky footers). | — |
| `/customers`, `/products`, `/brands`, `/locations`, `/bag-types` | masters | `MasterCrud` / `PartyMasterCrud` / `BagTypesPage` — add/edit in `Modal`; list on page; **v17.3.11** cards below `lg` + FAB. **v17.3.20** `/customers` credit/debit total Stat cards. **v17.3.27** row Pay debit / Pay credit when balance > 0. | **#11 v12.2** delete-guard 400 messages; **v15.3** void password on delete. |
| `/customers/:id/pay-debit`, `/customers/:id/pay-credit` | `PayBalancePage` | PaymentPage-style cash/bank FIFO pay against customer debit (sales bills) or credit (purchase bills). Amount empty until typed; FIFO preview; backdate auth; success → `/customers`. | **v17.3.27** `payments_manage` |

### Accessibility commitments
- Focus rings via `:focus-visible` with 2-px primary halo on the new `body.app-shell-v2`.
- All `IconButton`s require `label` (rendered as `aria-label` + `title`).
- Tables use `<caption>` (sr-only) and `<th scope="col">`.
- `FormField` wires `htmlFor`, `aria-invalid`, `aria-describedby`.
- Required indicator is subtle inline `(required)` text on `FormField` (v13.1; replaces v13.0 red dot).
- `Esc` closes modals, drawers, palette; `Cmd/Ctrl+K` opens the command palette.
- WCAG-AA color contrast on both themes (Tailwind zinc scales picked for AA against `--surface` + dark variants).
- All non-essential motion is disabled under `prefers-reduced-motion: reduce`.

### Test plan additions
See `TEST_PLAN.md` § "v13.0 UI redesign" for the 14-item manual smoke checklist.

## Spec v13.1 — Frontend UI polish (readability & workflows)

**Scope:** `frontend/` only. **No backend, schema, validation, or business-rule changes.**

### Global readability
- Increased base font sizes app-wide (`tailwind.config.ts`, `src/styles/index.css`, UI primitives).
- Default `Tabs` and `SegmentedControl` size → `lg` (taller tap targets, `text-lg` tab labels).
- `Table` component: larger header/cell padding and `text-base` body text.
- Unified table styling: `.v2-table-frame` + `.v2-data-table` with `table-layout: fixed` for column alignment.
- `Card` header titles bumped to `text-lg`.
- Canvas background: radial gradients via `--canvas` on `body.app-shell-v2` (replaces plain white).
- Richer text hierarchy using `--ink`, `--ink-subtle`, and `--ink-muted` tokens.

### Forms & modals
- `FormField`: required fields show subtle inline `(required)` text instead of red-dot indicators.
- `Modal`: scrollable body (`max-h-[min(100dvh-2rem,52rem)]`) so tall forms (e.g. add stock) are not clipped top/bottom.

### Bills
- **List (`BillsListPage`):** summary KPI cards; consolidated filter card; sales/purchase theming via `PAGE_THEME`; concise desktop table + mobile cards; **Add customer** opens `AddCustomerDialog` (opening balances default to 0 and are not editable here).
- **Form (`BillFormPage`):** customer `Select` + adjacent **Add customer** button; same dialog without balance fields.
- **Detail (`BillDetailPage`):** header summary card with status pills and totals; **Overview** tab shows product line items (**Lines** tab removed); redundant bill meta removed from Overview; **Payments** and **Fulfillment** tabs enlarged with mobile card layouts and `detailTh`/`detailTd` sizing.

### Fulfillment
- `BILL_TYPE_THEME` / `themeForBillType()` in `src/lib/billTypeTheme.ts` — sales (olive primary) vs purchase (emerald) row coloring, badges, and filter gradients.
- Bills grouped by bill number + customer in card blocks on `FulfillmentPage`.
- Deliver / receive / return open **`FulfillmentActionDialog`** modal (`FulfillmentActionPanels` for context) instead of dedicated full pages.
- `FulfillmentDeliverPage` / `FulfillmentReturnPage` redirect to `/fulfillment?action=…&line=…` (and `parent_entry_id` when needed) for deep links.
- Sales fulfillment actions highlight the bill **source location**.

### Payments
- Full-row tint by bill type (sales olive primary / purchase emerald) via `BILL_TYPE_THEME`.
- Summary cards for sales vs purchase counts; larger bill number, customer, amount, and date typography.

### Inventory
- Grouped display: location sections → one table per location; product name in a **rowspan** column with brand/bag-type detail sub-rows beside it.
- Product names prominently highlighted (gradient cell, icon badge, `text-lg`/`text-xl`).
- Low-stock heads-up: total kg below 500 → amber row + alert `Badge`.
- Backend sort by location; client `groupInventoryRows` + `compareInventoryRows`.
- **Add opening stock** in `Modal` only (step cards + sticky footer summary); kg/quintal/ton unit toggle removed from add-stock flow.
- Column alignment via explicit `colgroup` widths.

### Processing
- **`ProcessingListPage`:** summary cards (open/completed jobs); restyled job table; **Open job** form in `Modal`.
- **`ProcessingJobPage`:** compact 4-tile strip on all tabs (fresh in, output, net unclean, batches); Summary tab **At a glance** shows output-by-brand pills plus waste, misc, and total loss only (no reprocess/returned stats); **Batch log** as collapsible timeline.

### Operations & bag types
- **`OperationFormBlocks.tsx`:** `OperationSection`, `OperationLineCard`, `OperationBalanceBar`, `StockAvailabilityHint`, `LocationFlowHint`, `QtyPreview`.
- **`BagChangePage`**, **`ProductTransferPage`**, **`StockDisposalPage`:** sectioned forms, balance/flow hints, sticky footers.
- **`BagTypesPage`:** summary cards; color-tinted loose vs bagged rows; **Add bag type** in `Modal` with review & confirm step (v12.9 weight/loose immutable).

### Masters
- **`MasterCrud`**, **`PartyMasterCrud`:** add/edit forms moved from inline page sections to **`Modal`** (triggered from `PageHeader`, `EmptyState`, or row Edit). Delete guards (v12.2) unchanged.

### New / key files (v13.1)
| File | Purpose |
|------|---------|
| `src/lib/billTypeTheme.ts` | Shared sales/purchase row and badge theming |
| `src/components/AddCustomerDialog.tsx` | Quick customer create from bills (no balance edit) |
| `src/components/FulfillmentActionDialog.tsx` | Deliver/receive/return modal workflow |
| `src/components/FulfillmentActionPanels.tsx` | Context cards and qty stats inside fulfillment modal |
| `src/components/operations/OperationFormBlocks.tsx` | Shared operation form sections and hints |

### Test plan additions
See `TEST_PLAN.md` § "v13.1 UI polish" for the manual smoke checklist.

## Dev data scripts

- **`backend/scripts/seed_sample_data.py`** — two months (May + June) of `DEMO-*` bills, payments, fulfillment using existing masters; idempotent (skips existing); `--force` to wipe and recreate demo rows.
- **`backend/scripts/clear_transactional_data.py`** — clears inventory, bills, payments, fulfillment, operations, processing; **keeps** products, brands, locations, bag types, customers, users; resets customer credit/debit balances to zero.

## Spec v11.1 — Business dashboard (bill-date, qty ordered)

**Drawback #9 fix:** Dashboard shows only bill-date metrics — ordered qty and bill amount for sales AND purchase. Delivery and payment timing are excluded from primary KPIs.

### Filter

- `year`, `month` (1–12)
- Finalized bills only; `bill_date` in selected month

### Primary metrics

| Metric | Sales | Purchase |
|--------|-------|----------|
| Bill amount | SUM(grand_total) | SUM(grand_total) |
| Qty ordered (kg) | SUM(ordered_quantity_kg) | SUM(ordered_quantity_kg) |
| Bill count | COUNT(bills) | COUNT(bills) |

**Not primary:** collected, due, delivered qty, payment date, fulfillment date.

### API

- `GET /api/reports/dashboard-bundle?year=&month=&bill_type=sales|purchase&group_by=product|product_brand` (v16.0.2 — summary, compare, daily, by_product, by_customer, by_location)
- `GET /api/reports/business-summary`
- `GET /api/reports/business-compare`
- `GET /api/reports/daily-bill-amounts`
- `GET /api/reports/by-product?bill_type=sales|purchase&group_by=...`
- `GET /api/reports/by-customer?bill_type=sales|purchase`
- `GET /api/reports/by-location?bill_type=sales|purchase`
- `GET /api/reports/bills-export?bill_type=sales|purchase`
- Legacy sales-* endpoints remain; dashboard uses v11.1 endpoints

### UI

- Route: `/dashboard`
- Subtitle: bills dated in month — ordered qty and bill amounts
- KPI cards: sales/purchase bill amount, qty ordered, bill counts
- No Collected/Due/payment/delivery breakdown on main view
- Product/customer tables: bill_type toggle; "Qty ordered (kg)"
- Daily chart: sales + purchase bill amounts per day

### Unchanged

- Bill submit, fulfillment, payments logic
- Reports still live SQL aggregation (no migration)

## Spec v11 — Sales dashboard (extended analytics, legacy endpoints)

- **Route:** `/dashboard` (default landing after login); `/home` keeps quick-link shortcuts.
- **Legacy API:** `GET /api/reports/sales-*` — summary (includes collected/due), by-product, compare with collected, payment/delivery breakdown, CSV export.
- **Filters:** `year`, `month` (1–12); `group_by=product|product_brand` on product/export endpoints.
- **Scope:** finalized **sales** bills only on legacy endpoints.
- **Backend:** `app/services/reports.py`, `app/routers/reports.py`; live SQL aggregations (no migration).
- **Frontend:** v11.1 dashboard uses business-* endpoints; legacy sales-* unused by main UI.

## Spec v10 — Authentication (password + session; Google later)

- **Signup:** `POST /api/auth/signup` — email, password (≥8 chars), optional name; bcrypt hash; auto-login via httpOnly JWT cookie.
- **Login:** `POST /api/auth/login` — email + password; generic error on failure (`Invalid email or password`).
- **Session:** JWT in httpOnly cookie `access_token` (same as v10); `GET /api/auth/me`, `POST /api/auth/logout`. **v15.4:** JWT includes `jti`; logout adds `jti` to `revoked_tokens` — session invalid immediately.
- **Protected API:** all `/api/*` except `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/google` require `get_current_user`.
- **Frontend:** `/login` and `/register` pages (no sidebar); `AuthContext` with `login`, `loginWithOtp`, `registerCompany`, `logout`; `credentials: 'include'` on all fetch.
- **DB:** `users` table — `email`, `password_hash`, optional `google_sub` (for future Google), `name`, `picture_url`, timestamps; migration `014_spec_v101_password_auth`.
- **Google Sign-In:** backend `POST /api/auth/google` retained for later; not wired in UI yet.
- **Optional allowlist:** `ALLOWED_EMAILS` applies to signup and login.
- **Env:** `JWT_SECRET`, `JWT_EXPIRE_HOURS`, `COOKIE_SECURE` (startup warns if false — **v17.3.6**), `DISABLE_API_DOCS` (**v17.3.6**).

## UI — Aurora theme, layout & typography

- **Theme (v17.3.15):** Olive / sage primary aligned to Raj Agro logo (`primary-700` ≈ `#586038`, `primary-500` ≈ `#737c50`, sage `50`/`100`); accent greens for secondary highlights; cyan/amber retained for status/charts. Glassmorphism + gradients remain; brand washes are warm-green, not indigo/violet. Legacy Aurora CSS keeps `--indigo` / `--violet` **aliases** remapped to olive.
- **Fonts:** Inter (UI), Plus Jakarta Sans (headings), JetBrains Mono (numbers) — loaded in `index.html`.
- **Motion:** page fade-in, staggered home cards, hover lift, animated nav/tabs/messages; `prefers-reduced-motion` respected.
- **Qty inputs:** `type="number"` with empty placeholders (not pre-filled 0/1).
- **Mouse wheel:** scrolling while a number input is focused must **not** change its value (`preventNumberInputWheel.ts` in `main.tsx`).
- **Layout scroll:** `html`/`body`/`#root` height chain with `body.app-shell`; main content scrolls in `.content` only; sidebar nav scrolls independently.
- **Sidebar nav:** grouped dropdown menus (`AppShell.tsx` + `Sidebar.tsx`); bounded flex middle section; themed scrollbar on dark sidebar.
- **Responsive (≤1024px / ≤768px):** dashboard grids stack; tables use horizontal `.table-scroll` / `overflow-x-auto` where needed; mobile hamburger drawer. **Phase 1 (v17.3.7):** AppShell + Dashboard + Bills. **Phase 2 (v17.3.8):** Payments + Cash book + Accounts dashboard. **Phase 3 (v17.3.9):** Fulfillment + Processing + Job work. **Phase 4 (v17.3.10):** Inventory + stock ops. **Phase 5 (v17.3.11):** Masters + book settings. **Phase 6 (v17.3.12):** Reports/balances/statement + users/profile/auth. **Phase 7 (v17.3.13):** Final polish — see Specs v17.3.7–v17.3.13.
- **Typography scale** (`--fs-2xs` … `--fs-2xl`); qty display toggle kg / quintal / ton in sidebar footer.
- **Voided rows:** struck-through payments and fulfillment entries with `status-badge--voided` on bill detail.

## Inventory list — column header filters

- **Toolbar:** Display unit (kg / quintal / ton) only; **Clear filters** when any filter is active.
- **Table header:** filter dropdowns under column names — Location, Product, Brand, Bag type (default “All”).
- **Filter state:** `{ product_id, brand_id, location_id, bag_type_id }`; auto-reload on change via `GET /inventory` query params (no Apply button).
- **Location filter:** API `location_id` param; client also limits location groups when set.
- **Accessibility:** `aria-label` on each header filter select; compact `.inventory-col-filter` styling; optional sticky thead on scroll.

## Spec v12.1 — Inventory quantities (opening on create only)

**Problem fixed:** Editing bag count / loose kg on an existing inventory row changed stock without any bill, fulfillment, operation, or processing record — stock no longer matched transaction history.

### Rule

| Action | bag_count / loose_kg / total_quantity_kg |
|--------|------------------------------------------|
| **Create row** (`POST /inventory`) | Allowed — **opening stock only** for that (product, brand, location, bag type) tuple. |
| **Edit row** (`PUT /inventory/{id}`) | **Not allowed** — API must not change quantities; UI read-only for stock fields. |

After a row exists, quantity changes **only** via:

- Fulfillment (deliver / receive / return on bills)
- Operations (bag change, product transfer, stock disposal)
- Processing (input / output / balance return batches)

### API

- `POST /inventory` — unchanged: create row with opening `bag_count` / `loose_kg`; unique tuple enforced.
- `PUT /inventory/{id}` — **remove quantity updates**; ignore `bag_count` and `loose_kg` from body. Options:
  - **Preferred:** return HTTP 400 if body attempts to change quantities vs stored row, OR deprecate PUT entirely and return 405 with message "Use operations to adjust stock."
  - Do **not** change `product_id`, `brand_id`, `location_id`, `bag_type_id` on PUT either (tuple is identity of the row).
- `DELETE /inventory/{id}` — **removed (v15.2):** returns **403** `Inventory rows cannot be deleted. Use stock disposal or other operations.` for all roles. Zero-qty rows are auto-pruned only via `operations.prune_zero_inventory` after normal stock movements.

### UI — Inventory page

- **Add row (create):** full form — product, brand, location, bag type, bags/loose (opening stock). Hint: "Opening stock only — later changes via bills, operations, or processing."
- **Edit existing row:** either
  - **Remove Edit** button and show row as read-only in table only, OR
  - Edit opens **view-only** panel: show product/brand/location/bag type and quantities read-only; no Save for quantities.
- Do not send `bag_count` / `loose_kg` changes on PUT.

### Tests

- `POST /inventory` with opening qty persists.
- `PUT /inventory/{id}` with different bag_count/loose_kg leaves quantities unchanged (or returns 400).
- Optional: after fulfillment subtracts stock, PUT cannot restore old qty.

### Related specs (unchanged)

- Column-header filters (Inventory UI)
- Fulfillment / operations / processing inventory rules

## Spec v12.2 — Master delete guards

**Problem fixed:** Customer/product (and partial brand/location) delete could reach the database and fail with FK/500 errors. Users need clear 400 messages.

### Rule

Masters are **hard-deletable only when unreferenced**. Delete is allowed for setup mistakes / unused rows. Delete is blocked when bills, inventory, operations, or non-zero customer balance still reference the row.

### Customer DELETE

| Block when | Message |
|------------|---------|
| credit_balance > 0 or debit_balance > 0 | Cannot delete customer with non-zero balance |
| any bill with customer_id | Cannot delete customer: used on N bill(s) |

### Product DELETE

| Block when | Message |
|------------|---------|
| inventory | Product in use (inventory) |
| bill_lines | Product in use (bills) |
| processing_jobs (input_product) | Product in use (processing) |
| product_transfers, stock_disposals, bag_changes | Product in use (…) |

### Brand / Location DELETE

Same pattern — check inventory (existing) plus bills, fulfillment, operations, processing as applicable per FK map in entities.py.

### Bag type DELETE

Unchanged behavior; optionally add processing line checks.

### API

- `DELETE /api/products/{id}`, `/customers/{id}`, `/brands/{id}`, `/locations/{id}`, `/bag-types/{id}` — return HTTP 400 with explicit reason before DB delete when referenced (**v12.2**). **v15.3:** also requires `X-Void-Authorization` (owner + `masters_manage`).

### UI

- MasterCrud shows API error message; **v15.3:** delete uses `VoidConfirmDialog` for void password.

### Tests

- `backend/tests/test_master_delete_v122.py`

## Spec v12.3 — Inventory row locking (concurrent stock)

**Problem fixed:** Concurrent deliver/process/transfer/disposal on the same inventory row could both read stale stock and oversell (Drawback #12).

### Rule

All inventory **mutations** (subtract/add) must lock the row first: `SELECT ... FOR UPDATE` on `inventory` for `(product_id, brand_id, location_id, bag_type_id)` within the same transaction. Read-only stock display continues to use non-locking `get_inventory_row`.

### Multi-row operations

Bag change and product transfer lock **all** affected rows in sorted key order to prevent deadlocks.

### Safety net

DB constraints: `bag_count >= 0`, `loose_kg >= 0` (migration `016_spec_v123_inventory_non_negative`).

### Affected modules

- Fulfillment (sales deliver, purchase receive/return)
- Processing (input subtract, output/balance return add via operations)
- Operations (bag change, product transfer, stock disposal)

### Concurrent behavior

Second request blocks on row lock until first commits; then sees updated stock. Insufficient stock error if no longer enough — same as sequential use.

### API / UI

No endpoint or label changes.

### Tests

- `backend/tests/test_inventory_lock_v123.py`

## Spec v12.4 — Bills list filters (payment + delivery)

**Problem fixed:** Sales and purchase bill lists had no way to narrow rows by payment or delivery status without scanning the full table.

### Rule

Client-side filters on the loaded `GET /api/bills?bill_type=sales|purchase` list. **Do not** change backend status calculation (`payment_status`, `order_delivery_status`).

### Payment status filter

Segmented control: **All | Unpaid | Partial | Paid**

- Filter field: `payment_status`
- Normalize legacy values: `pending` → unpaid, `done` → paid (`normalizePaymentStatus` in `statusLabels.ts`)

### Delivery status filter

Dropdown: **All | Not delivered | Partial | Delivered**

- Filter field: `order_delivery_status`
- Normalize legacy values: `pending` → not_delivered, `done` → delivered (`normalizeDeliveryStatus`)

### Filter logic

- **AND** when both filters are active (e.g. Unpaid + Partial delivery → bills matching both)
- **Clear filters** button when either filter ≠ All; resets both to All

### Empty states

| Case | Message / action |
|------|------------------|
| No bills at all | Existing “create first bill” empty state |
| Bills exist, none match filters | e.g. “No sales bills match unpaid payment and partial delivery filters” + Clear filters |

### UI

- Routes: `/sales-bills`, `/purchase-bills` — both use `BillsListPage.tsx`
- Payment: segmented control in filter bar
- Delivery: dropdown beside Clear filters
- Table badges unchanged (`paymentStatusLabel`, `deliveryStatusLabel`)

### Unchanged

- Fulfillment, payments, bill submit/edit
- No new API query params for filters

## Spec v12.5 — Fulfillment void (mistake undo)

**Problem fixed:** Deliver/receive/return entries could not be undone. Operators had to post a separate Return, leaving messy history and failing when stock was already consumed.

**Return flow stays** for real business returns. **Void** is for operator mistakes (parallel to payment void Spec v5.4).

### Behaviour

- **Void** = soft-delete: set `voided_at`; entry remains for audit but excluded from net fulfilled / delivery status.
- **Endpoint:** `POST /api/fulfillment/{entry_id}/void`
- **No customer balance change**

### Stock reversal (`reverse_stock_change`)

| Original entry | Void effect |
|----------------|-------------|
| Sales deliver | Add stock back at entry `location_id` |
| Purchase receive (deliver) | Subtract stock at entry `location_id` (400 if insufficient) |
| Sales return | Subtract stock (400 if insufficient) |
| Purchase return | Add stock back at parent deliver location |

Uses row locking (Spec v12.3).

### Rules

1. Already voided → 400 "Fulfillment entry already voided"
2. **Purchase deliver void blocked** if any active `return_` has `parent_entry_id = this entry` → 400 "Void returns on this deliver entry first"
3. `recompute_line_fulfillment` and delivery status use **active entries only** (`voided_at IS NULL`)
4. `validate_edit_bill` / `net_fulfilled_kg` use line totals after recompute (active-only)

### API

- `POST /api/fulfillment/{entry_id}/void`
- `GET /api/fulfillment/entries?bill_line_id=` — includes voided rows with `voided_at` for history UI

### UI — Bill detail page

- Per line: fulfillment entry history (date, type, location, qty, vehicle)
- **Void** on active entries; confirm dialog
- Voided rows struck-through + badge; no Void button
- Refresh delivery badges after void; show API 400 errors (insufficient stock, void returns first)

### Migration

- `017_spec_v125_fulfillment_void` — `voided_at` on `fulfillment_entries`; index `(bill_line_id, voided_at)`

### Tests

- `backend/tests/test_fulfillment_void_v125.py`

## Spec v12.6 — Legacy code removal

**Cleanup only** — no behavior change. Removed unused files from early versions that were not imported by routes, services, or tests.

### Removed

| File | Superseded by |
|------|----------------|
| `backend/app/services/bill_service.py` | `app/services/bills.py` |
| `backend/app/services/fulfillment_service.py` | `app/services/fulfillment.py` |
| `backend/app/services/inventory_calc.py` | `app/utils.py` (and services above) |
| `backend/app/models.py` | `app/models/entities.py` + `app/models/__init__.py` |

### Active entry points

- Bills: `app/services/bills.py`
- Fulfillment: `app/services/fulfillment.py`
- ORM models: `app/models/entities.py` (re-exported via `from app.models import …`)

## Spec v12.7 — Bill number generation (concurrent-safe)

**Problem fixed (Drawback #18):** `next_bill_number` used `COUNT + 1`, racing under concurrent creates. UNIQUE on `bill_number` blocked duplicates but the loser got HTTP 500.

### Rule

- Table `bill_number_counters`: `bill_type` (PK), `last_number` (integer)
- **Allocate** (`next_bill_number`): `SELECT … FOR UPDATE` on counter row, increment, return `S-000001` / `P-000001` format
- Runs in same transaction as bill insert
- **Preview** (`GET /api/bills/next-number`): read `last_number + 1` without consuming counter (may be stale until submit)
- `POST /api/bills`: retry up to 3 times on `IntegrityError` for `bill_number` (belt-and-suspenders)
- Gaps OK after delete; numbers not reused; bill number unchanged on edit; UNIQUE kept

### Migration

- `018_spec_v127_bill_number_counters` — seeds `last_number` from max existing bill sequence per type

### Tests

- `backend/tests/test_bill_number_v127.py`

## Spec v12.9 — Bag type weight immutable (#19)

**Problem fixed (Drawback #19):** Changing `weight_per_bag_kg` on an existing bag type recalculated inventory and retroactively rewrote bill/inventory kg semantics (`bag_count × weight_per_bag_kg`).

### Bag types — immutability

- On **create** (`POST /bag-types`): `name`, `weight_per_bag_kg`, `is_loose` are set once.
- On **update** (`PUT /bag-types/{id}`): **only `name`** may change (duplicate-name check unchanged).
- **`weight_per_bag_kg` and `is_loose` cannot change** after creation → HTTP 400 with clear message.
- **No inventory recalc** on bag type update (weight never changes).
- **UI** (`BagTypesPage.tsx`): Add bag type requires **review & confirm** modal before POST.
- **Wrong weight**: create a new bag type; do not edit weight. Delete old type only if unused (v12.2 guards).
- **Rationale**: kg on bills/inventory is `bag_count × weight_per_bag_kg`; changing weight retroactively corrupts history.

### API messages (`app/routers/masters.py`)

- `BAG_TYPE_WEIGHT_IMMUTABLE_MSG` — weight change blocked
- `BAG_TYPE_LOOSE_IMMUTABLE_MSG` — bagged/loose toggle blocked

### Tests

- `backend/tests/test_bag_type_immutable_v129.py`

## Spec v12.10 — GET bills read-only (#20)

**Problem fixed (Drawback #20):** `GET /api/bills` and `GET /api/bills/{id}` called `recalc_bill_totals()` and `db.flush()` on every read, recalculating line and header totals even though GET should be read-only.

### Behavior after fix

- **GET** `/api/bills`, `/api/bills/{id}` — return **stored** `ordered_quantity_kg`, `line_total`, `subtotal`, `discount_amount`, `grand_total` as committed at create/edit. **No recalc, no flush.**
- **POST** `/api/bills`, **PATCH** `/api/bills/{id}` — unchanged; `recalc_bill_totals` runs only on write paths and commits.
- **Payments, reports, customer balance** — unchanged; continue to use DB values (now aligned with what GET displays).
- **User-visible:** no workflow change; same numbers on correct bills; bills list loads faster with many bills.
- **Rationale:** Single source of truth = values saved at bill create/edit; read endpoints must not recompute or touch the database.

### Implementation

- `app/routers/bills.py` — `list_bills` and `get_bill` no longer call `recalc_bill_totals` or `db.flush()` for recalc.
- `app/services/bills.py` — `recalc_bill_totals` docstring notes write-path-only usage.

### Tests

- `backend/tests/test_bills_get_readonly_v1210.py`

## Spec v12.11 — Bill row lock on concurrent writes (#21)

**Problem fixed (Drawback #21):** Multiple staff could update the same bill at the same time (edit, payment, fulfillment, void actions), causing race conditions across bill status and balances.

### Behavior after fix

- **Write actions lock bill row(s):** edit bill, add payment, void payment, add fulfillment, and void fulfillment now lock affected `bills` rows with `FOR UPDATE NOWAIT`.
- **Concurrent writer experience:** second writer receives a clear error — `Bill is in use. Please try again in a moment.`
- **Read actions unchanged:** `GET /api/bills` and `GET /api/bills/{id}` remain read-only (v12.10), no locks or recalculation.
- **Business rules unchanged:** totals, set-off FIFO, fulfillment limits, payment/void formulas, and customer balance math are unchanged.

### Implementation

- New module `app/services/bill_lock.py`
  - `BILL_IN_USE_MSG = "Bill is in use. Please try again in a moment."`
  - `lock_bill_for_update(...)` and `lock_bills_for_update(...)`
- `app/routers/bills.py` — edit path acquires bill row lock before mutation.
- `app/services/payments.py` — create/void payment paths lock affected bill rows.
- `app/services/fulfillment.py` — create/void fulfillment paths lock the bill row.

### Tests

- `backend/tests/test_bill_lock_v1211.py`

## Spec v12.12 — Schema non-negative guards (#22)

**Problem fixed (Drawback #22):** Request schemas accepted negative rates, quantities, and amounts. Invalid values reached service logic and failed with inconsistent or misleading errors (e.g. negative `rate_per_kg` on bill create → "Final payable cannot be negative" instead of field-level rejection).

### Behavior after fix

- All relevant **input** schemas enforce non-negative numeric fields via Pydantic `Field(ge=0)`; payment `amount` uses `Field(gt=0)`.
- `discount_percent` constrained to 0–100 on create and edit payloads.
- Invalid requests fail at API boundary with **422** and field-level validation detail.
- Service-layer guards (`validate_bags_loose`, `validate_bill_final_payable`, payment amount checks, fulfillment quantity checks) remain unchanged.

### Covered models

`BillLineIn`, `BillFinalizeCreate`, `BillEditLineIn`, `BillEditFinalized`, `PaymentCreate`, `FulfillmentBillEventLineIn`, `FulfillmentCreate`, `InventoryCreate`, `BagTypeCreate`, `BagChangeToLineIn`, `BagChangeCreate`, `ProductTransferCreate`, `StockDisposalCreate`, `ProcessingInputLineIn`, `ProcessingBalanceReturnLineIn`, `ProcessingOutputLineIn`, `ProcessingPowderLineIn`, `ProcessingBatchSubmit` (`powder_line` optional; legacy `powder_kg`).

### Tests

- `backend/tests/test_schema_nonneg_v1212.py`

## Spec v12.13 — Complete bill concurrency protection (lock + stale-write check)

**Problem fixed:** v12.11 row locking prevented only overlapping in-flight writes. Stale old-tab saves could still overwrite latest data after a prior commit (last-write-wins).

### Behavior after fix

- **True overlap** → bill-in-use lock conflict (**HTTP 409**): `Bill is in use. Please try again in a moment.`
- **Stale snapshot write** → version conflict (**HTTP 409**): `Bill was updated by another user. Refresh and try again.`
- Bill-affecting write APIs require `expected_version` (body field or `X-Expected-Bill-Version` header on void endpoints).
- `Bill.version` increments on every successful bill-affecting write; exposed on `BillOut`.
- Read-only endpoints unchanged.

### Covered operations

Bill edit; payment create/void; fulfillment create/void (including bill-event).

### Implementation

- `bills.version` column (default 1); migration `019_spec_v1213_bill_version.py`
- `app/services/bill_concurrency.py` — `assert_bill_version`, `bump_bill_version`
- Routers/services enforce lock then version check; map lock/stale conflicts to 409
- Frontend passes `expected_version` / header from loaded bill snapshot

### Tests

- `backend/tests/test_bill_concurrency_v1213.py`

## Spec v12.14 — Bill adjustment: no abs() masking (#23)

**Problem fixed (Drawback #23):** `recalc_bill_totals` used `abs(bill.adjustment)`, silently treating negative stored adjustments as positive deductions. This hid corrupt data and could make displayed `adjustment` disagree with `grand_total`.

**Relationship to v12.12 (#22):** #22 blocks negative adjustment on API input. #23 ensures service/DB layers do not mask negative values if they ever exist (legacy row, direct SQL, future bug).

### Behavior after fix

- `recalc_bill_totals` calls `validate_adjustment_non_negative(bill.adjustment)` before computing `grand_total`.
- No `abs()` on adjustment.
- Negative adjustment → error `adjustment must be >= 0` (HTTP 400 on write paths).
- Valid non-negative adjustments unchanged.
- DB CHECK constraint `ck_bills_adjustment_non_negative` on `bills.adjustment >= 0`.

### Implementation

- `app/services/bills.py` — remove abs masking; validate before totals
- `alembic/versions/020_spec_v1214_bill_adjustment_non_negative.py`

### Tests

- `backend/tests/test_bill_adjustment_no_abs_v1214.py`

## Spec v12.18 — App-wide list pagination (#30)

**Problem fixed (Drawback #30):** List endpoints returned entire tables; bills list had N+1 `opposite_bills_due_total` queries per row.

### Behavior after fix

- Standard paginated response `{ items, total, limit, offset }`; default limit 25, max 500 (forms may use `limit=500`).
- Paginated: bills, payments, inventory, fulfillment bills/entries, all operation history lists, processing job list, and master list pages (customers, locations, products, brands, bag-types).
- Bills list uses slim `BillListItemOut` + server filters (`payment_status`, `delivery_status`, `search`) + `summary`; no `opposite_due` on list.
- Bill detail unchanged (full bill + `opposite_due` for payments/set-off).
- Form dropdowns use `limit=500` bulk fetch; Command Palette uses search + small limit (20).
- Shared: `app/core/pagination.py`, `PageOut[T]` in schemas, `PaginationBar` in frontend.

### Bills list summary

`summary`: `total_count`, `unpaid_count`, `total_due` (positive due on filtered set), `pending_delivery_count`.

### Out of scope

- Cursor/infinite-scroll pagination
- Paginating report APIs or stock-at-location
- Bill void (#27)

### Implementation

- `app/core/pagination.py` — limit/offset helpers, count + slice
- `app/schemas.py` — `PageOut`, `BillListItemOut`, `BillsPageOut`, `*PageOut` types
- `routers/bills.py` — paginated list + `bill_list_item_to_out` (no lines, no opposite_due)
- `routers/payments.py`, `inventory.py`, `fulfillment.py`, `operations.py`, `masters.py` — paginated lists
- `components/ui/PaginationBar.tsx` — list/history UIs
- `MasterCrud.tsx`, `PartyMasterCrud.tsx` — master table pagination

### Tests

- `backend/tests/test_pagination_v1218.py`

## Spec v12.19 — Configurable CORS origins (#31)

**Problem fixed (Drawback #31):** CORS `allow_origins` was hardcoded to localhost dev ports only (`main.py`). Production, staging, or LAN access from another URL failed with browser CORS errors / "Failed to fetch".

### Behavior

- New env var `CORS_ORIGINS`: comma-separated list of allowed frontend origins. Each value is the full URL users type in the browser (scheme + host + port). No trailing slash. Example: `CORS_ORIGINS=https://inventory.mybusiness.com,http://localhost:5173`
- If `CORS_ORIGINS` is empty or unset: use dev defaults (backward compatible):
  - `http://localhost:5173`, `http://127.0.0.1:5173`
  - `http://localhost:5174`, `http://127.0.0.1:5174`
  - `http://localhost:5175`, `http://127.0.0.1:5175`
- Parse: split on comma, strip whitespace, drop empty entries.
- Middleware stays: `allow_credentials=True`, `allow_methods=["*"]`, `allow_headers=["*"]` (cookie auth unchanged).
- Do NOT use wildcard `*` for origins (incompatible with credentials).

### Deploy note

- Before go-live, set `CORS_ORIGINS` to the exact URL staff open in the browser.
- Local dev with Vite proxy (empty `VITE_API_URL`): CORS usually not involved; defaults still fine.
- Local dev with `VITE_API_URL=http://localhost:8000`: defaults cover port 5173.

### Implementation

- `app/config.py` — `cors_origins: str = ""`
- `app/core/cors.py` — `parse_cors_origins`, `DEFAULT_DEV_CORS_ORIGINS`
- `app/main.py` — `allow_origins=parse_cors_origins(settings.cors_origins)`; info log at startup
- `.env.example`, `README.md` — deploy documentation

### Tests

- `backend/tests/test_cors_v1219.py`

## Spec v12.20 — Health and readiness checks (#32)

**Problem fixed (Drawback #32):** `/health` reported ok without checking the database.

### Endpoints

- **`GET /health`** — liveness only, no DB. Returns `200` `{"status":"ok"}`.
- **`GET /health/ready`** — readiness. Runs `SELECT 1` on `app.database.engine`.
  - DB ok → `200` `{"status":"ok","database":"ok"}`
  - DB fail → `503` `{"status":"degraded","database":"unavailable"}`

Public routes (no auth). Use `/health/ready` for deploy/monitoring.

### Implementation

- `app/core/health.py` — `check_database(engine)`
- `app/main.py` — `/health` unchanged; `/health/ready` with `JSONResponse`
- `README.md` — health checks subsection

### Tests

- `backend/tests/test_health_v1220.py`

## Spec v12.17 — Operations void: bag change / transfer / disposal (#28)

**Problem fixed (Drawback #28):** Mistaken bag change, transfer, or disposal could not be undone; staff had to post manual compensating entries.

### Behavior after fix

- `voided_at` on `bag_changes`, `product_transfers`, `stock_disposals`.
- Void endpoints reverse inventory using locked subtract/add (mirror fulfillment void).
- Void blocked if reverse would cause insufficient stock (output already consumed).
- Already voided → clear error.
- History UI: Void button on active rows; voided rows show Voided badge.
- Idempotency on void POSTs (v12.15).

### Reverse rules

| Operation | Void reverses |
|-----------|----------------|
| Bag change | Subtract to-lines; add back from-line (full original from qty) |
| Product transfer | Subtract to-location; add back from-location |
| Stock disposal | Add disposed qty back to location |

### Out of scope

- Processing batch void
- Bill void (#27)

### Implementation

- `app/models/entities.py` — `voided_at` on three operation tables
- `alembic/versions/022_spec_v1217_operations_void.py`
- `app/services/operations.py` — `void_bag_change`, `void_product_transfer`, `void_stock_disposal`
- `routers/operations.py` — void POST endpoints with idempotency

### Tests

- `backend/tests/test_operations_void_v1217.py`

## Spec v12.16 — System timestamps only (#26)

**Problem fixed (Drawback #26):** Users could set bill dates and event timestamps manually (including future or backdated values), distorting reports and records.

**Owner rule:** No user alteration of date/time. Server sets all timestamps at submit.

### Behavior after fix

- Bill create: `bill_date` defaults to **business today** (Asia/Kolkata); optional `bill_date` on create body — **past or today only** (422 if future). Omitted → today (v12.22 amendment to v12.16)
- Payment create: `paid_at = server UTC now`
- Fulfillment create/void paths: `fulfilled_at` set on create only (void keeps `voided_at` server-set as today)
- Operations/processing: `operation_at = server UTC now`
- Create API schemas no longer accept client event timestamps (`paid_at`, `fulfilled_at`, `operation_at`); **bill_date** is the sole optional backdate on bill create (v12.22)
- UI date/time pickers removed from create flows; detail/list still display stored values
- Dashboard v11.1 unchanged: metrics use stored `bill_date` (now always create-day)

### Not in scope

- Period close / books closed date
- Editing historical dates on existing rows

### Implementation

- `app/utils/time.py` (`business_today`, `utc_now`)
- `schemas.py` — remove client timestamp fields from create payloads
- `routers/bills.py`, `routers/payments.py`, `routers/fulfillment.py`, `routers/operations.py`
- `services/payments.py`, `services/fulfillment.py`, `services/operations.py`, `services/processing.py`

### Tests

- `backend/tests/test_system_timestamps_v1216.py`

## Spec v12.15 — Idempotency keys on mutation requests (#25)

**Problem fixed (Drawback #25):** Double-click / retry / duplicate POST could create multiple bills or duplicate stock/payment side effects. Frontend button disable alone is insufficient across tabs/retries.

### Behavior after fix

- Covered mutation endpoints require `Idempotency-Key` header.
- First successful request is processed and cached per `(user_id, idempotency_key)`.
- Replay with same key + same body returns cached response without re-running side effects.
- Replay with same key + different body returns 409 conflict.
- Normal single-submit workflows unchanged.
- v12.11–v12.14 concurrency/version guards remain additive.

### Covered routes

Bills create/edit, payments create/void, fulfillment create/void/bill-event, inventory create, operations (bag-change, transfer, disposal), processing create/batch/complete.

### Implementation

- `app/services/idempotency.py`
- `app/core/idempotency.py`
- `alembic/versions/021_spec_v1215_idempotency_keys.py`
- Frontend `IDEMPOTENCY_KEY_HEADER` + per-submit UUID in mutation pages

### Tests

- `backend/tests/test_idempotency_v1215.py`

## Spec v9.3 — Processing mass-balance guard (allowance; live **300 kg** as of v17.3.31)

- **Tolerance:** `PROCESSING_OUTPUT_TOLERANCE_KG = 300` (**v17.3.31**; was 100) — fixed allowance on top of cumulative **job input** (fresh + reprocess). Output percentage is outflow ÷ input × 100 and does **not** add this allowance.
- **Fresh input (reporting):** sum `quantity_kg` where `input_source == fresh` only. Snapshot **Fresh in** uses this. **Excludes** `balance_reprocess`.
- **Mass-balance input (allowance basis):** sum **all** input lines — fresh **+** `balance_reprocess`. Same “in” side as residual misc. Reprocess must count here because balance return already counts as outflow.
- **Total outflow:** sum across committed batches **and** pending batch body:
  - all `processing_output_lines.quantity_kg`
  - all `processing_balance_return_lines.quantity_kg`
  - all waste fields: `dust_kg + stone_kg + sack_weight_waste_kg + powder_kg + miscellaneous_waste_kg`
- **Allowance remaining:** `mass_balance_input_kg + 300 − total_outflow_kg` (= residual misc + 300 when waste bins align).
- **Validation** (`validate_processing_mass_balance`) — before `POST .../batches` and `POST .../complete`:
  1. If cumulative output + balance return (committed + pending) **> 0** and cumulative fresh input **== 0** → reject (must record fresh input before output or balance return).
  2. If `total_outflow_kg > mass_balance_input_kg + 300` → reject (exceeds tolerance).
- **Input-only batches** are not blocked by this guard (they increase input without adding outflow).
- **Complete (empty body):** re-validate committed batches only (no pending lines).
- **UI:** live mass-balance basis (fresh + reprocess), **Total outflow**, **Allowance remaining** on Output tab and snapshot; disable Output submit and Complete when validation would fail. Inventory timing unchanged (incremental per batch).

## Spec v9.4 — Balance reprocess guards

**Problem fixed:** `balance_reprocess` could use any physical unclean stock (including opening stock or other jobs) and could exceed unclean returned in this job, making `net_balance_kg` misleading.

### Job available reprocess

`job_available_reprocess_kg = max(0, total_balance_return_kg − total_balance_reprocess_kg)` on **committed batches only** (excludes pending lines in the current request). Exposed on `ProcessingJobSummaryOut`.

### Rules

1. **No reprocess until job has returned balance** — if `job_available_reprocess_kg <= 0`: UI hides “Use unclean balance” and forces `fresh`; API rejects `balance_reprocess` with *“No unclean balance returned in this job yet; use From stock only”*.
2. **Reprocess ≤ job available** — sum pending `balance_reprocess` kg in the request must not exceed `job_available_reprocess_kg`; less is allowed (balance may have been sold via sales bills). Dual cap with physical stock: `min(job_available, stock at location)`; if job available &gt; 0 but no stock at location → *“No unclean stock at this location (balance may have been sold)”*.
3. **`validate_balance_reprocess`** runs in `submit_batch` / `complete_job` (with body) **before** mass-balance validation and inventory changes.

### Unchanged

Fresh input, balance return on Output tab, mass-balance v9.3, `net_balance_kg` formula, complete-job soft confirm when high `net_balance_kg` vs fresh input.

### Tests

`backend/tests/test_processing_v94.py`. Manual: `TEST_PLAN.md` “Processing balance reprocess v9.4”.

## Spec v9.2 — Processing balance (unclean) + net summary

- **Input source** per input line: `fresh` (from stock) | `balance_reprocess` (re-use unclean balance).
- **On batch commit (both sources):** each input line calls `subtract_inventory` for job product + brand (same stock validation and live UI warnings as fresh lines; incremental — this batch only).
- **Balance return lines** on output batch: add unclean stock back at job `input_product_id` + `input_brand_id`.
- **Batch order:** subtract inputs (with source) → add outputs → add balance returns → persist waste (no inventory).
- **Summary (net):**
  - `total_fresh_input_kg` = SUM `quantity_kg` where `input_source == fresh` **only**
  - `fresh_input_bags` = SUM `bag_count` on fresh non-loose input lines **only**
  - `total_balance_reprocess_kg` = SUM `quantity_kg` where `input_source == balance_reprocess`
  - `total_balance_return_kg`, `net_balance_kg` (= return − reprocess), `job_available_reprocess_kg` (= max(0, return − reprocess)), `output_by_brand[]`, `total_loss_kg`, `batch_count`
  - `balance_reprocess` is **never** included in fresh input totals or any primary “Input” UI label
  - `in_process_kg` deprecated (always 0); no `total_input_kg` summing all input lines
- **DB:** migration `012_spec_v92_processing_balance` — `input_source` on `processing_input_lines`, `processing_balance_return_lines`.
- **UI:** Input tab source toggle; Output tab balance-return fieldset; Summary strip/card: **Input (fresh from stock)** + muted **Balance reprocessed** line (not under Input heading).

## Spec v9.1 — Processing UX (tabs + summary)

- **Tabs on job page:** Input batch | Output & waste | Summary (no inventory/API logic change).
- **Input tab:** input lines only → `POST .../batches` with `output_lines: []`, waste zeros; stock warnings unchanged.
- **Output tab:** output lines + waste → `POST .../batches` with `input_lines: []`; requires output or waste > 0.
- **Summary tab:** job summary card + batch history + **Complete process** (empty payload when forms clear).
- **Summary strip:** fresh input, balance reprocessed, output, net balance, loss, batch count — on all tabs (from `job.summary` API; see v9.2).
- **Complete guards:** block if unsaved Input/Output form data; `confirm()` when fresh input > 0 && output = 0, or high `net_balance_kg` vs fresh input.
- Completed job: tabs read-only; summary + history visible.

## Spec v9 — Processing (redesign)

- **Job:** `input_product_id`, `input_brand_id`, status `open` | `completed`. Max one **open** job per (product, brand). Opening a job does **not** touch inventory.
- **Batch (incremental):** each POST applies **only** the lines in that request — prior batches are never replayed.
  - **Input lines (optional):** subtract stock for job product + brand; location, bag type, bags/loose; `subtract_inventory` validation.
  - **Output lines (optional):** add stock for job product; `brand_id` per line; location, bag type, bags/loose; create inventory row if missing.
  - **Waste (optional, no inventory):** `dust_kg`, `stone_kg`, `sack_weight_waste_kg`, `miscellaneous_waste_kg`.
  - Per commit: at least one input line, output line, or waste kg > 0. Per-batch incremental rules unchanged; **job-level** mass-balance guard with 300 kg tolerance — see **Spec v9.3** / **v17.3.31**.
- **Actions:**
  - `POST .../batches` — apply inventory for current body; job stays open.
  - `POST .../complete` — if body has data: same as batch then complete; if empty: complete when ≥1 active batch **or** when zero active batches (**v17.3.1** Close empty process). Completed jobs reject new batches (400).
- **API:** `POST/GET /api/operations/processing`, `GET /api/operations/processing/{id}`, `POST .../batches`, `POST .../complete`
- **UI:** `/operations/processing` (new job + open jobs), `/operations/processing/:id` (batch history + form; disabled when completed).
- **DB:** migration `011_spec_v9_processing` — `processing_jobs`, `processing_batches`, `processing_input_lines`, `processing_output_lines`.

## Spec v7.1 — Bag change (optimistic to-lines)

- **Unlimited TO lines** — “Add line” with no merge; duplicate `to_bag_type_id` across lines allowed (each UI line → one `bag_change_to_lines` row).
- **Balance on submit:** `from_kg = sum(to_lines_kg) + quantity_loss_kg` (HTTP 400 if not).
- **FROM:** cascade Location → Product → Brand from stock-at-location; one from bag type + bags/loose; show available stock.
- **TO:** any bag type from masters per line; cumulative add when multiple lines share same bag type.
- **Inventory:** subtract FROM once; add each TO line at same location/product/brand.
- **Loss kg:** live computed default `from − sum(to)`; user may adjust; submit disabled until balanced.
- **API:** `POST/GET /api/operations/bag-change`

## Spec v7 — Operations (transfer, disposal)

- **Product transfer:** product, brand, bag type, `from_location` ≠ `to_location`; subtract source / add destination; audit in `product_transfers`. `POST/GET /api/operations/product-transfer`
- **Stock disposal:** Location → product → brand → bag type cascade from stock; subtract only; optional reason/notes. `POST/GET /api/operations/stock-disposal`
- **Shared:** `calc_quantity_kg`, `validate_bags_loose`, `recalc_inventory_row`; insufficient stock → 400; no bill/customer/fulfillment side effects.
- **Nav:** Operations → Fulfillment, Processing, Bag change, Product transfer, Stock disposal.
- **Histories (separate tab):** `/histories/bag-change`, `/histories/product-transfer`, `/histories/stock-disposal` — newest first.

### Manual tests (v7)
1. Bag change: 50×50kg FROM → 3 TO lines including two 30kg bag types — inventory correct per row
2. `loss_kg = from − sum(to)` enforced on submit
3. Transfer A→B moves stock; disposal subtracts only

---

## Spec v6.2 — Sales return to chosen location

- **Sales return:** `location_id` required on form (dropdown, any location); stock **added** at return location (create row if missing).
- **Sales deliver:** unchanged — subtract at `bill.location_id`.
- **Purchase return:** unchanged — location read-only from parent deliver entry.

## Spec v6.1 — Purchase multi-location receive (one entry per deliver)

- **Purchase bill:** no `location_id` on header; lines from masters (`/products`, `/brands`, `/bag-types`), not stock-at-location.
- **Each deliver submit** creates one `fulfillment_entries` row with `location_id`; same line can deliver at A, B, C until cumulative ≤ ordered.
- **Purchase return:** `parent_entry_id` required — links return to one deliver entry; `location_id` read-only from parent; cap = parent qty minus prior returns on that entry.
- **Line totals:** SUM all deliver entries minus returns on the line; rollup Partial/Delivered unchanged.
- **Sales bills:** unchanged — location on header, stock-at-location line cascade.

---

# Spec v5 (below)

Stack: React + Vite + TypeScript | FastAPI | PostgreSQL | `VITE_API_URL=http://localhost:8000`

## Masters (unchanged)
Products, Brands, Locations, Bag Types (incl. Loose), Customers (credit/debit balances), Inventory CRUD.

## Spec v5.3 — Customer balances (opening on create only)

**Problem fixed:** Manual edit of credit/debit on existing customers could disagree with finalized bills and payments (set-off caps, payment modes).

### Rule

| Action | credit_balance / debit_balance |
|--------|--------------------------------|
| **Create customer** (`POST /customers`) | Allowed — **opening balances only** (default 0). |
| **Edit customer** (`PUT /customers/{id}`) | **Not allowed** — API ignores balance fields; UI read-only or hidden. |

After create, balances change **only** via:

- Bill finalize (`credit` on purchase, `debit` on sales)
- Bill edit (`apply_balance_on_edit_replace`)
- Payments (`cash`, `bank`, `debit`/`credit` balance modes, set-off on opposite bills)

### API

- `POST /customers` — accept optional `credit_balance`, `debit_balance` (≥ 0).
- `PUT /customers/{id}` — do **not** update `credit_balance` or `debit_balance` from request body.

### UI — Customers page

- **New customer:** show Credit balance and Debit balance fields (optional, default empty/0) with hint: "Opening balance only — cannot change later except via bills and payments."
- **Edit customer:** show balances **read-only** (formatted ₹) or hide inputs; do not send balance fields on save.

### Delete guard (unchanged)

- Cannot delete customer if `credit_balance > 0` or `debit_balance > 0`.

### Tests

- `POST` with opening balances persists values.
- `PUT` with different balances leaves DB values unchanged.

## Spec v5.4 — Payment void (reversal + set-off cascade)

**Problem fixed:** Once recorded, payments could not be undone — wrong amount, mode, or set-off left bills and customer balances permanently wrong.

### Behaviour

- **Void** = soft-delete: set `voided_at` timestamp; payment remains in DB for audit but excluded from `amount_paid` / due calculations.
- **Who can void:** Any authenticated user (same as create payment).
- **Endpoint:** `POST /api/payments/{payment_id}/void`

### Rules

1. **Cannot void set-off child directly** — if `payment_mode == setoff` OR `linked_payment_id IS NOT NULL`, return 400: "Void the primary payment instead; linked set-off payments will be voided automatically."
2. **Void primary balance payment** (`debit` on purchase, `credit` on sales): void all `linked_payments` (set-off rows on opposite bills) in the **same transaction**, then void primary.
3. **Balance reversal** — call reverse only on **primary** payment (mirror of `apply_payment_balance`):
   - Purchase cash/bank: `credit_balance += amount`
   - Purchase debit: `credit_balance += amount`, `debit_balance += amount`
   - Sales cash/bank: `debit_balance += amount`
   - Sales credit: `debit_balance += amount`, `credit_balance += amount`
   - Set-off rows: **no** balance change on void (same as create).
4. **Bills affected:** Recalculate `amount_paid` and `payment_status` via `update_bill_payment_status` on every bill that had a voided payment (primary bill + each opposite bill with voided set-off).
5. **Already voided:** 400 "Payment already voided."
6. **Active payments only:** `_sum_paid(bill)` sums `payment.amount` where `voided_at IS NULL`.

### API response

`PaymentOut` includes optional `voided_at`. List endpoints exclude voided by default OR include with `voided_at` set (prefer: list active only; bill payment history shows voided struck-through if loaded).

### UI

- **Bill detail page:** Payments table (amount, mode, paid_at, voided badge). **Void** button on active non-setoff payments; confirm dialog; for primary with linked set-offs show: "This will also void N set-off payment(s) on opposite bill(s)."
- **Payments list page:** Void column/button for primary payments; hide Void on set-off rows (or disabled with tooltip).
- After void: refresh bill — due / paid / payment status and customer balances on payment page must match.

### Unchanged

- `POST /payments` create flow (v5.2 set-off).
- Customer opening balances (v5.3).
- No inventory effects from void.

### Tests (automated)

See `backend/tests/test_payments_void_v54.py` — scenarios A–D below.

### Manual test checklist

Document in `TEST_PLAN.md` section "Payment void v5.4" (user will run manually).

## Spec v5.5 — Bill adjustment and final payable validation

**Problem fixed:** Adjustment could make `grand_total` negative on bill CREATE. Customer credit/debit was updated with invalid totals. EDIT was partly protected when `grand_total < amount_paid`, but CREATE/finalize had no dedicated guard.

### Formula (unchanged)

- `subtotal = sum(line_total)`
- `discount_amount = subtotal × discount_percent / 100`
- `grand_total = subtotal - discount_amount - adjustment` (adjustment always subtracted; never added; must be >= 0)

### Rules

| Check | CREATE (`POST /api/bills`) | EDIT (`PATCH /api/bills/{id}`) |
|-------|---------------------------|----------------------------------|
| `adjustment >= 0` | Required | Required |
| `grand_total >= 0` | Required before finalize / balance update | Required after recalc |
| `grand_total >= amount_paid` | N/A (new bill) | Required (existing Spec v5 edit guard) |

### API errors (HTTP 400)

- Negative adjustment: `adjustment must be >= 0`
- Negative final payable: `Final payable cannot be negative`
- Edit below paid (unchanged): `Final payable cannot be less than amount already paid`

### Backend

- `finalize_bill` — after `recalc_bill_totals`, reject `grand_total < 0` before `apply_customer_balance_on_submit`
- `validate_edit_bill` — also reject `grand_total < 0`
- Pydantic: `BillFinalizeCreate.adjustment` and `BillEditFinalized.adjustment` validators `>= 0`

### UI — Bill form (create & edit)

- Adjustment input `min="0"`; block submit if adjustment &lt; 0 or live final payable &lt; 0
- Edit: keep existing block when final payable &lt; amount paid
- Show inline error when totals would be invalid

### Tests

`backend/tests/test_bill_adjustment_v55.py` — negative adjustment, excessive adjustment on create/edit, valid create.

### Manual test checklist

See `TEST_PLAN.md` section "Bill adjustment v5.5".

## Bill submit (finalize)

- `subtotal = sum(line_total)` where `line_total = ordered_quantity_kg × rate_per_kg`
- `discount_amount = subtotal × discount_percent / 100`
- `grand_total = subtotal - discount_amount - adjustment` (never add adjustment; adjustment must be >= 0)
- **Spec v5.5:** `adjustment >= 0`; `grand_total >= 0` on CREATE/finalize (see Spec v5.5)
- **Spec v12.7:** `bill_number` from locked `bill_number_counters` (`next_bill_number`); preview via `GET /api/bills/next-number` does not consume counter
- No inventory change on submit
- **Purchase:** `customer.credit_balance += grand_total` (once, same transaction)
- **Sales:** `customer.debit_balance += grand_total` (once, same transaction)
- `amount_paid = 0`, `payment_status = Unpaid`, delivery not delivered

## Bill edit (finalized bills only) — Spec v5 Part F

### Editable fields
- **Lines:** `ordered_bags` (if NOT Loose) OR `ordered_loose_kg` (if Loose); `rate_per_kg`
- **NOT editable:** product, brand, bag type, customer, location, delivered fields, bill date
- **Bottom:** `discount_percent`, `adjustment` (subtracted from subtotal)
- **Live recalc:** line totals, total_amount, discount_amount, grand_total, amount_due

### Submit blockers (HTTP 400)
1. `net_fulfilled_kg > new ordered qty` on any line → blocked (“return first” / below delivered)
2. `new grand_total < amount_paid` → blocked (“Final payable cannot be less than amount already paid”)
3. **Spec v5.5:** `adjustment >= 0`; `new grand_total < 0` → blocked (“Final payable cannot be negative”)

### Customer balance on edit save
Capture `previous_grand_total` before recalc. After totals updated (same transaction):
- **Purchase:** `credit_balance = credit - previous_grand_total + new_grand_total`
- **Sales:** `debit_balance = debit - previous_grand_total + new_grand_total`
Quantize to `Decimal("0.01")`. Do not change the other balance field.

### Status recalc (no inventory change)
- **Line** `line_delivery_status` from `net_fulfilled_kg` vs NEW `ordered_quantity_kg` → Not Delivered | Partial | Delivered
- **Bill** `order_delivery_status` rollup: all Delivered → Delivered; all Not Delivered → Not Delivered; else Partial
- **Payment** `payment_status`: Unpaid if paid=0; Partial if 0&lt;paid&lt;grand_total; Paid if paid≥grand_total
- Payment records unchanged; only status and `amount_due` derived from existing payments + new grand_total

### API
- `PATCH /api/bills/{id}` — body: `discount_percent?`, `adjustment?`, `lines[{ id, ordered_bags?, ordered_loose_kg?, rate_per_kg? }]`
- Returns `BillOut` with updated balances and statuses

### UI
- Edit routes: `/sales-bills/:id/edit`, `/purchase-bills/:id/edit`
- Bills list (v12.4): client-side payment status (segmented) and delivery status (dropdown); AND logic; Clear filters
- Bill detail: payment void (v5.4); fulfillment entry history + void (v12.5)
- No payment entry on edit form

## Payments — Spec v5.2 Cross-bill set-off

> **Void:** see Spec v5.4.

When a customer has offsetting balances from unpaid purchase + sales bills, paying a purchase bill with **Debit balance** (or a sales bill with **Credit balance**) creates linked **set-off** payments on opposite-type bills in the same transaction.

### Balance payment + set-off
- **Purchase + Debit balance** or **Sales + Credit balance** requires `opposite_due_total > 0` (sum of due on finalized opposite-type bills for same customer).
- Amount cap: `min(customer balance, bill due, opposite_due_total)`.
- One transaction:
  1. Create primary payment on the bill being paid.
  2. `apply_payment_balance` on primary only (v5.1 E5 rules).
  3. FIFO allocate to opposite bills; each slice → `Payment(mode=setoff, linked_payment_id=primary.id)`.
  4. `apply_payment_balance` is a no-op for `setoff` mode.
  5. `update_bill_payment_status` on all touched bills.
- Cash/Bank: unchanged (single payment, no linked rows).
- Users cannot POST standalone `setoff` payments.

### API
- `BillOut.opposite_due_total` — for payment UI.
- `GET /api/payments/setoff-preview?bill_id=&amount=&payment_mode=` — FIFO allocation preview.
- `PaymentOut.linked_payment_id`, `linked_payments` on POST response.

### UI (PaymentPage)
- Auto-fill balance modes: `min(balance, due, opposite_due_total)`.
- Hide Debit balance when `opposite_due_total === 0` (purchase); hide Credit balance when `opposite_due_total === 0` (sales).
- Show set-off allocation table when balance mode selected.
- Payment list: mode `setoff` displayed as **Set-off**.

### Manual tests (v5.2)
1. Purchase 10k + sales 10k, debit payment 10k → both Paid, credit=0, debit=0, one debit + one setoff row.
2. FIFO split across two sales bills when paying purchase with debit.
3. Partial primary when opposite due &lt; primary due (e.g. 6k cap).
4. Debit/Credit balance mode blocked when no opposite bills due.
5. Cash payment creates no linked payments.

## Payments — Spec v5.1 Part E

> **Note:** Balance mode amount caps are superseded by **Spec v5.2** (`include opposite_due_total`). See Spec v5.2 Cross-bill set-off for balance mode caps and set-off rules.

One payment per submit. `POST /api/payments`: `bill_id`, `amount`, `payment_mode`, `paid_at`.

### Payment modes (dropdown)
**Purchase bill:**
- Always: Cash, Bank
- **Debit balance** (`payment_mode=debit`) only if `customer.debit_balance > 0`

**Sales bill:**
- Always: Cash, Bank
- **Credit balance** (`payment_mode=credit`) only if `customer.credit_balance > 0`

No other modes in UI.

### Amount field (PaymentPage)
Load bill via `GET /api/bills/{id}` with `customer_credit_balance`, `customer_debit_balance`, `grand_total`, `amount_paid`.

`due = grand_total - amount_paid`

| Mode | Amount | Input |
|------|--------|-------|
| Purchase + Debit balance | `min(debit_balance, due, opposite_due_total)` — see Spec v5.2 | Disabled (read-only) |
| Sales + Credit balance | `min(credit_balance, due, opposite_due_total)` — see Spec v5.2 | Disabled (read-only) |
| Cash / Bank | User entry (empty initially) | Enabled; `0 < amount <= due` |

### Customer balance on payment submit (E5)
**Purchase — Cash/Bank:** `credit_balance -= amount`  
**Purchase — Debit balance:** `credit_balance -= amount` **and** `debit_balance -= amount`

**Sales — Cash/Bank:** `debit_balance -= amount`  
**Sales — Credit balance:** `debit_balance -= amount` **and** `credit_balance -= amount`

### Backend validation
- `amount <= remaining due`; `amount > 0`
- Purchase rejects `mode=credit`; sales rejects `mode=debit`
- Purchase + debit: `debit_balance >= amount`
- Sales + credit: `credit_balance >= amount`
- Updates `amount_paid`, `payment_status` (Unpaid / Partial / Paid)

### Manual tests (Part E)
1. Purchase, debit=0 → Cash, Bank only; manual amount; max=due
2. Purchase, debit=3000, due=5000 → Debit balance → amount=3000 disabled
3. Purchase, debit=8000, due=5000 → Debit balance → amount=5000 disabled
4. Sales, credit=0 → Cash, Bank only
5. Sales, credit=2000, due=5000 → Credit balance → amount=2000 disabled
6. Sales, credit=10000, due=5000 → Credit balance → amount=5000 disabled
7. Cash payment reduces correct balance only
8. Debit/Credit balance payment reduces both balances per E5
9. `amount > due` rejected on cash/bank

## Fulfillment

Deliver/receive/return moves stock only; no customer balance change on fulfillment.

- **Hub:** `/fulfillment` — filters by bill type, deliver/return tabs, per-line actions
- **Sales deliver:** subtract at `bill.location_id`; **sales return (v6.2):** add at chosen `location_id`
- **Purchase receive (v6.1):** `location_id` per deliver event; **purchase return:** `parent_entry_id` required
- **Void (v12.5):** `POST /api/fulfillment/{entry_id}/void` — mistake undo; Return flow unchanged for real returns
- **Bill detail:** per-line fulfillment history with Void on active entries; voided struck-through
- Row locking (v12.3) on all stock mutations; active-only totals exclude `voided_at`

## Manual test checklist (Part H)
1. Purchase 50k submit → credit +50k
2. Edit to 40k → credit net −10k
3. Sales 50k submit → debit +50k; edit to 60k → debit +10k
4. Line with 10 bags delivered: edit to 8 bags → blocked
5. Paid 30k, edit final to 25k → blocked
6. Partial delivery → edit qty up → delivery status Partial/Delivered recalc
7. `amount_paid = grand_total` → Paid after edit if still equal

## v12.21 — Accounts, Cash Book & Multi-Bank

### Why
The bills + bill-payments flow does not track non-bill money movements (rent, salary, EB bill, freight paid separately to a lorry owner, owner capital, withdrawals), the actual cash on hand, or per-bank balances. v12.21 introduces a dedicated **Accounts** module that sits next to Bills and reuses every existing balance-impacting record (bills, payments) without touching the `bills` table.

### Sub-features
- **A. Multi-bank accounts.** New `bank_accounts` master, `payments.bank_account_id` FK with migration backfill to a default `Bank`, bank picker shown wherever `payment_mode='bank'` is chosen.
- **B. Cash Book + Accounts dashboard.** New `expense_categories` master (seeded; system rows locked), new `cash_book_entries` entity (expense / income / transfer), optional `bill_id` link on any entry, accounts dashboard with cash + per-bank balances and customer receivables/payables, per-customer running statement, voidable entries (v12.17), optimistic concurrency on edit/void (v12.13), idempotency on POST/PATCH (v12.15), server timestamps (v12.16), paginated lists (v12.18).

### Data model additions
| Table | Purpose | Notable columns |
|-------|---------|-----------------|
| `bank_accounts` | Bank master | `name` (unique CI), `account_number_last4`, `ifsc`, `opening_balance`, `opening_balance_at`, `is_default` (partial-unique TRUE), `is_active` |
| `expense_categories` | Cash-book categories | `name` (active CI unique), `kind` (`expense|income|transfer`), `is_system` (locked), `is_active` |
| `cash_book_entries` | Non-bill money movements | `entry_type`, `category_id`, `amount` (>0), `description`, `reference_no`, `bill_id` (nullable FK), `source_payment_mode` + `source_bank_account_id`, `dest_payment_mode` + `dest_bank_account_id` (transfer only), `entry_date`, `entry_at`, `voided_at`, `version` |
| `book_settings` | Singleton (id=1) | `cash_opening_balance`, `cash_opening_balance_at`, `updated_at` |
| `payments` | (altered) | `bank_account_id` (nullable FK; required IFF `payment_mode='bank'`) |

`bills` table is intentionally untouched.

### Validation
- `cash_book_entries`: category `kind` must match `entry_type`. Transfers require both source and destination and must not be cash→cash or same-bank→same-bank.
- `bank_accounts`: only one row may have `is_default=TRUE` at any time; default bank cannot be deleted or deactivated. Soft-delete (set `is_active=False`) rejected with **409** if any payment or cash-book entry references the bank.
- `expense_categories`: `is_system=True` rows cannot be edited or deleted. Soft-delete rejected with **409** if any cash-book entry references the category. POST refuses `kind=transfer` (transfer categories are system-managed).
- `payments`: `bank_account_id` is required when `payment_mode='bank'`; forbidden when `payment_mode` is anything else.

### Balance formulas (SQL aggregation)
- **Cash:** `book_settings.cash_opening_balance + Σ sales_cash − Σ purchase_cash + Σ income_cash − Σ expense_cash + Σ transfer_in_cash − Σ transfer_out_cash` (active only).
- **Per-bank:** `bank.opening_balance + Σ sales_bank_to_this − Σ purchase_bank_from_this + Σ income_bank − Σ expense_bank + Σ transfer_in − Σ transfer_out` (filtered by bank id, active only).

### APIs
All new POST/PATCH/DELETE endpoints require `Idempotency-Key` (v12.15). All edit endpoints require `expected_version` (v12.13). All list endpoints return paginated `PageOut` (v12.18).

```
GET    /api/bank-accounts                              # paginated; active=true|false|all
POST   /api/bank-accounts                              # idempotent
PATCH  /api/bank-accounts/{id}                         # idempotent
DELETE /api/bank-accounts/{id}                         # 409 if in use
POST   /api/bank-accounts/{id}/make-default            # idempotent; atomic flip

GET    /api/expense-categories                         # paginated; filter active, kind
POST   /api/expense-categories                         # idempotent; kind in expense|income only
PATCH  /api/expense-categories/{id}                    # idempotent; refuses if is_system
DELETE /api/expense-categories/{id}                    # 409 if is_system or in use

GET    /api/cashbook                                   # paginated; filters: entry_type, category_id, source_payment_mode, source_bank_account_id, bill_id, date_from, date_to, voided, search
GET    /api/cashbook/{id}                              # single entry (for the edit form)
POST   /api/cashbook                                   # idempotent
PATCH  /api/cashbook/{id}                              # idempotent + expected_version
POST   /api/cashbook/{id}/void                         # idempotent + X-Expected-Cash-Book-Version header

GET    /api/accounts/summary                           # cash + per-bank + totals + recent entries
GET    /api/accounts/customers                         # paginated; has_balance=any|positive|zero, search
GET    /api/accounts/customers/{id}/statement          # paginated; date_from/date_to; running balance

GET    /api/book-settings
PATCH  /api/book-settings                              # idempotent — cash_opening_balance only

GET    /api/bills/picker                               # paginated lightweight: id, bill_number, bill_type, customer_name, bill_date, grand_total
GET    /api/bills/{id}/linked-entries                  # paginated cash book entries linked to this bill
GET    /api/bills/{id}/void-precheck                   # can_void, block_reasons[], linked_active_entries_count + amount (v15.9)
POST   /api/bills/{id}/void                              # idempotent + X-Void-Authorization + X-Expected-Bill-Version (v15.9)
```

### UI pages (sidebar group "Accounts")
| Path | Page | Purpose |
|------|------|---------|
| `/accounts` | `AccountsDashboardPage` | `Stat` KPI tiles (3+2 grid: cash / bank / total money, then customer debit / credit); full-width bank table (Bank, A/C ending, IFSC, Opening, Closing); recent entries (Date, Type, Category, Payment, Bill, Amount) — single-line rows |
| `/accounts/cashbook` | `CashBookListPage` | Aligned table (Date, Entry, Amount, Payment, Bill, Status, icon actions); filter grid with Clear filters |
| `/accounts/cashbook/new` | `CashBookEntryFormPage` | Segmented control Expense / Income / Transfer; bill picker; bank dropdown |
| `/accounts/cashbook/:id/edit` | `CashBookEntryFormPage` (editing) | Pre-filled; sends `expected_version` |
| `/accounts/customers` | `CustomerBalancesPage` | Paginated; net credit / debit / net; search name + phones; click → statement; **v17.3.12** cards below `lg`; **v17.3.20** filtered credit/debit totals |
| `/accounts/customers/:id` | `CustomerStatementPage` | Date-ranged chronological events with running balance; **v17.3.12** cards below `lg` |
| `/accounts/bank-accounts` | `BankAccountsMasterPage` | CRUD + make-default; **Opening balance** + **Closing balance** columns (live `balance` from list API) |
| `/accounts/expense-categories` | `ExpenseCategoriesMasterPage` | CRUD; system rows locked with lock icon |
| `/accounts/setup` | `BookSettingsPage` | Cash opening balance + powder destination (company header on Profile — v17.0.5) |

### Cross-feature impact
- **PaymentPage.tsx** — Bank Account dropdown appears only when `payment_mode='bank'`, defaults to the `is_default` bank and is required.
- **PaymentsPage.tsx** — New **Bank** column shows the bank account name for bank-mode payments.
- **BillDetailPage.tsx** — New **Linked Expenses** section in the Overview tab lists all non-voided cash-book entries with `bill_id = this bill`, totals them, and exposes an *Add linked expense* button that pre-fills `/accounts/cashbook/new?bill_id=…&category=Freight%20Charges`.
- **Bill void (v15.9)** — Owner may void a finalized bill only when there are no active payments, no net fulfillment, and no active linked cash-book entries; otherwise **409** with a specific block reason. Void sets `status=voided`, reverses customer balance, and excludes the bill from lists/KPIs/reports. Linked cash-book entries are **not** auto-voided — void or unlink them first.

### Freight workflow (canonical example)
1. Enter purchase bill with **supplier portion only** (e.g. `rate = ₹28/kg`).
2. From the bill detail page click **Add linked expense** → form is pre-filled with `bill_id` and category **Freight Charges**.
3. Pay the lorry driver in cash → submit. Cash balance drops by the freight amount; the bill remains untouched and the expense is traceable from the bill.

### Migration (Alembic `023_spec_v1221_accounts_cashbook.py`)
1. Create `bank_accounts` (+ partial unique on `is_default = TRUE`); seed one row `name='Bank', is_default=TRUE`.
2. Add `payments.bank_account_id` nullable FK + index; backfill `UPDATE payments SET bank_account_id = <seeded Bank> WHERE payment_mode='bank'`.
3. Create `expense_categories` and seed: Rent, Wages, Salary, Loan Repayment, EB Bill, **Freight Charges**, Other Expenses, Self Withdrawal, Capital Increase, **Cash ↔ Bank Transfer** (system).
4. Create `cash_book_entries` with indexes (`entry_date DESC`, `entry_type`, `category_id`, `source_bank_account_id`, partial `bill_id WHERE bill_id IS NOT NULL`, `voided_at`).
5. Create `book_settings` and insert id=1 with zeros.
6. `bills` table untouched. Downgrade reverses cleanly.

---

## Spec v13.2 — Session polish (Jun 2026)

**Scope:** Backend amendments (v12.22) + frontend UX. Preserves all v12.x guards unless noted below.

### A. Void authorization (`VOID_AUTH_PASSWORD`)

Destructive void endpoints, **inventory quantity edit**, and **master DELETE** (v15.3) require header `X-Void-Authorization` with either:
- `VOID_AUTH_PASSWORD` from `.env` (see `.env.example`), or
- the signed-in user's **login password**.

**Backend:** `app/core/void_auth.py` — `verify_void_authorization`  
**Wired on:** payment void, fulfillment void, operations void (bag change / transfer / disposal), cash book void, inventory PUT when quantities change, master DELETE (products / brands / locations / bag types / customers — v15.3)  
**Frontend:** `VoidConfirmDialog.tsx`, `voidAuthHeaders` / `idempotencyVoidAuthHeaders` in `api/client.ts`  
**Tests:** `backend/tests/test_void_auth.py`; void tests pass auth headers via `idempotency_helpers`

### B. Customer `alternate_phone` + search (migration 024)

- Column `customers.alternate_phone` (nullable, indexed for search)
- List/search matches **name**, **phone**, or **alternate_phone** (`customer_search.py`)
- UI: `AddCustomerDialog`, `CustomersPage`, `PartyMasterCrud` — compact icon actions; Combobox phone hints on bill form
- Address column: district + state summary with link to full address (`AddressSummaryLink`, `lib/address.ts`)

### C. Bill create form (v13.2 UI + v12.22 API)

- **Single scrollable page** — Header, Lines, Totals stacked (no pill tabs)
- **Bill date** on create: date picker, default today, `max` = today (past dates allowed; future → 422)
- `BillFinalizeCreate.bill_date` optional; omitted → `business_today()`
- Submit still idempotent via `Idempotency-Key`

### D. Inventory authorized edit (v12.22)

- `GET /api/inventory/{id}/usage` — counts linked sales bills, fulfillment, bag changes, transfers, disposals, processing inputs
- `PUT /api/inventory/{id}` — identity tuple immutable; **qty change** applies when `X-Void-Authorization` valid
- `InventoryPage` — per-row Edit opens modal: warning banner with linked activity, qty fields, password field

### E. Bank closing balance

- `GET /api/bank-accounts` returns `BankAccountBalanceOut` (`balance` = closing per v12.21 formula)
- `BankAccountsMasterPage` — Opening + Closing columns
- `AccountsDashboardPage` — full-width bank table: Bank (name + inline badges) | A/C ending | IFSC | Opening balance | Closing balance

### F. Accounts + Cash book layout polish

- **Dashboard KPI tiles:** `Stat` component (same as main business dashboard); grid **3 + 2** — cash on hand, total bank, total money (row 1); customers owe me, I owe customers (row 2); hints in `footer`; amounts `whitespace-nowrap` (no cramped 5-column row)
- **Dashboard tables:** full-width **stacked** cards (not side-by-side); shared `Table` component, zebra + compact rows
- **Bank table columns:** Bank | A/C ending | IFSC | Opening balance | Closing balance — one value per cell; badges inline with bank name
- **Recent entries columns:** Date | Type (badge) | Category | Payment | Bill | Amount — no stacked icon/category/bill in one cell
- **`Table.tsx`:** numeric columns auto `whitespace-nowrap` + `tabular-nums` (prevents INR amounts wrapping under global `overflow-wrap: anywhere`)
- **Cash book list:** consolidated Entry column (type badge + category + description); fixed column widths; compact icon Edit/Void; two-row filter bar + Clear filters

### G. Other UI

- **PaymentsPage** — reorganized row columns (Bill, Type, Customer+date, Amount, Payment mode+bank, actions)
- **ProcessingJobPage** — activity log grouped into Input / Output / Waste sections with detailed columns
- **API client** — `Content-Type` merge fix for POST bodies with custom headers (e.g. bank account create)

### H. Environment

```env
VOID_AUTH_PASSWORD=admin-void   # .env.example; required for void/edit authorization fallback
```

### Manual tests (add to TEST_PLAN.md)

1. Void payment without password → 403; with admin or login password → success
2. Edit inventory qty without password → 403; with password → success; usage links shown when activity exists
3. Bill create with yesterday's date → OK; tomorrow → 422
4. Bank accounts list shows closing balance matching accounts dashboard per-bank total
5. Customer search finds alternate phone number
6. Accounts dashboard — KPI amounts on one line (3+2 `Stat` grid); bank and recent-entry tables full-width; each row single-line; opening/closing amounts right-aligned without wrap

---

## Spec v14.0 — Job Work + owner-tagged inventory

### A. Business context

- Material arrives for **processing only** (no purchase bill, no rate, no supplier credit on receive).
- Sister traders (e.g. Sri Murugan / Sri Raghavendra) are separate customers with separate job-work stock buckets, same physical location.
- Later: sales bill may charge processing rate and/or sell owned product to the same customer on one bill.
- **Internal** customers (`party_type=internal`): mixed owned + job_work processing input allowed; **external**: API rejects mixed-owner batches.

### B. Inventory (single table — extended)

- Columns: `owner_type` (`owned` | `job_work`), `customer_id` (NULL for owned; required for job_work).
- Unique keys (partial indexes): owned tuple `(product, brand, location, bag_type)`; job_work adds `customer_id`.
- Migration `025_spec_v14_job_work`: existing rows → `owner_type=owned`, `customer_id=NULL`.
- Purchase receive and opening stock → **owned only**. All stock mutations pass owner; JW receive → `job_work` + JW customer.

### C. Job Work Order (JW module — not a bill)

- Tables: `job_work_orders`, `job_work_lines`, `job_work_receipts`, `jw_number_counters`.
- Number format: `JW-000001` (separate counter, same locking pattern as bill numbers).
- One customer per order; lines: product, brand, bag type, ordered qty — **no rate, totals, payment, or customer balance on receive**.
- Receive per line + location (like purchase v6.1); optional return to customer subtracts job_work stock only.
- Void receipt: `X-Void-Authorization` + idempotency; reverses stock only.
- **JW fulfillment is a separate UI module** from JW orders (and from bill fulfillment) so roles can grant warehouse ops without order admin.

**API (orders):** `GET/POST /api/job-work`, `GET /api/job-work/{id}`, `GET /api/job-work/next-number`, `GET /api/job-work/customers/{id}/statement`.

**API (fulfillment — same service, distinct routes):** `GET /api/job-work/fulfillment/orders?tab=receive|return`, `POST /api/job-work/receive`, `POST /api/job-work/return`, `POST /api/job-work/receipts/{id}/void`.

### D. Processing — proportional owner allocation

- Input lines: `owner_type`, `customer_id` (filters job_work stock by customer). No JW order picker on input (**v16.0.18**); optional `job_work_order_id` DB column retained for API/legacy only.
- On batch submit: compute input **kg** share per owner (`_owner_weights_from_inputs`).
- **Single owner** (owned or one job_work customer): all outputs and balance returns go to that owner — no split.
- **Mixed owners** (2+ owner keys; internal customers only): see **Spec v14.4** — bagged output lines use integer **bag** largest-remainder; loose lines, balance returns with loose kg, and waste fields use **kg** largest-remainder (`proportional_split_kg` at 0.001 kg).
- Good output + unclean return → add to owner inventory rows (create if missing).
- Waste → no inventory row; persisted in `processing_waste_allocations` per owner.
- Mass-balance v9.3 and balance_reprocess v9.4 unchanged in spirit (owner-aware stock checks).

### E. Sales bills

- `BillLine`: `stock_source` (`owned` | `job_work`), `line_charge_type` (`product_sale` | `processing_charge`), optional `job_work_order_id`.
- Job work deliver uses bill `customer_id` as stock owner; cannot deliver customer A's job_work on a bill to customer B.
- Fulfillment subtracts correct owner bucket; blocks if insufficient in that bucket.
- **v14.5.1:** Sell/release custody stock without processing — sales bill line `stock_source=job_work`, rate/kg (e.g. handling charge); see **Spec v14.5.1** for `BillFormPage` UX (no Charge type field; product list filtered to that customer's job work stock at bill location).
- **Purchase bill money logic and table structure unchanged.**

### F. Inventory UI

- Group/filter by owner: Owned | Job · customer name badges.
- Filters: owned only / job work only / by customer.
- Summary: physical total vs owned vs in-custody job work.
- **v14.2:** Summary vs Detail view toggle; collapsed location cards; calm detail tables (see Spec v14.2).

### G. `prune_zero_inventory`

- After `subtract_inventory`, if `total_quantity_kg <= 0`, the inventory row is deleted (`operations.prune_zero_inventory`). Used by operations and job-work return paths.

### H. Frontend routes (three fulfillment surfaces)

| Surface | Routes | Actions |
|---------|--------|---------|
| **JW orders** | `/job-work`, `/job-work/new`, `/job-work/:id` | Create/view orders; **activity log** (receive + return events); link to fulfillment |
| **JW fulfillment** | `/job-work/fulfillment` | Receive, return to customer, void receipt (`JobWorkFulfillmentPage`, `JobWorkFulfillmentActionDialog`) |
| **Bill fulfillment** | `/fulfillment` | Sales deliver / purchase receive only (unchanged) |

Sidebar **Job work** group: Job work orders · Job work fulfillment. Inventory group: **Bill fulfillment**.

Also updated: `InventoryPage`, `ProcessingJobPage`, `BillFormPage`, `BillDetailPage`.

### I. Role-based access (future)

Suggested permission keys: `job_work.orders` (planning), `job_work.fulfillment` (receive/return/void), `bills.fulfillment` (existing bill flow). No auth enforcement in v14.0 — routes are separated for clean policy attachment.

### J. Tests

- `backend/tests/test_job_work_v14.py` — JW receive (no balance change), proportional 80/20 split, external mixed batch 400, sales deliver owned vs job_work, migration owned default, void receipt.

### K. Migration chain

| Revision | Spec | Change |
|----------|------|--------|
| 025 | v14.0 | owner inventory, JW tables, bill/processing owner fields, waste allocations |
| 026 | v14.1 | `owner_type` + `customer_id` on bag_changes, product_transfers, stock_disposals |
| 027 | v14.3 | `job_work_receipts.entry_type` (`receive` \| `return`) |
| 028 | v14.6 / v14.6.1 | `processing_jobs.output_allocation_mode` + `single_allocation_owner_*` |

---

## Spec v14.1 — Owner-tagged operations (bag change, transfer, disposal)

### A. Scope

Extend v7 operations so bag change, product transfer, and stock disposal respect the same owner buckets as processing input lines (`owned` | `job_work` + customer).

### B. API / service

- Create bodies inherit `StockOwnerMixin`: `owner_type` (default `owned`), `customer_id` (required when `job_work`).
- `create_bag_change`, `create_product_transfer`, `create_stock_disposal` pass owner into `inventory_row_key`, `subtract_inventory`, `add_inventory`.
- Bag change **TO** lines always use the same owner as FROM (not separate per line).
- Void paths reverse using stored `owner_type` / `customer_id` on the operation record.
- List/detail responses include `owner_type`, `customer_id`, `customer_name`.

### C. Frontend

- **Bag change**, **Product transfer**, **Stock disposal** forms: Stock owner (Owned | Job work) + customer select (required for job work) — shared `StockOwnerFields` component, same pattern as `ProcessingJobPage` input lines.
- `filterStockForOwner` / `stockOwnerFilter` before product/brand/bag dropdowns; `stockRow` and `stockExceedsMessage` use owner filter.

### D. Backward compatibility

- Omitting `owner_type` defaults to `owned`; existing owned operations unchanged.
- Migration `026_spec_v141_operations_owner`: adds columns with `server_default='owned'`.

### E. Tests

- `backend/tests/test_operations_v141.py` — job_work bag change / transfer / disposal; owned API default regression; JW ops do not touch owned stock.
- `backend/tests/test_operations_void_v1217.py` — owned void regression unchanged (default owner).

---

## Spec v14.2 — Inventory readability

### A. Scope

Frontend presentation only on `InventoryPage.tsx`. No backend, schema, or API changes required (uses existing `GET /api/inventory?search=`).

### B. View modes (`localStorage` key `v14.inventory.view`)

| Mode | Default | Behaviour |
|------|---------|-----------|
| **Summary** | yes | Per-location cards; collapsed by default (`v14.inventory.collapsedLocations`); owner rows (Owned + each job-work customer) with total kg; expand owner → compact product lines |
| **Detail** | | One table per location; columns **Owner · Product · Brand · Bag type · …**; Owner and Product **rowspan per product block** (v14.2.1); calmer styling (no location gradient alternation, no product gradient cells, neutral column headers) |

### C. Filters & discovery

- **Stat tiles** (page totals): Owned kg, Job-work custody kg, Locations count, Low-stock line count — click applies filter (owner chip, clear location, low-stock only).
- **Quick chips:** All · My stock (owned) · Job work (+ existing customer dropdown).
- **Search:** product / brand / customer name — API `search` param plus client filter on `customer_name`.

### D. Preserved behaviour

- Owner badges and `CustomerDetailLink` for job work.
- Low-stock amber highlight (total kg &lt; 500).
- Pagination, column filters, add/edit stock modals unchanged.

### E. Tests

- Manual checklist in `TEST_PLAN.md` § v14.2 (8 items) + § v14.2.1 (3 items).

---

## Spec v14.2.1 — Inventory detail Owner · Product grouping (amends v14.2)

### A. Scope

Frontend only — `frontend/src/components/inventory/InventoryStockViews.tsx` (`OwnerProductGroupedTable`). No API or schema changes.

### B. Detail view table layout

| Column order | Grouping |
|--------------|----------|
| **Owner** (1st) | `rowspan` = number of brand/bag lines for **that product only** |
| **Product** (2nd) | Same `rowspan` as Owner on the same block |
| Brand, Bag type, Bags, Loose kg, Total kg, Actions | One row per inventory line |

- Each product under an owner is a **separate block**: Owner and Product cells sit beside only that product’s detail rows (e.g. 3 brand lines → both cells span 3 rows).
- **Not** one Owner cell spanning all products for that owner at the location.
- **Summary** view unchanged: owner shown in collapsible section header; nested table has Product · Brand · Bag type (no Owner column).

### C. Tests

Manual checklist in `TEST_PLAN.md` § v14.2.1.

---

## Spec v14.3 — JW quantity display + activity log

### A. Problem

Gross `received_*` / `returned_*` aggregates on `job_work_lines` are correct for formulas but confusing in the main UI (e.g. Ordered 247 vs Received 484 after re-receive). Returns were not stored as per-event rows — only line aggregates.

### B. UI — simplified line tables (no backend rule change)

**Job Work order detail** (`/job-work/:id`):

- Line table columns: Product, **Ordered**, **In custody**, **Remaining** (when order open). **Remove** standalone Received / Returned columns.
- Optional muted subline under In custody when `returned_bags > 0` or `returned_quantity_kg > 0`: "Returned to customer: …" via `formatJwPrimaryQty`.
- Top stats: **Ordered**, **In custody** (net kg), optional **Remaining** when > 0. **Remove** gross Received stat.
- Tooltip: **Remaining** = ordered − total receive events + total returns (returns reopen receive allowance).

**JW fulfillment** (`/job-work/fulfillment`):

- Receive tab: Product, Ordered, **Remaining** — no Received column.
- Return tab: Product, Ordered, **In custody** — no Returned column.

### C. Backend — persist returns in activity log

Migration `027_spec_v143_jw_activity_type`:

- `job_work_receipts.entry_type` enum: `receive` | `return` (NOT NULL, default `receive`); backfill existing → `receive`.
- Index `(line_id, entry_type, received_at)` for history sort.
- Table name unchanged; API/docs refer to "JW line activity / fulfillment events".

**`return_job_work_to_customer`:** after `subtract_inventory`, INSERT receipt with `entry_type='return'`; recalc `returned_*` from non-void return events (`_recalc_line_returned`, mirrors `_recalc_line_received`).

**`receive_job_work`:** sets `entry_type='receive'` (default).

**`void_job_work_receipt`:** only when `entry_type='receive'` (400 on return). Reverses stock + recalc receive aggregates. Return events immutable in v14.3.

**API serialization:** `_serialize_receipt_summary` includes `entry_type`. Order detail + fulfillment payloads expose unified receipts/activity sorted `received_at` DESC. Line API keeps computed `custody_*`, `remaining_receive_*`, `net_received_*`.

### D. UI — activity log with labels

- Section title: **Activity log** (was "Receipt history").
- Each row: **Received** (success) or **Returned** (warning) badge from `entry_type`; product · qty; location · date/time.
- Void button + Voided badge **only for receive** entries.
- Empty state: "No receive or return activity yet."
- Component: `JwActivityLog.tsx`; types in `frontend/src/api/client.ts`.

### E. Tests

- `backend/tests/test_job_work_v143.py` — receive 247 → return 237 → receive 237; asserts aggregates, 3 activity events, void blocked on return.

### F. Migration chain (addendum)

| Revision | Spec | Change |
|----------|------|--------|
| 027 | v14.3 | `job_work_receipts.entry_type`; return events in activity log |

---

## Spec v14.4 — Mixed processing bag vs kg owner split

### A. Problem

On mixed-owner batches, bagged outputs were split by kg then floored to bags (`_kg_to_bags_loose`), leaving fractional residue as loose kg instead of clean whole-bag allocation (e.g. 113 bags at 76.27% / 23.73% should be **86 owned + 27 job_work**, not 112 bags + scattered loose).

### B. Weight basis (unchanged)

Input owner share = each owner's total input **kg** / all owners' input kg. Not bag count when bag weights differ.

### C. Split rules

| Line type | Mixed-batch method |
|-----------|-------------------|
| Bag type `is_loose` OR `bag_count=0` and `loose_kg>0` | `proportional_split_kg` on total kg (0.001 kg, largest-remainder) |
| Bagged line (`bag_count>0`, not loose) | `proportional_split_bags` on integer `bag_count`; line `loose_kg` split separately via `proportional_split_kg` |
| Waste fields (dust, stone, sack, misc) | kg split per owner → `processing_waste_allocations` (no inventory row) |

**Single owner:** no split — user's `bag_count` / `loose_kg` go directly to that owner.

### D. Implementation

- `services/owner_allocation.py` — `proportional_split_bags(total_bags, weights)` (largest-remainder on 1-bag units; sum equals `total_bags`).
- `services/processing.py` — `_split_processing_line_across_owners` for mixed output/balance lines; `_owner_weights_for_job_allocation` sums input kg across **all job batches** plus pending lines (**v14.4.1**); enum-safe `_owner_key_from_stored_input` (**v14.4.2**).
- **No migration** — logic-only.

### E. Example (tests)

- Input: 90 bags owned + 28 bags job_work (50 kg/bag) → 76.27% / 23.73% kg weights.
- Output 113 bags raj agro → **86 owned + 27 job_work**.
- Balance return 90 kg loose → **68.644 kg owned + 21.356 kg job_work** (0.001 precision, sum = 90).

### F. Tests

- `backend/tests/test_processing_v144_mixed_bag_split.py` — 113-bag example, loose balance, owned-only, waste kg split.
- `backend/tests/test_job_work_v14.py` — `test_mixed_80_20_batch_proportional_split` regression (8 JW + 2 owned → 10 out).

---

## Spec v14.4.1 — Cumulative owner weights for separate input/output batches

### A. Bug

Processing UI submits **input batch** and **output batch** separately. Output batch sends `input_lines: []`. `_apply_batch` previously used `_owner_weights_from_inputs(db, input_lines)` only → empty weights → all output and waste defaulted to **owned**.

### B. Fix

`_owner_weights_for_job_allocation(db, job, pending_input_lines)`:

1. Query all `ProcessingInputLine` rows for the job (via `ProcessingBatch.job_id`) — not only `job.batches` on the in-memory instance (avoids stale session cache after prior commits).
2. Merge pending `input_lines` from the current submit.
3. Use merged weights for mixed split on output, balance return, and waste.
4. Read stored `owner_type` via `_owner_type_value` (**v14.4.2**) so job_work lines are not collapsed into owned.
5. **v14.5:** cumulative weights apply only within allowed input batches; once job is `mixed`, input is locked and ratio is fixed from recorded input totals.

`load_processing_job` uses `populate_existing=True` + `.unique()` so multi-batch jobs reload correctly after separate batch submits.

If output/balance/waste present and `len(owner_weights) == 0` → `ValueError("Cannot allocate output: no input recorded on this job yet")`.

### C. UI

`ProcessingJobPage` activity log — **Owner** column on output and balance-return rows (matches input log).

### D. Tests

- `test_mixed_split_output_only_batch` — input-only batch then output-only batch → 86 owned + 27 JW bags.
- `test_mixed_waste_split_output_only_batch` — waste split per owner after input-only batch.

### E. No migration

Logic-only amendment to v14.4.

---

## Spec v14.4.2 — Fix job_work owner detection on stored input lines

### A. Bug (confirmed)

Input Summary shows correct owned + job_work rows in API, but output Summary and inventory post **100% owned**. Root cause: `_owner_key_from_stored_input` used `line.owner_type == InventoryOwnerType.job_work`, which fails when PostgreSQL/SQLAlchemy loads enum values as strings → job_work kg merged into owned → `len(owner_weights) <= 1` → no proportional split.

### B. Fix (`processing.py`)

- `_owner_type_value(owner_type)` — normalize enum or string to `"owned"` | `"job_work"`.
- `_owner_key_from_stored_input` — compare via `_owner_type_value`; require `customer_id` for job_work.
- `_owner_weights_for_job_allocation` — after merge, if stored lines include **both** owned and job_work but `len(weights) == 1` → `ValueError` (weights collapsed).
- `_apply_batch` — when mixed (`len(owner_weights) >= 2`) and job_work input kg > 0 but no job_work `ProcessingOutputLine` created → `ValueError`.
- Retains **v14.4.1** cumulative job input query (separate input/output batch UI workflow).

### C. Multi-owner (owned + N internal JW customers)

Each `("job_work", customer_id)` is a distinct owner key. Proportional bag/kg split runs across **all** owners (2, 3, or more). External customer in a mixed batch still rejected (v14.0).

### D. Inventory enum safety (`inventory_lock.py`, `fulfillment.py`)

`get_inventory_row_for_update` / `get_or_create_inventory_row_for_update` / `get_inventory_row` compare `Inventory.owner_type == InventoryOwnerType(ot)` — not raw string in WHERE.

### E. API + UI

- `serialize_processing_job` → `owner_allocation_weights`: `[{owner_type, customer_id, customer_name?, input_kg, share_pct}]`.
- `ProcessingJobPage` output tab — banner from cumulative input mix (supports 3+ owners); single-owner note when applicable.
- `ProcessingInputLineIn` — `owner_type=job_work` requires `customer_id`.

### F. Tests

`backend/tests/test_processing_v1442_owner_split.py` — enum coercion, 85+28 two-step workflow, 3-owner bag + waste split, external regression.

### G. No migration

Logic-only. **Restart backend** after deploy. Verify on a **new** processing job (old jobs are not retroactively re-split).

---

## Spec v14.5 — Processing job owner-mode rules (mixed input lock + single-owner exception)

### A. Owner keys (unchanged from v14.0 / v14.4.2)

- `owned` → `("owned", None)`
- Each internal `job_work` customer → `("job_work", customer_id)` (distinct keys)
- External customer in a mixed input batch → reject (v14.0)

### B. Job modes (derived — no new DB columns)

| Mode | Definition |
|------|------------|
| **`single_owner`** | All recorded input lines share exactly one owner key |
| **`mixed`** | Input lines span 2+ owner keys |

### C. How a job becomes `mixed`

Either:

1. **Batch 1** (first batch with input lines) has 2+ owner keys in its `input_lines`, OR
2. **Exception:** Batch 1 is single-owner, **no output recorded yet**, and a **later batch** submits input with a **different** single owner → job becomes `mixed`.

“Output recorded” = any prior batch has output lines, balance-return lines, or any waste kg > 0.

### D. Input rules after mode is known (v14.6.1 amends mixed)

| Job state | More input allowed? |
|-----------|---------------------|
| **`mixed` + proportional** | **No** — input fully closed; only output / balance return / waste |
| **`mixed` + single owner 100%** | **Yes** — only from **chosen allocation owner** (before or after output) |
| **`single_owner`**, no output | Same owner: yes. Different owner: yes **once** (exception) → `mixed` + allocation required on that batch |
| **`single_owner`**, output exists | Only **same owner** as existing input |
| **`single_owner`**, stays single | More input batches with **same owner** anytime (cumulative) |

### E. Mixed input shape

- Only the **first input-bearing batch** may contain multiple owners in one batch.
- Batch 2+ may add a **different single owner** (exception path) but **not** 2+ owners in one batch.

### F. Output allocation (v14.6.1 amends mixed jobs)

- **`mixed` job:** default **proportional** split (v14.4 bags + kg) using cumulative input kg per owner; operator chooses proportional vs **single owner 100%** on the **input batch that creates the mix** (see **Spec v14.6.1**). Once chosen, mode is locked for the job.
- **`single_owner` job:** 100% to that owner (unchanged).
- Retains v14.4.1 cumulative weights + v14.4.2 enum-safe owner detection.

### G. Backend (`processing.py`)

Helpers: `_job_has_any_output`, `_job_input_owner_keys`, `_job_owner_mode`, `_job_input_fully_locked`, `_job_allowed_input_owner_key`, `_batch_will_create_mix`, `_resolve_and_lock_allocation_on_input`, `_first_input_batch_number`, `_validate_input_batch_allowed`.

`_validate_input_batch_allowed` runs in `_apply_batch` **before** inventory mutation when `input_lines` non-empty.

`validate_processing_owner_mix` extended: 2+ owners in one batch when not first input batch → reject.

Validation messages:

- Mixed job, further input: `"Mixed-owner jobs do not allow further input. Create a new processing job for additional material."`
- Single-owner + output + different owner: `"Cannot add a different owner after output has been recorded on this job."`
- 2+ owners when not first input batch: `"Mixed owners are allowed only on the first input batch."`

### H. API + UI

`serialize_processing_job` exposes:

- `owner_mode`: `"single_owner"` | `"mixed"`
- `input_locked`: boolean
- `has_output`: boolean
- `input_rules_hint`: string for banners
- `owner_allocation_weights` (existing)

`ProcessingJobPage`: banners from `input_rules_hint`; disable input tab when `input_locked`; lock owner selector when `single_owner` + `has_output`.

### I. Tests

`backend/tests/test_processing_v145_owner_mode.py` — mixed batch 1 lock, same-owner cumulative input, single-owner exception path, output-before-different-owner reject, second-batch mixed reject, external regression, separate input/output batch regression.

### J. No migration

Logic-only. **Restart backend** after deploy. Test on a **new** processing job.

---

## Spec v14.5.1 — Sales bill job work stock UX + display precision

### A. Problem

Users sell or charge for customer custody stock via sales bills (`stock_source=job_work`, v14.0) without processing. Issues fixed:

1. Selecting **Job work** stock source left the product dropdown empty (stock source reset on product pick; customer_id strict-match failures).
2. **Charge type** dropdown was confusing — billing is always `qty × rate_per_kg`; charge type is metadata only.

### B. Sales bill form (`BillFormPage`)

- **Stock source** per line: `Owned stock` | `Job work (customer custody)`.
- **Removed** Charge type UI. API still receives `line_charge_type`: `job_work` lines → `processing_charge`; `owned` → `product_sale`.
- Product / brand / bag type options from **scoped stock** at bill location via `filterStockForOwner` (`lib/stockAtLocation.ts`) — bill **customer** must match job work `customer_id` on inventory rows.
- Preserve `stock_source` when resetting product/brand/bag fields on a line.
- If job work selected but no custody stock for bill customer at location: show which customer(s) **do** have stock there.
- Changing bill customer clears line rows (confirm) so stock source does not desync.

### C. Direct job work sale workflow (no processing)

1. Customer has job work inventory (JW receive).
2. Sales bill → same **customer** + **location** + line `stock_source=Job work` + rate/kg + qty.
3. Bill fulfillment deliver → subtracts that customer's `job_work` inventory row.

JW order `returned_*` aggregates are **not** updated by sales deliver (use JW fulfillment return if tracking custody on the order).

### D. API (`GET /inventory/stock-at-location`)

Optional query params: `owner_type` (`owned` | `job_work`), `customer_id`. Eager-loads `customer` for `customer_name` on rows.

### E. Display precision (UI)

Qty and % shown with **2 decimal places** (`formatQtyKg`, `displayQty`, processing summaries/inputs). Backend calculation precision unchanged (0.001 kg where applicable).

### F. No migration

Frontend + minor inventory list filter — no schema change.

---

## Spec v14.5.2 — Fulfillment audit log + JW deliver stock fix + inventory UX

### A. Fulfillment audit log

**Problem:** Deliver, receive, and return events were only visible per bill on bill detail. No cross-bill audit trail.

**API:** `GET /api/fulfillment/audit` — paginated `FulfillmentAuditOut` rows (entry fields + `bill_id`, `bill_number`, `bill_type`, `bill_version`, `customer_name`, `product_name`, `brand_name`, `bag_type_name`, `is_loose`, `bill_location_name`, `stock_source` on sales lines).

**Query filters:** `bill_type` (`all` | `purchase` | `sales`), `entry_type` (`all` | `deliver` | `return`), `status` (`all` | `active` | `voided`), optional `bill_number` (partial match).

**Event labels (UI):** sales + `deliver` → **Deliver**; purchase + `deliver` → **Receive**; either + `return` → **Return**.

**UI:** `FulfillmentHistoryPage` at `/histories/fulfillment` (alias `/fulfillment/history` → redirect). Sidebar **History → Bill fulfillment**; **Audit log** button on `/fulfillment`. Columns: date, event, bill, customer, product, location, qty, parent entry ref, vehicle/notes, status, actions (view bill, void active entries with password).

**Tests:** `backend/tests/test_fulfillment_audit.py`.

### B. Job work stock on hand in deliver dialog (bug fix)

`serialize_fulfillment_line` previously looked up **owned** inventory for `stock_bags` / `stock_kg` on sales lines. Job-work bill lines showed **0** stock and blocked deliver incorrectly.

**Fix:** use `_line_stock_owner(line, bill)` when resolving inventory for stock-on-hand display (same as `apply_stock_change`).

### C. Inventory table UX

**Actions header:** widen column; `whitespace-nowrap` on inventory stock table headers (`inventory-stock-table`) so **Actions** does not wrap to multiple lines.

**Zero kg rows:** client-side filter on `InventoryPage` — rows with `total_quantity_kg <= 0` **hidden by default**. **Zero kg rows** chip (with All / My stock / Job work) includes them. **Clear filters** resets chip off.

### D. Shared helpers

`frontend/src/lib/fulfillmentLabels.ts` — `fulfillmentEntryLabel`, `fulfillmentQtyLabel` (used by bill detail + audit log).

### E. No migration

Frontend + audit API + fulfillment serialize fix — no schema change. **Restart backend** after deploy.

---

## Spec v14.6 — Mixed processing output allocation choice (proportional vs single owner)

> **Superseded by v14.6.1** for allocation timing (input batch, not output batch) and conditional input lock. Migration `028` and column names unchanged. Retained here for history.

Builds on **v14.5** (`owner_mode`, input lock) and **v14.4** bag/kg split. Controls **inventory owner attribution only** — operator handles pricing/billing on sales bills manually.

### A. When this applies

| `owner_mode` | Allocation UI | Behavior |
|--------------|---------------|----------|
| **`single_owner`** | Hidden | Always **100%** to that owner (unchanged v14.5) |
| **`mixed`** | **Required on first output batch** | User chooses proportional (default) or single owner 100%; **locked** for all later output batches |

### B. User choice (mixed jobs, first output batch)

**Option A — Use proportion (default)**

- Split outputs using v14.4 / v14.4.2: bagged lines → `proportional_split_bags`; loose output, balance return, waste → `proportional_split_kg`.
- Weights = cumulative input kg per owner from all allowed input batches (v14.5 / v14.4.1).

**Option B — No proportion (single owner 100%)**

- **100%** of every output line, balance return, and waste allocation goes to **one** chosen owner.
- **Default selection:** owner with **highest input kg** (`_default_single_allocation_owner`).
- **User may override** dropdown: Owned or any `job_work` customer present in job input.

### C. Tie-break (highest input kg equal)

1. Higher `input_kg` wins.
2. If tie → **`owned`** wins over `job_work`.
3. If tie between two `job_work` customers → higher `customer_id` (deterministic).

### D. Locking

- On first mixed-job batch with output / balance return / waste: persist `output_allocation_mode` + `single_allocation_owner_*` on the job.
- Subsequent output batches: must use stored mode; reject conflicting body with `"Output allocation mode is locked for this job."`

### E. Database (migration `028_spec_v146_output_allocation.py`)

`processing_jobs` columns:

| Column | Type | Notes |
|--------|------|-------|
| `output_allocation_mode` | enum `proportional` \| `single_owner` | NULL until first mixed output batch saved |
| `single_allocation_owner_type` | `inventory_owner_type_enum` | NULL unless mode = `single_owner` |
| `single_allocation_customer_id` | FK `customers.id` nullable | Required when `job_work`; NULL when `owned` |

CHECK: mode `single_owner` ⇒ valid owner tuple; mode `proportional` ⇒ single-owner columns NULL.

Backfill: existing jobs leave NULL; mixed output submit without mode → `"Choose output allocation: proportional or single owner."`

### F. Backend

- `ProcessingOutputAllocationMode` enum; columns on `ProcessingJob`.
- `ProcessingBatchSubmit`: optional `output_allocation_mode`, `single_allocation_owner_type`, `single_allocation_customer_id` (validators: `job_work` requires `customer_id`; `owned` forbids it).
- `ProcessingJobOut`: `output_allocation_mode`, `single_allocation_owner_type`, `single_allocation_customer_id`, `single_allocation_customer_name`, `output_allocation_locked`, `output_allocation_hint`.
- `processing.py`: `_default_single_allocation_owner`, `_effective_owner_weights_for_output`, `_resolve_and_lock_output_allocation`; output/balance/waste split uses effective weights; input subtraction unchanged.
- Validation: mixed first output without mode; single owner not in job input owners; mode change after lock.

### G. Frontend

`ProcessingJobPage` Output tab when `owner_mode === "mixed"`:

- Locked: read-only badge + `output_allocation_hint`.
- Unlocked: segmented **Use proportion** / **Single owner 100%**; owner dropdown when single; confirm dialog for single-owner submit.
- Summary tab shows `output_allocation_hint`.

### H. Tests

`backend/tests/test_processing_v146_output_allocation.py` — proportional regression, single-owner default/override, lock after first output, waste follows mode, input-then-output workflow, single-owner job unchanged.

Regression: `test_processing_v145_owner_mode.py`, `test_processing_v1442_owner_split.py` (pass `output_allocation_mode: proportional` on mixed output batches).

### I. Billing note (document only)

Single-owner allocation does **not** auto-create sales lines; activity log / job summary show chosen mode for audit.

### J. Deploy

Run `alembic upgrade head`. **Restart backend**. Test on a **new** mixed processing job.

---

## Spec v14.6.1 — Mixed processing allocation on input batch (amends v14.6)

Amends **v14.6**: move mixed-job allocation choice from **first output batch** → **mixed-creating INPUT batch**. Add conditional input lock (more input allowed for 100% owner only). Reuses migration `028` columns — **no new migration**.

### A. Owner keys

- `owned` → `("owned", None)`
- Each internal `job_work` customer → `("job_work", customer_id)` (distinct keys)
- External customer (`party_type=external`) in a mixed input batch → reject: `"Mixed-owner processing is not allowed for external customers"`

### B. Job modes (derived, v14.5)

- **`single_owner`** — all input lines share one owner key
- **`mixed`** — input spans 2+ owner keys

### C. How job becomes mixed

**Path A:** First input batch has **2+ owners** in same batch (e.g. 85 owned + 23 JW).

**Path B:** Batch 1 single-owner, **no output yet**, later batch adds **different single owner** (e.g. Batch 1 owned → Batch 2 JW only).

**Output recorded** = any prior batch has output lines, balance-return lines, or waste kg (dust/stone/sack/misc) > 0.

### D. Mixed input shape (v14.5)

- **2+ owners in one batch** → **first input batch only**
- Later input batches → **one owner per batch** only
- Error: `"Mixed owners are allowed only on the first input batch."`

### E. Single-owner input (v14.5, unchanged)

| Situation | More input? |
|-----------|-------------|
| No output yet, same owner | **Yes** |
| No output yet, different single owner once | **Yes** → becomes **mixed** → allocation required on that batch (§F) |
| Output exists, same owner | **Yes** |
| Output exists, different owner | **No** — `"Cannot add a different owner after output has been recorded on this job."` |

### F. Allocation choice — on INPUT batch that creates mix

| `owner_mode` | When asked |
|--------------|------------|
| **`single_owner`** | **Never** — always 100% to that owner |
| **`mixed`** | **Required on the input batch that creates the mix** — **NOT on output batches** |

**Batch creates mix** when after submit job will have 2+ owner keys (Path A or Path B).

**Option A — Split by input proportion (DEFAULT)**

- Split all outputs, balance returns, waste via v14.4 / v14.4.2 (`proportional_split_bags` / `proportional_split_kg`)
- Weights = cumulative input kg per owner
- **Input after lock: FULLY CLOSED** — `"Mixed-owner jobs do not allow further input. Create a new processing job for additional material."`

**Option B — Single owner 100%**

- **100%** of outputs, balance returns, waste → chosen owner
- **Input after lock: OPEN for chosen owner ONLY** (before or after output)
- Reject other owners: `"Only {owner} may receive more input on this job (100% output allocation)."`
- Default owner = highest input kg (include pending lines); tie → owned over job_work; JW tie → higher `customer_id`

**Lock:** Save `output_allocation_mode` + `single_allocation_owner_*` when mixed-creating input batch commits. **Never change** on same job.

### G. Output batches

- **No allocation UI** on output tab
- Use stored mode via `_effective_owner_weights_for_output`
- Output-only submits: allocation fields **optional** (ignored)
- Reject mode change: `"Output allocation is locked for this job."`

### H. Database

Reuses migration `028` — columns unchanged. NULL `output_allocation_mode` on existing mixed jobs may need re-submit or proportional default on output.

### I. Backend

- `_batch_will_create_mix`, `_resolve_and_lock_allocation_on_input`, `_job_input_fully_locked`, `_job_allowed_input_owner_key`
- `_apply_batch` order: validate input → lock allocation on input → subtract input; then output/waste using stored mode
- `ProcessingJobOut`: `input_locked` (= mixed + proportional), `input_allowed_owner` (mixed + single_owner), `output_allocation_locked`, `output_allocation_hint`, `input_rules_hint`

### J. Frontend

`ProcessingJobPage` **Input tab** when submit will create mix:

- Segmented **Split by input proportion** / **Single owner 100%**; owner dropdown when single
- Confirm: *"All outputs will post to {owner}. You may add more input from {owner} only."*
- Send allocation fields with **input** batch POST only

When job already mixed:

- **Proportional:** disable/hide add-input; banner input closed
- **Single owner 100%:** allow input; lock owner picker to `input_allowed_owner`

Summary tab: `output_allocation_hint` + `input_rules_hint`

### K. Tests

`backend/tests/test_processing_v1461_input_allocation.py` — Path A/B proportional vs single-owner input lock, output-only without allocation fields, mode lock, waste, single-owner job, external reject.

Regression: `test_processing_v146_output_allocation.py`, `test_processing_v145_owner_mode.py`, `test_processing_v1442_owner_split.py` (pass `output_allocation_mode: proportional` on **mixed-creating input** batches).

### L. Billing note (document only)

Manual only — operator prices on sales bills; system sets inventory owner attribution only.

### M. Deploy

**No new migration.** **Restart backend.** Test on **new** mixed jobs.

---

## Spec v14.7 — Consolidated processing powder (waste section → inventory stock)

> **v15.5.1 amends entry UX:** operators pick **brand, storage location, bag type, and qty** on each waste batch (`powder_line`). Book-settings powder destination (below) is **optional** — legacy fallback when API sends `powder_kg` only. Day-to-day UI does **not** require Book settings powder fields.

Powder is a **brand** in master data but behaves differently from gravity/sortex rejection outputs. Rejection outputs (Raj Agro, gravity, sortex, etc.) stay **per job input product** as **output brand lines**. **Powder** is **not** entered as an output brand line — it is entered in the **Waste** tab as a **Powder stock** line (v15.5.1) or legacy **`powder_kg`** scalar.

All powder from processing posts to **saleable inventory** at the **location chosen on the batch** (v15.5.1), or at the consolidated tuple in **book settings** (legacy). Product is the generic **Powder** master (or `book_settings.powder_product_id`). Not tied to the job’s `input_product_id`.

### A. Inventory identity

**v15.5.1 (per batch)** — `ProcessingPowderLineIn` on `POST …/batches`:

| Field | Purpose |
|-------|---------|
| `brand_id` | Powder brand (must be Powder brand in masters) |
| `location_id` | Where this powder is stored |
| `bag_type_id` | Loose or bagged |
| `bag_count` / `loose_kg` | Qty per bag-type rules |

**Legacy (book settings)** — singleton `book_settings` id=1 (optional):

| Field | Purpose |
|-------|---------|
| `powder_product_id` | Generic product master (e.g. product name **Powder**) |
| `powder_brand_id` | Powder brand id |
| `powder_location_id` | Default powder pile location |
| `powder_bag_type_id` | Loose or bagged |

Powder inventory uses **owner split** when job has mixed owners (v14.9 `processing_waste_allocations.powder_kg`).

### B. Processing summary behaviour

| Where | Powder appears? |
|-------|-----------------|
| **Output by brand** | **No** |
| **Waste** total | **Yes** — included in `total_waste_kg` with dust + stone + sack |
| **Powder stock** (v15.5.1) | **Separate** tile + “Powder added to inventory” with storage location |
| **Waste split by owner** | Dust / stone / sack / misc only — **not** powder |
| **Misc** | Reduced — powder is explicit outflow |

Powder is **waste for mass-balance** but **saleable stock** (unlike dust/stone/sack — audit-only).

### C. Database

- Migration `029`: `processing_batches.powder_kg`; `book_settings.powder_*` FKs.
- Migration `037`: `processing_batches.powder_brand_id`, `powder_location_id`, `powder_bag_type_id`, `powder_bag_count`, `powder_loose_kg`.

### D. Backend

- `processing.py`: `powder_line` on batch submit; `_resolve_powder_for_batch`; void uses stored batch location; reject Powder on output lines.
- `ProcessingBatchOut` includes powder line fields + names.

### E. Frontend

- `ProcessingJobPage` Waste tab: **Powder stock** (brand, location, bag type, bags/kg).
- Summary: powder separate from audit waste; shows batch storage locations.
- `BookSettingsPage`: powder destination optional (legacy / default product).

### F. Tests

`test_processing_v147_consolidated_powder.py` (legacy `powder_kg` + book settings).

### G. Deploy

`alembic upgrade head` through `037_processing_powder_line`. Masters: product **Powder**, brand **Powder**. Restart backend.

---

## Spec v15.0 — Role-based access control (RBAC)

### A. Roles

| Role | Slug |
|------|------|
| Owner | `owner` |
| Writer | `writer` |
| Stock manager | `stock_manager` |
| Factory manager | `factory_manager` |

### B. Permission matrix (v1)

| Area | Owner | Writer | Stock mgr | Factory mgr |
|------|:-----:|:------:|:---------:|:-----------:|
| Dashboard / reports | full | view | view | view |
| Masters CRUD | full | — | — | — |
| Book settings | full | — | — | view |
| Sales / purchase bills | full | — | — | — |
| Payments / cash book / bank / expense | full | — | — | — |
| Bill fulfillment | full | write | — | — |
| Job work orders | full | — | — | — |
| Job work fulfillment | full | write | — | — |
| Product transfer | full | write | — | — |
| Inventory view | full | view | view | view |
| Opening stock | full | — | — | — |
| Direct inventory qty edit | full | — | — | — |
| Bag change | full | — | write | — |
| Stock disposal | full | — | write | — |
| Processing | full | — | — | write |
| All voids | full | — | — | — |
| Operation histories | full | fulfillment + transfer | bag + disposal | processing |
| User management | full | — | — | — |

Masters **GET** (dropdown data) allowed for all assigned roles via `masters_read`. Masters pages and mutations are owner-only.

### C. Backend

- Migration `033_spec_v150_rbac`: `users.role` nullable enum; `jaganraj@rajagro.com` → `owner`; other users remain `NULL` until owner assigns.
- `app/core/permissions.py` — `require_permission`, `require_void_user` (owner only), `require_assigned_role`.
- `GET/POST/PATCH /api/users` — owner only; POST idempotent; passwords never returned (**v17.3.6**: no `password_plain` storage or API field).
- All business routers guarded per matrix; void endpoints require **owner role** plus existing `X-Void-Authorization`.
- `DELETE /inventory/{id}` — **disabled (v15.2):** always **403**; use stock disposal or other operations to clear stock.

### D. Frontend

- `AuthUser.role`, `usePermissions()`, `RequireRole` route guard.
- Sidebar filtered by role; **Administration → Users** (owner).
- Users without role see **Pending access** until owner assigns.
- API 403 → toast via `app:forbidden` event.

### E. Tests

`backend/tests/test_rbac_v150.py` — role matrix samples; void owner-only; unassigned blocked.

### F. How to run migration

```powershell
cd "C:\Users\Jagan Raj\Projects\inventory-app"
docker compose up -d
cd backend
.\.venv\Scripts\Activate.ps1
alembic upgrade head
alembic current
```

Expect revision `033_spec_v150_rbac (head)`. Restart backend after migrating.

---

## Spec v15.1 — Signup lockdown (go-live drawback #2)

### A. Goal

Only emails on an allowlist can **sign up** or **log in**. Strangers are blocked. The owner (`jaganraj@rajagro.com`) creates staff from **Administration → Users** (Spec v15.0 RBAC).

### B. Backend

- `ALLOWED_EMAILS` — comma-separated list in `.env` (case-insensitive match after trim + lower).
- `check_email_allowed()` on `POST /api/auth/signup`, `POST /api/auth/login`, and `POST /api/auth/google` — returns **403** `Email not authorized` when allowlist is set and email not listed.
- When `ALLOWED_EMAILS` is **empty**: dev mode — any email may sign up (startup logs **WARNING**).
- `REQUIRE_ALLOWED_EMAILS=true`: refuse backend startup if `ALLOWED_EMAILS` is empty (production guard).

### C. Frontend

- Login page: no public **Sign up** link; footer message: contact owner for access.
- `/signup` redirects to `/register`.
- Owner workflow unchanged: **Users** page to create accounts and assign roles.

### D. Staff onboarding

1. Add staff email to `ALLOWED_EMAILS` in `.env`.
2. Restart backend.
3. Owner: **Administration → Users** — create user + role.
4. Staff signs in with owner-provided credentials (or OTP reset flow).

### E. Tests

`backend/tests/test_signup_lockdown_v151.py` — blocked signup/login for non-allowlisted; allowlisted signup/login; case-insensitive match; startup policy validation.

### F. Config example

```env
ALLOWED_EMAILS=jaganraj@rajagro.com,staff@company.com
REQUIRE_ALLOWED_EMAILS=true
```

No database migration required.

---

## Spec v15.2 — No inventory row hard-delete (go-live drawback #4)

### A. Goal

Nobody — including owner — may hard-delete an inventory row. Stock must only be reduced or removed through proper operations: stock disposal, bag change, fulfillment, processing, job work, transfers, voids, etc.

### B. Backend

- `DELETE /api/inventory/{id}` — returns **403** with message: `Inventory rows cannot be deleted. Use stock disposal or other operations.`
- `Permission.INVENTORY_DELETE` removed from RBAC enum (unused).
- `POST /api/inventory` — opening stock (owner only) unchanged.
- `PUT /api/inventory/{id}` — emergency qty edit with void password (owner only) unchanged.
- `operations.prune_zero_inventory` — unchanged; auto-removes rows when `total_quantity_kg <= 0` after normal operations.

### C. Frontend

- Inventory page has no **Delete row** action (edit qty and add opening stock only).

### D. Tests

`backend/tests/test_inventory_v152_no_delete.py` — DELETE forbidden as owner; opening stock POST works; stock disposal reduces/prunes stock.

No database migration required.

---

## Spec v15.3 — Master delete requires void authorization (go-live drawback #5)

### A. Goal

Deleting masters (products, brands, locations, bag types, customers) is owner-only via RBAC (`masters_manage`) **and** requires void authorization — same `X-Void-Authorization` pattern as voiding payments or editing inventory quantities. Staff roles cannot delete masters (unchanged). Reference guards (v12.2) remain: cannot delete if used on bills, inventory, operations, or non-zero customer balance.

### B. Backend

- `DELETE /api/products/{id}`, `/brands/{id}`, `/locations/{id}`, `/bag-types/{id}`, `/customers/{id}` — `verify_void_authorization` before `master_delete` guards.
- Bank accounts and expense categories: **out of scope** for v15.3 (accounts masters, not product/customer masters).

### C. Frontend

- `MasterCrud`, `PartyMasterCrud`, `BagTypesPage` — delete uses `VoidConfirmDialog`; passes `voidAuthHeaders` on DELETE.

### D. Tests

`backend/tests/test_masters_delete_void_v153.py` — no void header → 403; valid void password + unused row → delete; writer → 403; customer with bills → 400 with void password.

No database migration required.

---

## Spec v15.4 — Logout revokes session immediately (go-live drawback #7)

### A. Goal

When a user clicks **Logout**, their session must stop working immediately — not remain valid until `JWT_EXPIRE_HOURS`. Stateless JWT + cookie clear alone is insufficient for shared PCs.

### B. Backend

- Migration `036_spec_v154_logout_revoke`: table `revoked_tokens` (`jti` unique, `expires_at`, `revoked_at`, optional `user_id`).
- `create_access_token` — adds unique `jti` (uuid4) in JWT payload with `sub` and `exp`.
- `get_current_user` / `decode_access_token` — after valid JWT decode, reject if `jti` is in `revoked_tokens` → **401** Not authenticated.
- `POST /api/auth/logout` — read token from cookie/header, insert revocation row (ignore duplicate `jti`), `clear_auth_cookie`, return `{"ok": true}`.
- `cleanup_expired_revoked_tokens` on revoke — deletes rows where `expires_at < now()`.

### C. Frontend

- No UI change: `AuthContext.logout` already calls `POST /api/auth/logout` and clears user state.

### D. Tests

`backend/tests/test_logout_revoke_v154.py` — login → `/me` OK; logout → same token `/me` 401; login again OK; logout user A does not revoke user B.

### E. How to run migration

```powershell
cd "C:\Users\Jagan Raj\Projects\inventory-app"
docker compose up -d
cd backend
.\.venv\Scripts\Activate.ps1
alembic upgrade head
alembic current
```

Expect revision `038_spec_v155_login_rate_limit (head)`. Restart backend after migrating.

---

## Spec v15.5 — Login rate limit (go-live drawback #8)

Brute-force protection on password login and signup. Works on localhost and production (not HTTPS-dependent).

### A. Policy

| Setting | Env var | Default |
|---------|---------|---------|
| Max failed attempts | `LOGIN_MAX_FAILED_ATTEMPTS` | 5 |
| Lockout duration | `LOGIN_LOCKOUT_MINUTES` | 15 |

After **5** wrong passwords for an email, further `POST /api/auth/login` and `POST /api/auth/signup` return **429** with message like `Too many failed login attempts. Try again in 15 minutes.` Lockout **expires** automatically — no permanent owner lockout.

### B. Database (migration `038`)

Table `login_rate_limits`: `email` (unique, lowercase), `failed_attempts`, `locked_until`, `last_failed_at`, `updated_at`.

### C. Backend

- `services/login_rate_limit.py`: `check_login_allowed`, `record_failed_login`, `record_successful_login`
- `routers/auth.py`: check before password; record failure on **401** invalid credentials only; clear on success
- **403** allowlist (`Email not authorized`) does **not** increment failures
- OTP login unchanged (out of scope)

### D. Frontend

Login/signup show API **429** detail with friendly banner title (“Login temporarily paused”).

### E. Tests

`test_login_rate_limit_v155.py` — 5 wrong → 6th `429`; success clears counter; emails independent; allowlist 403 not counted.

### F. Deploy

`alembic upgrade head` → `038`. Set env vars in `.env` if defaults need tuning. Restart backend.

---

## Spec v15.5.1 — Powder stock line per batch + dashboard party tables

### A. Powder stock line (amends v14.7)

**API** — `ProcessingBatchSubmit`:

```json
{
  "powder_line": {
    "brand_id": 1,
    "location_id": 2,
    "bag_type_id": 3,
    "bag_count": 0,
    "loose_kg": "15.000"
  }
}
```

Mutually exclusive with legacy `powder_kg > 0` on the same body. Server computes `powder_kg` for mass-balance from line qty.

**UI** — Waste tab → **Powder stock**: brand (Powder brands only), storage location, bag type, bags or kg. Dust/stone/sack remain simple kg fields (audit only).

**Summary** — Powder stock tile separate from waste; “Powder added to inventory” shows location from committed batches; owner waste split excludes powder.

**Bugfix** — `ProcessingJobPage` defined `completed` from `job?.status === "completed"` (fixed blank job page crash).

### B. Dashboard Top customers / Sales by location tables

`DashboardPage.tsx` + `styles/index.css` class `dashboard-summary-table`:

- Label column: truncate + `title` tooltip (no multi-line wrap)
- Numeric columns: `white-space: nowrap`, `width: 1%` auto-layout
- Horizontal scroll on narrow cards (`min-w-[26rem]`)
- Tighter padding (`text-sm`)

### C. Migration

`037_processing_powder_line` — powder line columns on `processing_batches`.

### D. Deploy

`alembic upgrade head` → `037`. Restart backend. Refresh frontend.

---

## Spec v15.6 — Strong password policy (go-live drawback #9)

### A. Rules (all **new** passwords)

| Rule | Requirement |
|------|-------------|
| Length | Minimum **8** characters |
| Uppercase | At least one **A–Z** |
| Lowercase | At least one **a–z** |
| Digit | At least one **0–9** |
| Special | At least one non-alphanumeric (e.g. `!@#$%^&*`) |

Example: `RajAgro1!` or `Test@123`.

**Existing accounts:** users with passwords set before v15.6 may still **log in** with their old password until they set a new one (signup, owner create/edit, OTP reset).

### B. Backend

- `app/core/password_policy.py` — `validate_password_strength(password)` raises `ValueError` listing failed rules
- Pydantic validators on `SignupIn`, `UserCreate`, `UserUpdate.password`, `LoginOtpIn.new_password`
- `LoginIn` unchanged (no strength check on login)
- Validation failures return **400** with policy message (custom handler in `main.py`)

### C. Endpoints

| Endpoint | Enforced? |
|----------|-----------|
| `POST /api/auth/signup` | Yes |
| `POST /api/users` | Yes |
| `PATCH /api/users/{id}` | Yes when `password` set |
| `POST /api/auth/otp-login` | Yes when `new_password` set |
| `POST /api/auth/login` | No (existing weak passwords OK) |

### D. Frontend

- `utils/passwordPolicy.ts` — shared hint + optional client check
- Hints on **Users** create/edit, **Signup**, login **OTP new password**

### E. Tests

`test_password_policy_v156.py` — reject weak samples; accept strong; legacy login still works.

### F. Deploy

No migration. Restart backend + refresh frontend.

---

## Spec v15.7 — Destructive dev scripts locked (go-live drawback #12)

Prevent accidental database wipe from CLI scripts on production or misconfigured hosts.

### A. Guarded scripts

| Script | Action |
|--------|--------|
| `backend/scripts/reset_db.py` | `DROP SCHEMA public CASCADE` + `alembic upgrade head` |
| `backend/scripts/clear_transactional_data.py` | Delete all transactional rows; keep masters/users |

Both call `require_destructive_scripts_allowed()` at start of `main()` before any DB work.

**Unguarded (dev-only docs):** `seed_sample_data.py` — creates `DEMO-*` bills; does not wipe schema.

**Not in scope:** `POST /api/seed/bag-types` (drawback #13).

### B. Environment (`.env`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `ALLOW_DESTRUCTIVE_SCRIPTS` | `false` | Master enable — **never `true` on production** |
| `DESTRUCTIVE_SCRIPT_CONFIRM` | empty | Must be `I_UNDERSTAND_DELETE_DATA` |

Additional safety: `DATABASE_URL` hostname must be `localhost`, `127.0.0.1`, or `::1`.

### C. Implementation

- `app/core/destructive_guard.py` — `check_destructive_scripts_allowed`, `require_destructive_scripts_allowed`
- `app/config.py` settings
- Blocked run prints to **stderr** and exits **1**

### D. Tests

`test_destructive_scripts_guard_v157.py` — disabled → blocked; enabled + confirm + localhost → pass; remote host → blocked.

### E. Deploy

No migration. Normal app/API unchanged. Never commit `.env` with `ALLOW_DESTRUCTIVE_SCRIPTS=true`.

---

## Spec v15.8 — Atomic idempotency / anti double-submit (go-live drawback #14)

**Goal:** One Save = one side effect. Double-click or slow-network retry with the same `Idempotency-Key` must not create duplicate payments, fulfillment, bills, job work, operations, etc.

### A. Database (migration `039`)

Table `idempotency_records` adds:

| Column | Notes |
|--------|--------|
| `status` | `in_progress` \| `completed` (existing rows backfilled `completed`) |
| `response_status`, `response_body` | Nullable until `completed` |

Unique `(user_id, idempotency_key)` unchanged.

### B. Backend flow

1. **`claim_idempotency`** — If `completed` + same request hash → return cached response; if `completed` + different hash → **409** `Idempotency-Key was already used with a different request body`; if `in_progress` → **409** `Request already in progress. Please wait.`; else INSERT `in_progress` (commit) — on `IntegrityError` race, re-read and apply same rules.
2. **Business mutation** — Routers use `run_idempotent_mutation` (`app/core/idempotency.py`).
3. **`complete_idempotency`** — Set response + `status=completed` after success.
4. **`fail_idempotency`** — Delete `in_progress` row on business failure so client can retry with same key.

**Routes:** payments, fulfillment, bills, job work, operations/processing, inventory POST/PUT, cash book, users POST, bank accounts, expense categories, book settings (all prior v12.15 idempotency endpoints).

### C. Frontend

- `useSubmitGuard()` — `submitting` / `submitDisabled`; wrap Save handlers.
- High-risk pages: Payment, fulfillment dialogs, bill form, processing batch submit, bag change, product transfer, stock disposal, cash book entry, user create.
- Reuse same idempotency key until success (`idemKeyRef`); button shows **Saving…** while disabled.

### D. Tests

`test_idempotency_atomic_v158.py` — sequential replay; concurrent claim; failure retry; `test_idempotency_v1215.py` still passes.

### E. Deploy

Run `alembic upgrade head` → `039_spec_v158_idempotency_atomic`. Restart backend. Refresh frontend.

---

## Spec v15.9 — Conditional bill void (go-live drawback #19)

**Goal:** Owner may void a finalized sales or purchase bill only when it has zero payments, zero net fulfillment, and zero active linked cash-book entries.

### A. Database (migration `040`)

| Change | Notes |
|--------|--------|
| `BillStatus.voided` | New enum value |
| `bills.voided_at` | Nullable UTC timestamp when voided |

### B. Void eligibility

Void allowed only when **all** are true:

1. Zero active (non-voided) payments on the bill
2. Zero net fulfillment on every line (`net_fulfilled_kg` = 0)
3. Zero active linked cash-book entries (`bill_id = bill`, `voided_at IS NULL`)

Otherwise **409** with a clear message:

| Blocker | Message |
|---------|---------|
| Payments | `Cannot void bill: active payments exist. Void all payments first.` |
| Fulfillment | `Cannot void bill: fulfillment activity exists. Void all fulfillment entries first.` |
| Cash book | `Cannot void bill: active linked cash-book entries exist. Void or unlink them first.` |

### C. API

- **`GET /api/bills/{id}/void-precheck`** — `can_void`, `block_reasons[]`, `linked_active_entries_count`, `linked_active_entries_amount`
- **`POST /api/bills/{id}/void`** — owner (`require_void_user`) + `X-Void-Authorization`; `X-Expected-Bill-Version`; idempotent; sets `status=voided`, `voided_at`; reverses customer debit/credit from bill create; idempotent replay when already voided

`PATCH /api/bills/{id}` returns **400** on voided bills.

### D. Visibility

Voided bills excluded from bill lists, picker, KPIs, reports, and balance rollups (queries filter `status = finalized` only).

### E. Customer statement

`bill_voided` event reverses the original `bill_created` balance impact when `status=voided` and `voided_at` is set.

### F. Frontend

`BillDetailPage`: **Void bill** when `can_void`; `VoidConfirmDialog`; disable Edit, Record payment, and fulfillment/payment void actions when `status=voided`; voided badge on header.

### G. Tests

`test_bill_void_v159.py` — clean void OK; reject with payment / fulfillment / linked cash-book; void auth required (**403** without `X-Void-Authorization`).

### H. Deploy

Run `alembic upgrade head` → `040_spec_v159_bill_void`. Restart backend. Refresh frontend.

---

## Spec v16.0 — Processing job list performance (go-live drawback #22)

**Goal:** `GET /api/operations/processing` must not eager-load or lazy-load batch line trees. List pages (`ProcessingListPage`, `ProcessingHistoryPage`) only need product/brand/dates and lightweight summary (`batch_count`, total output kg). Detail and mutation endpoints keep full `ProcessingJobOut` fidelity.

### A. API

| Endpoint | Response | Notes |
|----------|----------|--------|
| `GET /api/operations/processing` | `ProcessingJobPageOut` of `ProcessingJobListItemOut` | `batches: []`; `summary.batch_count` + `summary.total_output_kg` via SQL aggregate (active batches only, `voided_at IS NULL`) |
| `GET /api/operations/processing/{id}` | `ProcessingJobOut` | Unchanged — full batches, owner mode, allocation hints |

List item fields: `id`, `input_product_id`/`name`, `input_brand_id`/`name`, `status`, `opened_at`, `completed_at`, `batches: []`, `summary`. Owner-mode / allocation hint fields omitted on list (defaults not required).

### B. Backend

- `serialize_processing_job_list_item(job, db)` — lightweight serializer; `fetch_processing_list_summaries(db, job_ids)` batches aggregate queries for the page (avoids N+1).
- `get_processing_jobs` joinedloads **only** `input_product` + `input_brand` (no batch joinedloads).
- `serialize_processing_job(..., include_batches=True)` unchanged for detail/mutations.

### C. Frontend

- `ProcessingJobListItem` + `ProcessingJobListSummary` types; list pages use them.
- `totalOutputKg()` prefers `summary.total_output_kg` when present (list), else sums `output_by_brand` (detail).

### D. Tests

`python -m unittest tests.test_processing_list_v160 tests.test_processing_list_status`

### E. Deploy

No migration. Restart backend. Refresh frontend.

---

## Spec v16.0.1 — Async master search on heavy forms (go-live drawback #23)

**Goal:** Heavy form pages must not bulk-load up to 500 rows per master on mount. Users type to search; server returns ~30 matches per query.

### A. Frontend

| Constant / module | Purpose |
|-------------------|---------|
| `MASTER_SEARCH_LIMIT = 30` | Max results per search query (`api/client.ts`) |
| `lib/masterSearch.ts` | `searchProducts`, `searchBrands`, `searchCustomers`, `searchLocations`, `searchBagTypes`; `fetch*ById` for pre-filled labels |
| `AsyncSearchCombobox` | Debounced (~250ms) Headless UI combobox; **requires 1+ character** before search (minimizes calls on focus) |
| `useBagTypeCache` | Caches bag type metadata (`is_loose`, `weight_per_bag_kg`) after async select |

**Migrated pages/components:** `BillFormPage`, `ProcessingJobPage`, `ProcessingListPage` (open-job modal), `InventoryPage`, `BagChangePage`, `ProductTransferPage`, `StockDisposalPage`, `JobWorkFormPage`, `JobWorkListPage`, `BookSettingsPage`, `FulfillmentActionDialog`, `JobWorkFulfillmentActionDialog`, `StockOwnerFields`.

**Unchanged:** Command Palette (already search-based); Master CRUD table pagination; sales bill stock-at-location cascade (stock-derived selects, not master bulk).

`BULK_FETCH_LIMIT` retained in `api/client.ts` for legacy/export only — form pages no longer use it on mount.

### B. Backend

List endpoints already support `search` + pagination (case-insensitive partial match). Added lightweight GET:

- `GET /api/products/{id}`
- `GET /api/brands/{id}`
- `GET /api/bag-types/{id}`

(`GET /api/customers/{id}` and `GET /api/locations/{id}` already existed.)

### C. Tests

`python -m unittest tests.test_master_search_v1601`

### D. Deploy

No migration. Restart backend. Refresh frontend.

---

## Spec v16.0.2 — Dashboard bundle API (go-live drawback #24)

**Goal:** `DashboardPage` must not fire six parallel report HTTP requests on every load or filter change. One bundle endpoint returns all dashboard datasets; individual report endpoints remain for CSV export, legacy callers, and tests.

### A. API

`GET /api/reports/dashboard-bundle?year=&month=&bill_type=sales|purchase&group_by=product|product_brand`

Returns `DashboardBundleOut`:

| Field | Same as |
|-------|---------|
| `summary` | `GET /api/reports/business-summary` |
| `compare` | `GET /api/reports/business-compare` |
| `daily` | `GET /api/reports/daily-bill-amounts` |
| `by_product` | `GET /api/reports/by-product` |
| `by_customer` | `GET /api/reports/by-customer` (limit 10) |
| `by_location` | `GET /api/reports/by-location` |

`bill_type` and `group_by` affect only `by_product`, `by_customer`, and `by_location`.

### B. Backend

- `get_dashboard_bundle()` in `services/reports.py` — reuses existing report functions; `_business_compare_from_totals()` shares current-month totals with summary (avoids duplicate `_month_bill_totals` for current month).
- Individual `/api/reports/*` routes unchanged.

### C. Frontend

- `reportsApi.dashboardBundle()` in `api/client.ts`
- `DashboardPage` — single bundle call maps to existing state; charts/KPI UI unchanged; CSV export still uses `bills-export`.

### D. Tests

`python -m unittest tests.test_dashboard_bundle_v1602 tests.test_reports_v111`

### E. Deploy

No migration. Restart backend. Refresh frontend.

## Spec v16.0.3 — Idempotency retention cleanup (go-live drawback #25)

**Problem:** Table `idempotency_records` stores anti–double-submit cache rows (one per Save with `Idempotency-Key`). Completed rows were never deleted — table grows forever. `revoked_tokens` already has cleanup (v15.4); idempotency did not.

**Scope:** Technical duplicate-click guard table only — **not** bills, payments, inventory, or other business tables.

**Goal:** Auto-delete old guard rows so the table stays bounded. Safe for live use: frontend generates a **new** idempotency key per form submit (`newIdempotencyKey`), so deleting completed rows older than retention does not affect normal operations. Retries with the same key within the retention window still replay cached responses.

### A. Configuration

| Env var | Default | Purpose |
|---------|---------|---------|
| `IDEMPOTENCY_RETENTION_DAYS` | `90` | Delete `completed` rows with `created_at` older than this |
| `IDEMPOTENCY_STALE_IN_PROGRESS_HOURS` | `24` | Delete stuck `in_progress` rows (crashed mid-save) older than this |

### B. Backend

- `cleanup_idempotency_records(db)` in `app/services/idempotency.py` — SQLAlchemy `delete()` for both predicates; single commit; returns `{"completed_deleted": n, "stale_in_progress_deleted": m}`.
- **Startup:** FastAPI `lifespan` in `app/main.py` runs cleanup once on process start (logs counts at info).
- **Throttled on claim:** `claim_idempotency` calls cleanup at most once per hour per process (module-level timestamp throttle) — best-effort, non-blocking.
- **Optional script:** `backend/scripts/cleanup_idempotency.py` — opens DB session, runs cleanup, prints counts, exits 0. Document for Windows Task Scheduler (weekly) on long-running deployments.

### C. Frontend

No changes. Idempotency behavior for active keys within the retention window is unchanged.

### D. Tests

`python -m unittest tests.test_idempotency_cleanup_v1603 tests.test_idempotency_atomic_v158`

### E. Deploy

No migration (uses existing `idempotency_records.created_at`). Restart backend. Optional: schedule `cleanup_idempotency.py` weekly.

## Spec v16.0.4 — Database connection pool tuning (go-live drawback #26)

**Problem:** `backend/app/database.py` used `create_engine(settings.database_url, pool_pre_ping=True)` only — SQLAlchemy defaults (`pool_size=5`, `max_overflow=10`) with no documented tuning. Under concurrent staff or multiple workers, connections may queue or exhaust Postgres without clear env guidance.

**Goal:** Expose safe, documented pool settings via `.env` with sensible defaults for 1–5 concurrent users on a single backend process. Keep `pool_pre_ping=True`. No change to business logic.

### A. Configuration

| Env var | Default | Purpose |
|---------|---------|---------|
| `DB_POOL_SIZE` | `5` | Persistent connections in the pool |
| `DB_MAX_OVERFLOW` | `10` | Extra connections allowed beyond `pool_size` under load |
| `DB_POOL_TIMEOUT` | `30` | Seconds to wait for a free connection from the pool |
| `DB_POOL_RECYCLE` | `1800` | Seconds before recycling a stale connection (30 min) |

**Multi-worker deploy:** ensure `(DB_POOL_SIZE + DB_MAX_OVERFLOW) × workers` stays below Postgres `max_connections` (default `100` on the Docker image).

### B. Backend

- `app/config.py` — `db_pool_size`, `db_max_overflow`, `db_pool_timeout`, `db_pool_recycle`.
- `create_db_engine(url, settings)` in `app/database.py` — passes pool kwargs to `create_engine`; module-level `engine` unchanged for app use.
- `app/main.py` — startup logs `pool_size`, `max_overflow`, `max_connections` (= sum), `pool_timeout`, `pool_recycle` at info (does **not** log `DATABASE_URL` password).

### C. Frontend

No changes.

### D. Tests

`python -m unittest tests.test_database_pool_v1604`

### E. Deploy

No migration. Restart backend after changing pool env vars.

## Spec v16.0.5 — Central audit log (go-live drawback #27)

**Problem:** No single “who did what” trail across the app. Fulfillment has its own audit log (v14.5.2) but voids, bill void/edit, inventory qty edits, master deletes, operations voids, cash-book voids, and user admin actions were not recorded in one place with user identity.

**Goal:** Append-only `audit_events` table + owner-readable UI. Log sensitive mutations after success. Complement (do not replace) `/histories/fulfillment` — deliver/receive/return stay on fulfillment audit only.

### A. Database (migration `041`)

Table `audit_events`: `user_id` (FK, SET NULL), denormalized `user_email`, `action`, `entity_type`, `entity_id`, `entity_label`, `metadata` JSON, `created_at`. Indexes on `created_at`, `user_id`, `action`, `entity_type`, `(entity_type, entity_id)`.

### B. Backend

- `record_audit_event()` in `app/services/audit_log.py` — never raises; logs warning on failure.
- `Permission.AUDIT_VIEW` — owner role only.
- Wired after successful: void payment/fulfillment/bill; bill edit; inventory qty edit; master delete; void bag change/transfer/disposal/processing batch/cash book/job work order/receipt; user create/update.
- `GET /api/audit/events` — paginated; filters: `user_id`, `action`, `entity_type`, `date_from`, `date_to`, `search` (entity_label ILIKE).
- `GET /api/admin/backup` — owner-only dump download (v17.3.19).

### C. Frontend

- `AuditLogPage` at `/histories/audit` (owner only).
- Sidebar + Command Palette — “Audit log”.
- Human-readable action labels (`payment_voided` → “Payment voided”).

### D. Out of scope (v1)

Login history (#28); logging every bill/payment create; fulfillment deliver/receive create events; immutable/WORM compliance; full before-after field diff.

### E. Tests

`python -m unittest tests.test_audit_log_v1605`

### F. Deploy

`alembic upgrade head` (041). Restart backend. Refresh frontend.

## Spec v16.0.6 — Login history (go-live drawback #28)

**Problem:** No record of sign-in attempts. `users.last_login_at` only stores the latest login time. `login_rate_limits` (v15.5) enforces lockout but is not a readable history. Owner cannot answer “who logged in when?” or “were there failed logins?”

**Goal:** Append-only `login_events` table. Log successful and failed sign-ins. Owner-only paginated UI. Do not log passwords or tokens. Complements v16.0.5 central audit log — login events are separate from business-mutation audit.

### A. Database (migration `042`)

Table `login_events`: normalized `email`, nullable `user_id` (FK, SET NULL), `success`, `failure_reason`, `ip_address`, `user_agent` (max 500 chars), `created_at`. Indexes on `created_at`, `email`, `user_id`, `success`.

### B. Backend

- `record_login_event()` in `app/services/login_history.py` — never raises; logs warning on failure.
- Wired in `auth.py` after auth decision: `POST /login`, `POST /otp-login`, `POST /signup`; failures include `invalid_credentials`, `rate_limited`, `not_allowed`, `invalid_otp`.
- Reuses `Permission.AUDIT_VIEW` (owner only).
- `GET /api/login-history/events` — paginated; filters: `email`, `user_id`, `success` (true/false/all), `date_from`, `date_to`, `search` (email ILIKE).
- `users.last_login_at` behavior unchanged; logout not logged.

### C. Frontend

- `LoginHistoryPage` at `/histories/logins` (owner only).
- Sidebar + Command Palette — “Login history”; cross-link from Audit log page.

### D. Out of scope

Logging every API request; geo-IP; immutable/WORM storage; logout events; storing passwords or JWT.

### E. Tests

`python -m unittest tests.test_login_history_v1606 tests.test_auth_v10`

### F. Deploy

`alembic upgrade head` (042). Restart backend. Refresh frontend.

## Spec v16.0.7 — Disable user (soft ban) (go-live drawback #29)

**Problem:** No way to block a staff account from logging in while keeping the user row for audit/history. Owner could only DELETE user (hard remove) or change password. `users` had no `is_active` flag. Registered users could still log in even if removed from `ALLOWED_EMAILS` (v15.1).

**Goal:** Add `users.is_active` (default true). Inactive users cannot log in; existing sessions rejected on next API call. Owner can Disable/Enable from Users page. Keep DELETE for permanent removal.

### A. Database (migration `043`)

`users.is_active` BOOLEAN NOT NULL DEFAULT true; backfill existing rows true.

### B. Backend

- `get_current_user`: inactive → **401** `"Account disabled. Contact the owner."`
- Login paths (`/login`, `/otp-login`, `/google`): after user found, inactive → **403** before cookie
- `set_user_active()` / `PATCH /api/users/{id}` with `is_active`: cannot disable self; cannot disable last owner; audit `user_disabled` / `user_enabled`
- `create_user`: `is_active=True` default

### C. Frontend

- Users page: Active/Disabled badge; Disable (confirm) / Enable buttons; Delete kept for permanent removal
- Login page: friendly message when account disabled

### D. Behavior notes

- Disable ≠ delete: `audit_events` and `login_events` keep `user_email`; `user_id` FK preserved
- Disabled user: login fails; any existing JWT fails on `get_current_user`
- Re-enable restores login without recreating account
- `ALLOWED_EMAILS` unchanged — disable is the proper off switch for existing accounts

### E. Tests

`python -m unittest tests.test_user_disable_v1607 tests.test_auth_v10`

### F. Deploy

`alembic upgrade head` (043). Restart backend. Refresh frontend.

## Spec v16.0.8 — Scheduled PostgreSQL backup (go-live drawback #30)

**Problem:** No automated database backup. All business data is in Docker Postgres; loss of disk or mistaken wipe has no recovery path.

**Goal:** PowerShell scripts for Windows: daily `pg_dump` to a folder, optional retention cleanup, optional one-click Task Scheduler registration. Document restore procedure. **Not** an in-app UI button — OS-scheduled ops scripts.

### A. Scripts (`scripts/`)

| Script | Purpose |
|--------|---------|
| `backup_db.ps1` | `docker compose exec` → `pg_dump -Fc` → `BACKUP_DIR/inventory-YYYY-MM-DD_HHmm.dump`; retention by `BACKUP_RETENTION_DAYS` (default 30) |
| `register_backup_task.ps1` | Registers `InventoryApp-DailyBackup` daily at `BACKUP_SCHEDULE_TIME` (default 02:00) |
| `restore_db.ps1` | Dev/recovery restore from `.dump` — **destructive**; prompts for `RESTORE` confirmation |
| `backup-common.ps1` | Shared `.env` parsing and Docker checks (internal) |

### B. Configuration (`.env`)

```env
BACKUP_DIR=D:\InventoryBackups
BACKUP_RETENTION_DAYS=30
BACKUP_SCHEDULE_TIME=02:00
```

Reads repo-root `.env` for `POSTGRES_USER`, `POSTGRES_DB` (defaults `inventory`).

### C. Out of scope

In-app Backup button **delivered in v17.3.19**; cloud upload (S3/OneDrive) — user may point `BACKUP_DIR` to a synced folder; Linux cron (Windows-only scripts; README footnote with `pg_dump` one-liner).

### D. Deploy

1. Set `BACKUP_DIR` in `.env`
2. Run `.\scripts\backup_db.ps1` once manually
3. Run `.\scripts\register_backup_task.ps1` **as Administrator**
4. Verify task in Task Scheduler; confirm next-day `.dump` file

No Alembic migration. No backend Python changes.

## Spec v16.0.9 — Bill print & PDF (no GST, no e-invoice)

**Goal:** Owner/writer can **Print** and **Download PDF** from bill detail — clean commercial bill only.

### A. Company header (book settings, migration `044`)

`book_settings`: `company_name`, `company_address_line`, `company_phone` (kept for print compatibility). **v17.0.5:** owner edits company on **Profile** (`companies` table); Book Settings UI no longer edits these fields. Bill print prefers `companies` (falls back to book_settings columns).

### B. Bill document

- Sales vs purchase title; bill number, date; customer name + address + phone (`BillOut` extended)
- Line table: product, brand, bag type, ordered qty, rate/kg, line total
- Totals: subtotal, discount %, discount amount, adjustment, grand total, amount paid, amount due
- No app chrome, tabs, void/edit buttons on print view
- Voided bills: **VOIDED** watermark; print allowed for records

### C. Frontend

- `BillDetailPage`: Print + Download PDF in header (`bills_manage`)
- Routes: `/sales-bills/:id/print`, `/purchase-bills/:id/print` (outside AppShell)
- `@media print` A4 portrait; client-side PDF via `html2pdf.js` → `{bill_number}.pdf`

### D. Out of scope

GST, CGST/SGST, HSN, e-invoice, IRN, QR for GST portal; in-app backup button.

### E. Tests

`python -m unittest tests.test_bill_print_v1609`

### F. Deploy

`alembic upgrade head` (044). Restart backend. Refresh frontend.

## Spec v16.0.10 — Dead code cleanup (go-live drawback #33)

**Goal:** Remove confirmed dead code only — no behavior changes.

### A. Backend removed

| Item | Reason |
|------|--------|
| `app/routers/helpers.py` | Never imported |
| `list_processing_jobs()` in `processing.py` | Superseded by router's own list query (v16.0) |
| `aggregate_owner_weights()` in `owner_allocation.py` | Unreferenced |

### B. Frontend removed

| Item | Reason |
|------|--------|
| `components/Icons.tsx` | App uses `lucide-react` |
| `lib/pageTheme.ts` | Unreferenced |
| `components/ui/Drawer.tsx` | No imports |
| `components/ui/Tooltip.tsx` | No imports (Recharts `Tooltip` on dashboard is separate) |

`components/ui/index.ts` exports cleaned accordingly.

### C. Verify

Grep before each delete; `python -m unittest discover -s tests`; `npm run build`. No migration.

## Spec v16.0.11 — Fix seed_bag_types.py (go-live drawback #34)

**Goal:** `backend/scripts/seed_bag_types.py` runs without `ImportError`; behavior matches `POST /api/seed/bag-types` in `masters.py`.

### A. Problem

Script imported `names_equal` from `app.utils` (does not exist) and crashed on run.

### B. Fix

Align CLI script with API seed route:

- Same `SEEDS`: 50kg, 30kg, 25kg, Loose
- Case-insensitive skip-if-exists: `func.lower(func.trim(BagType.name)) == name.lower()`
- No changes to `POST /api/seed/bag-types` or production data rules

### C. Usage

```powershell
cd backend
python scripts/seed_bag_types.py
```

Or `curl -X POST http://localhost:8000/api/seed/bag-types` / Bag Types page **Seed** button.

### D. Verify

`python -m unittest tests.test_seed_bag_types_v1611`. No migration.

## Spec v16.0.12 — Consolidate duplicate API layer (go-live drawback #35)

**Goal:** One canonical frontend API surface — `frontend/src/api/client.ts`.

### A. Problem

Legacy `frontend/src/api.ts` duplicated fetch logic (paths without `/api` prefix) alongside `api/client.ts` (`api.get/post/...` with `/api/...` paths). Drift risk for master CRUD and inventory pages.

### B. Changes

| Item | Action |
|------|--------|
| `MasterCrud`, `PartyMasterCrud`, `BagTypesPage`, `InventoryPage`, `CustomersPage` | Import from `api/client.ts`; use `api.get/post/put/delete` with `/api/...` paths |
| `formatINR`, `displayQty`, `UnitDisplay` in `api.ts` | Removed; use `formatInr` / `formatQtyKg` from `lib/format.ts` |
| `api.ts` | Re-export shim only: `export * from "./api/client"` |

### C. Verify

`npm run build`. Smoke: products/brands/locations/customers/bag-types CRUD, inventory add/edit, customer balance columns. No backend changes.

## Spec v16.0.13 — Split processing.py monolith (go-live drawback #36)

**Goal:** Reduce maintenance risk by splitting ~2000-line `processing.py` into focused modules with zero behavior change.

### A. Package layout (`backend/app/services/processing/`)

| Module | Responsibility |
|--------|----------------|
| `constants.py` | Message strings, `PROCESSING_OUTPUT_TOLERANCE_KG` |
| `deps.py` | Re-exported ops/fulfillment deps (test patch targets) |
| `batch_helpers.py` | Active batch filters, qty/waste helpers, input source parsing |
| `allocation.py` | Owner weights, allocation mode, hints, proportional splits |
| `powder.py` | Powder destination, validation, inventory allocation |
| `mass_balance.py` | Fresh/outflow totals, balance reprocess validation |
| `batch.py` | `create_job`, `submit_batch`, `complete_job`, `void_processing_batch` |
| `serialization.py` | `load_processing_job`, summaries, API serializers |
| `__init__.py` | Facade — same public imports as before |

`app.services.processing` import path unchanged for routers and tests.

### B. Rules

No migrations. No business rule changes. `submit_batch` / `complete_job` accept omitted `powder_kg` (defaults to `0`) for backward-compatible callers.

### C. Verify

`python -m unittest tests.test_processing_v1461_input_allocation tests.test_processing_v147_consolidated_powder tests.test_processing_void_v148 tests.test_processing_v145_owner_mode tests.test_processing_v1442_owner_split tests.test_processing_list_v160` (and related processing modules).

## Spec v16.0.14 — Pin backend dependencies (go-live drawback #37)

**Problem:** `backend/requirements.txt` used loose `>=` pins — fresh installs could pull newer package versions and behave differently across office PC, cloud server, and sister companies.

**Solution:** Pin from working `backend/.venv`:

| File | Purpose |
|------|---------|
| `backend/requirements.txt` | Direct runtime deps with `==` pins (readable) |
| `backend/requirements.lock` | Full transitive freeze (`pip freeze`, dev tools excluded) |

**Install:** `python -m venv .venv` → activate → `pip install -r requirements.txt` (optionally `pip install -r requirements.lock` for exact transitive match) → `pip check`.

**Upgrade policy:** Do not run bare `pip install -U` on production; bump pins deliberately, run backend tests, commit. Optional periodic manual `pip-audit` (documented in README; no CI required for this spec).

**Files changed:** `backend/requirements.txt`, `backend/requirements.lock`, `README.md`.

**Explicit:** No API, schema, migrations, or business logic changes. Frontend `package.json` out of scope.

## Spec v17.3.19 — In-app database backup download

**Problem:** Scheduled Windows `pg_dump` scripts (v16.0.8) write to a server folder. The owner needs a copy **on the device they are using** (browser Downloads, desktop app, iPad Files). Production data is Lightsail Postgres — not a local SQLite file.

**Solution:**
- Owner-only `GET /api/admin/backup` (also requires `users_manage`). Authenticated session cookie.
- Backend (from repo root, same Compose service as production Postgres): `docker compose exec -T db pg_dump -U <user> -Fc -f /tmp/<unique>.dump <db>`, then `docker compose cp db:/tmp/<unique>.dump` to a host temp file, then `rm` the container file. Do **not** use `pg_dump -Fc -f -` (0-byte dumps on Lightsail). Timeout `BACKUP_TIMEOUT_SECONDS` (default 300). **503** if dump/copy fails, times out, is empty, or Docker/`pg_dump` is missing.
- Response: `application/octet-stream` with `Content-Disposition: attachment; filename="graintrack-YYYY-MM-DD_HHmm.dump"` (business timezone).
- Profile page (owner): **Download backup** + note that it saves all company data as a file on this device. Busy state; browser saves the blob.
- Audit `backup_downloaded` (filename only). Existing hashed user passwords in the dump are unchanged; no new password format.
- **No restore endpoint.** Restore remains ops (`scripts/restore_db.ps1` / `pg_restore`).

**Ops (Lightsail):** Postgres must be the Compose service `db` (override `POSTGRES_COMPOSE_SERVICE`). `pg_dump` is the image binary (`postgres:16-alpine`). The API process user must be able to run `docker compose exec` and `docker compose cp` against that project. No Alembic migration.

**Unchanged:** Daily scheduled backups (v16.0.8); no in-app restore.

## Spec v17.3.39 — Bills list always loads the current page

**Goal:** The sales and purchase bills lists show the server’s current amount and status every time they open, and still put you back on the same page and row after you look at a bill. A newly created bill shows at the top of page 1.

### What changed
- Opening the list, refreshing the browser, closing the bill dialog, or going Back from the full bill page always fetches that page from the API. A saved copy of the rows is not the list you see, and it does not skip the fetch.
- `sessionStorage` (`v17.billsList.place.sales` / `.purchase`) still remembers offset, filters, scroll, and the bill you opened. Those are applied after the fetch, so a view does not jump to the top.
- A saved place with no rows does not block the fetch and does not leave the list blank (v17.3.38). An empty write still cannot replace a snapshot that already has rows unless the API confirmed there are zero bills.
- **Create** only: return to that bill type’s list on page 1 at the top and refetch. Do not open the new bill. The new bill is the first row.
- **Edit, pay, or void** from the bill: refetch the same page and stay near that row, with the new amount and status.

### What did not change
- Bill totals, stock movement, and how payments are recorded.
- No Alembic migration.

## Spec v17.3.38 — Bills list place does not restore a blank page

**Goal:** Opening the sales or purchase bills list must not come back empty just because a place snapshot was saved before the rows arrived. Keeping your place on view, and refreshing in place after edit, pay, or void, stay as in v17.3.37.

### What changed
- `BillsListPage` was writing `sessionStorage` on every state change, including the first render while `rows` was still `[]`. That empty write replaced a good page. The next visit treated it as a view restore, skipped the API, and showed no bills.
- A saved place is used only when it has rows, or a real page offset, and it is not that stale empty write. An unloaded `rows: []` at offset 0 is ignored.
- If the saved place has no rows, the list always fetches from the API. Page, filters, and scroll are still restored when the saved place has them.
- An empty snapshot is not written over a snapshot that already has rows unless this fetch confirmed an empty result (`loaded`). A real zero-bill result is saved.
- The place is written when a fetch finishes, when you open a bill, and when you leave the list — not on the empty render that used to run in between.

### What did not change
- View only (dialog close, or full page then Back): do not reload, and do not jump to the top. Same page, filters, and scroll.
- Edit, pay, or void: refresh amount and status, stay on the same page, and stay near the same row.
- Bill totals, stock movement, and how payments are recorded.

## Spec v17.3.37 — Bills list place, desktop saved login, break-even worksheet

**Goal:** (1) Opening a bill to look at it does not lose your place in the sales or purchase list. (2) The Inventory NSIS app keeps its own saved login. Website login in Chrome, Edge, or Safari is unchanged. (3) A saved processing break-even can be opened again, reviewed, edited, and saved. Bill math, stock, payments rules, batches, mass balance, and void rules stay as they are.

### Bills list keeps your place
- Sales and purchase bills (`BillsListPage`, `BillDetailDialog`, full bill page).
- **View only** (dialog close, or full page then Back): do not reload. Same page, filters, and scroll position. The last list page is kept in `sessionStorage` (`v17.billsList.place.sales` / `.purchase`).
- **Edit, pay, or void** (including voiding a payment or fulfillment line on the bill): refresh the list so amount and status update, but do not reset to page 1 or the top. Scroll back to the same row when it is still on that page.
- No change to bill totals, stock movement, or how payments are recorded.

### Break-even worksheet
- On a processing job snapshot, **Break-even / kg** is a button when a number or a worksheet is saved. Clicking it opens the same Break even dialog.
- The dialog opens **read-only**, filled with the saved Input lines (type, kg, price, amount), Salable rejection lines, and Salable output lines, plus the calculated ₹/kg.
- Type dropdown offers snapshot types that have kg: fresh input, finished output by brand, powder, waste, misc, and **one** balance type — **Remaining unclean balance** = max(0, total balance return kg − total balance reprocess kg). Example: 100 kg returned and 80 kg reused shows **20 kg**. Balance return, balance reprocess, and other balance totals are not separate types.
- **Edit** unlocks the fields. **Save to snapshot** posts the lines. The server recalculates `(sum of Input amounts − sum of Salable rejection amounts) / (sum of Salable output kg)` and stores both `break_even_per_kg` and `break_even_worksheet` (JSON). Empty rejection = ₹0. Zero salable kg saves the lines and a null ₹/kg (shown as “—”).
- Column `processing_jobs.break_even_worksheet` — Alembic **065** (`065_spec_v17337_break_even_ws`), revises **064**.
- Jobs that already have `break_even_per_kg` but no worksheet: the dialog shows that number and says the old lines were not saved. **Edit** lets the user enter them.
- No stock, batch, mass-balance, or void changes.

### Desktop saved login
The Inventory NSIS app keeps its own saved login. Website login in Chrome, Edge, or Safari is unchanged. No auth-rule change for the server. No Lightsail deploy for the desktop change.

### What changed
- Desktop shell (`desktop-shell/`) only. Electron `contextIsolation` with a preload script. `nodeIntegration` is off.
- After a successful password sign-in (the page leaves `/login`), the .exe asks once: **Save login** / **Not now**.
- Save encrypts `{ email, password }` with `safeStorage` (Windows DPAPI) to `saved-login.bin` under Electron `userData`. A declined choice stores only a SHA-256 fingerprint in `saved-login-prefs.json` (not the password) so the same login is not asked again.
- On the next launch, when `/login` is showing and the email and password fields are empty, the shell fills those existing fields.
- **Forget saved login** (button on the login page in the .exe) deletes the encrypted file and clears the fields.
- Saved credentials are returned only to the app origin on `/login`. They are not written to the repo, console, or the website.

### Rebuild
`cd desktop-shell && npm run dist`, then reinstall the NSIS .exe. No Lightsail deploy.

### What did not change
- Website login page in a browser, auth API, cookies, and idle logout.
- Break-even formula, stock, batches, mass balance, and void rules.
- Browser password managers.

## Spec v17.3.36 — Cash book, open-job, dashboard, break-even colours, reinstate/history, delivery billed date, fulfillment audit log

**Goal:** UI/display polish after v17.3.35. No Alembic, stock movements, bill totals, FIFO, cash-book void/filter/totals, reinstate rules, or break-even formula/persistence changes. Line detail may include `bill_date` for display only.

### What changed
1. **Cash book list — note truncate / expand.** Desktop table and mobile cards show the description on **one line**, truncated with an ellipsis (e.g. `jagan 500,saran 800,sangeetha 8000` → `jagan 500,sara…`). There is **no** separate “View note” label, button, or modal. Clicking the truncated note / `…` expands the full text **in place** on that row; clicking again collapses back to the truncated form. Long reference numbers truncate/expand the same way. Entry column stays narrow so Amount sits beside Entry with no large empty gap; Date and Void stay on one horizontal row on desktop.
2. **Open processing job dialog — footer.** Cancel and Open job sit side by side on one horizontal row (hint text left / buttons right-aligned compact). Buttons are not full-width stacked except on extremely narrow wrap. Form fields (product, brand), validation, and submit behavior unchanged.
3. **Dashboard collapse chevron — vertical middle.** In `DashboardCollapsible`, the left minimize/maximize chevron is vertically centered in the section header row (aligned with the title block and the Expand/Minimize control), not top-left of the title. Titles/subtitles stay **left-aligned**. Expand/collapse behavior and `localStorage` key `v17.dashboard.collapsedSections` unchanged (default expanded).
4. **Break even calculator — used / unused colours.** Filled lines that count in the formula use a green “used” tint; empty Add-line stubs use an amber “unused” tint (legend in the dialog). Each snapshot type may be selected on only one filled line across Input / Rejection / Output; options already used elsewhere are disabled (“already used”) to avoid double entry. Formula and Save to snapshot behavior unchanged.
5. **Reinstate + Processing history layout.** On a completed job page, **Reinstate** is a pill control vertically aligned with the Back control (same action row, matching height). On Processing history, Output kg stays on one line (`whitespace-nowrap`); the Actions column is reserved (fixed table layout) so **Reinstate** and **View** do not overlap Output kg; desktop scrolls horizontally when needed. Reinstate password / stock rules unchanged (v17.3.33).
6. **Delivery / return dialog — billed date.** Fulfillment action dialog (and context card) show **Billed {date}** next to the bill number. `GET /api/fulfillment/lines/{id}` includes `bill_date` (ISO date) for display only — no deliver/return/stock behavior change.
7. **Fulfillment audit log layout.** Event badges stay on one line (`whitespace-nowrap`). The **Status** column (Active / Voided) is **removed** from the desktop table. Voided rows remain visually muted / struck quantity; the Status **filter** (active / voided / all) remains. Mobile may still show a Voided pill when the entry is voided.
8. **Processing job snapshot header.** Removed the green **Powder** status badge that appeared when active batches had powder kg. Powder quantity remains in the snapshot body as **Powder stock**. **Over allowance** still shows in the header when relevant.

### Files
- `frontend/src/components/ui/NoteViewButton.tsx` (`ExpandableLine` / `NoteMetaRow` truncate-expand)
- `frontend/src/pages/accounts/CashBookListPage.tsx`
- `frontend/src/pages/ProcessingListPage.tsx` (Open processing job Modal footer)
- `frontend/src/components/dashboard/DashboardCollapsible.tsx` (chevron vertical center)
- `frontend/src/components/processing/ProcessingBreakEvenDialog.tsx` (used/unused colours + type once)
- `frontend/src/pages/ProcessingJobPage.tsx` (Reinstate header alignment; Powder badge removal)
- `frontend/src/pages/operations/ProcessingHistoryPage.tsx` (Output kg / Actions layout)
- `backend/app/services/fulfillment.py` (`bill_date` on line detail serialize)
- `frontend/src/components/FulfillmentActionDialog.tsx` / `FulfillmentActionPanels.tsx` (billed date)
- `frontend/src/pages/FulfillmentHistoryPage.tsx` (audit log; no Status column)
- `frontend/src/components/ui/StatusPill.tsx` (VoidPill nowrap)

### What did not change
- Cash book APIs, void, filters, amount totals.
- Open-job create API, product/brand validation, Active/Inactive behavior.
- Dashboard collapse prefs / localStorage key / default expanded.
- Break-even formula, `break_even_per_kg` persist, reinstate authorization/stock rules.
- Fulfillment create/void stock rules; audit log filters still work.
- Year-wise FY comparison, FY kg report, remaining unclean balance, money cards, profit math.

## Spec v17.3.35 — Break-even UX, dashboard collapse, year-wise FY comparison

**Goal:** Three improvements on top of v17.3.34. Stock math, bill totals, FIFO, mass-balance allowance, void rules, and this-month / single-FY month tables stay as they are.

### What changed

#### 1) Processing Break even UX + persist ₹/kg
- **Add line** sits at the **bottom** of Input, Salable rejection, and Salable output (same pattern as bill lines).
- Dialog uses a larger Modal (`full` width) so the three sections are comfortable.
- **Save to snapshot** posts `POST /api/operations/processing/{id}/break-even` with `{ break_even_per_kg }` (null when output kg is 0).
- Column `processing_jobs.break_even_per_kg` (Numeric 14,4, nullable) — Alembic **064** (`064_spec_v17335_break_even`).
- Job snapshot shows **Break-even / kg** from that saved value. It changes only when the user opens Break even and saves again. Refresh keeps the last value.
- Formula unchanged: `(Input amounts − Rejection amounts) / Salable output kg`; empty rejection = ₹0; zero output kg → “—” / null saved.

#### 2) Dashboard collapsible sections
- Major blocks can minimize/maximize: this month, Money now, FY money report, FY kg report, year-wise comparison, product breakdown, job work, top parties/locations.
- Collapsed IDs stored in `localStorage` key `v17.dashboard.collapsedSections`. First visit: all expanded.

#### 3) Year-wise FY comparison
- `dashboard-bundle` includes `fiscal_year_compare` (current FY + previous 2 years, newest first).
- Each row: sales ₹, sales kg, purchase ₹, purchase kg, gross profit, net profit (same bases as FY cards / ordered kg; gross excl. Self Withdrawal; net includes Self Withdrawal — v17.3.5).
- Table first; Graph view bar / line / pie (pie picks a metric: sales / purchase / gross / net).
- Month selector and single-FY month-wise money/kg tables unchanged.

### What did not change
- Stock movements, batches, mass-balance allowance, void rules.
- Month money cards and profit formulas.
- Break-even remains a calculator of costs entered by the user — it does not write inventory or bills beyond the single `break_even_per_kg` field.

## Spec v17.3.34 — FY kg report, remaining unclean balance, break-even calculator

**Goal:** Three improvements. Money cards / profit math, stock movements, mass-balance allowance, void rules, bill totals, and FIFO are unchanged. No Alembic.

### 1) Dashboard FY kg report + graphs
- On the business dashboard, after the existing FY money year report, show a **kg report** for the current financial year (1 Apr–31 Mar of the selected month’s FY).
- Month-wise table: **Sales kg** and **Purchase kg** per FY month, plus **FY total**.
- Basis: ordered kg on finalized non-void bills, company-scoped — the same basis as the month sales/purchase qty cards (`qty_ordered_kg` from bill lines).
- Fiscal year month rows in `get_fiscal_year_summary` / `FiscalYearMonthRow` include `sales_qty_ordered_kg` and `purchase_qty_ordered_kg`.
- Table first. A **Graph view** control switches chart type for the same data: **bar**, **line** (month-wise sales vs purchase kg), and **pie** (FY total sales kg vs purchase kg).
- Existing money cards, Self Withdrawal split, and gross/net profit formulas are unchanged.

### 2) Processing snapshot — remaining unclean balance
- Job snapshot metric label: **Remaining unclean balance**.
- Formula: `remaining = max(0, total balance return kg − total balance_reprocess kg)`.
- Examples: return 100 and reprocess 100 → **0 kg**; return 100 and reprocess 80 → **20 kg**.
- Uses the same numbers already in the job summary (`total_balance_return_kg`, `total_balance_reprocess_kg` / `job_available_reprocess_kg`). Hover can still show recent return entries and the formula.
- What did not change: stock movements, mass-balance allowance (300 kg), void rules, complete flow.

### 3) Processing Break even calculator
- Snapshot control **Break even** opens a modal for that job (calculator only — results are not written to stock, bills, or the database).
- Types in the dropdowns come from types present on this job’s snapshot (fresh input, balance return/reprocess/remaining when > 0, each output brand, powder, waste, misc when present). Selecting a type prefills its snapshot kg (editable).
- **Section A — Input** (multi-line + Add line): type · total kg · price · amount = kg × price.
- **Section B — Salable rejection output** (same 4 columns). If the user adds no filled lines, rejection total = ₹0.
- **Section C — Salable output** (multi-line + Add line): type · total kg only.
- Break-even cost per kg of salable output:
  - `(sum of Input amounts − sum of Salable rejection amounts) / (sum of Salable output kg)`
- Empty unused Add-line rows do not count.
- Salable output kg = 0 → show **—** / clear message; never divide by zero.
- Empty rejection section → break-even = Input total / Salable output kg.

## Spec v17.3.33 — Open-job label, inventory products, reinstate, delivery header

**Goal:** Four changes. Stock math, bill totals, FIFO, and the existing void-batch reopen path are unchanged.

### What changed
1. **Active / inactive open jobs.** Processing list shows open jobs in two sections, one under the other: Active open jobs, then Inactive open jobs. Each open-job row has a button that moves that job to the other section. `processing_jobs.is_open_inactive` (Alembic `063`, default false) is saved so a refresh keeps the label. Existing and new open jobs start Active. Completed jobs stay on the completed list.
2. **Inventory Products view.** Next to Summary and Detail. One button per product that has stock (product name). Clicking a product shows only that product’s rows. Column order: **Owner**, brand, bag type, bags, kg, location. Switching products replaces the list. Summary and Detail stay as they are.
3. **Reinstate.** On a completed processing job (job page and processing history). Asks for the same void password used elsewhere. Wrong password: no change. Correct password: status returns to open, `completed_at` is cleared, and the job shows under Active open jobs. No batch is voided. Stock, output, waste, and balance return are not reversed. If another open job already exists for the same product and brand, reinstate is blocked with a clear message.
4. **Delivery/return dialog header.** Customer name in bold, then the location, with the bill number still in the header and not repeated in the body.

### What did not change
- Active/inactive is not complete and not void. It does not change stock.
- Reinstate does not reverse stock, output, waste, or balance return, and does not void batches.
- Voiding a batch on a completed job still reopens that job the same way as before.
- Stock math, bill totals, and FIFO are unchanged.

## Spec v17.3.32 — Fulfillment layout + list loading line (UI only)

**Goal:** Clearer fulfillment reading and a short loading line while lists and the delivery/return dialog wait on data. No API, calculation, stock, or save changes. No Alembic.

### Loading line
- Shared `frontend/src/components/ui/LoadingLine.tsx`. Phrases rotate: “Data incoming”, “Weighing the books”, “Pulling the ledger”.
- Used while list data is loading (shared tables, fulfillment, bills, payments, masters, inventory, processing, job work, notes, histories) and inside the delivery/return dialog.
- Does not replace a button spinner that already shows while saving.

### Fulfillment list (`FulfillmentPage.tsx`)
- Each line, desktop table and phone cards: **Product · Brand · Bag type** on one row.
- Ordered, fulfilled/received, remaining, status, and actions stay as they were.
- Bill header: **Billed from {location}** is bold and larger than the customer name, placed directly above the customer name. The two lines share a left edge (pin sits beside the pair).

### Delivery / return dialog
- `FulfillmentActionDialog.tsx` and `FulfillmentContextCard` in `FulfillmentActionPanels.tsx`.
- In this release, location name sat above **Product · Brand · Bag type** in the body. For a sales delivery this is the billed-from location. v17.3.33 moves that location into the header, under the bold customer name.
- Bill number stays in the dialog header and is not repeated in the body. From v17.3.33 the header order is customer name (bold), then location, with the bill number still in the header.
- Quantity form, date, and save button stay on the side.

## Spec v17.3.31 — Idle logout across close/lock + processing allowance 300 kg

**Goal:** Two behavior fixes only. No schema, API, or unrelated UI changes.

### 1) Idle logout survives close and phone lock
- v17.3.5 tracked activity only in memory, so a reload reset the 10-minute clock while the JWT cookie lasted 24 hours.
- Persist last user activity in `localStorage` key `idle:lastActivity` on `mousemove`, `mousedown`, `keydown`, `click`, `touchstart`, and `scroll`.
- On app load, if the user is signed in and now − last activity is more than **10 minutes**, call `POST /api/auth/logout` and go to `/login` immediately.
- The existing 10-minute interval check stays while the tab is open. Hidden time still counts; becoming hidden does not reset the clock and is not itself activity.
- Background API polling is not user activity.
- Login, OTP login, and company register stamp activity so a new sign-in is not logged out immediately.
- Files: `frontend/src/hooks/useIdleLogout.ts`, `frontend/src/context/AuthContext.tsx`.

### 2) Processing allowance 100 kg → 300 kg
- `PROCESSING_OUTPUT_TOLERANCE_KG = 300` in `backend/app/services/processing/constants.py` and `frontend/src/lib/processingSummary.ts`.
- Submit may allow total outflow up to mass-balance input (fresh + reprocess) + **300 kg**.
- Output percentage stays **outflow ÷ input × 100**. The 300 kg allowance is not part of that ratio. Example: input 25000 kg and total output 25000 kg → **100%**.
- UI copy on the processing list and the job mass-balance panel says 300 kg.
- Tests: `backend/tests/test_processing_v93.py` (2000 kg input: 2290 kg outflow passes, 2310 kg fails).

**Unchanged:** Bill money math, inventory timing, JWT lifetime, and the 10-minute idle limit itself. No Alembic.

## Spec v17.3.30 — Public marketing homepage (`rajagro.org`)

**Goal:** Ship a brand-first public landing at the apex domain **`rajagro.org`** that markets Raj Agro and deep-links into the inventory product at **`https://app.rajagro.org/login`**. The inventory app (APIs, auth, DB, `frontend/`) must not change.

**Solution:**
- New folder **`landing/`** in this repo: plain static site — `index.html` + `assets/styles.css` + self-hosted WOFF2 fonts + logo mark + favicon. **Zero JavaScript. No Vite/npm build step.**
- **First viewport only:** brand lockup (logo-mark + “Raj Agro” + Since 2022) · eyebrow “Grain traders · Coimbatore” · headline **Whole grain, honest weight.** · one support line (pulses, cereals, multi-grains, multigrain rice — bulk & retail, since 2022) · single CTA **Open inventory portal →** → `https://app.rajagro.org/login`. Top-right **Inventory portal ↗** (same URL). No hero cards, no overlay panels, no photo hero.
- **Below the fold (one short section):** “What we trade” · product line · Bulk & retail · phone **73733 34343** (`tel:+917373334343`) · Coimbatore · India · footer copyright + portal link.
- **Visual:** cream base `#faf7f0` + olive `#737c50` / `#454c2d` (matches Aurora primary v17.3.15); Fraunces (display) + Manrope (body) + JetBrains Mono (phone); atmospheric layers (olive radial washes + SVG film-grain noise); inline line-drawn wheat silhouette bleeding off hero bottom-right (logo stroke language). Mobile: portal link collapses to arrow; CTA full-width; wheat scales down. `prefers-reduced-motion` respected.
- **Deploy (Lightsail):** DNS A for `rajagro.org` + `www` → same IP as app. Rsync `landing/` → `/var/www/rajagro-landing`. Nginx site: HTTP→HTTPS 301, www→apex 301, apex serves static root; include existing security-headers snippet (v17.3.29); long-cache fonts/png/svg. `certbot --nginx -d rajagro.org -d www.rajagro.org`. Full copy-paste in `landing/README.md`.
- **Rollback:** remove Nginx symlink for `rajagro-landing` and reload — app.rajagro.org unaffected.

**Explicitly unchanged:** `frontend/`, backend APIs, auth, DB, migrations, business rules, `app.rajagro.org` Nginx product site.

**Local preview:** `cd landing && python -m http.server 8080`

## Spec v17.3.29 — Nginx security headers + auth Turnstile

**Goal:** Useful leftovers after v17.3.28 — Force HTTPS companion headers and optional bot protection on auth pages only.

### Security headers
- Documented Lightsail Nginx snippet: `docs/nginx-security-headers.md` + `scripts/nginx-security-headers.snippet.conf`.
- Headers: `Strict-Transport-Security` (after HTTPS confirmed), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, restrictive `Permissions-Policy`.
- FastAPI `SecurityHeadersMiddleware` mirrors the non-CSP headers on API responses; HSTS only when `COOKIE_SECURE=true`.
- **CSP Phase 2:** draft allowlist in the Nginx doc — do not enable until staging-tested (Vite, Turnstile, PDF/print, future Google OAuth).

### Bot protection (auth only)
- Cloudflare Turnstile when `BOT_PROTECTION_ENABLED=true` with `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`.
- Server verifies token via Cloudflare siteverify before accepting: `POST /api/auth/login`, `POST /api/auth/otp-login`, `POST /api/companies/register`.
- Public `GET /api/auth/bot-protection-status` returns `{ enabled, provider, site_key }` for the UI widget.
- Default **false** — Raj Agro unchanged until keys are set. No captcha on bill/payment/fulfillment APIs.
- Owner OTP **generation** (`POST /users/{id}/login-otp`) stays without captcha (authenticated owner action); OTP **login** form is protected when enabled.

### Out of scope / deferred
- Postgres RLS (API `company_id` isolation remains); field-level encryption; opening `ALLOW_COMPANY_REGISTRATION`; weakening allowlists.

### Tests
- `tests.test_security_headers_bot_v17329`

## Spec v17.3.28 — Security hardening package (IDOR, rate limits, secrets, logs)

**Goal:** Close checklist gaps without opening public company registration or weakening allowlists.

### 1) IDOR / company isolation
- API loaders already scope get-by-id / mutate by `company_id` for bills, payments, customers, inventory, job work, fulfillment, notes, cash book.
- Hardened: inventory create asserts Product/Brand/Location/BagType company; JW receive asserts Location company; sales-return location must match bill company; notes use `company_id_for_user`.
- **Tenant isolation layer:** application-level `company_id` filters (`app/core/tenant.py`). Postgres **RLS is deferred** — a full RLS pilot risks breaking single-tenant Raj Agro until session `SET` / role plumbing is designed; document here rather than ship half-baked policies.

### 2) Light API rate limiting
- Keep v15.5 per-email login/signup lockout.
- Add per-IP sliding-window limits (`app/core/rate_limit.py`): OTP login, OTP request (`POST /users/{id}/login-otp`), company register (when flag on), payment create, dashboard-bundle.
- Env: `API_RATE_LIMIT_*` (0 disables a bucket). Clear `429` detail. Defaults high enough for a single operator’s bill/fulfillment work.

### 3) Git secrets
- `.gitignore`: `.env.*`, `*.dump` / `*.sql` / `*.bak`, credentials patterns.
- CI job **gitleaks** on push/PR (`.gitleaks.toml`); local `scripts/scan_secrets.sh`. No production secrets in Actions env beyond `GITHUB_TOKEN`.

### 4) Sensitive logs
- No middleware currently dumps Authorization / Cookie / `X-Void-Authorization`.
- `app/core/log_sanitize.py` redacts those headers and password/OTP body keys for any future access logging.
- Audit metadata blocks password/OTP/token keys.

### 5) Trim API responses
- Reconfirmed: `UserOut` / `UserAdminOut` never include password/hash/plain (v17.3.6). No debug admin dumps added.

### Tests
- `tests.test_company_isolation_idor_v17328` — company B cannot GET/PATCH bill, GET/POST payment, GET customer, PUT inventory, GET job-work, PATCH note belonging to company A.
- `tests.test_security_rate_limit_v17328` — rate limit + sanitize helpers.

### Explicit out of scope
- Enabling `ALLOW_COMPANY_REGISTRATION`; weakening `ALLOWED_EMAILS` / `REQUIRE_ALLOWED_EMAILS`; desktop-shell rewrite; full WAF/Cloudflare product; Postgres RLS (deferred).

## Spec v17.3.27 — Customer Pay debit / Pay credit (FIFO)

**Problem:** Operators need to settle a customer’s debit (they owe) or credit (I owe) from the Customers list without opening each bill, using cash/bank and FIFO oldest→newest open bills.

**UI**
- `/customers` row: **Pay debit** only if `debit_balance > 0`; **Pay credit** only if `credit_balance > 0`.
- Full pages (not dialogs): `/customers/:id/pay-debit`, `/customers/:id/pay-credit` — styled like Record payment (`PaymentPage`).
- Show customer name + balance left; cash/bank account picker (same money-accounts pattern); amount empty until typed; `0 < amount ≤` max payable; paid date + backdate auth; optional read-only FIFO allocation preview.
- Submit → success toast → `/customers` (list refreshes balances).
- No set-off modes on this page (cash/bank only). Permission: `payments_manage`.

**API**
- `GET /api/customers/{id}/pay-balance-preview?direction=debit|credit&amount=` — max = min(customer balance, sum open dues); FIFO preview.
- `POST /api/customers/{id}/pay-balance` — body: `direction`, `amount`, `account_id`, `paid_date`; header `Idempotency-Key`; backdate auth header when needed.
- Pay debit → allocate across unpaid/partial **sales** bills FIFO; create Payment rows (cash|bank); update `amount_paid` / `payment_status`; reduce `debit_balance`.
- Pay credit → same for **purchase** bills; reduce `credit_balance`.
- Reject when amount > min(balance, open dues), no balance, or no open bills.
- Reuses `apply_payment_balance`, account resolution, void rules on existing payments. No Alembic.

**Tests:** `python -m unittest tests.test_customer_pay_balance`.

## Spec v17.3.26 — Sales stock hint: other-bill reserved, bags vs kg

**Problem:** The v17.3.24 hint mixed “not delivered” with a reserved formula that excluded the oldest bill and could go negative. Operators need Available = godown qty for **this bag type**, and Reserved = what other open sales bills of **that same SKU** still need.

**Solution:**
- Scope is product + brand + bag type + location + owned vs job-work (customer). Do **not** mix other bag types.
- **Available** = physical on hand of that SKU (drops only on Deliver). Packed bag type → bags (e.g. `Available 50 bags`). Loose → kg.
- **Reserved** = remaining (ordered − delivered) on **other** open (non-void) sales bills of that SKU only — not the current bill. Packed → bags; loose → kg.
- If reserved is 0, show **Available only**.
- Examples: 50 bags on hand, bill A 100 → Available 50 bags only. Deliver 20 of A → on hand 30 bags, A remaining 80. Bill B 100 → Available 30 bags, Reserved 80 bags. Bill C 100 → Available 30 bags, Reserved 180 bags.
- `GET /api/bills/sales-stock-hints` adds `on_hand_bags` and per-bill `remaining_bags`. Display-only; no Alembic.

**Unchanged:** Create still does not write inventory; deliver cannot exceed physical on_hand; money math; olive brand; no desktop-shell.

## Spec v17.3.25 — Sales bill submit when qty > on_hand

**Problem:** v17.3.24 said over-on-hand create is a warning only, but Submit could still fail if the bag type was not in the client cache (qty treated as 0, or “Invalid bag type on a line”). The warning also looked like a hard error.

**Solution:**
- Before create, fetch bag types for the lines and use them for qty validation and the create payload (bags vs loose).
- Bag type combobox `ensure`s the type when the search option does not carry the full row.
- Over-on-hand shows a **warning** banner titled **You can still submit this bill**; Submit stays enabled. Stock is taken only when you Deliver.

**Unchanged:** Deliver still cannot exceed physical on_hand; bill money math; no Alembic; no desktop-shell.

**Files:** `frontend/src/pages/BillFormPage.tsx`, `frontend/index.html` (no-cache meta).

## Spec v17.3.24 — Sales stock hints + 0-qty SKUs (UI / validation only)

**Problem:** Sales create only listed SKUs with stock at the bill location, so 0-qty / missing inventory rows could not be billed. Over-on-hand create was blocked even though deliver is the only stock movement. Operators need a display of physical on-hand vs later bills vs total not delivered — without reserving rows or changing money math.

**Solution:**
- **Create dropdowns:** Product / brand / bag type use the same master search as purchase. Missing inventory row = on_hand 0; line still allowed.
- **Hint (same SKU + location + owner):** Available = on_hand (physical; billing never changes this). Not delivered = SUM(ordered − delivered) on active non-void sales bills for that SKU, including current form lines; when editing, exclude the current bill’s saved lines and replace with the form. Oldest active undelivered sales bill is **not** counted in reserved. If only one open bill: reserved = 0. If 2+: later_qty = remaining on the other open bills except that oldest; reserved = on_hand − later_qty (may be negative → warning tone).
- **Examples:** 50 on hand + one bill 100 → available 50, reserved 0, not delivered 100. Second 100 → reserved −50, not delivered 200. Third → reserved −150. 200 on hand + one 100 → reserved 0; + second 100 → reserved 100.
- **Submit:** Do **not** block create when qty > on_hand (warning only).
- **Fulfillment (first Deliver wins):** Open dialogs may show the same on_hand. After one deliver succeeds, other open dialogs refetch stock. Submit over remaining on_hand is rejected. No older-bill FIFO on the server.
- **Read API:** `GET /api/bills/sales-stock-hints?location_id=&exclude_bill_id=` returns on_hand + open bill remainings. No reserved column, no negative stock in DB, no Alembic.

**Unchanged:** Bill money math; payments/balances; deliver is the only stock movement; olive brand; no desktop-shell.

## Spec v17.3.23 — Bill bags/kg counters + bill-number dialog

**Problem:** Operators need ordered quantity at a glance on create/edit/detail/list without opening every bill, and want a quick preview dialog from the list without leaving the page.

**Solution:**
- **Form (`BillFormPage`):** Next to **Products billed**, live **Total bags** and **Total kg** from current lines (same bag/loose math as line preview).
- **Detail (`BillDetailPage`):** Header summary shows **Total bags** + **Total kg** (sum of `ordered_bags` / `ordered_quantity_kg`). Print document header shows **Ordered** as `X bags · Y kg`.
- **List API:** `BillListItemOut` adds computed `total_ordered_bags` (int) and `total_ordered_kg` (Decimal) from loaded lines; `GET /api/bills` selectinloads lines for the sum only (lines still omitted from the slim list payload). **No Alembic.**
- **List UI:** Hover bill number → tooltip `X bags · Y kg` (`BillBagsKgHover`, desktop table + mobile cards; notes hover unchanged). Click bill number → `BillDetailDialog` (Modal **xl**; Maximize → near-fullscreen `full`, Restore → xl) with money/qty summary, lines table, actions **Open full page** / **Edit** / **Pay** (if due) / **Print**. Does not navigate on number click. Closing the dialog refreshes the list (covers return from edit/void).
- **Unchanged:** Bill money math, fulfillment rules, olive brand, no desktop-shell.

**Files:** `backend/app/schemas.py`, `backend/app/routers/bills.py`, `backend/tests/test_bill_list_totals_v17323.py`, `frontend/src/api/client.ts`, `frontend/src/lib/billQty.ts`, `frontend/src/components/bills/BillBagsKgHover.tsx`, `BillDetailDialog.tsx`, `BillPrintDocument.tsx`, `frontend/src/components/ui/Modal.tsx` (`full` size + `headerActions`), `BillsListPage.tsx`, `BillFormPage.tsx`, `BillDetailPage.tsx`.

## Spec v17.3.22 — Role-gated company Notes board

**Problem:** Owner needs a light company notepad for reminders and mill tips, optionally shared with specific staff roles — not a full chat or docs product.

**Solution:**
- Route `/notes` under Overview; permission `notes_view` for all assigned roles.
- Tables: `company_notes` (title nullable, body required, `note_date`, author FKs) + `company_note_role_access(note_id, role)` for viewer roles `writer` / `stock_manager` / `factory_manager`. Empty access rows = **owner-only**.
- API: `GET/POST /api/notes`, `PATCH/DELETE /api/notes/{id}`. List filtered by role (owner sees all). `PATCH` may set `viewer_roles`. Non-owner mutate → **403**; note not visible → **404**.
- UI: soft cream paper cards (slight tilt + float), badge Owner only / Shared with…; owner overflow → Edit, Delete (`ConfirmDialog`), Who can see… (checkboxes + Save). Non-owners read-only. FAB Add for owner on phone.
- Migration `062_spec_v17322_company_notes`. No desktop-shell change.

**Unchanged:** Existing RBAC elsewhere; no note restore/history.

## Spec v17.3.21 — Dashboard Money now snapshot

**Problem:** Month P&L on `/dashboard` does not show what is in the till right now, or what cash would look like after paying/collecting customer balances. Mixing that into the FY table would confuse profit with a cash snapshot.

**Solution:**
- New **Money now** row under month KPI cards (not an FY column; independent of year/month filters).
- Let **M** = cash + all bank + cash accounts (`get_accounts_summary` `total_money`). **D** = `SUM(customer.debit_balance)`, **C** = `SUM(customer.credit_balance)`.
- Cards (`formatInrCompact`):
  1. **Amount in hand** = M — footer: Cash + all accounts (they owe me is not in the till)
  2. **After credit** = M − C — footer: If I paid what I owe customers
  3. **After debit** = M + D — footer: If they paid what they owe me
  4. **After settlement** = M − C + D — footer: If both sides settled today — not profit
- Do **not** use M − D for amount in hand (that double-counts uncollected sales). Card 4 is **not** gross/net profit.
- `GET /api/reports/dashboard-bundle` includes `money_now` from `get_accounts_summary` (current snapshot). No extra FY math. **No migration.**

**Unchanged:** Month/FY P&L cards and table; Accounts dashboard.

## Spec v17.3.20 — Customer list total credit and debit

**Problem:** `/customers` shows per-row credit (I owe) and debit (they owe) but no company-wide totals. Paging hid the true sums.

**Solution:**
- `CustomerPageOut` adds `credit_total` and `debit_total`.
- `GET /api/customers` `SUM()`s `credit_balance` and `debit_balance` for the company, applying the same name/phone `search` as the list. Totals are for the **full filtered set**, not the current page.
- `/customers`: two `Stat` cards (`formatInr`) between search and the table/mobile cards — **Total credit (I owe)** and **Total debit (they owe)**. Same meaning as Accounts dashboard.
- `GET /api/accounts/customers` returns the same totals (also respects `has_balance` + search) and Customer balances shows matching cards.
- Per-row balances unchanged. Opening balance on create only. **No migration.**

**Unchanged:** Customer create/update rules; dashboard summary math.

## Spec v17.3.18 — Processing void: reverse equivalent kg + name the missing line

**Problem:** Voiding a processing batch raised “Cannot void — stock no longer available to reverse” even when the piles the operator was looking at were still there (e.g. grader rejection loose 155 and Unclean balance-return loose 111 — both outputs, both come off stock). Common causes: (1) original bag type empty after a bag-change; (2) same kg at another location; (3) void actually failing on **powder / another output brand**; (4) a **later batch reprocessed** this batch’s returned unclean.

**Solution:**
- Reverse by equivalent kg at the same product + brand + owner (prefer original location and bag type, then other bag types, then other locations). Transfer / bag-change / disposal voids do **not** take kg from other locations.
- Error names the failing line (`powder` / `output <brand>` / `balance return`) with need vs have kg (here / all locations).
- If a later batch reprocessed this batch’s balance return: tell the operator to void later batches first (newest first).
- Load batch collections with `selectinload` (not `joinedload` + `scalar`).

**Unchanged:** Completed-job reopen rules (v17.3.1); APIs; transfer/bag-change/disposal void rules.

## Spec v17.3.16 — Square app icons (Windows + Apple touch)

**Problem:** Desktop `icon.png` / `icon.ico` were derived from the wide tractor+emblem mark and stretched in the Windows taskbar / installer. iPad “Add to Home Screen” clipped the transparent favicon (`apple-touch-icon` pointed at `favicon.png`).

**Solution:**
- Source: `frontend/public/logo-icon.png` (emblem only — **not** `logo-mark`).
- Canvas: square ≥256, contain/letterbox with ~12–18% padding on solid brand green `#586038` (matches `theme-color`).
- Outputs: `desktop-shell/icon.png` (512), `desktop-shell/icon.ico` (multi-size incl. 256 for electron-builder), `frontend/public/apple-touch-icon.png` (180), improved `favicon.png` (256).
- Regenerator: `python scripts/generate_app_icons.py`.
- `index.html`: `<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`.

**Rebuild after merge:** `cd desktop-shell && npm run dist` then reinstall the NSIS package. Redeploy frontend static assets (Lightsail / host) so Safari picks up the new apple-touch-icon.

**Unchanged:** In-app `AppBrand` logo-mark usage; business logic.

## Spec v17.3.15 — Raj Agro olive brand theme

**Change:** Retheme the frontend so GrainTrack reads as olive/green brand (matching logo mark), not indigo/violet/blue-lavender.

**Touches:** `frontend/tailwind.config.ts` primary (+ accent) scales; `frontend/src/styles/index.css` canvas/surface/ink/line/shadow/`--primary-rgb`; legacy `frontend/src/index.css` Aurora tokens (`--indigo*` / `--violet*` aliased to olive) + RGBA washes; hardcoded brand gradients in shared chrome (PageHeader, Modals, FABs, AuthShell, processing cards, etc.); `index.html` `theme-color` `#586038`.

**Unchanged:** Business logic, APIs, and non-brand status colors (emerald purchase, amber/danger semantic).

## Spec v17.3.14 — App logo (GrainTrack brand mark)

**Change:** Replace Lucide `Wheat` app glyph with custom tractor + circular grain emblem from the Raj Agro visiting-card artwork (text wordmark **not** used in the asset). App name under the mark remains `VITE_APP_NAME` (default **GrainTrack**).

**Assets:** `frontend/public/logo-mark.png` (tractor + emblem), `logo-icon.png` (emblem only), `logo.png` (same as mark), `favicon.png`; extract script `scripts/extract_app_logo.py`. Desktop/square icons regenerated via `scripts/generate_app_icons.py` (**v17.3.16**). Desktop shell: `desktop-shell/icon.ico` (+ `icon.png`) wired in electron-builder.

**UI:** `AppBrand` / `AppLogoMark` in Sidebar brand area and AuthShell (login/register); `index.html` favicon + apple-touch-icon links.

**Unchanged:** Nav item icons (Processing/Products still use Lucide Wheat); business logic.

## Spec v17.3.13 — Responsive UI Phase 7 (final polish)

**Problem:** After Phases 1–6, leftover phone pain remained in account masters, audit/login histories, shared dialog footers, and long forms whose primary CTA scrolled off-screen.

**Solution (Phase 7 only — layout/CSS; no business-logic or new features):**
- **Shared chrome:** `Modal` footer stacks + full-width buttons on xs; `CardFooter`/`PageHeader`/`EmptyState` mobile-friendly defaults.
- **Money accounts + expense categories:** Cards below `lg`; desktop tables from `lg`; modal footers use Modal default stack.
- **Audit log + login history:** Cards below `lg`; filter grids `min-w-0`.
- **Sticky actions:** Bill form, job-work create, bag-change / transfer / disposal, cash-book entry footers stick on scroll with phone-friendly button widths.
- **Dialogs:** Inventory add/edit stock + processing open-job action rows stack on xs.
- **Out of scope:** New product features; intentional redesign beyond leftover mobile polish.

**Unchanged:** Aurora design language; APIs and business rules.

## Spec v17.3.12 — Responsive UI Phase 6 (reports, users, profile, auth)

**Problem:** Customer balances/statement relied on wide `Table` (`min-w-[40rem]`) on phones; Users/Profile action rows and auth register forms crowded ~375px.

**Solution (Phase 6 only — layout/CSS; no business-logic changes):**
- **Customer balances / statement:** Cards below `lg`; desktop tables from `lg`; filters/`min-w-0`; statement header Back shortens on xs.
- **Users:** Create + list grid `minmax(0,…)`; full-width role select on phone; larger icon actions; stacked edit/OTP modal footers; empty-state copy adapts to stacked layout.
- **Profile:** Header Save from `sm`; footer Save full-width on phone; `min-w-0` / break-words on long emails.
- **Auth:** `AuthShell` phone padding + `min-h-svh`; optional `wide` column for company register; Pending access CTAs stack; register address grid `min-w-0`.
- **Out of scope:** Phase 7 (final polish / audit & login histories unless leftover on these pages).

**Unchanged:** Aurora design language; accounts statement/balance APIs; user admin and auth flows.

## Spec v17.3.11 — Responsive UI Phase 5 (masters and book settings)

**Problem:** Master list pages and bag types forced wide tables on phones; book-settings save/actions and add-customer dialog footers crowded ~375px.

**Solution (Phase 5 only — layout/CSS; no business-logic changes):**
- **Products / brands (`MasterCrud`):** Cards below `lg`; desktop table from `lg`; header Add from `sm`; Add FAB + `pb-24`; modal footer stacks on xs.
- **Customers / locations (`PartyMasterCrud`):** Same cards/table/FAB/footer pattern; search `min-w-0`.
- **Bag types:** Same pattern; Seed label shortens on xs; confirm/add modal footers stack.
- **Book settings:** `min-w-0` on form/comboboxes; Save full-width on phone.
- **Shared:** `AddCustomerDialog` footer stacks full-width buttons on xs.
- **Out of scope:** Phase 6+ (reports, users, auth/login histories).

**Unchanged:** Aurora design language; master APIs, void-delete rules, book-settings payload.

## Spec v17.3.10 — Responsive UI Phase 4 (inventory and stock ops)

**Problem:** Inventory forced nested wide tables (`min-w-[44–52rem]`) with deep left padding on phones; bag-change / transfer / disposal histories were table-only shells with no mobile cards.

**Solution (Phase 4 only — layout/CSS; no business-logic changes):**
- **Inventory:** Summary/Detail SegmentedControl; search `min-w-0`; Add-stock FAB + `pb-24`; stock line cards below `lg` in `InventoryStockViews` (desktop tables from `lg`); softer nest padding on narrow.
- **Stock ops forms:** Already stacked grids; OperationPageHeader shortens “View history” on xs.
- **History (bag change / product transfer / stock disposal):** Shared `OperationHistoryPage` supports `renderCards`; table from `lg`; New-record FAB; per-page mobile cards with void actions.
- **Out of scope:** Phase 5+ (masters, settings, reports, audit/login histories).

**Unchanged:** Aurora design language; inventory quantity / ops APIs and void rules.

---

## Spec v17.3.9 — Responsive UI Phase 3 (fulfillment, processing, job work)

**Problem:** Daily ops surfaces still forced wide line tables (`min-w-[48–52rem]`) and crowded SegmentedControls / multi-action headers on phones.

**Solution (Phase 3 only — layout/CSS; no business-logic changes):**
- **Fulfillment:** Line cards below `lg`; desktop table unchanged; bill-type SegmentedControl wraps; touch-friendlier action buttons; lighter Audit CTA on xs. Audit history SegmentedControl wrap (cards already existed).
- **Processing list:** FAB + bottom padding for Open job; cards/table split aligned to `lg`.
- **Processing job:** Output-allocation SegmentedControl wraps; input/output/waste log tables from `lg` with stacked log cards below.
- **Job work list:** FAB for New order; card/table breakpoint → `lg`.
- **Job work detail:** Prioritized header CTAs; line cards below `lg`.
- **Job work fulfillment:** Same line card/table split + visibility SegmentedControl wrap; dialog footer stacks on xs.
- **Out of scope:** Phase 4+ (inventory, masters, accounts subpages beyond Phase 2). Deliver/Return route redirects unchanged.

**Unchanged:** Aurora design language; fulfillment / processing / JW business rules and APIs.

---

## Spec v17.3.8 — Responsive UI Phase 2 (payments, cash book, accounts dashboard)

**Problem:** Payments and cash-book lists relied on wide `Table` (`min-w-[40rem]`), forcing awkward horizontal scroll on phones; cash-book entry type control and Accounts dashboard action/table clusters crowded ~375px.

**Solution (Phase 2 only — layout/CSS; no business-logic changes):**
- **Payments list:** Card layout below `lg`; desktop table unchanged; FAB + bottom padding for “Record payment”; header CTA from `sm`.
- **Payment (pay) form:** Single-column stack until `lg`; `min-w-0` / truncate on summary; shorter Back label on xs.
- **Cash book list:** Same cards/table split + FAB; filters already grid-stack.
- **Cash book entry form:** Entry-type `SegmentedControl` wraps on narrow; footer actions stack full-width on phone.
- **Accounts dashboard:** Shorter CTAs on phone; bank balances + recent entries as cards below `lg`, tables from `lg`.
- **Out of scope:** Phase 3+ (fulfillment, processing, masters, etc.).

**Unchanged:** Aurora visual language; APIs; void/set-off rules; desktop table columns.

---

## Spec v17.3.7 — Responsive UI Phase 1 (shell, dashboard, bills)

**Problem:** On narrow viewports (~375px), AppShell chrome crowded the topbar; dashboard summary tables forced wide mins; bills payment segments and bill-detail product/expense tables required awkward horizontal scroll.

**Solution (Phase 1 only — layout/CSS; no business-logic changes):**
- **AppShell / Sidebar / Topbar:** Mobile drawer always shows full nav labels; collapse control desktop-only; body scroll locked while drawer open; Density/Theme move into User menu below `md` (icon toggles remain from `md` up).
- **Shared CardHeader:** Title and actions stack on narrow, row from `sm`.
- **Dashboard:** Softer `DASH_TABLE` min-widths by breakpoint; product-breakdown toolbar already wraps via CardHeader.
- **Bills list:** Payment `SegmentedControl` `sm` + wrap/`flex-1` on phone; fulfillment filter `min-w-0`; bottom padding so FAB does not cover content.
- **Bill detail:** Products and Linked expenses — table from `lg`, stacked cards below; PageHeader prioritizes Record payment; short “PDF” label on xs.
- **Out of scope:** Phase 2+ pages; sticky bill-form save bar.

**Unchanged:** Visual language / Aurora tokens; desktop table layouts; APIs and permission rules.

---

## Spec v17.3.6 — Production security hardening

**Problem:** `users.password_plain` retained and returned owner-visible passwords via Users API/UI. OpenAPI `/docs` exposed in all environments. Easy to deploy with `COOKIE_SECURE=false` without noticing.

**Solution:**
1. **No plaintext passwords:** `set_user_password` hashes only and sets `password_plain = NULL`. `UserAdminOut` has no `password` field. Users page edit dialog: optional **New password** only (blank keeps current). Never display existing passwords.
2. **Migration `061_spec_v1736_null_password_plain`:** `UPDATE users SET password_plain = NULL` (column retained nullable for compatibility; irreversible).
3. **`DISABLE_API_DOCS`:** when true, FastAPI `docs_url` / `redoc_url` / `openapi_url` are `None` (disables `/docs`, `/redoc`, `/openapi.json`). Documented in `.env.example`; set **true** in production.
4. **Startup warning:** if `COOKIE_SECURE` is false, log a clear WARNING recommending `COOKIE_SECURE=true` on HTTPS production.

**Unchanged:** `ALLOW_COMPANY_REGISTRATION` default false; idle logout (v17.3.5); password strength policy (v15.6); OTP login for reset.

**Files:** `backend/app/services/users.py`, `routers/users.py`, `schemas.py`, `config.py`, `main.py`, `models/entities.py`, `alembic/versions/061_spec_v1736_null_password_plain.py`, `frontend/src/pages/UsersPage.tsx`, `.env.example`, `backend/tests/test_security_hardening_v1736.py` (+ updates to login OTP / password policy tests).

**Tests:** `tests.test_security_hardening_v1736` — password_plain cleared; Users API omits password; docs URLs None ⇒ 404; COOKIE_SECURE warning logged.

## Spec v17.3.5 — Dashboard Self Withdrawal / net profit + idle logout

**Problem:** Owner draws tagged as cash-book category **Self Withdrawal** inflated “Expense” and depressed gross profit. Sessions also stayed open indefinitely when the app was left idle or minimized.

**Solution — dashboard profit math:**
- Match Self Withdrawal by `expense_categories.name` with `lower(trim(name)) == "self withdrawal"` and `kind=expense`.
- Month + FY (+ each FY month row):
  - `expense_total` — active cash-book expenses **excluding** Self Withdrawal
  - `self_withdrawal_total` — Self Withdrawal only
  - `gross_profit` = sales − purchase − `expense_total`
  - `net_profit` = sales − purchase − (`expense_total` + `self_withdrawal_total`)
- UI: Net profit Stat (month + FY); expense footers note excl. SW and show SW amount when &gt; 0; FY monthly table adds Self WD + Net profit columns.

**Solution — idle logout:**
- While authenticated, after **10 minutes** wall-clock with no `mousemove` / `mousedown` / `keydown` / `click` / `touchstart` / `scroll`, call existing `POST /api/auth/logout` (revokes JWT) and navigate to `/login`.
- Minimized / `document.visibilityState === "hidden"` does **not** log out immediately; hidden time still counts toward the 10 minutes (checked on interval + when becoming visible).
- **v17.3.31:** last activity is stored in `localStorage` and checked on app load, so closing the app or locking the phone does not reset the 10 minutes. Background API polling is not activity.
- Works in browser and Electron shell loading the site (`IdleSessionGuard` + `useIdleLogout`).

**Files:** `backend/app/services/reports.py`, `backend/app/schemas.py`, `frontend/src/pages/DashboardPage.tsx`, `frontend/src/api/client.ts`, `frontend/src/hooks/useIdleLogout.ts`, `frontend/src/components/IdleSessionGuard.tsx`, `frontend/src/main.tsx`, `backend/tests/test_dashboard_bundle_v1602.py`.

**Tests:** `test_self_withdrawal_excluded_from_expense_adds_net_profit`; existing expense/FY assertions updated for `self_withdrawal_total` / `net_profit`.

**Unchanged:** Cash book list totals (still include all expense categories); Self Withdrawal remains a normal cash-book expense category for books.

## Spec v17.3.4 — Bills product filter, payments newest-first, customer name display

**Problem:** Hard to find bills that contain a product; newest payments/cash-book rows were easy to miss under sticky headers; customer names with odd whitespace looked messy.

**Solution:**
- **Bills list:** `GET /api/bills?product_id=` filters bills with ≥1 line for that product (`EXISTS`); `BillsListPage` AsyncSearchCombobox; applies to list + summary aggregates.
- **Payments:** list ordered `id DESC`; `PaymentsPage` / bill-detail payments newest-first; after create, `?created=` + `paymentCreated` memory highlights the row; tables use `stickyHeader={false}`.
- **Customers:** `formatCustomerName` trims/collapses whitespace for display on Customers, Customer Balances, Customer Statement (storage unchanged).

**Files:** `backend/app/routers/bills.py`, `backend/app/routers/payments.py`, `frontend/src/pages/BillsListPage.tsx`, `PaymentsPage.tsx`, `BillDetailPage.tsx`, `lib/paymentCreated.ts`, `lib/customerDisplay.ts`, pages under customers/accounts.

## Spec v17.3.3 — Cash book filter totals + account filter

**Problem:** Cash book page showed only the current page of rows with no filtered totals; filters were easy to miss next to the table.

**Solution:**
- `GET /api/cashbook` page payload adds `amount_total`, `expense_total`, `income_total`, `transfer_total` summed over **all rows matching filters** (voided rules follow list filters).
- Optional `account_id` filter matches source or dest money account.
- UI: filter `Card` above list (Type / Category / Account / voided / dates / Clear); KPI total cards between filters and table; “Just recorded” banner after create.

**Files:** `backend/app/services/cash_book.py`, `routers/cash_book.py`, `schemas.py`, `frontend/src/pages/accounts/CashBookListPage.tsx`.

## Spec v17.3.2 — Dashboard expenses, FY, job work, qty-first UI

**Problem:** Dashboard showed bill-only KPIs and money-heavy product charts; operators needed cash-book expenses, gross profit, fiscal year, and job-order quantities.

**Solution:**
- **Month summary:** `sales`, `purchase`, `expense_total` (active cash-book **expense** by `entry_date` in month), `gross_profit = sales.bill_amount − purchase.bill_amount − expense_total`.
- **FY (India Apr–Mar):** `get_fiscal_year_summary(start_year)`; included as `fiscal_year` on dashboard-bundle (FY containing selected month); also `GET /api/reports/fiscal-year-summary`. Fields: label, date range, sales/purchase, expense_total, gross_profit, `months[]`.
- **Job work:** bundle `job_work` — per product/(brand) ordered/received qty from non-cancelled JW orders with `job_date` in month.
- **Optional `customer_id`:** filters `by_product` (bills) and `job_work` (orders) only — not summary/FY/top customers/locations.
- **UI:** month Stats; FY strip + monthly table; product qty table + share bars; job-order table; top customers/locations without amount columns; no AreaChart / sparklines / MoM strip (API may still return `daily`/`compare` unused by main UI).

**Amended by v17.3.5:** expense excludes Self Withdrawal; add `self_withdrawal_total` + `net_profit`; UI Net profit cards.

**Files:** `backend/app/services/reports.py`, `routers/reports.py`, `schemas.py`, `frontend/src/pages/DashboardPage.tsx`, `tests/test_dashboard_bundle_v1602.py`.

## Spec v17.3.1 — Processing void reopen + close empty open job

**Problem:** Voiding on a completed job must reopen it. Unique open-per-product/brand blocked reopen when another empty open job existed; empty open jobs could not be completed (`Cannot complete job without at least one batch`).

**Solution:**
1. Void on completed job → `status=open`, clear `completed_at`.
2. If another open job for same product/brand has **zero** active batches → auto-complete it in the same transaction, then reopen.
3. If that sibling has active batches → **400**, full void txn rolled back.
4. `POST .../complete` with empty body on open job with no active batches → completed (UI **Close empty process**).
5. Snapshot / summary use `voided_at IS NULL` only (subtitle: active batches only).

**Files:** `backend/app/services/processing/batch.py`, `frontend/src/pages/ProcessingJobPage.tsx`, `tests/test_processing_void_v148.py`.

## Spec v17.3.0 — Processing snapshot polish + fulfillment/bill form UX

**Change (live UI):** Job snapshot shows Fresh in; latest balance return (hover); output-by-brand; powder stock (hover, location block removed); waste excl. powder; misc; total loss. No reprocess / total-output / allowance / net-unclean rows. Fulfillment bills list: product + brand filters. Bill form: customer row placement, no numbered field labels, quantity before rate, unified sizing, products-billed counter.

**Files:** `ProcessingJobPage.tsx`, fulfillment list pages, `BillFormPage.tsx`.

## Spec v17.2.4 — Drop legacy money modes (cutover)

**Migration:** `060_spec_v1724_drop_legacy_money_modes`  
**Tests:** `test_money_account_ids_v1721.py`

- Re-backfill account FKs; require company Cash where needed; `cash_book_entries.source_account_id` NOT NULL.
- Drop cash-book `source_payment_mode`, `dest_payment_mode`, `source_bank_account_id`, `dest_bank_account_id`.
- Drop `payments.bank_account_id`; keep `payment_mode` + `account_id`.
- UI/API write only money-account IDs.

## Spec v17.2.3 — Money accounts API + pickers

**Tests:** `test_money_accounts_v1723.py`

- `GET/POST /api/bank-accounts` with `kind=bank` (default) | `cash` | `all`.
- One Cash per company; editing Cash opening syncs `book_settings.cash_opening_balance`.
- Payment + cash-book forms use unified account pickers (`lib/moneyAccounts.ts`).

## Spec v17.2.2 — Money-account balances

**Tests:** `test_money_account_balances_v1722.py`

- `get_account_balance(account)` = opening + sales payments − purchase payments + income − expense + transfers in − transfers out (voids excluded), using `account_id` / source+dest FKs.
- Cash-on-hand / bank / total-bank helpers use the same path.

## Spec v17.2.1 — Money account ID dual-write

**Migration:** `059_spec_v1721_money_account_ids`

- Add `payments.account_id`, `cash_book_entries.source_account_id` / `dest_account_id` (+ FKs/indexes); backfill from legacy mode+bank columns and company Cash.

## Spec v17.2.0 — bank_accounts.kind + Cash seed

**Migration:** `058_spec_v1720_bank_account_kind_cash`  
**Tests:** `test_unified_money_accounts_v1720.py`

- `bank_accounts.kind` enum `cash`|`bank`; partial unique one Cash per `company_id`.
- Seed Cash from `book_settings` opening for each company; Cash is never the default bank.

## Spec v17.1.5 — JW counter company PK + bill money 2 dp

**Migration:** `057_spec_v1715_jw_counter_company_pk`  
**Tests:** `test_bill_money_rounding_v1715.py` (money rounding)

- `jw_number_counters` PK = `company_id` (drop singleton `id=1` default that broke second company).
- Bill finalize/edit: line amounts, subtotal, discount, adjustment, grand_total persist at **2 decimal places**.

## Spec v17.1.4 — Route-scoped idempotency

**Migration:** `056_spec_v1714_idempotency_route_scoped_unique`

- Unique `(user_id, idempotency_key, route_key)` so the same key may be reused on different routes.

## Spec v17.1.3 — Seed expense categories all companies

**Migration:** `055_spec_v1713_seed_expense_categories_all_companies`

- Seed standard expense/income/transfer categories per company missing them; rename system transfer label to **Transfer**.

## Spec v17.1.2 — Default bank per company

**Migration:** `054_spec_v1712_bank_default_per_company`

- Unique one `is_default` bank account per `company_id`.

## Spec v17.1.1 — Expense category unique per company

**Migration:** `053_spec_v1711_expense_category_company_unique`

- Active name uniqueness: `(company_id, lower(trim(name)))`.

## Spec v17.1.0 — Drop till balances

**Migration:** `052_spec_v1710_drop_till_balances`

- Drop payment/cash-book opening/closing till snapshot columns from v17.0.9.

## Spec v17.0.9 — Till balances (superseded)

**Migration:** `051_spec_v1709_till_balances`

- Added nullable opening/closing balance columns on payments and cash-book entries — **removed in v17.1.0**. Not current app behavior.

## Spec v17.0.8 — Book settings address length

**Migration:** `050_spec_v1708_book_settings_address_len`

- `book_settings.company_address_line` widened to **2000** chars for composed addresses.

## Spec v17.0.7 — Bill notes

**Migration:** `049_spec_v1707_bill_notes`  
**Tests:** `test_bill_notes_v1707.py`

- Optional `bills.notes` Text; create/edit/list/detail/print; blank → null; UI textarea + notes hover on list.

## Spec v17.0.6 — Company address details + GSTIN

**Migration:** `048_spec_v1706_company_address_details`

- `companies`: `address_line_2`, `district`, `state`, `pin_code`, `gstin`.
- Profile / register / `PATCH /api/companies/me` / bill-print header use detailed address + GSTIN (prefer `companies` over legacy book_settings header columns).

## Spec v17.0.5 — Profile & company header ownership

**Problem:** Topbar “Profile” linked to Home (shortcuts); company name/address/phone were edited on Book Settings; unclear which role may change the bill-print header.

**Solution:**
- **Profile** (`/profile`): **Account** — name, email, role (view-only); **Company** — name, address, phone. Owner edits + Save; other roles read-only (“Only the owner can edit company details”).
- **API:** `PATCH /api/companies/me` (auth, **owner only** → **403** otherwise); partial update; scopes to `current_user.company_id`. After update, sync same values into that company’s `book_settings.company_*` so existing bill-print paths keep working. `GET /api/companies/me` unchanged for load.
- **Source of truth:** `companies` (`name`, `address_line`, `phone`). Keep `book_settings` company_* columns (no drop migration). Serialize/print prefers `companies` when available; fallback to book_settings columns. Legacy book-settings PATCH of company_* still accepted and syncs into `companies`.
- **Book Settings UI:** remove company header card/fields; **keep** cash opening balance and consolidated powder destination unchanged (later discussion). Subtitle points owners to Profile for bill header.
- **Topbar:** Profile → `/profile` (not `/home`); show `company_name` under email when available. Home remains a separate shortcuts page.
- **Registration:** `/register` still collects company name/address/phone and seeds book_settings header (Phase 4/5).

**Explicit out-of-scope:** cash opening / powder UX changes; dropping `book_settings` company_* columns; allowlist / registration flag changes.

**Files changed:** `frontend/src/pages/ProfilePage.tsx`, `frontend/src/components/Topbar.tsx`, `frontend/src/pages/accounts/BookSettingsPage.tsx`, `frontend/src/App.tsx`, `frontend/src/api/client.ts`, `backend/app/routers/companies.py`, `backend/app/services/companies.py`, `backend/app/services/accounts.py`, `backend/app/schemas.py`, `backend/app/core/permissions.py`, `backend/tests/test_profile_company_v1705.py`.

## Spec v17.0.4 — Multi-tenant Phase 5 (company registration)

**Problem:** No way for a new business to onboard — Phases 1–4 isolated data and settings per company, but creating a second company still required manual SQL/admin work.

**Solution (Phase 5 — no new migration):**
- **`POST /api/companies/register`** (public, no auth) — request: `company_name` (required), optional address/phone/owner name, `email`, `password`. Response **201** + same JWT httpOnly cookie as signup; `UserOut` includes `company_id` / `company_name`.
- **Atomic service** (`register_company_with_owner`): create `Company` → owner `User` (`role=owner`, `is_active=true`) → seed `book_settings` (cash opening 0, header from company) → seed `bill_number_counters` (sales + purchase, `last_number=0`) → seed `jw_number_counters` (`last_number=0`). Any failure rolls back all. Record successful login event; optional audit `company_registered`.
- **`GET /api/companies/registration-status`** → `{ "allowed": bool }` for UI.
- **Feature flag:** `ALLOW_COMPANY_REGISTRATION` (default **false**). When false → register returns **403** `"Company registration is closed"`; Login UI hides “Register your company”. When true → rate-limited + password policy (v15.6); **does not** apply `ALLOWED_EMAILS` (new tenants are not on the Raj Agro allowlist).
- **Frontend:** `/register` (`CompanyRegisterPage`); `/signup` redirects to `/register`; link from Login when status allows; success → `/dashboard`.

**Distinction (keep all three):**
1. **Company register** (`/api/companies/register`) — new company + first owner; gated by `ALLOW_COMPANY_REGISTRATION`.
2. **Staff invite** — owner creates users on **Administration → Users** (same company); production staff path.
3. **Legacy `/api/auth/signup`** — still allowlisted via `ALLOWED_EMAILS`; attaches to **default company** (Raj Agro). Left for internal tests; UI registration uses company register only.

**Email:** still globally unique on `users.email` (Phase 6 may revisit per-company uniqueness). Duplicate → **409**.

**Raj Agro safety:** keep `ALLOW_COMPANY_REGISTRATION=false` in production; keep `ALLOWED_EMAILS` / `REQUIRE_ALLOWED_EMAILS` for staff lockdown.

**Explicit out-of-scope:** subscriptions/billing/plans; per-company email uniqueness; invite links / company slugs; Google OAuth company register; heavy master seeding (empty books OK).

**Files changed:** `backend/app/config.py`, `.env.example`, `backend/app/schemas.py`, `backend/app/services/companies.py`, `backend/app/routers/companies.py`, `backend/app/routers/__init__.py`, audit constants, `frontend/src/pages/CompanyRegisterPage.tsx`, `frontend/src/context/AuthContext.tsx`, `frontend/src/App.tsx`, `frontend/src/pages/LoginPage.tsx`, `frontend/src/api/client.ts`, `backend/tests/test_companies_v1704.py`, README.

## Spec v17.0.3 — Multi-tenant Phase 4 (per-company settings & counters)

**Problem:** After Phase 3, book settings and bill/JW number series were still global — only company 1 could use book settings (403 for others), and counters were shared.

**Solution (Phase 4 — migration `047_spec_v1703_per_company_settings_counters`):**
- **`book_settings`:** add `company_id` NOT NULL FK → `companies` + unique index; existing row → `company_id = 1`; keep `id` PK. Cash opening / company header / powder fields for Raj Agro unchanged.
- **`bill_number_counters`:** add `company_id`; composite PK `(company_id, bill_type)`; preserve `last_number` for company 1.
- **`jw_number_counters`:** add unique `company_id`; preserve `last_number` for company 1.
- **Behavior:** `get_book_settings` / `update_book_settings` by `user.company_id` (auto-create defaults for new companies from `companies.name`); remove Phase 3 `_require_default_company` / 403 guard; `preview_bill_number` / `next_bill_number` / `preview_job_number` / `next_job_number` take `company_id`; cash balance uses that company's opening; powder destination from that company's settings.
- Format stays `SB-…` / `PB-…` / `JW-…` per company (uniqueness already scoped by Phase 2).

**Preserve company 1:** do not reset `last_number` or wipe book settings.

**Auto-create:** missing settings/counters for a company start at opening `0` / sequences `1`.

**Deferred Phase 5:** public company registration (**done in v17.0.4**); optional per-company email uniqueness (still deferred).

**Explicit out-of-scope (at Phase 4):** no registration UI/API; no weakening `ALLOWED_EMAILS`; global unique email on users unchanged.

**Files changed:** `backend/alembic/versions/047_spec_v1703_per_company_settings_counters.py`, `backend/app/models/entities.py`, `backend/app/services/accounts.py`, `backend/app/routers/book_settings.py`, `backend/app/services/bills.py`, `backend/app/routers/bills.py`, `backend/app/services/job_work.py`, `backend/app/routers/job_work.py`, powder helpers, `scripts/clear_transactional_data.py`, `backend/tests/test_companies_v1703.py`.

## Spec v17.0.2 — Multi-tenant Phase 3: tenant-scoped API queries

**Problem:** Phase 2 stamped `company_id` on writes, but list/get/report queries remained global — Company A could see Company B data once a second tenant exists.

**Solution (Phase 3 only — no new migration):**
- Extend `backend/app/core/tenant.py`: `company_filter`, `scope_query`, `get_for_company`, `require_for_company` / `require_entity_company` (HTTP **404** if missing or wrong company — prefer 404 over 403 to avoid leaking existence).
- Scope **all** authenticated list / get / detail / report / audit / accounts reads by `company_id_for_user(current_user)`.
- **Routes / areas affected:** masters (products, brands, locations, bag_types, customers — list/search/get/update/delete); inventory; bills (list, picker, get, linked-entries, void-precheck, edit/void); payments (via parent bill); fulfillment (via parent bill); job work; processing jobs; bag change / transfer / disposal histories; cash book; bank accounts; expense categories; accounts summary / customer balances / statements; all `/api/reports/*` including dashboard-bundle; audit events; login history (join `User.company_id`; exclude null `user_id`); users admin list/update/disable (same company only).
- **Child tables** without `company_id` (bill lines, payments, fulfillment entries, processing batches/lines, JW lines/receipts, etc.): always load via parent that has `company_id`; never return a child of a foreign parent.
- **Writes:** keep Phase 2 stamp + `assert_entity_company`; mutates/voids load entity with company scope first (**404** if wrong company).
- **Book settings:** still singleton (id=1). Company `1` unchanged; if `company_id != 1` → **403** `"Book settings not yet multi-tenant"` on GET/PATCH. Do not split `book_settings` in Phase 3.
- **Bill / JW number counters:** still global until Phase 4 (documented limitation for multi-company test DBs).

**Raj Agro unchanged:** Only company 1 in production today; filtered reads return the same rows as before.

**Known deferrals (at Phase 3):**
- **Phase 4:** per-company `book_settings` + bill_number / jw_number counters (**done in v17.0.3**)
- **Phase 5:** registration page + `POST /api/companies/register` (**done in v17.0.4**)

**Explicit out-of-scope (at Phase 3):** no registration; no per-company settings/counters redesign; no change to global unique email / `ALLOWED_EMAILS`; no new migration (preferred).

**Files changed:** `backend/app/core/tenant.py`; routers/services for masters, inventory, bills, payments, fulfillment, operations/processing, job_work, cash_book, bank_accounts, expense_categories, accounts, reports, audit, login_history, users, book_settings; `backend/tests/test_companies_v1702.py`.

## Spec v17.0.1 — Multi-tenant Phase 2: company_id on business data

**Problem:** Phase 1 attached users to a company, but all business rows remained global — no schema for eventual tenant isolation.

**Solution (Phase 2 only):**
- Migration `046_spec_v1701_company_id_business`: add `company_id` NOT NULL FK → `companies` + index on masters (`products`, `brands`, `locations`, `bag_types`, `customers`), top-level ops (`inventory`, `bills`, `processing_jobs`, `job_work_orders`, `bag_changes`, `product_transfers`, `stock_disposals`, `cash_book_entries`, `bank_accounts`, `expense_categories`), and denormalized `audit_events` (backfill from `users.company_id` where possible; else `1`).
- Backfill all existing rows to `company_id = 1` (Raj Agro).
- Per-company unique indexes: master names `(company_id, lower(trim(...)))`; bills `(company_id, bill_number)`; job work `(company_id, job_number)`; inventory partial unique tuples include `company_id`.
- Create / mutation paths stamp `company_id` from logged-in user; `assert_entity_company` rejects cross-company FKs (400).
- Helper module: `backend/app/core/tenant.py`.

**Child tables deferred** (filter via parent in Phase 3): `bill_lines`, `payments`, fulfillment / processing / job-work line & receipt children, etc.

**Deferred (later phases):** Phase 3 tenant list/get filters (**done in v17.0.2**); Phase 4 per-company `book_settings` / counters (**done in v17.0.3**); Phase 5 registration (**done in v17.0.4**).

**Raj Agro unchanged:** Only company 1 exists today; unfiltered reads still correct until Phase 3.

**Explicit out-of-scope (at Phase 2):** no registration page; no tenant-scoped list/get filters; no per-company `book_settings` / bill or JW counters; no change to global unique email / `ALLOWED_EMAILS`.

**Files changed:** `backend/alembic/versions/046_spec_v1701_company_id_business.py`, `backend/app/models/entities.py`, `backend/app/core/tenant.py`, create paths in masters / bills / inventory / operations / job_work / processing / cash_book / bank_accounts / expense_categories / audit_log, `backend/scripts/seed_bag_types.py`, `backend/tests/test_companies_v1701.py`.

## Spec v17.0.0 — Multi-tenant Phase 1: Company model + users belong to a company

**Problem:** Single-tenant deployment with no foundation for multiple businesses sharing one app instance.

**Solution (Phase 1 only):**
- `companies` table (migration `045`): `id`, `name`, `address_line`, `phone`, `is_active`, `created_at`.
- Default company inserted from `book_settings` id=1 (`company_name` or `'Raj Agro'`, address, phone).
- `users.company_id` NOT NULL FK → `companies`; all existing users backfilled to default company.
- `CompanyOut` schema; `UserOut` adds `company_id`, optional `company_name`.
- `GET /api/companies/me` (authenticated).
- `/api/auth/me` includes `company_id`.
- Admin user create: `company_id` = admin's `company_id`.
- Signup / Google new users: assign default company — no registration endpoint.

**Raj Agro unchanged:** All business data remains global; no tenant query filters; app behaviour as today.

**Roadmap (not in v17.0.0):**
- **Phase 2:** `company_id` on business tables (bills, inventory, customers, etc.)
- **Phase 3:** Tenant query filters on reads/writes
- **Phase 4:** Per-company `book_settings`
- **Phase 5:** Registration page + `POST /api/companies/register` (**done in v17.0.4**)

**Explicit out-of-scope:** no registration page; no `company_id` on business tables; no tenant filters; no change to global unique email; no weakening `ALLOWED_EMAILS`; no per-company `book_settings`.

**Files changed:** `backend/app/models/entities.py`, `backend/alembic/versions/045_spec_v1700_companies.py`, `backend/app/schemas.py`, `backend/app/services/companies.py`, `backend/app/services/users.py`, `backend/app/routers/companies.py`, `backend/app/routers/auth.py`, `backend/app/routers/users.py`, `backend/app/routers/__init__.py`, `frontend/src/api/client.ts`, `backend/tests/test_companies_v1700.py`.

## Spec v16.0.22 — Hybrid master picker (browse + word search)

**Problem:** Async master pickers required typing before showing options, so users could not quickly browse available items.

**Solution behavior rules:**
- Keep debounced async word search (typed query) as-is for performance.
- On dropdown open with empty query, fetch only first page (`MASTER_SEARCH_LIMIT`) and show those options.
- Show helper hint: **"Showing first N — type to filter"**.
- If query has text, run normal typed search path.

**Performance guardrails:**
- No form-time full master dump.
- No `BULK_FETCH_LIMIT` pattern reintroduced.
- No infinite scroll in this version.

**Files changed:** `frontend/src/components/ui/AsyncSearchCombobox.tsx`.

**Explicit out-of-scope:** no infinite scroll, no full-list fetch, no migration.

## Spec v16.0.21 — Default list page size 25

**Change:** Paginated list endpoints and UI default to **25** rows per page (`DEFAULT_LIMIT` / `DEFAULT_PAGE_LIMIT`), down from 50. Explicit `limit=` query params and form bulk fetch (`limit=500`) unchanged.

**Inventory note:** Pagination counts **inventory rows**, not product groups. Rows for the same product (different brand/bag/location/owner) can split across page boundaries (e.g. row 25 on page 1, row 26 on page 2) even though the UI groups by product when rendering a page.

**Files:** `backend/app/core/pagination.py`, `frontend/src/api/client.ts`.

## Spec v16.0.20 — Fulfillment dialog layout polish + bill edit idempotency fix

**Problem:** Deliver/receive dialog sections stacked vertically and required extra scrolling; quantity values in stat cards wrapped awkwardly (`10` / `bags`). Bill edit save path referenced `idempotencyHeaders` in a file that only imported `idempotencyHeadersOptionalAuth`, causing runtime error when editing discount/adjustment.

**Solution:** In `FulfillmentActionDialog`, keep billed location banner at top and render product/context + delivery/receive details in a responsive two-column layout (`xl` and above). In `FulfillmentActionPanels`, enforce single-line quantity values with `whitespace-nowrap` and tuned font sizing. In `BillFormPage`, use `idempotencyHeadersOptionalAuth(idemKey())` for edit PATCH headers.

**Files changed:** `frontend/src/components/FulfillmentActionDialog.tsx`, `frontend/src/components/FulfillmentActionPanels.tsx`, `frontend/src/pages/BillFormPage.tsx`.

**Tests:** Frontend build (`npm run build`) passes after changes.

## Spec v16.0.19 — Backdated transaction dates (past only)

**Problem:** Payments, fulfillment, cash book, and job work receive/return always stamped **now** — no way to record something that happened earlier.

**Solution:** Optional date field on create forms (defaults to today, `max` = today). API accepts optional date fields with future-date rejection. **Past dates require `X-Void-Authorization`** (admin void password or user login password). UI prompts via `BackdateAuthDialog` before submit when date &lt; today.

**UI:** `BusinessDateField` component; updated `PaymentPage`, `FulfillmentActionDialog`, `CashBookEntryFormPage` (create only), `JobWorkFulfillmentActionDialog`.

**Unchanged:** Bill create and job work order create already had editable dates. Operations (bag change, transfer, disposal, processing batches) remain server-timestamped.

**Tests:** `tests/test_backdate_transactions_v16019.py`.

## Spec v16.0.18 — Processing input: no JW order picker

**Problem:** Processing **Input** tab showed an optional **Job work order** dropdown (`JW-000001`, etc.) that did not affect stock filtering — only `owner_type` and `customer_id` filter job_work inventory. Users confused it with a required filter.

**Solution:** Remove the picker from `ProcessingJobPage` input lines. Job work input still requires **Stock owner = Job work** + **Customer**; available stock and validation unchanged.

**Unchanged:** DB column `processing_input_lines.job_work_order_id` and API field remain optional for legacy rows; sales bill lines may still link `job_work_order_id`; JW order void checks processing links unchanged.

**Files changed:** `frontend/src/pages/ProcessingJobPage.tsx`.

## Spec v16.0.15 — CI pipeline (go-live drawback #38)

**Problem:** No automated checks on code change — tests and frontend build had to be run manually before releases.

**Solution:** GitHub Actions workflow `.github/workflows/ci.yml`:

| Job | Runner | Steps |
|-----|--------|-------|
| `backend-tests` | `ubuntu-latest`, Python 3.11 | venv → `pip install -r requirements.txt -r requirements.lock` → `python -m unittest discover -s tests -p "test_*.py"` |
| `frontend-build` | `ubuntu-latest`, Node 18 | `npm ci` → `npm run build` |

**Triggers:** `push` and `pull_request` targeting `main` or `master`.

**CI env:** Dummy `JWT_SECRET` only — no production secrets, no `DATABASE_URL` from GitHub secrets. PostgreSQL-only tests remain skipped unless `TEST_DATABASE_URL` is set (not in CI). No `reset_db`, `clear_transactional_data`, or `alembic` against a real DB.

**Optional (non-blocking):** `pip-audit` after backend install; `npm audit --audit-level=high` after frontend install (`continue-on-error: true`).

**Local parity:**

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m unittest discover -s tests -p "test_*.py"

cd ..\frontend
npm ci
npm run build
```

**Out of scope:** Deploy automation, production DB access, E2E browser tests.

**Files changed:** `.github/workflows/ci.yml`, `README.md`.


