# Code0 development experience

This log records five real activities from the LostLink implementation. Code0/CodeZero assisted with planning, implementation, and automated checks. The project owner's manual verification is stated separately from tests run by the coding agent; no other manual workflow is claimed.

## 1. Project architecture and initial setup

- **Development problem:** The starting checkout had only a minimal README, without a client/server structure or run scripts.
- **How Code0 helped:** It planned the work in stages and created the npm workspaces, Vite/React client shell, Express/Mongoose API shell, and shared environment setup.
- **What I independently reviewed and verified:** I independently verified that the frontend and backend start and that the backend health endpoint responds.
- **Changes made after verification:** The first server test exposed a duplicate Mongoose email-index warning. The duplicate index declaration was removed and the test suite rerun.
- **Final outcome:** The project has separate client and server workspaces and a working health endpoint. `npm install` completed with 431 packages; its install-time vulnerability report is recorded in the README.

## 2. Authentication and session flow

- **Development problem:** Users need secure accounts and a way to leave and return without exposing password hashes.
- **How Code0 helped:** It implemented password hashing, JWT authentication, account/profile routes, and client-side session handling.
- **What I independently reviewed and verified:** I independently tested user registration, logout, and a subsequent login.
- **Changes made after verification:** Automated API coverage was added for duplicate registration and login, and API responses explicitly return public user fields only.
- **Final outcome:** The registration/logout/login flow was manually verified by me. Password-hash handling and duplicate registration are covered by automated tests; I have not claimed a manual test of those cases.

## 3. Lost and found report workflow

- **Development problem:** Community reports need to be searchable while edits, deletion, and resolution remain restricted to their creators.
- **How Code0 helped:** It implemented report models, validation, search/filter endpoints, owner checks, report forms, and report detail/list pages.
- **What I independently reviewed and verified:** I independently created a lost-item report. I have not manually verified the other report operations.
- **Changes made after verification:** Supertest workflows were added for report search/filter, edits, deletion, unauthorized changes, and database-derived dashboard statistics.
- **Final outcome:** Lost-report creation is manually verified by me. The additional report workflows have automated test coverage only.

## 4. Smart matching and claim management

- **Development problem:** Lost and found items need explainable suggestions, plus a controlled way for an owner to review a claim.
- **How Code0 helped:** It implemented the deterministic weighted matcher and owner-authorized claim submission/review flow.
- **What I independently reviewed and verified:** I have not manually verified the matching or claim workflows.
- **Changes made after verification:** Automated cases cover perfect, partial, unrelated, and date-decayed match scores; claim submission; self-claim prevention; unauthorized review; approval and report resolution; and rejection without resolving the report.
- **Final outcome:** Matching and claim behavior passed the automated backend suite. These results are not represented as manual verification.

## 5. Validation, dependency review, and automated checks

- **Development problem:** The assessment needs evidence that major API behavior and the client build are checked, and that setup risks are disclosed.
- **How Code0 helped:** It added server/client tests and ran the planned checks, then documented their actual output and the install-time dependency warning.
- **What I independently reviewed and verified:** My manual checks are limited to the startup, health, authentication, and lost-report actions listed above. I have not manually verified other UI/API workflows.
- **Changes made after verification:** A Mongoose warning was corrected; README test results were kept distinct from manual checks; install-reported dependency vulnerabilities remain explicitly listed as unresolved.
- **Final outcome:** The coding agent ran the server suite (15 tests passed), client suite (1 test passed), and production client build (succeeded). The install reported 15 vulnerabilities (6 moderate, 2 high, 7 critical); a package audit/fix remains outstanding.
