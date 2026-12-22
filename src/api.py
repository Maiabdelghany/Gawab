import os
import re
from pathlib import Path
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from src.Data.database import get_db
from src.Data.models import (
    Announcement,
    Campaign,
    Claim,
    DonationPost,
    MoneyDonation,
    Notification,
    User,
    VolunteerApplication,
    VolunteerOpportunity,
)
from src.Data.schemas import (
    AnnouncementCreate,
    AnnouncementResponse,
    AuthResponse,
    CampaignCreate,
    CampaignResponse,
    CampaignReview,
    CharityPublicResponse,
    CharityVerification,
    ClaimCreate,
    ClaimResponse,
    ClaimReview,
    DonationPostCreate,
    DonationPostResponse,
    MoneyDonationCreate,
    MoneyDonationResponse,
    NotificationRead,
    NotificationResponse,
    UserCreate,
    UserLogin,
    UserResponse,
    VolunteerApplicationCreate,
    VolunteerApplicationResponse,
    VolunteerApplicationReview,
    VolunteerOpportunityCreate,
    VolunteerOpportunityResponse,
)
from src.security import (
    create_access_token,
    get_current_user,
    hash_password,
    require_role,
    verify_password,
)

router = APIRouter(prefix="/api")
DbSession = Annotated[Session, Depends(get_db)]
CurrentUser = Annotated[User, Depends(get_current_user)]
DonorUser = Annotated[User, Depends(require_role("donor"))]
CharityUser = Annotated[User, Depends(require_role("charity"))]


def require_verified_charity(user: CharityUser) -> User:
    if not user.is_verified:
        raise HTTPException(
            status_code=403,
            detail="This action requires a verified charity account",
        )
    return user


VerifiedCharityUser = Annotated[User, Depends(require_verified_charity)]

_CATEGORIES = [
    "Food",
    "Drinks",
    "Baby items",
    "Clothes",
    "Education",
    "Medicine",
    "Furniture",
    "Other",
]
_DEFAULT_UPLOAD_DIR = Path(__file__).resolve().parents[1] / "uploads"
_UPLOAD_DIR = Path(
    os.getenv("UPLOAD_DIR") or _DEFAULT_UPLOAD_DIR
).expanduser().resolve()
_MAX_PHOTO_BYTES = 3_000_000
_PHOTO_FILENAME = re.compile(r"^[0-9a-f]{32}\.(?:jpg|png)$")


def _notify(
    db: Session, user_id: int, title: str, message: str, link: str
) -> None:
    db.add(
        Notification(
            user_id=user_id,
            title=title,
            message=message,
            link=link,
        )
    )


@router.post("/auth/register", response_model=AuthResponse, status_code=201)
def register(payload: UserCreate, db: DbSession) -> AuthResponse:
    if payload.role not in {"donor", "charity"}:
        raise HTTPException(status_code=422, detail="Role must be donor or charity")

    user = User(
        role=payload.role,
        name=payload.name,
        national_id=payload.national_id,
        phone=payload.phone,
        address=payload.address,
        email=str(payload.email).lower(),
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    try:
        db.flush()
        access_token = create_access_token(user)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="An account with this email exists")
    db.refresh(user)
    return AuthResponse(access_token=access_token, user=user)


@router.post("/auth/login", response_model=AuthResponse)
def login(payload: UserLogin, db: DbSession) -> AuthResponse:
    user = db.scalar(select(User).where(User.email == str(payload.email).lower()))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Email or password is incorrect",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return AuthResponse(access_token=create_access_token(user), user=user)


@router.get("/auth/me", response_model=UserResponse)
def read_current_user(user: CurrentUser) -> User:
    return user


@router.get("/categories")
def list_categories() -> list[str]:
    return _CATEGORIES


