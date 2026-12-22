# Gawab

Gawab is a FastAPI donation and volunteering platform. FastAPI serves the
frontend and API from one origin; the frontend pages are under `/html`.

## Requirements

- Python 3.11 or newer
- MySQL 8.0 or newer

## Run locally on Windows

1. Create and activate a virtual environment, then install the development
   dependencies:

   ```powershell
   py -3.11 -m venv .venv
   .\.venv\Scripts\Activate.ps1
   python -m pip install -r requirements-dev.txt
   ```

2. Start MySQL. In MySQL Workbench, open and execute `src\Data\data.sql` once
   against a fresh local MySQL instance. The script creates the `gawab` database
   and its tables; it does not add sample users or campaigns. Do not rerun it
   against an existing database without checking the script first.

3. Create `.env` from `.env.example` if it does not already exist. Set
   `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` to match the
   local MySQL setup. Set `JWT_SECRET` to a random secret of at least 32
   characters. Generate one with:

   ```powershell
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```

   Keep `.env` private; it is ignored by Git. The default `DB_NAME` is `gawab`.
   If you use another database name, update the SQL script's `CREATE DATABASE`
   and `USE` statements as well as `DB_NAME`.

4. Start the server:

   ```powershell
   python -m uvicorn main:app --reload
   ```

5. Open <http://127.0.0.1:8000/>. Check database connectivity at
   <http://127.0.0.1:8000/health>; API documentation is at
   <http://127.0.0.1:8000/docs>.

## Core workflows

- Create donor and charity accounts through the UI. The database starts empty,
  so there are no preloaded accounts or campaigns.
- Sign in with email and password; the account role returned by the API
  determines whether the donor, charity, or admin workspace opens.
- Public registration does not create admin accounts. Admin users must be
  provisioned through a trusted setup process; they are needed to review
  charities and campaigns. After configuring `.env` and creating the database,
  run `python -m src.provision_admin` from a trusted machine to create the first
  admin. The command prompts for credentials without putting the password in
  shell history and refuses to overwrite an existing account.
- Charities must be verified before claiming donations, publishing volunteer
  opportunities, or posting announcements.
- Donors can post item donations, submit volunteer applications, and manage
  their own donation posts. Campaign payments are not enabled.

See [API.md](API.md) for endpoint details and current backend limitations.

## Production readiness

The application is not ready for a final public launch until the remaining
external services and deployment settings are configured:

- Campaign payments return `503`; no money is collected or recorded until a
  payment provider and its verified webhook flow are implemented.
- Password reset and newsletter delivery are unavailable until an email
  provider is selected and configured.
- Photo uploads use local filesystem storage. Set `UPLOAD_DIR` to persistent
  storage for a single instance; multi-instance deployments need shared object
  storage, which is not integrated.
- Configure production database credentials, `JWT_SECRET` (at least 32
  characters), `DB_SSL=true`, and `DB_SSL_CA` in the hosting environment.
- Protect the GitHub `Production` environment with required reviewers and
  restrict deployment branches to `main`. The Azure workflow is manual,
  requires an explicit production-deploy confirmation, and runs tests, lint,
  and JavaScript syntax checks before deployment.

No production deployment was triggered as part of this work.

## Tests and lint

The test suite includes an API test database, a MySQL connection check, and a
real HTTP smoke test. Start MySQL and configure `.env` before running it
locally:

```powershell
python -m pytest --cov=src --cov-report=term-missing -v
python -m ruff check .
```

GitHub Actions runs the same checks against MySQL 8.0 on Python 3.11 and 3.14.
