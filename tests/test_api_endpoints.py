from datetime import date
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from main import app
from src.Data.database import Base, get_db
from src.Data.models import Campaign, MoneyDonation, User, VolunteerOpportunity
from src.provision_admin import create_admin
from src.security import create_access_token


@pytest.fixture
def api(monkeypatch, tmp_path):
    monkeypatch.setenv("JWT_SECRET", "test-secret-value-that-is-at-least-32-chars")
    monkeypatch.setattr("src.api._UPLOAD_DIR", tmp_path / "uploads")
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    testing_session = sessionmaker(autoflush=False, bind=engine)

    def override_get_db():
        db = testing_session()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as client:
            yield client, testing_session
    finally:
        app.dependency_overrides.pop(get_db, None)
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


def register(client: TestClient, role: str, email: str) -> dict:
    response = client.post(
        "/api/auth/register",
        json={
            "name": f"Test {role}",
            "email": email,
            "password": "secure-password-123",
            "role": role,
        },
    )
    assert response.status_code == 201
    return response.json()


def upload_photo(client: TestClient, headers: dict[str, str]) -> str:
    response = client.post(
        "/api/uploads/donation-photo",
        headers=headers,
        files={
            "photo": (
                "donation.png",
                b"\x89PNG\r\n\x1a\n" + b"test-image",
                "image/png",
            )
        },
    )
    assert response.status_code == 201
    return response.json()["photo_path"]


def verify_charity(testing_session, charity: dict) -> None:
    with testing_session() as db:
        user = db.get(User, charity["user"]["id"])
        assert user is not None
        user.is_verified = True
        db.commit()


def test_donor_can_register_create_post_and_cannot_claim_for_charity(api):
    client, _ = api
    donor = register(client, "donor", "donor@example.com")
    headers = {"Authorization": f"Bearer {donor['access_token']}"}
    photo_path = upload_photo(client, headers)

    response = client.post(
        "/api/donation-posts",
        headers=headers,
        json={
            "category": "Food",
            "title": "Rice packs",
            "details": {"quantity": 10},
            "location": "Cairo",
            "photo_path": photo_path,
        },
    )

    assert response.status_code == 201
    assert response.json()["donor_id"] == donor["user"]["id"]
    assert response.json()["status"] == "Available"
    assert "password_hash" not in response.json()
    assert client.get("/api/donation-posts/available", headers=headers).status_code == 403
    assert client.get("/api/admin/stats", headers=headers).status_code == 403
    login_response = client.post(
        "/api/auth/login",
        json={"email": "donor@example.com", "password": "secure-password-123"},
    )
    assert login_response.status_code == 200
    assert login_response.json()["user"]["id"] == donor["user"]["id"]
    assert login_response.json()["user"]["role"] == "donor"
    admin_registration = client.post(
        "/api/auth/register",
        json={
            "name": "Untrusted Admin",
            "email": "admin@example.com",
            "password": "secure-password-123",
            "role": "admin",
        },
    )
    assert admin_registration.status_code == 422


def test_provisioned_admin_can_log_in_and_access_admin_api(api):
    client, testing_session = api
    with testing_session() as db:
        admin = create_admin(
            db,
            "Platform Admin",
            " ADMIN@example.com ",
            "a-strong-admin-password",
        )
        assert admin.role == "admin"
        assert admin.email == "admin@example.com"

    response = client.post(
        "/api/auth/login",
        json={
            "email": "admin@example.com",
            "password": "a-strong-admin-password",
        },
    )
    assert response.status_code == 200
    headers = {"Authorization": f"Bearer {response.json()['access_token']}"}
    assert client.get("/api/admin/users", headers=headers).status_code == 200