@router.post(
    "/uploads/donation-photo",
    status_code=201,
    dependencies=[Depends(require_role("donor"))],
)
def upload_donation_photo(
    photo: Annotated[UploadFile, File()],
) -> dict[str, str]:
    content = bytearray()
    while chunk := photo.file.read(64 * 1024):
        content.extend(chunk)
        if len(content) > _MAX_PHOTO_BYTES:
            raise HTTPException(status_code=413, detail="Image must be under 3 MB")

    if photo.content_type not in {"image/jpeg", "image/png"}:
        raise HTTPException(status_code=415, detail="Only JPG and PNG images are supported")

    if content.startswith(b"\xff\xd8\xff") and photo.content_type == "image/jpeg":
        extension = "jpg"
    elif content.startswith(b"\x89PNG\r\n\x1a\n") and photo.content_type == "image/png":
        extension = "png"
    else:
        raise HTTPException(status_code=415, detail="Uploaded file is not a valid JPG or PNG")

    filename = f"{uuid4().hex}.{extension}"
    _UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    (_UPLOAD_DIR / filename).write_bytes(content)
    return {"photo_path": f"/api/uploads/{filename}"}


@router.get("/uploads/{filename}")
def read_uploaded_photo(filename: str) -> FileResponse:
    if _PHOTO_FILENAME.fullmatch(filename) is None:
        raise HTTPException(status_code=404, detail="Photo not found")
    path = _UPLOAD_DIR / filename
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Photo not found")
    media_type = "image/png" if filename.endswith(".png") else "image/jpeg"
    return FileResponse(path, media_type=media_type)


@router.get("/campaigns", response_model=list[CampaignResponse])
def list_campaigns(db: DbSession) -> list[Campaign]:
    statement = (
        select(Campaign)
        .join(User, User.id == Campaign.charity_id)
        .where(Campaign.status == "Active")
        .where(User.is_verified.is_(True))
        .order_by(Campaign.id)
    )
    return list(db.scalars(statement).all())


@router.get("/campaigns/{campaign_id}", response_model=CampaignResponse)
def read_campaign(campaign_id: int, db: DbSession) -> Campaign:
    campaign = db.scalar(
        select(Campaign)
        .join(User, User.id == Campaign.charity_id)
        .where(
            Campaign.id == campaign_id,
            Campaign.status == "Active",
            User.is_verified.is_(True),
        )
    )
    if campaign is None:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return campaign


@router.get("/charities", response_model=list[CharityPublicResponse])
def list_charities(db: DbSession) -> list[User]:
    statement = (
        select(User)
        .where(User.role == "charity", User.is_verified.is_(True))
        .order_by(User.name)
    )
    return list(db.scalars(statement).all())


@router.get("/charities/{charity_id}", response_model=CharityPublicResponse)
def read_charity(charity_id: int, db: DbSession) -> User:
    charity = db.get(User, charity_id)
    if (
        charity is None
        or charity.role != "charity"
        or not charity.is_verified
    ):
        raise HTTPException(status_code=404, detail="Charity not found")
    return charity


@router.get("/announcements", response_model=list[AnnouncementResponse])
def list_announcements(db: DbSession) -> list[Announcement]:
    statement = (
        select(Announcement)
        .join(User, User.id == Announcement.charity_id)
        .where(User.is_verified.is_(True))
        .order_by(Announcement.created_at.desc(), Announcement.id.desc())
    )
    return list(db.scalars(statement).all())


@router.get(
    "/donation-posts/available",
    response_model=list[DonationPostResponse],
    dependencies=[Depends(require_role("charity"))],
)
def list_available_posts(db: DbSession) -> list[DonationPost]:
    statement = (
        select(DonationPost)
        .where(DonationPost.status == "Available")
        .order_by(DonationPost.created_at.desc(), DonationPost.id.desc())
    )
    return list(db.scalars(statement).all())


@router.get("/donation-posts/mine", response_model=list[DonationPostResponse])
def list_my_posts(db: DbSession, user: DonorUser) -> list[DonationPost]:
    statement = (
        select(DonationPost)
        .where(DonationPost.donor_id == user.id)
        .order_by(DonationPost.created_at.desc(), DonationPost.id.desc())
    )
    return list(db.scalars(statement).all())


