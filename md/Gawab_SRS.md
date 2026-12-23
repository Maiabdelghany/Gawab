**Gawab — Software Requirements Specification**

# 1. Purpose

This document describes the requirements and implemented behavior of
Gawab, a web application for item donations, charity campaigns, and
volunteering. It is grounded in the application, API, database schema,
frontend, and tests in this repository. It does not describe features
from external archives or propose unimplemented work as if it were
available.

# 2. Product scope

Gawab serves a browser frontend and a JSON API from one FastAPI
application. Visitors can browse public information; donors can offer
items and volunteer; charities can manage campaigns and community
activity; administrators can verify charities and review campaigns.

The application stores users and workflow records in MySQL. The frontend
is connected to the API, but some display features (such as saved
campaigns) are browser-local. Online campaign payments, email delivery,
and password reset are not implemented.

## 2.1 In scope

- Donor and charity registration and sign-in; trusted admin account
  creation.

- Public browsing of categories, active campaigns, verified charities,
  announcements, and volunteer opportunities.

- Item-donation posts, charity claims, and donor/charity claim
  decisions.

- Charity campaigns and admin campaign review.

- Volunteer opportunities, applications, and volunteer offers.

- Charity announcements, user notifications, and read-only
  money-donation history.

- Admin summaries, listings, charity verification, and campaign
  decisions.

## 2.2 Not available

- Online payment processing or creating money-donation records through
  the campaign donation flow. That endpoint returns 503.

- Password recovery, email/newsletter delivery, refresh tokens, or token
  revocation.

- User suspension, donation-post moderation, campaign editing, or a
  durable admin audit log.

- Server-side pagination, filtering, or search for list endpoints.

- Donor profile editing/preferences. Saved campaign IDs are held only in
  browser localStorage, not persisted by the API.

# 3. Actors

| **Actor** | **Capabilities**                                                                                                                                                                                                                                          |
|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Visitor   | Browse public categories, active campaigns, verified charities, announcements, and opportunities; register or sign in.                                                                                                                                    |
| Donor     | Create and manage own item posts; respond to charity claims; view donation history and notifications; apply to opportunities or submit an open volunteer offer.                                                                                           |
| Charity   | Browse available item posts and manage own claims and campaigns; view money-donation history; manage volunteer opportunities, applications, and announcements. Verification is required for claiming posts and publishing opportunities or announcements. |
| Admin     | Read platform users, item posts, charities, campaigns, money donations, approval queues, and statistics; change charity verification and review pending campaigns. Admin accounts are provisioned outside public registration.                            |

Authorization is enforced by the API, not by frontend visibility. Some
frontend pages also hide actions for users without the expected role.

# 4. Functional requirements

## 4.1 Accounts and access

- **FR-AUTH-01:** Users shall be able to register as donors or charities
  with a name, email, and password. National ID, phone, and address are
  optional at the API level.

- **FR-AUTH-02:** Public registration shall reject the admin role. A
  trusted operator shall create an admin using python -m
  src.provision_admin; the provisioning command requires a password of
  at least 12 characters.

- **FR-AUTH-03:** Users shall sign in with email and password and
  receive an access token and user record.

- **FR-AUTH-04:** Protected API requests shall use a bearer token. The
  API shall validate the token against the current database user and
  enforce role, ownership, and charity-verification rules.

- **FR-AUTH-05:** The frontend shall restore an existing session through
  /api/auth/me. The browser stores its access token and user data in
  localStorage; access tokens expire after 30 minutes.

- **FR-AUTH-06:** Passwords shall be stored as salted PBKDF2-SHA256
  hashes; password hashes shall not be included in API user responses.

## 4.2 Public browsing

- **FR-PUB-01:** The API shall provide the supported categories: Food,
  Drinks, Baby items, Clothes, Education, Medicine, Furniture, and
  Other.

- **FR-PUB-02:** Public campaign lists and details shall include only
  active campaigns belonging to verified charities.

- **FR-PUB-03:** Public charity lists and details shall include verified
  charity accounts only.

- **FR-PUB-04:** Public announcements and volunteer opportunities shall
  be limited to verified charities.

- **FR-PUB-05:** Visitors shall be able to browse available volunteer
  opportunities. Available item-donation posts require a charity
  account.

- **FR-PUB-06:** Campaign text/category filtering and sorting in the
  browser are client-side; the API does not provide a pagination or
  search contract.

## 4.3 Item donations and claims

- **FR-ITEM-01:** A donor shall create an item post with a category,
  title, optional details, photo path, and location. A post may be saved
  as Draft or published as Available.

- **FR-ITEM-02:** Publishing an available post requires an uploaded
  photo. Photo upload shall accept JPG or PNG content up to 3,000,000
  bytes and reject unsupported or malformed file signatures.

- **FR-ITEM-03:** Donors shall list their own posts and delete only
  their own Draft or Available posts.

- **FR-ITEM-04:** A charity shall browse available posts and create a
  claim only while the post is available. The charity must be verified
  to claim it.

- **FR-ITEM-05:** A charity shall accept or reject a claim it owns.
  Rejection returns the post to Available; acceptance marks the post
  Accepted. The donor may also accept a pending claim on their post.

- **FR-ITEM-06:** The system shall notify the affected donor or charity
  when a claim is created or accepted/rejected.

## 4.4 Campaigns and money-donation records

- **FR-CAMP-01:** A charity shall create a campaign with a positive
  funding goal. New campaigns shall start as Pending approval.

- **FR-CAMP-02:** Admins shall review only pending campaigns, setting
  status to Active or Rejected. A reviewed campaign shall not be
  reviewed again.

- **FR-CAMP-03:** Public campaign browsing shall exclude pending and
  rejected campaigns. The charity shall be able to list its own
  campaigns.

