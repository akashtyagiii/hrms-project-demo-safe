# HRMS Project — People Operations Suite (Sanitized Demo)

Outstanding-UI demo of a full HRMS. **Fake seed data only — no company code, name, logo, real users, secrets, or database dump.** Name used everywhere: **HRMS Project** only.

## Run
```bash
npm start
# http://localhost:4173
```
Demo logins (fake, password `demo1234` for all):
- `demo@example.com` — Admin (full access)
- `priya@example.com` — Manager (team approvals)
- `rahul@example.com` — Employee (self service; approvals blocked by RBAC)

## Modules (13)
Dashboard (live clock, stats, charts, announcements, pending approvals) • Employees directory + search • Recruitment kanban • Onboarding tracker • Attendance clock in/out • Leave apply/approve/reject + balances • Payroll run + payslips • Performance goals • Expenses approve • Asset inventory • Documents & policies • Helpdesk tickets • Reports & analytics • Roles & Access (RBAC matrix)

## UI
Pro SaaS design: gradient hero login with one-click role switch, dark sidebar navigation, animated cards/charts (bars + donut), kanban pipeline, modals, toasts, hover micro-interactions, fully responsive. Zero dependencies — vanilla HTML/CSS/JS.

## Architecture
```
Browser (public/index.html)
  -> Node HTTP API (server.js, no dependencies)
     -> JWT auth (HS256, 1h) -> RBAC check -> in-memory fake store
```
RBAC enforced server-side: approve leave/expenses = admin+manager, add asset = admin only (employee gets 403 — verified).

## 2-minute walkthrough
1. Login as Admin → dashboard: stats, live attendance clock, charts, pending approvals.
2. Tour sidebar: Employees → Recruitment kanban → Payroll → Performance → Reports.
3. Apply leave (modal), approve it. Logout, login as Employee, try approving → RBAC toast.
4. Clock in/out, add an asset, resolve a helpdesk ticket.
5. Explain JWT: header.payload.signature, signed not encrypted, short expiry.

## Deploy note
Static frontend + Node API. For Vercel, the repo needs `api/index.js` + `vercel.json` wrappers around `server.js` (as in the previous deploy) — push updated `public/index.html`, `server.js`, `README.md` to the public demo repo and redeploy.
