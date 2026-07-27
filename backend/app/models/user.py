from datetime import datetime

from pydantic import BaseModel, Field

from app.models.common import PyObjectId, mongo_config


class UserCreate(BaseModel):
    name: str | None = None
    email: str | None = None
    password: str | None = None


class UserLogin(BaseModel):
    email: str | None = None
    password: str | None = None


class UserInDB(BaseModel):
    model_config = mongo_config

    id: PyObjectId = Field(alias="_id")
    name: str
    email: str
    password: str
    isAdmin: bool = False
    createdAt: datetime | None = None
    updatedAt: datetime | None = None


class AuthResponse(BaseModel):
    model_config = mongo_config

    id: PyObjectId = Field(alias="_id")
    name: str
    email: str
    token: str


class MeResponse(BaseModel):
    id: PyObjectId
    name: str
    email: str