- **FR-CAMP-04:** Donors and charities shall be able to read their
  associated money-donation records; admins shall be able to read the
  platform list.

- **FR-CAMP-05:** Starting an online campaign donation shall return 503
  until a payment provider is integrated; the request shall not create a
  money-donation record.

## 4.5 Volunteering and announcements

- **FR-VOL-01:** Charities shall list their own volunteer opportunities;
  verified charities shall be able to create them. Public opportunity
  records shall include the count of accepted applications.

- **FR-VOL-02:** Donors shall apply to an opportunity or submit an open
  volunteer offer without an opportunity ID. A donor shall not have more
  than one pending or accepted application for the same opportunity.

- **FR-VOL-03:** Donors shall list their applications and cancel their
  own pending applications.

- **FR-VOL-04:** Charities shall review pending applications. Acceptance
  of an opportunity application shall not exceed its requested capacity;
  an over-capacity decision shall return 409.

- **FR-VOL-05:** Verified charities shall create announcements;
  charities shall list their own announcements. A linked campaign must
  belong to that charity.

- **FR-VOL-06:** Public announcement and opportunity listings shall
  include verified charities only.

## 4.6 Admin and notifications

- **FR-ADM-01:** Admins shall read users, donation posts, charities,
  campaigns, money donations, approval queue data, and platform
  statistics.

- **FR-ADM-02:** Admins shall set or clear a charity's verification
  state. Verification shall notify the charity.

- **FR-ADM-03:** Admins shall approve or reject a pending campaign. The
  charity shall be notified of the decision.

- **FR-ADM-04:** The integrated portal and standalone admin pages shall
  use API-backed records. Lists may be filtered in the browser, but the
  interface shall not imply unsupported server-side filtering or
  pagination.

- **FR-ADM-05:** Admin user and donation-post listings are read-only. No
  suspend/reactivate or donation-post edit/delete operation is
  available.

- **FR-NOT-01:** Signed-in users shall list and update only their own
  notifications and mark all their notifications read.

- **FR-NOT-02:** Implemented claim and campaign/charity review workflows
  shall create notifications for the affected user.

# 5. Data and lifecycle

The MySQL schema is created by src/Data/data.sql; the corresponding ORM
classes are in src/Data/models.py.

| **Entity**            | **Important fields and states**                                                                                                       |
|-----------------------|---------------------------------------------------------------------------------------------------------------------------------------|
| User                  | Donor, charity, or admin role; name, email, password hash, optional national ID/phone/address, verification flag.                     |
| Donation post         | Donor, category, title, JSON details, photo path, location; Draft, Available, Claimed, or Accepted.                                   |
| Claim                 | Donation post and charity; Claimed, Accepted, or Rejected.                                                                            |
| Campaign              | Charity, title, category, description, goal, raised amount, deadline; Pending approval, Active, or Rejected.                          |
| Money donation        | Donor, campaign, amount, creation time. The campaign payment endpoint does not create these records.                                  |
| Volunteer opportunity | Charity, title, category, description, requested capacity, schedule text, and location.                                               |
| Volunteer application | Optional opportunity, donor, date, hours, area, note; Pending, Accepted, or Rejected. A null opportunity ID represents an open offer. |
| Announcement          | Charity, title, message, optional date/location/campaign/needs.                                                                       |
| Notification          | Recipient, title, message, link, read flag, creation time.                                                                            |

The database schema uses foreign keys, including cascading deletes for
several user-owned records. The project does not implement soft deletion
or audit retention.

# 6. External interfaces and operating constraints

- **HTTP:** FastAPI API routes are under /api; interactive OpenAPI
  documentation is available at /docs.

- **Browser:** Static HTML, JavaScript, and CSS are served from
  frontend/.

- **Database:** MySQL 8.0+ through SQLAlchemy and PyMySQL.

- **Uploads:** Local filesystem, configurable with UPLOAD_DIR; image
  reads are served publicly through /api/uploads/{filename}.

- **Health:** GET /health checks the database and returns 503 if the
  check fails.

- **Configuration:** Database connection values and JWT_SECRET are read
  from .env. The JWT secret must be at least 32 characters. Database SSL
  can be enabled using DB_SSL and DB_SSL_CA.

- **CORS:** Origins are configured by FRONTEND_ORIGINS; the application
  serves its own frontend from the same origin in the documented local
  setup.

# 7. Acceptance criteria

1.  The documented setup starts the application and serves /, /health,
    /docs, and the frontend pages.

2.  Donor and charity registration/sign-in work; public admin
    registration fails, while a provisioned admin can access admin
    routes.

3.  API authorization rejects requests from the wrong role and prevents
    users from changing another user's records.

4.  Pending campaigns are not publicly listed; admin approval activates
    them and rejection keeps them out of public campaign results.

5.  Verified charities can claim donations and publish opportunities and
    announcements; unverified charities cannot perform those actions.

6.  Invalid, unsupported, or oversized donation photos are rejected, and
    an available post cannot be created without an uploaded photo.

7.  Volunteer acceptance respects capacity and duplicate active
    applications are rejected.

8.  Campaign payment requests return 503 and do not create a payment
    record.

9.  Notification reads and mutations are scoped to the signed-in
    recipient.

These behaviors are exercised by the API and schema tests in tests/.

# 8. Known gaps

- Payment collection, password recovery, email/newsletter delivery,
  token renewal/revocation, and persistent saved campaigns are not
  implemented.

- Admin capabilities have no suspend/reactivate or donation-moderation
  endpoints, decision reasons, or durable audit history.

- List APIs return full arrays without a pagination contract.

- Production availability, recovery, retention, privacy, and
  accessibility targets are not specified by the repository.