def test_login_returns_database_role_for_all_account_types(api):
    client, testing_session = api
    donor = register(client, "donor", "login-donor@example.com")
    charity = register(client, "charity", "login-charity@example.com")
    with testing_session() as db:
        create_admin(
            db,
            "Platform Admin",
            "login-admin@example.com",
            "a-strong-admin-password",
        )

    accounts = [
        ("donor", "login-donor@example.com", "secure-password-123"),
        ("charity", "login-charity@example.com", "secure-password-123"),
        ("admin", "login-admin@example.com", "a-strong-admin-password"),
    ]
    assert donor["user"]["role"] == "donor"
    assert charity["user"]["role"] == "charity"
    for role, email, password in accounts:
        response = client.post(
            "/api/auth/login",
            json={"email": email, "password": password},
        )
        assert response.status_code == 200
        assert response.json()["user"]["role"] == role


def test_admin_provisioning_does_not_promote_existing_accounts(api):
    _, testing_session = api
    with testing_session() as db:
        donor = User(
            role="donor",
            name="Existing Donor",
            email="existing@example.com",
            password_hash="unchanged",
        )
        db.add(donor)
        db.commit()

        with pytest.raises(ValueError, match="already exists"):
            create_admin(
                db,
                "Existing Donor",
                "existing@example.com",
                "a-strong-admin-password",
            )

        db.refresh(donor)
        assert donor.role == "donor"
        assert donor.password_hash == "unchanged"


def test_public_campaigns_only_include_active_campaigns(api):
    client, testing_session = api
    with testing_session() as db:
        charity = User(
            role="charity",
            name="Verified Charity",
            email="charity@example.com",
            password_hash="unused",
            is_verified=True,
        )
        db.add(charity)
        db.flush()
        db.add_all(
            [
                Campaign(
                    charity_id=charity.id,
                    title="Active",
                    goal=Decimal("1000.00"),
                    raised=Decimal("100.00"),
                    deadline=date(2027, 1, 1),
                    status="Active",
                ),
                Campaign(
                    charity_id=charity.id,
                    title="Pending",
                    goal=Decimal("2000.00"),
                    status="Pending approval",
                ),
            ]
        )
        db.commit()

    response = client.get("/api/campaigns")

    assert response.status_code == 200
    assert [campaign["title"] for campaign in response.json()] == ["Active"]


def test_public_campaigns_and_opportunities_require_verified_charities(api):
    client, testing_session = api
    charity = register(client, "charity", "unverified-owner@example.com")
    with testing_session() as db:
        db.add(
            Campaign(
                charity_id=charity["user"]["id"],
                title="Unverified campaign",
                goal=Decimal("1000.00"),
                status="Active",
            )
        )
        db.add(
            VolunteerOpportunity(
                charity_id=charity["user"]["id"],
                title="Unverified opportunity",
                needed=2,
            )
        )
        db.commit()
        campaign_id = db.scalar(
            select(Campaign.id).where(Campaign.title == "Unverified campaign")
        )

    assert client.get("/api/campaigns").json() == []
    assert client.get(f"/api/campaigns/{campaign_id}").status_code == 404
    assert client.get("/api/opportunities").json() == []

    verify_charity(testing_session, charity)
    assert [item["title"] for item in client.get("/api/campaigns").json()] == [
        "Unverified campaign"
    ]
    assert [
        item["title"] for item in client.get("/api/opportunities").json()
    ] == ["Unverified opportunity"]


def test_charity_campaign_requires_admin_approval_before_public_listing(api):
    client, testing_session = api
    charity = register(client, "charity", "campaign-owner@example.com")
    verify_charity(testing_session, charity)
    with testing_session() as db:
        admin = User(
            role="admin",
            name="Platform Admin",
            email="admin@example.com",
            password_hash="unused",
        )
        db.add(admin)
        db.flush()
        admin_token = create_access_token(admin)
        db.commit()

    created = client.post(
        "/api/charity/campaigns",
        headers={"Authorization": f"Bearer {charity['access_token']}"},
        json={"title": "Community meals", "goal": "1000.00"},
    )
    assert created.status_code == 201
    assert created.json()["status"] == "Pending approval"
    assert client.get("/api/campaigns").json() == []

    reviewed = client.patch(
        f"/api/admin/campaigns/{created.json()['id']}/review",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"status": "Active"},
    )
    assert reviewed.status_code == 200
    assert [campaign["id"] for campaign in client.get("/api/campaigns").json()] == [
        created.json()["id"]
    ]


