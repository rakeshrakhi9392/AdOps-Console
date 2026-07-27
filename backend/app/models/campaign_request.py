from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field, model_validator

from app.models.common import PyObjectId, mongo_config


class CampaignStatus(str, Enum):
    DRAFT = "draft"
    REVIEW = "review"
    APPROVED = "approved"
    LIVE = "live"
    ISSUE_REPORTED = "issue_reported"


class AdType(str, Enum):
    search = "Search"
    display = "Display"
    video = "Video"
    shopping = "Shopping"
    social = "Social"


class IssueSeverity(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class IssueCreate(BaseModel):
    severity: IssueSeverity
    description: str


class IssueOut(BaseModel):
    model_config = mongo_config

    id: PyObjectId = Field(alias="_id")
    severity: IssueSeverity
    description: str
    createdAt: datetime


class TransitionRequest(BaseModel):
    to_status: CampaignStatus


class CampaignRequestCreate(BaseModel):
    customerName: str | None = None
    budget: float | None = None
    adType: AdType | None = None
    startDate: datetime | None = None
    endDate: datetime | None = None


class CampaignRequestUpdate(BaseModel):
    """Partial update — status must go through /transition, not PUT."""

    customerName: str | None = None
    budget: float | None = None
    adType: AdType | None = None
    startDate: datetime | None = None
    endDate: datetime | None = None

    @model_validator(mode="before")
    @classmethod
    def reject_status_field(cls, data: Any) -> Any:
        if isinstance(data, dict) and "status" in data:
            raise ValueError(
                "Status cannot be updated via PUT. "
                "Use POST /api/campaign-requests/{id}/transition instead."
            )
        return data

    def to_mongo(self) -> dict[str, Any]:
        return self.model_dump(exclude_none=True)


class CampaignRequestOut(BaseModel):
    model_config = mongo_config

    id: PyObjectId = Field(alias="_id")
    user: PyObjectId
    customerName: str
    budget: float
    adType: str
    startDate: datetime
    endDate: datetime
    status: CampaignStatus = CampaignStatus.DRAFT
    issues: list[IssueOut] = Field(default_factory=list)
    createdAt: datetime | None = None
    updatedAt: datetime | None = None
