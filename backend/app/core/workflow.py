"""Campaign request status state machine — pure, DB-free helpers."""

from __future__ import annotations

from app.models.campaign_request import CampaignStatus

# Explicit allowed transitions. Anything not listed here is illegal.
ALLOWED_TRANSITIONS: dict[CampaignStatus, frozenset[CampaignStatus]] = {
    CampaignStatus.DRAFT: frozenset({CampaignStatus.REVIEW}),
    CampaignStatus.REVIEW: frozenset({CampaignStatus.APPROVED, CampaignStatus.DRAFT}),
    CampaignStatus.APPROVED: frozenset({CampaignStatus.LIVE}),
    CampaignStatus.LIVE: frozenset({CampaignStatus.ISSUE_REPORTED}),
    CampaignStatus.ISSUE_REPORTED: frozenset(
        {CampaignStatus.LIVE, CampaignStatus.REVIEW}
    ),
}


def _normalize(status: CampaignStatus | str) -> CampaignStatus:
    if isinstance(status, CampaignStatus):
        return status
    return CampaignStatus(status)


def can_transition(current: CampaignStatus | str, target: CampaignStatus | str) -> bool:
    """Return True if moving from current -> target is an allowed transition."""
    try:
        current_status = _normalize(current)
        target_status = _normalize(target)
    except ValueError:
        return False
    allowed = ALLOWED_TRANSITIONS.get(current_status, frozenset())
    return target_status in allowed
