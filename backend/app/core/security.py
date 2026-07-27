from datetime import datetime, timedelta, timezone
from typing import Any

from bson import ObjectId
from fastapi import Request
from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.db import get_database

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(user_id: ObjectId | str) -> str:
    settings = get_settings()
    expire = datetime.now(timezone.utc) + timedelta(days=settings.JWT_EXPIRE_DAYS)
    # Match Express jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' })
    payload = {"id": str(user_id), "exp": expire}
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


async def get_current_user(request: Request) -> dict[str, Any]:
    """Replicate Express `protect` middleware."""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer"):
        raise AppError(401, "Not Authorized")

    token = auth_header.split(" ", 1)[1] if " " in auth_header else None
    if not token:
        raise AppError(401, "Not Authorized")

    settings = get_settings()
    try:
        decoded = jwt.decode(
            token,
            settings.JWT_SECRET,
            algorithms=[settings.JWT_ALGORITHM],
        )
        user_id = decoded.get("id")
        if not user_id or not ObjectId.is_valid(user_id):
            raise AppError(401, "Not Authorized")

        db = get_database()
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise AppError(401, "Not Authorized")

        user.pop("password", None)
        return user
    except JWTError:
        raise AppError(401, "Not Authorized") from None