def test_claim_notifies_donor_and_payment_is_not_falsely_recorded(api):
    client, testing_session = api
    donor = register(client, "donor", "owner@example.com")
    charity = register(client, "charity", "claiming@example.com")
    verify_charity(testing_session, charity)
    donor_headers = {"Authorization": f"Bearer {donor['access_token']}"}
    charity_headers = {"Authorization": f"Bearer {charity['access_token']}"}
    photo_path = upload_photo(client, donor_headers)

    post = client.post(
        "/api/donation-posts",
        headers=donor_headers,
        json={
            "category": "Food",
            "title": "Meal boxes",
            "photo_path": photo_path,
        },
    ).json()
    claim = client.post(
        "/api/claims",
        headers=charity_headers,
        json={"post_id": post["id"]},
    )

    assert claim.status_code == 201
    notifications = client.get("/api/notifications", headers=donor_headers)
    assert notifications.status_code == 200
    assert notifications.json()[0]["title"] == "Your donation was claimed"

    accepted_claim = client.post(
        f"/api/donation-posts/{post['id']}/accept-claim",
        headers=donor_headers,
    )
    assert accepted_claim.status_code == 200
    assert accepted_claim.json()["status"] == "Accepted"

    with testing_session() as db:
        db.add(
            Campaign(
                charity_id=charity["user"]["id"],
                title="Active campaign",
                goal=Decimal("1000.00"),
                status="Active",
            )
        )
        db.commit()
        campaign_id = db.scalar(
            select(Campaign.id).where(Campaign.title == "Active campaign")
        )

    payment = client.post(
        f"/api/campaigns/{campaign_id}/donations",
        headers=donor_headers,
        json={"campaign_id": campaign_id, "amount": "25.00"},
    )
    assert payment.status_code == 503
    assert "no donation was recorded" in payment.json()["detail"]
    with testing_session() as db:
        assert db.scalar(select(MoneyDonation.id)) is None


def test_donation_photo_upload_is_authenticated_and_served(api):
    client, _ = api
    donor = register(client, "donor", "photo@example.com")
    headers = {"Authorization": f"Bearer {donor['access_token']}"}
    image = b"\x89PNG\r\n\x1a\n" + b"test-image"

    unauthorized = client.post(
        "/api/uploads/donation-photo",
        files={"photo": ("photo.png", image, "image/png")},
    )
    assert unauthorized.status_code == 401

    uploaded = client.post(
        "/api/uploads/donation-photo",
        headers=headers,
        files={"photo": ("photo.png", image, "image/png")},
    )
    assert uploaded.status_code == 201
    photo_path = uploaded.json()["photo_path"]
    served = client.get(photo_path)
    assert served.status_code == 200
    assert served.content == image

    rejected = client.post(
        "/api/uploads/donation-photo",
        headers=headers,
        files={"photo": ("photo.jpg", b"not-an-image", "image/jpeg")},
    )
    assert rejected.status_code == 415


