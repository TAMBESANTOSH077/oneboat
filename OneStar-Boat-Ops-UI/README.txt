ONE STAR – BOAT OPERATIONS & ACCOUNTS
UI/UX clickable prototype (HTML + CSS + JavaScript)
====================================================

HOW TO OPEN
-----------
1. Unzip the folder.
2. Double-click  index.html  (Chrome / Edge / Firefox; works offline, nothing to install).
3. Choose a role on the sign-in screen and click "Sign in".
   - Owner / Admin ......... everything, both boats
   - Manager / Accountant .. entries, receipts, ledgers, reports
   - Boat Operator ......... sales, diesel and expenses for one boat only
   - Read-only Viewer ...... dashboards and reports, no editing
4. To demo on a phone, copy the folder to the phone or host it on any static web
   space, and open index.html in Chrome. Bottom navigation and the "+" button appear on mobile.

WHAT IS INSIDE
--------------
index.html        App shell (login, sidebar, top bar, mobile bottom bar)
css/style.css     All styling, responsive (mobile-first) layout
js/data.js        Demo data – boats, buyers, fish types, vendors, staff from the SRS;
                  about 3 months of sample transactions generated around today's date
js/app.js         All screens, forms, calculations and reports

SCREENS (mapped to the SRS)
---------------------------
Dashboard ............. SRS 7 / 7.1  (sales, collections, outstanding, expenses, net cash)
Fish Sales ............ SRS 6.2      (multi-line sale, qty x rate, manual amount flag,
                                       "77 boxes x 33.5 kg + 8 kg" breakdown kept as written,
                                       draft/confirmed/void, duplicate warning, print statement)
Buyer Receipts ........ SRS 6.3      (split across invoices, on-account credit, reversal)
Buyer Ledger .......... SRS 6.3      (statement with running balance, ageing buckets)
Expenses & Bills ...... SRS 6.4      (paid-now expense or vendor bill on credit, attachments)
Vendor Payables ....... SRS 6.4      (vendor ledger, pending bills, part-payments)
Diesel ................ SRS 6.5      (litres, amount, station, auto price per litre)
Staff & Payments ...... SRS 6.6      (salary, advance, bonus)
Reports ............... SRS 7        (10 reports, Excel/CSV export, PDF via print)
Masters & Users ....... SRS 5, 6.1   (add / inactivate masters, roles & boat access)
Audit Log ............. SRS 9        (who changed what, old -> new, reason)
Global search ......... SRS 8        (buyer, vendor, ref, amount)

IMPORTANT – PROTOTYPE LIMITS
----------------------------
- This is a front-end demo only. There is no server, real login or shared database.
- Entries you add are saved in this browser only (localStorage).
  "Reset demo data" on the sign-in screen restores the original sample data.
- All names, phone numbers and amounts in the demo data are sample values,
  except the master names taken from the SRS.
- Real authentication, multi-user database, backups, Excel migration and hosting
  are part of the Phase 1 development described in the SRS.