@router.post("/donation-posts", response_model=DonationPostResponse, status_code=201)
def create_post(
    payload: DonationPostCreate, db: DbSession, user: DonorUser
) -> DonationPost:
    if payload.status == "Available" and not payload.photo_path:
        raise HTTPException(
            status_code=422,
            detail="Upload a donation photo before publishing this post",
        )
    if payload.photo_path is not None:
        filename = payload.photo_path.removeprefix("/api/uploads/")
        if (
            payload.photo_path != f"/api/uploads/{filename}"
            or _PHOTO_FILENAME.fullmatch(filename) is None
            or not (_UPLOAD_DIR / filename).is_file()
        ):
            raise HTTPException(status_code=422, detail="Invalid donation photo path")

    post = DonationPost(
        donor_id=user.id,
        category=payload.category,
        title=payload.title,
        details=payload.details,
        photo_path=payload.photo_path,
        location=payload.location,
        status=payload.status,
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return post


@router.delete("/donation-posts/{post_id}", status_code=204)
def delete_my_post(post_id: int, db: DbSession, user: DonorUser) -> None:
    post = db.get(DonationPost, post_id)
    if post is None or post.donor_id != user.id:
        raise HTTPException(status_code=404, detail="Donation post not found")
    if post.status not in {"Draft", "Available"}:
        raise HTTPException(status_code=409, detail="This post can no longer be deleted")
    db.delete(post)
    db.commit()


@router.post(
    "/donation-posts/{post_id}/accept-claim",
    response_model=ClaimResponse,
)
def accept_post_claim(
    post_id: int, db: DbSession, user: DonorUser
) -> Claim:
    claim = db.scalar(
        select(Claim)
        .where(Claim.post_id == post_id, Claim.status == "Claimed")
        .order_by(Claim.id.desc())
        .with_for_update()
    )
    if claim is None:
        post = db.get(DonationPost, post_id)
        if post is None or post.donor_id != user.id:
            raise HTTPException(status_code=404, detail="Donation post not found")
        raise HTTPException(status_code=409, detail="This post has no pending claim")

    post = db.scalar(
        select(DonationPost)
        .where(DonationPost.id == post_id, DonationPost.donor_id == user.id)
        .with_for_update()
    )
    if post is None:
        raise HTTPException(status_code=404, detail="Donation post not found")
    if post.status != "Claimed":
        raise HTTPException(status_code=409, detail="This post has no pending claim")

    claim.status = "Accepted"
    post.status = "Accepted"
    _notify(
        db,
        claim.charity_id,
        "Donation claim accepted",
        f"Your claim for {post.title} was accepted.",
        "claims",
    )
    db.commit()
    db.refresh(claim)
    return claim


@router.post("/claims", response_model=ClaimResponse, status_code=201)
def create_claim(
    payload: ClaimCreate, db: DbSession, user: VerifiedCharityUser
) -> Claim:
    post = db.scalar(
        select(DonationPost)
        .where(DonationPost.id == payload.post_id)
        .with_for_update()
    )
    if post is None or post.status != "Available":
        raise HTTPException(status_code=409, detail="Donation post is unavailable")

    claim = Claim(post_id=post.id, charity_id=user.id, status="Claimed")
    post.status = "Claimed"
    db.add(claim)
    _notify(
        db,
        post.donor_id,
        "Your donation was claimed",
        f"{user.name} claimed {post.title}.",
        "my-posts",
    )
    db.commit()
    db.refresh(claim)
    return claim


@router.get("/claims/mine", response_model=list[ClaimResponse])
def list_my_claims(db: DbSession, user: CharityUser) -> list[Claim]:
    statement = (
        select(Claim)
        .where(Claim.charity_id == user.id)
        .order_by(Claim.created_at.desc(), Claim.id.desc())
    )
    return list(db.scalars(statement).all())


@router.patch("/claims/{claim_id}", response_model=ClaimResponse)
def review_claim(
    claim_id: int, payload: ClaimReview, db: DbSession, user: CharityUser
) -> Claim:
    claim = db.scalar(
        select(Claim).where(Claim.id == claim_id).with_for_update()
    )
    if claim is None or claim.charity_id != user.id:
        raise HTTPException(status_code=404, detail="Claim not found")
    if claim.status != "Claimed":
        raise HTTPException(status_code=409, detail="Claim has already been reviewed")

    post = db.scalar(
        select(DonationPost)
        .where(DonationPost.id == claim.post_id)
        .with_for_update()
    )
    if post is None or post.status != "Claimed":
        raise HTTPException(status_code=409, detail="Donation post is no longer claimed")
    claim.status = payload.status
    post.status = "Accepted" if payload.status == "Accepted" else "Available"
    _notify(
        db,
        post.donor_id,
        "Donation claim updated",
        f"The claim for {post.title} was {payload.status.lower()}.",
        "my-posts",
    )
    db.commit()
    db.refresh(claim)
    return claim


@router.post("/charity/campaigns", response_model=CampaignResponse, status_code=201)
def create_campaign(
    payload: CampaignCreate, db: DbSession, user: CharityUser
) -> Campaign:
    campaign = Campaign(
        charity_id=user.id,
        title=payload.title,
        category=payload.category,
        description=payload.description,
        goal=payload.goal,
        deadline=payload.deadline,
        status="Pending approval",
    )
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.get("/charity/campaigns", response_model=list[CampaignResponse])
def list_charity_campaigns(db: DbSession, user: CharityUser) -> list[Campaign]:
    statement = (
        select(Campaign)
        .where(Campaign.charity_id == user.id)
        .order_by(Campaign.id.desc())
    )
    return list(db.scalars(statement).all())


@router.get(
    "/opportunities", response_model=list[VolunteerOpportunityResponse]
)
def list_opportunities(db: DbSession) -> list[dict[str, object]]:
    return _list_opportunities(db, verified_only=True)


def _list_opportunities(
    db: Session, charity_id: int | None = None, verified_only: bool = False
) -> list[dict[str, object]]:
    accepted_count = (
        select(func.count(VolunteerApplication.id))
        .where(
            VolunteerApplication.opportunity_id == VolunteerOpportunity.id,
            VolunteerApplication.status == "Accepted",
        )
        .correlate(VolunteerOpportunity)
        .scalar_subquery()
    )
    statement = (
        select(VolunteerOpportunity, accepted_count.label("filled"))
        .join(User, User.id == VolunteerOpportunity.charity_id)
        .order_by(VolunteerOpportunity.id.desc())
    )
    if charity_id is not None:
        statement = statement.where(VolunteerOpportunity.charity_id == charity_id)
    if verified_only:
        statement = statement.where(User.is_verified.is_(True))
    return [
        {
            **VolunteerOpportunityResponse.model_validate(opportunity).model_dump(),
            "filled": filled,
        }
        for opportunity, filled in db.execute(statement).all()
    ]


@router.post(
    "/charity/opportunities",
    response_model=VolunteerOpportunityResponse,
    status_code=201,
)
def create_opportunity(
    payload: VolunteerOpportunityCreate, db: DbSession, user: VerifiedCharityUser
) -> VolunteerOpportunity:
    opportunity = VolunteerOpportunity(
        charity_id=user.id,
        title=payload.title,
        category=payload.category,
        description=payload.description,
        needed=payload.needed,
        when_text=payload.when_text,
        location=payload.location,
    )
    db.add(opportunity)
    db.commit()
    db.refresh(opportunity)
    return opportunity


@router.get(
    "/charity/opportunities",
    response_model=list[VolunteerOpportunityResponse],
)
def list_charity_opportunities(
    db: DbSession, user: CharityUser
) -> list[dict[str, object]]:
    return _list_opportunities(db, charity_id=user.id)


@router.get(
    "/charity/volunteer-applications",
    response_model=list[VolunteerApplicationResponse],
)
def list_charity_volunteer_applications(
    db: DbSession, user: CharityUser
) -> list[VolunteerApplication]:
    statement = (
        select(VolunteerApplication)
        .outerjoin(
            VolunteerOpportunity,
            VolunteerOpportunity.id == VolunteerApplication.opportunity_id,
        )
        .where(
            or_(
                VolunteerOpportunity.charity_id == user.id,
                VolunteerApplication.opportunity_id.is_(None),
            )
        )
        .order_by(VolunteerApplication.id.desc())
    )
    return list(db.scalars(statement).all())


@router.patch(
    "/charity/volunteer-applications/{application_id}",
    response_model=VolunteerApplicationResponse,
)
def review_volunteer_application(
    application_id: int,
    payload: VolunteerApplicationReview,
    db: DbSession,
    user: VerifiedCharityUser,
) -> VolunteerApplication:
    application = db.scalar(
        select(VolunteerApplication)
        .outerjoin(
            VolunteerOpportunity,
            VolunteerOpportunity.id == VolunteerApplication.opportunity_id,
        )
        .where(
            VolunteerApplication.id == application_id,
            or_(
                VolunteerOpportunity.charity_id == user.id,
                VolunteerApplication.opportunity_id.is_(None),
            ),
        )
        .with_for_update()
    )
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status != "Pending":
        raise HTTPException(status_code=409, detail="Application has already been reviewed")

    opportunity = (
        db.get(VolunteerOpportunity, application.opportunity_id)
        if application.opportunity_id is not None
        else None
    )
    if opportunity is not None and payload.status == "Accepted":
        opportunity = db.scalar(
            select(VolunteerOpportunity)
            .where(VolunteerOpportunity.id == opportunity.id)
            .with_for_update()
        )
        accepted_applications = db.scalars(
            select(VolunteerApplication.id)
            .where(
                VolunteerApplication.opportunity_id == application.opportunity_id,
                VolunteerApplication.status == "Accepted",
            )
            .with_for_update()
        ).all()
        if (
            opportunity is not None
            and opportunity.needed is not None
            and len(accepted_applications) >= opportunity.needed
        ):
            raise HTTPException(status_code=409, detail="Opportunity is full")
    application.status = payload.status
    _notify(
        db,
        application.volunteer_id,
        "Volunteer application reviewed",
        f"Your application was {payload.status.lower()}.",
        "volunteer",
    )
    db.commit()
    db.refresh(application)
    return application


@router.post(
    "/volunteer-applications",
    response_model=VolunteerApplicationResponse,
    status_code=201,
)
def create_volunteer_application(
    payload: VolunteerApplicationCreate, db: DbSession, user: DonorUser
) -> VolunteerApplication:
    if payload.opportunity_id is not None:
        opportunity = db.get(VolunteerOpportunity, payload.opportunity_id)
        charity = db.get(User, opportunity.charity_id) if opportunity else None
        if opportunity is None or charity is None or not charity.is_verified:
            raise HTTPException(status_code=404, detail="Opportunity not found")
        existing_application = db.scalar(
            select(VolunteerApplication.id).where(
                VolunteerApplication.opportunity_id == opportunity.id,
                VolunteerApplication.volunteer_id == user.id,
                VolunteerApplication.status.in_(("Pending", "Accepted")),
            )
        )
        if existing_application is not None:
            raise HTTPException(
                status_code=409,
                detail="You have already applied to this opportunity",
            )
    application = VolunteerApplication(
        volunteer_id=user.id,
        opportunity_id=payload.opportunity_id,
        date=payload.date,
        hours=payload.hours,
        area=payload.area,
        note=payload.note,
        status="Pending",
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@router.get(
    "/volunteer-applications/mine",
    response_model=list[VolunteerApplicationResponse],
)
def list_my_volunteer_applications(
    db: DbSession, user: DonorUser
) -> list[VolunteerApplication]:
    statement = (
        select(VolunteerApplication)
        .where(VolunteerApplication.volunteer_id == user.id)
        .order_by(VolunteerApplication.id.desc())
    )
    return list(db.scalars(statement).all())


@router.delete("/volunteer-applications/{application_id}", status_code=204)
def cancel_volunteer_application(
    application_id: int, db: DbSession, user: DonorUser
) -> None:
    application = db.get(VolunteerApplication, application_id)
    if application is None or application.volunteer_id != user.id:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status != "Pending":
        raise HTTPException(status_code=409, detail="This application can no longer be cancelled")
    db.delete(application)
    db.commit()


@router.post("/charity/announcements", response_model=AnnouncementResponse, status_code=201)
def create_announcement(
    payload: AnnouncementCreate, db: DbSession, user: VerifiedCharityUser
) -> Announcement:
    if payload.campaign_id is not None:
        campaign = db.get(Campaign, payload.campaign_id)
        if campaign is None or campaign.charity_id != user.id:
            raise HTTPException(status_code=404, detail="Campaign not found")
    announcement = Announcement(
        charity_id=user.id,
        title=payload.title,
        message=payload.message,
        event_date=payload.event_date,
        location=payload.location,
        campaign_id=payload.campaign_id,
        needs=payload.needs,
    )
    db.add(announcement)
    db.commit()
    db.refresh(announcement)
    return announcement


@router.get(
    "/charity/announcements", response_model=list[AnnouncementResponse]
)
def list_charity_announcements(
    db: DbSession, user: CharityUser
) -> list[Announcement]:
    statement = (
        select(Announcement)
        .where(Announcement.charity_id == user.id)
        .order_by(Announcement.created_at.desc(), Announcement.id.desc())
    )
    return list(db.scalars(statement).all())


@router.get("/notifications", response_model=list[NotificationResponse])
def list_notifications(db: DbSession, user: CurrentUser) -> list[Notification]:
    statement = (
        select(Notification)
        .where(Notification.user_id == user.id)
        .order_by(Notification.created_at.desc(), Notification.id.desc())
    )
    return list(db.scalars(statement).all())


@router.patch("/notifications/{notification_id}", response_model=NotificationResponse)
def update_notification(
    notification_id: int, payload: NotificationRead, db: DbSession, user: CurrentUser
) -> Notification:
    notification = db.get(Notification, notification_id)
    if notification is None or notification.user_id != user.id:
        raise HTTPException(status_code=404, detail="Notification not found")
    notification.is_read = payload.is_read
    db.commit()
    db.refresh(notification)
    return notification


@router.post("/notifications/read-all", status_code=204)
def mark_notifications_read(db: DbSession, user: CurrentUser) -> None:
    notifications = db.scalars(
        select(Notification).where(
            Notification.user_id == user.id,
            Notification.is_read.is_(False),
        )
    ).all()
    for notification in notifications:
        notification.is_read = True
    db.commit()


@router.get(
    "/donor/money-donations", response_model=list[MoneyDonationResponse]
)
def list_my_money_donations(
    db: DbSession, user: DonorUser
) -> list[MoneyDonation]:
    statement = (
        select(MoneyDonation)
        .where(MoneyDonation.donor_id == user.id)
        .order_by(MoneyDonation.created_at.desc(), MoneyDonation.id.desc())
    )
    return list(db.scalars(statement).all())


@router.get(
    "/charity/money-donations", response_model=list[MoneyDonationResponse]
)
def list_charity_money_donations(
    db: DbSession, user: CharityUser
) -> list[MoneyDonation]:
    statement = (
        select(MoneyDonation)
        .join(Campaign, Campaign.id == MoneyDonation.campaign_id)
        .where(Campaign.charity_id == user.id)
        .order_by(MoneyDonation.created_at.desc(), MoneyDonation.id.desc())
    )
    return list(db.scalars(statement).all())


@router.post(
    "/campaigns/{campaign_id}/donations",
    status_code=503,
    dependencies=[Depends(require_role("donor"))],
)
def start_campaign_donation(
    campaign_id: int,
    payload: MoneyDonationCreate,
    db: DbSession,
) -> None:
    campaign = db.get(Campaign, campaign_id)
    if campaign is None or campaign.status != "Active":
        raise HTTPException(status_code=404, detail="Campaign not found")
    if payload.campaign_id != campaign_id:
        raise HTTPException(status_code=422, detail="Campaign ID does not match the URL")
    raise HTTPException(
        status_code=503,
        detail="Online payments are not configured; no donation was recorded",
    )


@router.get(
    "/admin/users",
    response_model=list[UserResponse],
    dependencies=[Depends(require_role("admin"))],
)
def admin_list_users(db: DbSession) -> list[User]:
    return list(db.scalars(select(User).order_by(User.id)).all())


@router.get(
    "/admin/donation-posts",
    response_model=list[DonationPostResponse],
    dependencies=[Depends(require_role("admin"))],
)
def admin_list_donation_posts(
    db: DbSession
) -> list[DonationPost]:
    return list(
        db.scalars(select(DonationPost).order_by(DonationPost.id.desc())).all()
    )


@router.get(
    "/admin/charities",
    response_model=list[UserResponse],
    dependencies=[Depends(require_role("admin"))],
)
def admin_list_charities(db: DbSession) -> list[User]:
    return list(
        db.scalars(
            select(User).where(User.role == "charity").order_by(User.id)
        ).all()
    )


@router.patch(
    "/admin/charities/{charity_id}/verification",
    response_model=UserResponse,
    dependencies=[Depends(require_role("admin"))],
)
def set_charity_verification(
    charity_id: int,
    payload: CharityVerification,
    db: DbSession,
) -> User:
    charity = db.get(User, charity_id)
    if charity is None or charity.role != "charity":
        raise HTTPException(status_code=404, detail="Charity not found")
    charity.is_verified = payload.is_verified
    if payload.is_verified:
        _notify(
            db,
            charity.id,
            "Charity verified",
            "Your organization is now verified.",
            "profile",
        )
    db.commit()
    db.refresh(charity)
    return charity


@router.patch(
    "/admin/campaigns/{campaign_id}/review",
    response_model=CampaignResponse,
    dependencies=[Depends(require_role("admin"))],
)
def review_campaign(
    campaign_id: int,
    payload: CampaignReview,
    db: DbSession,
) -> Campaign:
    campaign = db.get(Campaign, campaign_id)
    if campaign is None:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if campaign.status != "Pending approval":
        raise HTTPException(status_code=409, detail="Campaign has already been reviewed")
    campaign.status = payload.status
    _notify(
        db,
        campaign.charity_id,
        "Campaign review complete",
        f"{campaign.title} was {payload.status.lower()}.",
        "my-campaigns",
    )
    db.commit()
    db.refresh(campaign)
    return campaign


@router.get(
    "/admin/approvals", dependencies=[Depends(require_role("admin"))]
)
def admin_list_approvals(db: DbSession) -> dict:
    charities = db.scalars(
        select(User)
        .where(User.role == "charity", User.is_verified.is_(False))
        .order_by(User.id)
    ).all()
    campaigns = db.scalars(
        select(Campaign)
        .where(Campaign.status == "Pending approval")
        .order_by(Campaign.id)
    ).all()
    return {
        "charities": [
            UserResponse.model_validate(charity).model_dump(mode="json")
            for charity in charities
        ],
        "campaigns": [
            CampaignResponse.model_validate(campaign).model_dump(mode="json")
            for campaign in campaigns
        ],
    }


@router.get(
    "/admin/stats", dependencies=[Depends(require_role("admin"))]
)
def admin_stats(db: DbSession) -> dict[str, int]:
    return {
        "users": db.scalar(select(func.count()).select_from(User)) or 0,
        "donation_posts": db.scalar(select(func.count()).select_from(DonationPost)) or 0,
        "campaigns": db.scalar(select(func.count()).select_from(Campaign)) or 0,
        "pending_approvals": (
            db.scalar(
                select(func.count()).select_from(Campaign).where(
                    Campaign.status == "Pending approval"
                )
            )
            or 0
        ),
    }


@router.get(
    "/admin/campaigns",
    response_model=list[CampaignResponse],
    dependencies=[Depends(require_role("admin"))],
)
def admin_list_campaigns(db: DbSession) -> list[Campaign]:
    return list(db.scalars(select(Campaign).order_by(Campaign.id.desc())).all())


@router.get(
    "/admin/money-donations",
    response_model=list[MoneyDonationResponse],
    dependencies=[Depends(require_role("admin"))],
)
def admin_list_money_donations(
    db: DbSession
) -> list[MoneyDonation]:
    return list(
        db.scalars(select(MoneyDonation).order_by(MoneyDonation.id.desc())).all()
    )
