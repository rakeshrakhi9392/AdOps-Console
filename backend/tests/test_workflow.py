"""Pure unit tests for the campaign status state machine."""

from app.core.workflow import ALLOWED_TRANSITIONS, can_transition
from app.models.campaign_request import CampaignStatus


def test_every_legal_transition_is_allowed():
    for current, targets in ALLOWED_TRANSITIONS.items():
        for target in targets:
            assert can_transition(current, target) is True, (
                f"expected {current.value} -> {target.value} to be legal"
            )


def test_legal_transitions_accept_string_values():
    assert can_transition("draft", "review") is True
    assert can_transition("review", "approved") is True
    assert can_transition("review", "draft") is True
    assert can_transition("approved", "live") is True
    assert can_transition("live", "issue_reported") is True
    assert can_transition("issue_reported", "live") is True
    assert can_transition("issue_reported", "review") is True


def test_illegal_draft_to_live():
    assert can_transition(CampaignStatus.DRAFT, CampaignStatus.LIVE) is False


def test_illegal_approved_to_draft():
    assert can_transition(CampaignStatus.APPROVED, CampaignStatus.DRAFT) is False


def test_illegal_live_to_review():
    assert can_transition(CampaignStatus.LIVE, CampaignStatus.REVIEW) is False


def test_illegal_unknown_status_returns_false():
    assert can_transition("draft", "nope") is False
    assert can_transition("bogus", "review") is False


def test_self_transition_not_allowed():
    for status in CampaignStatus:
        assert can_transition(status, status) is False
