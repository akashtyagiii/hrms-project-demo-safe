# HRMS Demo (Sanitized)

Safe demo inspired by a private HRMS project. **No company code, name, logo, real users, secrets, or database dump.**

## Run
```bash
npm start
# http://localhost:4173
```
Demo logins (fake): `demo@example.com / demo1234` (admin), `priya@example.com / demo1234` (manager), `rahul@example.com / demo1234` (employee).

## Modules
- JWT auth (HS256 demo token, 1h expiry)
- RBAC: admin / manager / employee (approve leave = admin+manager, add asset = admin only)
- Leave: apply, approve/reject
- Attendance: clock in/out
- Inventory: asset list, add asset
- Fake in-memory seed data only

## Architecture
```
Browser (public/index.html)
  -> Node HTTP API (server.js, no dependencies)
     -> Auth middleware (JWT verify) -> RBAC check -> in-memory store
```
Production version concept (explain only): React + TypeScript frontend, Node/Express API, PostgreSQL, refresh-token rotation, httpOnly cookies, MFA, Redis rate limiting.

## 2-minute walkthrough
1. Login as admin, show dashboard stats.
2. Apply leave as employee, approve as manager — RBAC difference.
3. Clock in/out attendance.
4. Add inventory asset as admin; employee gets 403.
5. Explain JWT: header.payload.signature, signed not encrypted, short expiry.

## Before sharing
Private repo only, password-protected/unlisted host, remove after interview. Portfolio line: "HRMS Platform — private company project, demo on request."
