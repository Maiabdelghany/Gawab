# Gawab API

The API uses the existing MySQL tables and is documented interactively at
`/docs` when the server is running. Protected routes use
`Authorization: Bearer <access_token>`.

## Local configuration

Add a strong `JWT_SECRET` to the existing `.env` file. Generate one with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

The `.env.example` also lists the supported local frontend origins. Add or
adjust `FRONTEND_ORIGINS` if the frontend is served from a different host or
port. Do not overwrite database credentials already in `.env`.

Run the app with `uvicorn main:app --reload`. It serves the frontend and API
from the same origin. Open `/` for the home page, or visit `/html/donor.html`
and `/html/charity.html`. Verify `/health` and browse `/docs` for the API.
For deployment, set `DB_SSL=true` and provide `DB_SSL_CA`; photo uploads can be
directed to a persistent local path with `UPLOAD_DIR`.

## Endpoints

| Method | Path | Access |
| --- | --- | --- |
| `GET` | `/` | Redirects to the frontend home page |
| `GET` | `/health` | Public; checks MySQL connectivity |
| `POST` | `/api/auth/register` | Public; donor or charity |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | Signed-in user |
| `GET` | `/api/categories` | Public |
| `GET` | `/api/campaigns` | Public; active campaigns from verified charities |
| `GET` | `/api/campaigns/{campaign_id}` | Public; active campaign from a verified charity |
| `POST` | `/api/campaigns/{campaign_id}/donations` | Donor; returns `503` until a payment provider is configured |
| `GET` | `/api/charities` | Public; verified charities |
| `GET` | `/api/charities/{charity_id}` | Public; verified charity |
| `GET` | `/api/announcements` | Public; verified charities' announcements |
| `GET` | `/api/opportunities` | Public; verified charities' opportunities with accepted-volunteer counts |
| `POST` | `/api/uploads/donation-photo` | Donor; JPG/PNG, max 3 MB |
| `GET` | `/api/uploads/{filename}` | Public uploaded image |
| `POST` | `/api/donation-posts` | Donor |
| `GET` | `/api/donation-posts/mine` | Donor |
| `DELETE` | `/api/donation-posts/{post_id}` | Owner donor; draft/available only |
| `POST` | `/api/donation-posts/{post_id}/accept-claim` | Owner donor |
| `GET` | `/api/donation-posts/available` | Charity |
| `POST` | `/api/claims` | Verified charity |
| `GET` | `/api/claims/mine` | Charity |
| `PATCH` | `/api/claims/{claim_id}` | Owning charity; accept/reject |
| `POST` | `/api/charity/campaigns` | Charity |
| `GET` | `/api/charity/campaigns` | Charity |
| `GET` | `/api/admin/campaigns` | Admin |
| `PATCH` | `/api/admin/campaigns/{campaign_id}/review` | Admin; approve/reject |
| `POST` | `/api/charity/opportunities` | Verified charity |
| `GET` | `/api/charity/opportunities` | Charity |
| `POST` | `/api/volunteer-applications` | Donor; duplicate active applications are rejected |
| `GET` | `/api/volunteer-applications/mine` | Donor |
| `DELETE` | `/api/volunteer-applications/{application_id}` | Owning donor; pending only |
| `GET` | `/api/charity/volunteer-applications` | Charity |
| `PATCH` | `/api/charity/volunteer-applications/{application_id}` | Verified charity; accept/reject |
| `POST` | `/api/charity/announcements` | Verified charity |
| `GET` | `/api/charity/announcements` | Charity |
| `GET` | `/api/donor/money-donations` | Donor |
| `GET` | `/api/charity/money-donations` | Charity |
| `GET` | `/api/admin/money-donations` | Admin |
| `GET` | `/api/notifications` | Signed-in user |
| `PATCH` | `/api/notifications/{notification_id}` | Owner; mark read/unread |
| `POST` | `/api/notifications/read-all` | Signed-in user |
| `GET` | `/api/admin/users` | Admin |
| `GET` | `/api/admin/donation-posts` | Admin |
| `GET` | `/api/admin/charities` | Admin |
| `PATCH` | `/api/admin/charities/{charity_id}/verification` | Admin |
| `GET` | `/api/admin/approvals` | Admin |
| `GET` | `/api/admin/stats` | Admin |

Photo upload returns a `photo_path`; send that value when creating the donation
post. Registration never permits creating an admin account. Provision admin
accounts through a trusted administrative process.

## Current schema limits

Saved campaigns are stored only in the donor's current browser. There are no
email delivery, password-reset, newsletter, or volunteer-provider-directory
endpoints. Photo uploads are stored on the configured local filesystem path;
durable shared object storage is not integrated. Campaign payment creation is
explicitly disabled and does not create a `money_donations` row.
