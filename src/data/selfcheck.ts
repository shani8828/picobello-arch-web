// Security self-check. Generated from the same list as
// arch/17-security-self-check.txt; edit both together.
export interface Check { id: string; check: string; how: string; by: string; done?: string }
export interface CheckGroup { id: string; name: string; items: Check[] }

export const plan: [string, string, string][] = [
  [
    "M1",
    "6-15 Nov",
    "Security tools switched on in CI (gitleaks, npm audit / OSV, Semgrep, Renovate); auth, 2FA and permission middleware built with their tests."
  ],
  [
    "M2-M4",
    "16 Nov-20 Dec",
    "Each feature ships with its own checks; the items for a milestone are ticked when that milestone is reached."
  ],
  [
    "M4",
    "14-20 Dec",
    "First OWASP ZAP scan of staging (Back Office and Owner Portal; the guest journey gets its own scan in Phase 1b)."
  ],
  [
    "M5",
    "21 Dec-5 Jan",
    "Walk through every item for Phase 1a, fix findings, run ZAP and the header / TLS checks on production; sign-off with the dress rehearsal."
  ],
  [
    "M7",
    "11 Jan-24 Apr",
    "Phase 1b items (guest links, payments, badges, AI feed) ticked while the guest journey is built, then ZAP again; sign-off before the first guests."
  ],
  [
    "After",
    "from 11 Jan",
    "Monthly ZAP scan and dependency review; optional outside expert review before Phase 2, starting from this list."
  ]
];

