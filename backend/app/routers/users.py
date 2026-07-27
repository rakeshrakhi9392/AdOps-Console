from datetime import datetime

from fastapi import APIRouter, Depends, status

from app.core.exceptions import AppError
from app.core.security import create_access_token, get_current_user, hash_password, verify_password
from app.db import get_database
from app.models.user import AuthResponse, MeResponse, UserCreate, UserLogin

router = APIRouter(prefix="/api/users", tags=["users"])


@router.post("", status_code=status.HTTP_201_CREATED, response_model=AuthResponse, response_model_by_alias=True)
@router.post("/", status_code=status.HTTP_201_CREATED, response_model=AuthResponse, response_model_by_alias=True, include_in_schema=False)
async def register_user(body: UserCreate):
    name = (body.name or "").strip()
    email = (body.email or "").strip()
    password = body.password or ""

    if not name or not email or not password:
        raise AppError(400, "Please enter all fields")

    db = get_database()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise AppError(400, "User already exists.")

    now = datetime.utcnow()
    doc = {
        "name": name,
        "email": email,
        "password": hash_password(password),
        "isAdmin": False,
        "createdAt": now,
        "updatedAt": now,
    }
    result = await db.users.insert_one(doc)
    user_id = result.inserted_id

    return {
        "_id": user_id,
        "name": name,
        "email": email,
        "token": create_access_token(user_id),
    }


@router.post("/login", response_model=AuthResponse, response_model_by_alias=True)
async def login_user(body: UserLogin):
    email = body.email or ""
    password = body.password or ""
    db = get_database()
    user = await db.users.find_one({"email": email})

    if user and verify_password(password, user["password"]):
        return {
            "_id": user["_id"],
            "name": user["name"],
            "email": user["email"],
            "token": create_access_token(user["_id"]),
        }

    raise AppError(401, "Invalid Credentials")


@router.get("/me", response_model=MeResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["_id"],
        "email": current_user["email"],
        "name": current_user["name"],
    }
