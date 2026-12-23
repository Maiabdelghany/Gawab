**Gawab — Technical Documentation**

# 1. System overview

Gawab is a Python FastAPI application that serves both its static
browser frontend and JSON API. The browser frontend is HTML, CSS, and
vanilla JavaScript. The API uses SQLAlchemy ORM with MySQL/PyMySQL.
User, workflow, and notification data is stored in MySQL; uploaded
donation images are stored on the local filesystem.

**Component flow** (text form of the architecture diagram):

> Browser ──────────► FastAPI application (main.py)
>
> └──► Static frontend (frontend/html, js, css)
>
> Browser ──────────► API router (src/api.py)
>
> ├──► JWT and password security (src/security.py)
>
> ├──► SQLAlchemy models and database ──► MySQL
>
> └──► Local donation-photo directory

# 2. Repository map

| **Path**               | **Responsibility**                                                                                                    |
|------------------------|-----------------------------------------------------------------------------------------------------------------------|
| main.py                | Creates the FastAPI app, configures CORS, registers API routes, serves /health, redirects /, and mounts the frontend. |
| src/api.py             | /api endpoints, role/verification dependencies, validation around workflows, persistence, uploads, and notifications. |
| src/security.py        | Password hashing, JWT creation/validation, current-user lookup, and role checks.                                      |
| src/provision_admin.py | Trusted interactive creation of admin accounts.                                                                       |
| src/Data/database.py   | Loads .env, configures the MySQL SQLAlchemy engine/session, and exposes the request DB dependency.                    |
| src/Data/models.py     | SQLAlchemy models for all persisted entities.                                                                         |
| src/Data/schemas.py    | Pydantic request/response models and constrained review payloads.                                                     |
| src/Data/data.sql      | Creates the MySQL database and tables.                                                                                |
| frontend/html/         | Main portal pages (home.html, donor.html, charity.html) and separate admin pages.                                     |
| frontend/js/api.js     | Browser API wrapper, session storage, and image URL/upload helpers.                                                   |
| frontend/js/app.js     | Hash-routed role-based portal and its API-backed user workflows.                                                      |
| frontend/js/admin\*.js | Standalone admin dashboard shell and its data/action modules.                                                         |
| frontend/css/          | Shared and page-specific styling.                                                                                     |
| tests/                 | API, schema, model, database connectivity, and HTTP smoke tests.                                                      |
| API.md                 | Human-readable HTTP endpoint inventory and service limitations.                                                       |
| .github/workflows/     | CI checks and a manually triggered Azure Web App deployment workflow.                                                 |

src/Classes/ contains additional donor/charity classes; the API request
path uses the SQLAlchemy models in src/Data/models.py.

# 3. Run locally

The project requires Python 3.11+ and MySQL 8.0+.

> py -3.11 -m venv .venv
>
> .\\venv\Scripts\Activate.ps1
>
> python -m pip install -r requirements-dev.txt

Create a fresh local schema by executing src\Data\data.sql against
MySQL. The SQL script creates the gawab database and its tables; do not
rerun it against an existing database without first inspecting it. Copy
.env.example to .env, set database credentials, and configure a random
JWT_SECRET of at least 32 characters. Start the server:

> python -m uvicorn main:app --reload

Open http://127.0.0.1:8000/; the app redirects to /html/home.html.
/health checks database connectivity, and /docs exposes the generated
API documentation. Admin accounts are created separately with python -m
src.provision_admin; that command prompts for credentials and requires
an admin password of at least 12 characters.

# 4. Backend architecture

## 4.1 Request and identity flow

1.  The browser calls the same-origin /api base through GawabApi in
    frontend/js/api.js. For a frontend hosted on ports 5500 or 5173, the
    wrapper targets port 8000.

2.  src/api.py resolves a SQLAlchemy session using the get_db dependency
    and applies current-user, role, and verified-charity dependencies
    where required.

3.  src/security.py validates an HS256 JWT containing exp, sub, and
    role, loads its subject from the database, and checks that the
    stored role still matches the token.

4.  Pydantic schemas validate request and response data; ORM models
    persist data using the session.

