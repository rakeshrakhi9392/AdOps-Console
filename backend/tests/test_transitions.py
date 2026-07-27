"""API tests for POST /api/campaign-requests/{id}/transition."""

import pytest
from httpx import AsyncClient

from tests.conftest import create_campaign


@pytest.mark.asyncio
async def test_legal_draft_to_review(client: AsyncClient, auth_headers: dict):
    created = await create_campaign(client, auth_headers)
    response = await client.post(
        f"/api/campaign-requests/{created['_id']}/transition",
        json={"to_status": "review"},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "review"
    assert data["_id"] == created["_id"]


@pytest.mark.asyncio
async def test_legal_review_send_back_to_draft(client: AsyncClient, auth_headers: dict):
    created = await create_campaign(client, auth_headers)
    await client.post(
        f"/api/campaign-requests/{created['_id']}/transition",
        json={"to_status": "review"},
        headers=auth_headers,
    )
    response = await client.post(
        f"/api/campaign-requests/{created['_id']}/transition",
        json={"to_status": "draft"},
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.json()["status"] == "draft"


@pytest.mark.asyncio
async def test_illegal_draft_to_live_returns_400(
    client: AsyncClient, auth_headers: dict
):
    created = await create_campaign(client, auth_headers)
    response = await client.post(
        f"/api/campaign-requests/{created['_id']}/transition",
        json={"to_status": "live"},
        headers=auth_headers,
    )
    assert response.status_code == 400
    message = response.json()["message"].lower()
    assert "illegal transition" in message
    assert "draft" in message
    assert "live" in message


@pytest.mark.asyncio
async def test_illegal_approved_to_review_returns_400(
    client: AsyncClient, auth_headers: dict
):
    created = await create_campaign(client, auth_headers)
    for step in ("review", "approved"):
        ok = await client.post(
            f"/api/campaign-requests/{created['_id']}/transition",
            json={"to_status": step},
            headers=auth_headers,
        )
        assert ok.status_code == 200

    response = await client.post(
        f"/api/campaign-requests/{created['_id']}/transition",
        json={"to_status": "review"},
        headers=auth_headers,
    )
    assert response.status_code == 400
    assert "illegal transition" in response.json()["message"].lower()


@pytest.mark.asyncio
async def test_transition_other_users_campaign_rejected(
    client: AsyncClient,
    auth_headers: dict,
    other_headers: dict,
):
    created = await create_campaign(client, auth_headers)
    response = await client.post(
        f"/api/campaign-requests/{created['_id']}/transition",
        json={"to_status": "review"},
        headers=other_headers,
    )
    assert response.status_code == 401