export const groups: CheckGroup[] = [
  {
    "id": "A",
    "name": "Guest links and sessions",
    "items": [
      {
        "id": "A1",
        "check": "Link token is 32 random bytes; only its SHA-256 hash is stored",
        "how": "Unit test of the generator; look in stays: no raw token anywhere",
        "by": "M7",
        "done": "stay-link test: the token is random, only its hash is stored, and tampering fails"
      },
      {
        "id": "A2",
        "check": "Link stops working after departure + 1 day",
        "how": "Test with the clock set after departure: locked page, API answers 401",
        "by": "M7",
        "done": "guest API test: the link stops at the end of the day after departure (Lenk time)"
      },
      {
        "id": "A3",
        "check": "Token is swapped for a session cookie (HttpOnly, Secure, SameSite=Lax)",
        "how": "Playwright checks the cookie flags; the token is not sent again",
        "by": "M7",
        "done": "guest API test: the token is swapped for an HttpOnly, Secure, SameSite=Lax cookie and is not needed again"
      },
      {
        "id": "A4",
        "check": "Guessing tokens gets nowhere",
        "how": "Script tries 50 random tokens: rate limit hits, and unknown and expired tokens get the same answer",
        "by": "M7",
        "done": "guest API test: unknown, malformed, expired and revoked links get the same answer; guessing hits the rate limit, also with a rotating X-Forwarded-For"
      },
      {
        "id": "A5",
        "check": "Guest A can never read or change guest B's stay",
        "how": "Automated test with two stays against every /guest endpoint",
        "by": "M7",
        "done": "guest API test: a session only ever sees its own stay; every guest view reads only that stay; forged cookies fail"
      },
      {
        "id": "A6",
        "check": "Back office can revoke a link and it stops at once",
        "how": "Revoke on staging, open the old link: locked",
        "by": "M7",
        "done": "guest API test: revoking the link ends existing sessions at once"
      },
      {
        "id": "A7",
        "check": "Token never appears in logs, Sentry or other sites",
        "how": "Search logs after an E2E run; Referrer-Policy checked on the Maps link",
        "by": "M7",
        "done": "guest E2E run with full request logs: none of the link tokens appears in any logged request; tokens are scrubbed before Sentry; no-referrer on the Guest App and the Maps link"
      }
    ]
  },
  {
    "id": "B",
    "name": "Owner and staff login",
    "items": [
      {
        "id": "B1",
        "check": "Owner magic link: valid 15 minutes, one use",
        "how": "Use it twice, and once after 16 minutes: both rejected",
        "by": "M2",
        "done": "API test: the magic link logs the owner in once"
      },
      {
        "id": "B2",
        "check": "Login pages never reveal whether an email exists",
        "how": "Same answer for a known and an unknown email",
        "by": "M2",
        "done": "API test: owner, staff and unknown emails get the same answer; only the owner gets mail"
      },
      {
        "id": "B3",
        "check": "Logout ends the session on the server",
        "how": "Log out, reuse the old cookie: 401",
        "by": "M2",
        "done": "API test: logout ends the session on the server"
      },
      {
        "id": "B4",
        "check": "2FA (TOTP or passkey) is mandatory for every staff role",
        "how": "Staff user without 2FA cannot open the Back Office",
        "by": "M1",
        "done": "API test: staff without 2FA get only /me, every other route answers 403 TWO_FACTOR_REQUIRED"
      },
      {
        "id": "B5",
        "check": "Staff session 12 hours; refunds, settings and users ask to log in again",
        "how": "Try a refund with an old session: re-auth asked",
        "by": "M7",
        "done": "API test: a staff session ends after 12 hours (401 SESSION_EXPIRED); owner sessions keep 30 days"
      },
      {
        "id": "B6",
        "check": "Login and magic-link requests are rate limited",
        "how": "20 wrong attempts in a row: blocked for a while",
        "by": "M1",
        "done": "API test: login attempts are rate limited per client IP; a rotating X-Forwarded-For does not help"
      },
      {
        "id": "B7",
        "check": "Passwords only stored hashed (Better Auth), minimum 12 characters",
        "how": "Look in the users table; try a short password",
        "by": "M1",
        "done": "API test: a short password is refused when creating staff"
      }
    ]
  },
  {
    "id": "C",
    "name": "Permissions",
    "items": [
      {
        "id": "C1",
        "check": "Every row of the permission matrix has an automated test for every role",
        "how": "Matrix test suite runs in CI; grows with each feature",
        "by": "M5",
        "done": "permission-coverage test: every published operation is in the matrix and every role is called on every route"
      },
      {
        "id": "C2",
        "check": "Permissions are checked in the API, not only hidden in the UI",
        "how": "Call Back Office endpoints directly with an owner session: 403",
        "by": "M2",
        "done": "the permission-matrix test calls every API route as every role (an owner session on a Back Office route gets 403); a route behind a feature flag still answers 403 first"
      },
      {
        "id": "C3",
        "check": "Owners see only their own units; guest stays only as \"occupied\"",
        "how": "Owner A asks for owner B's calendar: 403; no guest names in owner responses",
        "by": "M2",
        "done": "another owner gets 404 for a unit's quota, calendar and reservations (not visible = not found, so ids cannot be probed); the owner calendar shows guest stays only as \"occupied\", without names"
      },
      {
        "id": "C4",
        "check": "Staff only see the houses assigned to them",
        "how": "Staff of house 1 asks for a stay in house 2: 403",
        "by": "M2",
        "done": "API and domain tests: the back office of one house sees only that house"
      },
      {
        "id": "C5",
        "check": "Changing an id in a URL never shows someone else's data",
        "how": "Swap ids in stays, payment requests, guest cards, documents",
        "by": "M4",
        "done": "id-swap test: another house's or owner's id answers 404 (not visible), never the data"
      },
      {
        "id": "C6",
        "check": "The API database user cannot change or delete ledger rows",
        "how": "UPDATE on ledger entries as the API user: database error",
        "by": "M2",
        "done": "database test: the API user can insert ledger rows but not update or delete them; even the schema owner cannot"
      },
      {
        "id": "C7",
        "check": "Every write is in the audit log (who, when, before, after)",
        "how": "Do 10 different actions, find all 10 in the audit log",
        "by": "M4",
        "done": "API tests: edits write before/after into the audit log (houses, units, owners, 2FA and password changes)"
      }
    ]
  },
  {
    "id": "D",
    "name": "Payments and money",
    "items": [
      {
        "id": "D1",
        "check": "Card data never touches our servers",
        "how": "Network tab: card fields load from Stripe only (Embedded Checkout)",
        "by": "M7",
        "done": "guests pay on Stripe's hosted Checkout page; a scan test fails if an app gets a card field or Stripe.js; the booking door refuses card fields"
      },
      {
        "id": "D2",
        "check": "Prices are calculated on the server; the browser cannot change an amount",
        "how": "Change the amount in the request body: ignored or rejected",
        "by": "M7",
        "done": "booking API test: an amount, total, price lines or card field in the body is refused (400) and nothing runs; the price is computed on the server"
      },
      {
        "id": "D3",
        "check": "Stripe webhooks are checked by signature",
        "how": "Send a fake or altered webhook: 400, nothing booked",
        "by": "M7",
        "done": "webhook test: a forged or missing Stripe signature is refused and never stored"
      },
      {
        "id": "D4",
        "check": "A payment is booked once, even if Stripe sends it twice",
        "how": "Replay the same event: still one ledger transaction (idempotency)",
        "by": "M7",
        "done": "webhook test: a duplicate event is ignored (inbox by event id, else by body hash)"
      },
      {
        "id": "D5",
        "check": "Ledger is append-only and every transaction balances",
        "how": "Try UPDATE / DELETE in SQL: blocked by trigger; nightly balance check is zero",
        "by": "M2",
        "done": "database test: ledger rows cannot be changed; the nightly balance check records ok when every transaction balances and alerts otherwise"
      },
      {
        "id": "D6",
        "check": "Two guests can never pay for the same night",
        "how": "Two parallel quotes for the same night: only one gets the hold",
        "by": "M7",
        "done": "booking test: a double submit never books the nights twice; an overlapping stay is refused by an exclusion constraint"
      },
      {
        "id": "D7",
        "check": "Refunds only for back office, bookkeeping and admin, with re-auth",
        "how": "Try a refund as owner and as guest: 403",
        "by": "M7",
        "done": "refunds only for back office, bookkeeping and admin (permission matrix: owner and guest 403); a refund needs a login of the last 15 minutes (API test)"
      },
      {
        "id": "D8",
        "check": "Stripe key is a restricted key with only the rights we use",
        "how": "Check the key permissions in the Stripe dashboard",
        "by": "M7"
      },
      {
        "id": "D9",
        "check": "Nightly reconciliation finds payments that are not in the ledger",
        "how": "Create a payment in the Stripe dashboard only: it appears on the list",
        "by": "M7",
        "done": "nightly job lists Stripe's succeeded payments of 35 days; one made only in the Stripe dashboard goes on the Payments page list until cleared (module and browser test)"
      }
    ]
  },
  {
    "id": "E",
    "name": "Webhooks and integrations",
    "items": [
      {
        "id": "E1",
        "check": "Lodgify webhook uses a long random secret path; the booking is always re-fetched by id",
        "how": "Post a fake payload: nothing changes except a re-fetch",
        "by": "M2",
        "done": "sync test: the Lodgify webhook re-fetches the booking by id and ignores the body content"
      },
      {
        "id": "E2",
        "check": "Scheduler job endpoints only accept Google-signed calls (OIDC)",
        "how": "Call a job endpoint without a token: 401",
        "by": "M1",
        "done": "cron test: the job endpoints accept only Google-signed (OIDC) calls"
      },
      {
        "id": "E3",
        "check": "Vendor keys (Lodgify, Stripe, Feratel, SALTO, Postmark) only in Secret Manager, per environment",
        "how": "gitleaks on repo and images; staging and production keys differ",
        "by": "M4"
      },
      {
        "id": "E4",
        "check": "Badge access exactly matches the stay and ends on cancellation",
        "how": "SALTO test site: badge works 16:00 to 10:00, moves at 10:00, refused after cancel",
        "by": "M7",
        "done": "access test: the grant follows check-in, extension and late check-out, and ends on cancellation"
      },
      {
        "id": "E5",
        "check": "Feratel gets only the needed fields; ID number only if legally required",
        "how": "Compare the sent payload with the field list in Integrations",
        "by": "M4",
        "done": "check-in test: Feratel gets the registration fields only, no contact data or amounts; the ID document only for the adult"
      },
      {
        "id": "E6",
        "check": "Text from outside (Lodgify, dataCycle, guests) is shown as text, never run",
        "how": "Put <script> in a listing text and a guest name: shown as plain text",
        "by": "M4",
        "done": "Back Office e2e: markup in guest data is shown as text; outgoing Feratel text is escaped"
      },
      {
        "id": "E7",
        "check": "Failed vendor calls are retried and never lost silently",
        "how": "Make the fake adapter fail: retries, then visible on the Integrations page",
        "by": "M2",
        "done": "lodgify.push retries over the 6-hour curve, then the stay shows the block as failed and the error is on the Integrations page; the last failure goes to the dead-letter queue and logs job_failed_final; a failed regional.sync is recorded and the last good data stays"
      }
    ]
  },
  {
    "id": "F",
    "name": "Personal data (revDSG)",
    "items": [
      {
        "id": "F1",
        "check": "All personal data stays in Zurich: database, files, logs, backups",
        "how": "Check every resource location in Terraform and in the GCP console",
        "by": "M4"
      },
      {
        "id": "F2",
        "check": "App code on the CDN contains no personal data",
        "how": "Search the built frontend files for test names and emails",
        "by": "M1",
        "done": "built Back Office, Owner Portal and Guest App scanned: no names or e-mails"
      },
      {
        "id": "F3",
        "check": "No personal data in logs or Sentry",
        "how": "After an E2E run, search logs and Sentry for test names, emails, birth dates",
        "by": "M3",
        "done": "error-log and observability tests: personal data, cookies, tokens and query strings are scrubbed"
      },
      {
        "id": "F4",
        "check": "ID numbers are deleted by the nightly job after the legal period",
        "how": "Job test with the clock moved past 2 years from arrival; ID numbers only exist from check-in (Phase 1b)",
        "by": "M7",
        "done": "guest-card test: ID types and numbers are deleted 2 years after arrival"
      },
      {
        "id": "F5",
        "check": "Marketing consent is separate, optional, with time stamp and revocation",
        "how": "Check-in without consent works; revoke sets the date",
        "by": "M7",
        "done": "check-in test: consent is optional and separate, stored with its time; taking it back stamps the revoke time"
      },
      {
        "id": "F6",
        "check": "Export per person and deletion (anonymise, keep ledger amounts) work",
        "how": "Run both on a test person",
        "by": "M4",
        "done": "export test: export per person; deletion anonymises and keeps ledger amounts"
      },
      {
        "id": "F7",
        "check": "Data processing agreements in place with every processor",
        "how": "List: Google Cloud, Stripe, Postmark, Sentry, Lodgify, Feratel, SALTO / Immer AG",
        "by": "M5"
      }
    ]
  },
  {
    "id": "G",
    "name": "Input, output and uploads",
    "items": [
      {
        "id": "G1",
        "check": "Every endpoint validates its input (Zod); unknown fields rejected",
        "how": "Send wrong types and extra fields: 400",
        "by": "M1",
        "done": "API test: unknown query fields and bad ids are rejected with 400"
      },
      {
        "id": "G2",
        "check": "Database queries are parameterised only (Drizzle)",
        "how": "Semgrep rule in CI; try ' OR 1=1 in search fields",
        "by": "M1",
        "done": "Semgrep clean (no sql.raw with variables); search fields tested with ' OR 1=1 and similar: nothing found, nothing broken"
      },
      {
        "id": "G3",
        "check": "Output is escaped; no raw HTML without sanitising",
        "how": "Semgrep rule for dangerouslySetInnerHTML; script tags in names",
        "by": "M3",
        "done": "Semgrep clean (no raw HTML); a guest named <script> shows as plain text (browser test)"
      },
      {
        "id": "G4",
        "check": "Uploads: signed URLs, type and size checked, images re-encoded",
        "how": "Upload an .html renamed to .jpg and a 50 MB file: rejected",
        "by": "M4",
        "done": "upload test: signed URLs per method, key and type; non-images refused by content; size limit; images re-encoded to JPEG without EXIF"
      },
      {
        "id": "G5",
        "check": "Error messages never show stack traces or SQL",
        "how": "Force an error on staging: only the standard error format",
        "by": "M1",
        "done": "error test: a forced 500 answers only the standard problem fields, no stack trace or SQL"
      },
      {
        "id": "G6",
        "check": "Quote endpoints are rate limited, so nobody can block nights with holds",
        "how": "Send 50 quotes in a row: rate limit hits",
        "by": "M7",
        "done": "booking API test: quotes hold no nights and stop at 120 a minute; only a real booking holds nights, at most 10 a minute"
      }
    ]
  },
  {
    "id": "H",
    "name": "Browser and transport",
    "items": [
      {
        "id": "H1",
        "check": "HTTPS only with HSTS; TLS 1.2 or newer",
        "how": "SSL Labs: grade A for guest, owner, admin and api domains",
        "by": "M5"
      },
      {
        "id": "H2",
        "check": "Security headers: CSP (Stripe allowed), X-Frame-Options, Referrer-Policy, X-Content-Type-Options",
        "how": "securityheaders.com grade A on all four domains",
        "by": "M5"
      },
      {
        "id": "H3",
        "check": "CORS only allows our three app domains",
        "how": "Request from another origin: blocked",
        "by": "M1",
        "done": "API test: CORS allows only our app origins"
      },
      {
        "id": "H4",
        "check": "OWASP ZAP scan: no high or medium findings",
        "how": "ZAP baseline on staging (14-20 Dec), again on production before 5 Jan",
        "by": "M5"
      }
    ]
  },
  {
    "id": "I",
    "name": "Secrets, dependencies and cloud",
    "items": [
      {
        "id": "I1",
        "check": "No secrets in Git, ever",
        "how": "gitleaks in CI on every PR and on the full history",
        "by": "M1",
        "done": "gitleaks runs in CI on every change"
      },
      {
        "id": "I2",
        "check": "No known high-risk vulnerabilities in dependencies at go-live",
        "how": "npm audit / OSV scan in CI; Renovate keeps updates coming",
        "by": "M5",
        "done": "pnpm audit: no high or critical (Vite updated to 8.4); OSV scan: nothing at 7 or above"
      },
      {
        "id": "I3",
        "check": "Code scanned for risky patterns",
        "how": "Semgrep (free TypeScript / Node rules) in CI",
        "by": "M1",
        "done": "Semgrep runs in CI on every change"
      },
      {
        "id": "I4",
        "check": "GitHub deploys to Google Cloud without stored keys",
        "how": "Workload Identity Federation; no JSON key files exist; set up in the first-deploy wave (23-27 Nov)",
        "by": "M2"
      },
      {
        "id": "I5",
        "check": "One service account per Cloud Run service, least privilege",
        "how": "Review IAM roles in Terraform",
        "by": "M4",
        "done": "Terraform test: one service account each for api, worker, scheduler, retention, ledger export; the API never gets object admin"
      },
      {
        "id": "I6",
        "check": "Separate database users for the API and for migrations",
        "how": "API user cannot create or drop tables",
        "by": "M1",
        "done": "database test: the API user is separate from the migration user and has only the rights it needs"
      },
      {
        "id": "I7",
        "check": "Database not reachable from the internet",
        "how": "Cloud SQL has only a private address; Cloud Run reaches it through the private network and the Cloud SQL connector (IAM + encryption); a connection from elsewhere fails",
        "by": "M4"
      },
      {
        "id": "I8",
        "check": "2FA on every admin account: Google Cloud, GitHub, Stripe, Postmark",
        "how": "Check each account",
        "by": "M4"
      },
      {
        "id": "I9",
        "check": "Staging uses test keys and fake data only",
        "how": "Compare keys; no real guest data in staging",
        "by": "M1"
      }
    ]
  },
  {
    "id": "J",
    "name": "Monitoring and recovery",
    "items": [
      {
        "id": "J1",
        "check": "Alerts for failed jobs, webhook errors, unbalanced ledger and error spikes",
        "how": "Trigger each one on staging: the alert arrives",
        "by": "M5"
      },
      {
        "id": "J2",
        "check": "Backups work and a restore was tested (RPO 5 min, RTO 4 h)",
        "how": "Restore into a copy and time it",
        "by": "M5"
      },
      {
        "id": "J3",
        "check": "Runbooks for: integration down, restore, rotate a key",
        "how": "Rotate one key on staging by following the runbook",
        "by": "M5"
      },
      {
        "id": "J4",
        "check": "Audit log cannot be edited by the app",
        "how": "UPDATE on audit_log as the API user: database error",
        "by": "M2",
        "done": "database test: the audit log is append-only; only the redaction function may remove personal data"
      }
    ]
  },
  {
    "id": "K",
    "name": "AI and agents",
    "items": [
      {
        "id": "K1",
        "check": "The AI gets pseudonymous signals only",
        "how": "Log one ranking request: no names, contact or ID data in it",
        "by": "M7",
        "done": "ranking test: moment buckets and item ids only; chat test: nothing private goes into a tool result"
      },
      {
        "id": "K2",
        "check": "AI provider: region, short retention, no training on our data",
        "how": "Written in the provider contract / settings",
        "by": "M7"
      },
      {
        "id": "K3",
        "check": "Text from dataCycle cannot steer the AI",
        "how": "Item text with \"ignore the rules\": ranking and tools unchanged",
        "by": "M7",
        "done": "ranking test: an item text telling the AI to ignore its rules changes nothing: no tools, only known ids count"
      },
      {
        "id": "K4",
        "check": "Insights are anonymous; counts below 5 hidden",
        "how": "Check the insights view with a small test group",
        "by": "M7",
        "done": "insights show counts per category and hide every count below 5, and then the total too (module and domain tests)"
      },
      {
        "id": "K5",
        "check": "Agents (MCP, later) have exactly the rights of their person, quote then confirm, rate limited, audited",
        "how": "Permission-matrix tests run again through the agent door",
        "by": "Later"
      }
    ]
  }
];