Passwords use PBKDF2-HMAC-SHA256 with 600,000 iterations and a random
16-byte salt. Access tokens expire after 30 minutes. Signing/verifying
returns service-unavailable behavior if JWT_SECRET is shorter than 32
characters. There is no refresh or revocation endpoint.

The browser stores the bearer token and user record in localStorage as
gawab.access_token and gawab.user. This exposes the token to JavaScript
running in the page and should be considered when assessing production
session security.

## 4.2 API groups and behavior

All application endpoints are defined by the /api router. API.md
contains the current method/path/access inventory; the main behavior
groups are:

| **Group**              | **Representative paths**                                                                  | **Key rules**                                                                                                                                                         |
|------------------------|-------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Authentication         | /auth/register, /auth/login, /auth/me                                                     | Public registration is limited to donor/charity. Admins use the trusted provisioning command.                                                                         |
| Public reads           | /categories, /campaigns, /charities, /announcements, /opportunities                       | Campaigns must be active and owned by a verified charity; public charity, announcement, and opportunity results are verification-filtered.                            |
| Item donations         | /uploads/donation-photo, /donation-posts, /donation-posts/mine, /donation-posts/available | Donor posts; charity browse; image upload is donor-only and limited to JPG/PNG and 3,000,000 bytes.                                                                   |
| Claims                 | /claims, /claims/mine, /claims/{id}, /donation-posts/{id}/accept-claim                    | Creating a claim requires a verified charity; claim listing/review is role- and ownership-scoped, with valid state transitions enforced.                              |
| Campaigns and payments | /charity/campaigns, /admin/campaigns, /campaigns/{id}/donations                           | New campaigns are pending; admins review pending campaigns. Online payment returns 503 without recording a donation.                                                  |
| Volunteering           | /charity/opportunities, /volunteer-applications, /charity/volunteer-applications          | Duplicate pending/accepted applications are rejected; opportunity capacity is enforced when accepting. An application with no opportunity is an open volunteer offer. |
| Announcements          | /charity/announcements, /announcements                                                    | Only verified charities can create announcements; public reads include verified charities.                                                                            |
| Notifications          | /notifications, /notifications/{id}, /notifications/read-all                              | Records and mutations are scoped to their recipient.                                                                                                                  |
| Admin                  | /admin/users, /admin/donation-posts, /admin/charities, /admin/approvals, /admin/stats     | All admin routes require an admin token. Verification and campaign review are the available admin mutations.                                                          |

Notable state rules:

- Donation posts use Draft, Available, Claimed, and Accepted. Rejected
  charity claims return a post to Available; accepted claims mark the
  post Accepted.

- Campaigns use Pending approval, Active, and Rejected. Only Pending
  approval campaigns can be reviewed.

- Volunteer applications use Pending, Accepted, and Rejected. Donors may
  cancel only their own pending applications.

- Charity campaign creation itself is not gated on verification.
  Claiming donations and creating opportunities or announcements require
  verification.

- The charity volunteer-application listing includes applications tied
  to that charity's opportunities and applications with no opportunity
  ID (open offers).

- List endpoints return arrays; the API does not define pagination or
  server-side search/filter parameters.

Uploaded file names are generated UUIDs and checked against a strict
filename pattern when served. The upload directory defaults to uploads
under the repository root and can be changed with UPLOAD_DIR. Uploaded
images are served publicly at /api/uploads/{filename}.

# 5. Frontend behavior

## 5.1 Main role-based portal

home.html, donor.html, and charity.html load the shared api.js and
app.js. app.js implements hash-based navigation and selects public,
donor, charity, or admin views from the authenticated account role.
Donors and charities share the portal code but see role-specific
navigation and actions.

The portal loads categories and public records from the API, then
fetches role-specific data after session restoration. Item posts,
claims, campaigns, volunteering, announcements, and notifications are
submitted to API routes. Campaign saves are the exception: saved
campaign IDs are kept in localStorage under gawab.saved.

The main portal's admin routes include overview statistics, users,
donations, charities, and approvals. The overview reads
/api/admin/stats; the approvals page uses /api/admin/approvals and
submits verification/review changes to the admin PATCH endpoints.

## 5.2 Standalone admin pages

