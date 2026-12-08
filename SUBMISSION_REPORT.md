# Assessment Submission Documentation

## 1. Important Prompts Used During Development
1. **Architecture & Schema Design**: *"Design a Next.js 14 App Router full-stack structure with Mongoose schemas for User and Issue, ensuring every Issue references userId and supports Priority (Low, Medium, High) and Status (Open, In Progress, Resolved)."*
2. **Edge-Compatible JWT Auth**: *"Implement JWT authentication using HTTP-only cookies and Next.js middleware using the `jose` library so token verification works in Edge runtime without Node crypto errors."*
3. **Ownership-Enforced REST APIs**: *"Create REST API endpoints `/api/issues` and `/api/issues/[id]` with input validation, regex-safe title search, status/priority filtering, and strict userId ownership checks."*
4. **Responsive Dashboard UI**: *"Build a clean React dashboard client with summary stat cards, debounced title search, status/priority dropdown filters, create/edit modal, and delete confirmation dialog."*

---

## 2. Test Cases Performed

| Test Case ID | Scenario | Steps Executed | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | **User Registration & Auth Persistence** | Registered a new user (`alice@test.com`), verified MongoDB stored hashed password, refreshed `/dashboard`. | Account created, HTTP-only cookie set, user stays logged in after refresh. | Passed — Password hashed via `bcryptjs`, cookie `issue_tracker_token` persisted. | **PASS** |
| **TC-02** | **Issue CRUD & Search/Filter** | Created 3 issues with different priorities/statuses; searched by partial title; filtered by `High` priority; updated status to `Resolved`; deleted 1 issue after confirmation. | Accurate filtered list returned; updates persisted in MongoDB; confirmation required before deletion. | Passed — All CRUD operations and combined search/filters worked seamlessly. | **PASS** |
| **TC-03** | **Cross-User Authorization Isolation** | Logged in as User A, copied Issue ID, logged out, logged in as User B, attempted `PATCH` and `DELETE` on User A's Issue ID via API. | API rejects request with `404 Not Found` and does not expose or modify User A's issue. | Passed — Atomic query `{ _id: id, userId: user.userId }` blocked cross-user access. | **PASS** |
| **TC-04** | **Unauthenticated Route Guard** | Cleared cookies / logged out and navigated directly to `/dashboard` and called `GET /api/issues`. | Redirected to `/login` on UI route; `401 Unauthorized` returned on API route. | Passed — `middleware.ts` intercepted both requests properly. | **PASS** |

---

## 3. Bug / Improvement Identified & Fixed in AI-Generated Code

### Issue 1: Edge Runtime Compatibility in Next.js Middleware (`jsonwebtoken` vs `jose`)
- **Problem**: Initial AI-generated authentication code used the standard `jsonwebtoken` library inside `src/middleware.ts`. Because Next.js Middleware runs in the **Edge Runtime**, Node's native `crypto` module required by `jsonwebtoken` throws a runtime error during build/execution.
- **Fix**: Replaced `jsonwebtoken` with the Web Crypto-based **`jose`** library (`SignJWT` and `jwtVerify`), enabling seamless JWT verification in both Edge Middleware and Node API routes.

### Issue 2: ReDoS / Regex Injection & Cross-User ID Enumeration
- **Problem**: Initial search implementation passed raw user input directly into MongoDB `$regex: search`, which crashes if a user types special regex characters like `(` or `[`. Additionally, fetching by `_id` before checking `userId` leaked whether an issue ID existed to unauthorized users.
- **Fix**: Added an `escapeRegex()` sanitizer on search queries and updated `PATCH`/`DELETE` handlers to use atomic `findOneAndUpdate({ _id: id, userId: user.userId })` and `findOneAndDelete({ _id: id, userId: user.userId })`.
