from datetime import datetime

from pydantic import BaseModel, Field

from app.models.common import PyObjectId, mongo_config


class NoteCreate(BaseModel):
    text: str


class NoteOut(BaseModel):
    model_config = mongo_config

    id: PyObjectId = Field(alias="_id")
    user: PyObjectId
    campaignRequest: PyObjectId
    text: str
    isStaff: bool = False
    staffId: str | None = None
    createdAt: datetime | None = None
    updatedAt: datetime | None = None
