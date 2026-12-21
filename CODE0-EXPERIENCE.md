# Code0 development experience

This log records work actually performed in the current CodeZero-assisted development session. The coding agent performed the listed code and command checks; the project owner has not yet independently reviewed the implementation. No user review or manual browser verification is claimed.

## 1. Architecture and initial setup

- **Development problem:** The checkout contained only a minimal README, so there was no application structure, package setup, or way to run a client and API together.
- **How Code0 helped:** The work was planned in reviewable stages and the repository was inspected before the client/server workspace layout and run conventions were created.
- **Reviewed and verified:** The agent reviewed the generated workspace structure and ran `npm install`, which completed and installed 431 packages.
- **Changes after verification:** The first server test surfaced a duplicate email index warning; the duplicate schema index declaration was removed.
- **Outcome:** The repository has separate Vite/React and Express/Mongoose workspaces. Installation also reported 15 dependency advisories; these still need a separate audit.

## 2. Authentication and report API

- **Development problem:** Public item discovery must coexist with private account data and owner-only report changes.
- **How Code0 helped:** The implementation separated route validation, authentication middleware, controllers, models, and centralized error handling.
- **Reviewed and verified:** The agent ran Supertest checks for input validation, missing authentication, malformed report IDs, duplicate account registration, login, report search/filter, edits, deletion, and unauthorized modifications.
- **Changes after verification:** Duplicate-index noise was removed, request validation was tightened, and tests were expanded from unauthenticated checks to MongoDB-backed account/report workflows.
- **Outcome:** The verified server suite covers the main auth/report workflows and does not return password hashes. Human security and code review remain outstanding.

## 3. Deterministic matching engine

- **Development problem:** The product needs useful lost/found suggestions without external AI calls or nondeterministic scoring.
- **How Code0 helped:** A standalone scoring service was implemented with explicit attribute weights and deterministic text/date comparisons.
- **Reviewed and verified:** The agent checked perfect, partial, date-decayed, and unrelated score cases in unit tests and used the same matcher in match endpoints and dashboard statistics.
- **Changes after verification:** Match results were constrained to open found reports in the lost report's category, ranked by score, and exposed with matching-attribute labels.
- **Outcome:** The score is reproducible and explainable; it remains a suggestion and does not establish ownership.

## 4. Claim ownership and recovery flow

- **Development problem:** Claimants need a private way to describe proof, and only the report owner should decide whether a claim succeeds.
- **How Code0 helped:** Claim submissions and reviews were separated from report endpoints and guarded by report-owner checks.
- **Reviewed and verified:** The agent tested valid claim submission, self-claim prevention, unauthorized review, owner approval and report resolution, and owner rejection without resolving the report.
- **Changes after verification:** Approval closes the report and rejects other pending claims for the same report; duplicate claims are constrained by a compound database index.
- **Outcome:** The primary claim lifecycle is covered by API tests. Manual UI walkthrough and human review have not yet been performed.

## 5. Responsive frontend and automated checks

- **Development problem:** The requested experience spans several connected flows and must remain usable across mobile and desktop layouts.
- **How Code0 helped:** Reusable layouts, form/card components, shared API/auth/toast contexts, loading and empty states, and route-based pages were added incrementally.
- **Reviewed and verified:** The agent ran the client registration-validation test and Vite production build. It also ran the server suite against an isolated in-memory MongoDB.
- **Changes after verification:** Filters gained status selection, inactive navigation badges were removed, report errors got a not-found state, and final UI controls were connected to actual routes/actions.
- **Outcome:** Automated tests and the production client build pass. Browser screenshots and a live walkthrough against a configured MongoDB have not been performed.
