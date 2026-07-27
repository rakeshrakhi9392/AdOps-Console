from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends, Request, status

from app.core.exceptions import AppError
from app.core.security import get_current_user
from app.core.workflow import can_transition
from app.db import get_database
from app.models.campaign_request import (
    CampaignRequestCreate,
    CampaignRequestOut,
    CampaignRequestUpdate,
    CampaignStatus,
    IssueCreate,
    IssueOut,
    TransitionRequest,
)
from app.models.note import NoteCreate, NoteOut

router = APIRouter(prefix="/api/campaign-requests", tags=["campaign-requests"])

# Mongoose model('CampaignRequest') → collection "campaignrequests"
# Mongoose model('Notes') → collection "notes"
CAMPAIGN_REQUESTS = "campaignrequests"
NOTES = "notes"


def _parse_object_id(value: str, not_found_message: str = "Campaign request not found") -> ObjectId:
    if not ObjectId.is_valid(value):
        raise AppError(404, not_found_message)
    return ObjectId(value)


async def _require_user_doc(user_id: ObjectId) -> dict:
    db = get_database()
    user = await db.users.find_one({"_id": user_id})
    if not user:
        raise AppError(400, "User not found")
    return user


def _user_id(current_user: dict) -> ObjectId:
    return current_user["_id"]


def _require_owner_or_admin(campaign_request: dict, current_user: dict) -> None:
    is_owner = str(campaign_request["user"]) == str(_user_id(current_user))
    is_admin = bool(current_user.get("isAdmin"))
    if not (is_owner or is_admin):
        raise AppError(401, "Not authorized")


@router.get("", response_model=list[CampaignRequestOut], response_model_by_alias=True)
@router.get("/", response_model=list[CampaignRequestOut], response_model_by_alias=True, include_in_schema=False)
async def get_campaign_requests(current_user: dict = Depends(get_current_user)):
    await _require_user_doc(_user_id(current_user))
    db = get_database()
    cursor = db[CAMPAIGN_REQUESTS].find({"user": _user_id(current_user)})
    return await cursor.to_list(length=None)


@router.post("", status_code=status.HTTP_201_CREATED, response_model=CampaignRequestOut, response_model_by_alias=True)
@router.post("/", status_code=status.HTTP_201_CREATED, response_model=CampaignRequestOut, response_model_by_alias=True, include_in_schema=False)
async def create_campaign_request(
    body: CampaignRequestCreate,
    current_user: dict = Depends(get_current_user),
):
    if (
        not body.customerName
        or body.budget is None
        or not body.adType
        or not body.startDate
        or not body.endDate
    ):
        raise AppError(
            400,
            "Please add customer name, budget, ad type, start date, and end date",
        )

    await _require_user_doc(_user_id(current_user))

    now = datetime.utcnow()
    doc = {
        "customerName": body.customerName,
        "budget": body.budget,
        "adType": body.adType.value if hasattr(body.adType, "value") else body.adType,
        "startDate": body.startDate,
        "endDate": body.endDate,
        "user": _user_id(current_user),
        "status": CampaignStatus.DRAFT.value,
        "issues": [],
        "createdAt": now,
        "updatedAt": now,
    }
    db = get_database()
    result = await db[CAMPAIGN_REQUESTS].insert_one(doc)
    created = await db[CAMPAIGN_REQUESTS].find_one({"_id": result.inserted_id})
    return created


@router.get("/{id}", response_model=CampaignRequestOut, response_model_by_alias=True)
async def get_campaign_request(id: str, current_user: dict = Depends(get_current_user)):
    if not current_user:
        raise AppError(400, "User not found")

    oid = _parse_object_id(id)
    db = get_database()
    campaign_request = await db[CAMPAIGN_REQUESTS].find_one({"_id": oid})

    if not campaign_request:
        raise AppError(404, "Campaign request not found")

    _require_owner_or_admin(campaign_request, current_user)

    return campaign_request


@router.put("/{id}", response_model=CampaignRequestOut, response_model_by_alias=True)
async def update_campaign_request(
    id: str,
    request: Request,
    current_user: dict = Depends(get_current_user),
):
    if not current_user:
        raise AppError(400, "User not found")

    raw = await request.json()
    if isinstance(raw, dict) and "status" in raw:
        raise AppError(
            400,
            "Status cannot be updated via PUT. "
            "Use POST /api/campaign-requests/{id}/transition instead.",
        )

    body = CampaignRequestUpdate.model_validate(raw)

    oid = _parse_object_id(id)
    db = get_database()
    campaign_request = await db[CAMPAIGN_REQUESTS].find_one({"_id": oid})

    if not campaign_request:
        raise AppError(404, "Campaign request not found")

    _require_owner_or_admin(campaign_request, current_user)

    updates = body.to_mongo()
    if "adType" in updates and hasattr(updates["adType"], "value"):
        updates["adType"] = updates["adType"].value
    updates["updatedAt"] = datetime.utcnow()

    await db[CAMPAIGN_REQUESTS].update_one({"_id": oid}, {"$set": updates})
    updated = await db[CAMPAIGN_REQUESTS].find_one({"_id": oid})
    return updated


