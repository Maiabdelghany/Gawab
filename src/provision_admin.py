import getpass
import os
import sys

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from src.Data.database import SessionLocal
from src.Data.models import User
from src.security import hash_password

_email_adapter = TypeAdapter(EmailStr)


def create_admin(db: Session, name: str, email: str, password: str) -> User:
    name = name.strip()
    if not 2 <= len(name) <= 120:
        raise ValueError("Name must be between 2 and 120 characters.")
    if len(password) < 12:
        raise ValueError("Admin password must be at least 12 characters.")

    try:
        email = str(_email_adapter.validate_python(email)).lower()
    except ValidationError as error:
        raise ValueError("Enter a valid email address.") from error

    if db.scalar(select(User.id).where(User.email == email)) is not None:
        raise ValueError("An account with this email already exists.")

    admin = User(
        role="admin",
        name=name,
        email=email,
        password_hash=hash_password(password),
    )
    db.add(admin)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ValueError("An account with this email already exists.") from None
    db.refresh(admin)
    return admin


def main() -> int:
    if len(os.getenv("JWT_SECRET", "")) < 32:
        print("JWT_SECRET must be configured with at least 32 characters.", file=sys.stderr)
        return 1

    name = input("Admin name: ")
    email = input("Admin email: ")
    password = getpass.getpass("Admin password (12+ characters): ")
    confirmation = getpass.getpass("Confirm admin password: ")
    if password != confirmation:
        print("Passwords do not match.", file=sys.stderr)
        return 1

    try:
        with SessionLocal() as db:
            admin = create_admin(db, name, email, password)
    except ValueError as error:
        print(error, file=sys.stderr)
        return 1

    print(f"Admin account created for {admin.email}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