admin.html loads the separate dashboard implementation in admin.js and
the admin-users.js, admin-donations.js, and admin-approvals.js modules.
It provides overview, approvals, search/status filters, data tables, and
available charity/campaign actions. The related admin-users.html,
admin-donations.html, and admin-approvals.html pages load subsets of the
same modules.

This dashboard fetches API data directly through GawabApi; its approvals
queue is derived from the charity and campaign lists. It also exposes
read-only listings for volunteer opportunities and announcements. Its
overview counts are based on the loaded list data (and a
client-calculated money-donation total), rather than the
/api/admin/stats response. Admin actions are limited to charity
verification and pending campaign review; user and donation-post
listings are read-only.

# 6. Data model

src/Data/data.sql defines these MySQL tables; src/Data/models.py
contains their SQLAlchemy counterparts.

**Entity relationships** (text form of the ER diagram):

| **Parent**              | **Child**               | **Via**     |
|-------------------------|-------------------------|-------------|
| USERS                   | DONATION_POSTS          | donor       |
| USERS                   | CLAIMS                  | charity     |
| DONATION_POSTS          | CLAIMS                  | post        |
| USERS                   | CAMPAIGNS               | charity     |
| USERS                   | MONEY_DONATIONS         | donor       |
| CAMPAIGNS               | MONEY_DONATIONS         | campaign    |
| USERS                   | VOLUNTEER_OPPORTUNITIES | charity     |
| VOLUNTEER_OPPORTUNITIES | VOLUNTEER_APPLICATIONS  | opportunity |
| USERS                   | VOLUNTEER_APPLICATIONS  | volunteer   |
| USERS                   | ANNOUNCEMENTS           | charity     |
| CAMPAIGNS               | ANNOUNCEMENTS           | campaign    |
| USERS                   | NOTIFICATIONS           | recipient   |

The user role enum is donor/charity/admin; email is unique. Campaign
goals and raised amounts use DECIMAL(12,2). Donation-post details are
JSON. The schema has no admin audit, extended charity-profile,
refresh-session, or payment-provider transaction tables. Several
user-owned records use cascading foreign keys; soft deletion is not
implemented.

# 7. Configuration and deployment

| **Variable**                                    | **Purpose**                                                                            |
|-------------------------------------------------|----------------------------------------------------------------------------------------|
| DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME | MySQL connection settings.                                                             |
| JWT_SECRET                                      | HS256 signing secret; must be at least 32 characters.                                  |
| FRONTEND_ORIGINS                                | Comma-separated CORS origins.                                                          |
| DB_SSL, DB_SSL_CA                               | Enable MySQL TLS and configure its CA file. DB_SSL_CA is required when SSL is enabled. |
| UPLOAD_DIR                                      | Local directory for uploaded donation photos.                                          |

main.py mounts the static frontend at / after registering API routes and
the root/health routes. CORS allows GET, POST, PATCH, DELETE, and
OPTIONS, with Authorization and Content-Type headers, and does not
enable credentials.

The CI workflow runs the test suite with MySQL 8.0 on Python 3.11 and
3.14, runs Ruff, and checks JavaScript syntax with Node. A separate
workflow can be manually triggered on main with an explicit
production-deploy confirmation; it tests and packages the app before
deploying to the Azure Web App named gawab-app using the GitHub
Production environment. Hosting credentials and runtime production
configuration are supplied outside the repository.

# 8. Tests and known technical limits

Run the local checks with:

> python -m pytest --cov=src --cov-report=term-missing -v
>
> python -m ruff check .

The API tests use an in-memory SQLite database and FastAPI dependency
overrides. MySQL connectivity and real HTTP smoke tests require their
configured services. CI also runs Node syntax checks on the frontend
scripts; it does not define a browser end-to-end test suite.

Current implementation limits:

- The schema is initialized from SQL; no schema-migration workflow is
  defined in the repository.

- Campaign payments, password reset, email/newsletter delivery, token
  renewal/revocation, and server-side list pagination are unavailable.

- Upload storage is local filesystem storage; shared object storage is
  not integrated.

- Admin decisions have no reason field or durable audit history. Admin
  APIs do not support user suspension or donation-post mutation.

- Production SLOs, backup/restore procedures, retention policy, and
  accessibility conformance targets are not specified here.

See API.md for the endpoint inventory and README.md for setup and
operational notes.