@router.delete("/{id}")
async def delete_campaign_request(id: str, current_user: dict = Depends(get_current_user)):
    if not current_user:
        raise AppError(400, "User not found")

    oid = _parse_object_id(id)
    db = get_database()
    campaign_request = await db[CAMPAIGN_REQUESTS].find_one({"_id": oid})

    if not campaign_request:
        raise AppError(404, "Campaign request not found")

    _require_owner_or_admin(campaign_request, current_user)

    await db[CAMPAIGN_REQUESTS].delete_one({"_id": oid})
    return {"success": "true"}


@router.post("/{id}/transition", response_model=CampaignRequestOut, response_model_by_alias=True)
async def transition_campaign_request(
    id: str,
    body: TransitionRequest,
    current_user: dict = Depends(get_current_user),
):
    oid = _parse_object_id(id)
    db = get_database()
    campaign_request = await db[CAMPAIGN_REQUESTS].find_one({"_id": oid})

    if not campaign_request:
        raise AppError(404, "Campaign request not found")

    _require_owner_or_admin(campaign_request, current_user)

    current_status = campaign_request.get("status", CampaignStatus.DRAFT.value)
    target_status = body.to_status

    if not can_transition(current_status, target_status):
        raise AppError(
            400,
            f"Illegal transition from '{current_status}' to '{target_status.value}'.",
        )

    now = datetime.utcnow()
    await db[CAMPAIGN_REQUESTS].update_one(
        {"_id": oid},
        {"$set": {"status": target_status.value, "updatedAt": now}},
    )
    updated = await db[CAMPAIGN_REQUESTS].find_one({"_id": oid})
    return updated


@router.get("/{id}/issues", response_model=list[IssueOut], response_model_by_alias=True)
async def get_issues(id: str, current_user: dict = Depends(get_current_user)):
    oid = _parse_object_id(id)
    db = get_database()
    campaign_request = await db[CAMPAIGN_REQUESTS].find_one({"_id": oid})

    if not campaign_request:
        raise AppError(404, "Campaign request not found")

    _require_owner_or_admin(campaign_request, current_user)

    return campaign_request.get("issues") or []


@router.post(
    "/{id}/issues",
    status_code=status.HTTP_201_CREATED,
    response_model=IssueOut,
    response_model_by_alias=True,
)
async def add_issue(
    id: str,
    body: IssueCreate,
    current_user: dict = Depends(get_current_user),
):
    if not body.description or not str(body.description).strip():
        raise AppError(400, "Please add an issue description")

    oid = _parse_object_id(id)
    db = get_database()
    campaign_request = await db[CAMPAIGN_REQUESTS].find_one({"_id": oid})

    if not campaign_request:
        raise AppError(404, "Campaign request not found")

    _require_owner_or_admin(campaign_request, current_user)

    current_status = campaign_request.get("status")
    if current_status != CampaignStatus.ISSUE_REPORTED.value:
        raise AppError(
            400,
            "Issues can only be added when the campaign request status is "
            f"'{CampaignStatus.ISSUE_REPORTED.value}'.",
        )

    now = datetime.utcnow()
    issue = {
        "_id": ObjectId(),
        "severity": body.severity.value,
        "description": body.description.strip(),
        "createdAt": now,
    }

    await db[CAMPAIGN_REQUESTS].update_one(
        {"_id": oid},
        {
            "$push": {"issues": issue},
            "$set": {"updatedAt": now},
        },
    )
    return issue


@router.get("/{id}/notes", response_model=list[NoteOut], response_model_by_alias=True)
async def get_notes(id: str, current_user: dict = Depends(get_current_user)):
    await _require_user_doc(_user_id(current_user))

    oid = _parse_object_id(id)
    db = get_database()
    campaign_request = await db[CAMPAIGN_REQUESTS].find_one({"_id": oid})

    if not campaign_request:
        raise AppError(404, "Campaign request not found")

    # Match Express typo message on getNotes
    if str(campaign_request["user"]) != str(_user_id(current_user)):
        raise AppError(401, "User not autorized")

    cursor = db[NOTES].find({"campaignRequest": oid})
    return await cursor.to_list(length=None)


@router.post("/{id}/notes", response_model=NoteOut, response_model_by_alias=True)
async def add_note(
    id: str,
    body: NoteCreate,
    current_user: dict = Depends(get_current_user),
):
    if not body.text:
        raise AppError(400, "Please add some text")

    oid = _parse_object_id(id)
    db = get_database()
    campaign_request = await db[CAMPAIGN_REQUESTS].find_one({"_id": oid})

    if not campaign_request:
        raise AppError(404, "Campaign request not found")

    if str(campaign_request["user"]) != str(_user_id(current_user)):
        raise AppError(401, "User not authorized")

    now = datetime.utcnow()
    doc = {
        "campaignRequest": oid,
        "text": body.text,
        "isStaff": False,
        "user": _user_id(current_user),
        "createdAt": now,
        "updatedAt": now,
    }
    result = await db[NOTES].insert_one(doc)
    created = await db[NOTES].find_one({"_id": result.inserted_id})
    return created