def test_charity_cannot_accept_more_volunteers_than_requested(api):
    client, testing_session = api
    charity = register(client, "charity", "opportunity@example.com")
    verify_charity(testing_session, charity)
    donor_one = register(client, "donor", "volunteer1@example.com")
    donor_two = register(client, "donor", "volunteer2@example.com")
    charity_headers = {"Authorization": f"Bearer {charity['access_token']}"}

    opportunity = client.post(
        "/api/charity/opportunities",
        headers=charity_headers,
        json={"title": "Meal packing", "needed": 1},
    ).json()
    applications = []
    for donor in (donor_one, donor_two):
        response = client.post(
            "/api/volunteer-applications",
            headers={"Authorization": f"Bearer {donor['access_token']}"},
            json={"opportunity_id": opportunity["id"]},
        )
        assert response.status_code == 201
        applications.append(response.json())

    duplicate = client.post(
        "/api/volunteer-applications",
        headers={"Authorization": f"Bearer {donor_one['access_token']}"},
        json={"opportunity_id": opportunity["id"]},
    )
    accepted = client.patch(
        f"/api/charity/volunteer-applications/{applications[0]['id']}",
        headers=charity_headers,
        json={"status": "Accepted"},
    )
    full = client.patch(
        f"/api/charity/volunteer-applications/{applications[1]['id']}",
        headers=charity_headers,
        json={"status": "Accepted"},
    )

    assert duplicate.status_code == 409
    assert accepted.status_code == 200
    assert full.status_code == 409
    opportunities = client.get("/api/opportunities")
    assert opportunities.status_code == 200
    assert opportunities.json()[0]["filled"] == 1


def test_custom_volunteer_offer_is_visible_and_reviewable_by_charity(api):
    client, testing_session = api
    donor = register(client, "donor", "offer@example.com")
    charity = register(client, "charity", "offer-reviewer@example.com")
    verify_charity(testing_session, charity)
    donor_headers = {"Authorization": f"Bearer {donor['access_token']}"}
    charity_headers = {"Authorization": f"Bearer {charity['access_token']}"}

    offer = client.post(
        "/api/volunteer-applications",
        headers=donor_headers,
        json={
            "opportunity_id": None,
            "hours": "4 h/week",
            "area": "Cairo",
            "note": "Offer: Translation; Arabic and English",
        },
    )
    assert offer.status_code == 201

    applications = client.get(
        "/api/charity/volunteer-applications", headers=charity_headers
    )
    assert [item["id"] for item in applications.json()] == [offer.json()["id"]]

    reviewed = client.patch(
        f"/api/charity/volunteer-applications/{offer.json()['id']}",
        headers=charity_headers,
        json={"status": "Accepted"},
    )
    assert reviewed.status_code == 200
    assert reviewed.json()["status"] == "Accepted"


def test_unverified_charity_cannot_claim_or_publish_opportunities_or_announcements(api):
    client, _ = api
    donor = register(client, "donor", "unverified-post-owner@example.com")
    charity = register(client, "charity", "unverified-charity@example.com")
    donor_headers = {"Authorization": f"Bearer {donor['access_token']}"}
    charity_headers = {"Authorization": f"Bearer {charity['access_token']}"}
    photo_path = upload_photo(client, donor_headers)
    post = client.post(
        "/api/donation-posts",
        headers=donor_headers,
        json={"category": "Food", "title": "Rice packs", "photo_path": photo_path},
    ).json()

    claim = client.post(
        "/api/claims",
        headers=charity_headers,
        json={"post_id": post["id"]},
    )
    opportunity = client.post(
        "/api/charity/opportunities",
        headers=charity_headers,
        json={"title": "Meal packing", "needed": 2},
    )
    announcement = client.post(
        "/api/charity/announcements",
        headers=charity_headers,
        json={"title": "Community update", "message": "An update"},
    )

    assert claim.status_code == 403
    assert opportunity.status_code == 403
    assert announcement.status_code == 403
    assert client.get("/api/opportunities").json() == []


def test_frontend_is_served_by_the_api_application(api):
    client, _ = api

    root = client.get("/", follow_redirects=False)
    assert root.status_code == 307
    assert root.headers["location"] == "/html/home.html"

    for path in ("/html/home.html", "/html/donor.html", "/html/charity.html"):
        page = client.get(path)
        assert page.status_code == 200
        assert 'src="../js/api.js"' in page.text
        assert 'src="../js/app.js"' in page.text

    client_script = client.get("/js/app.js")
    api_client_script = client.get("/js/api.js")

    assert client_script.status_code == 200
    assert "initializeApplication();" in client_script.text
    assert api_client_script.status_code == 200
    assert "window.GawabApi" in api_client_script.text
