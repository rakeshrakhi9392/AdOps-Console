"""Issue sub-resource tests."""

import pytest
from httpx import AsyncClient

from tests.conftest import create_campaign, transition_to


@pytest.mark.asyncio
async def test_add_issue_when_issue_reported(
    client: AsyncClient, auth_headers: dict
):
    created = await create_campaign(client, auth_headers)
    await transition_to(
        client,
        auth_headers,
        created["_id"],
        ["review", "approved", "live", "issue_reported"],
    )

    response = await client.post(
        f"/api/campaign-requests/{created['_id']}/issues",
        json={"severity": "high", "description": "Creative failed QA"},
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["severity"] == "high"
    assert data["description"] == "Creative failed QA"
    assert "_id" in data
    assert "createdAt" in data

    listed = await client.get(
        f"/api/campaign-requests/{created['_id']}/issues",
        headers=auth_headers,
    )
    assert listed.status_code == 200
    issues = listed.json()
    assert len(issues) == 1
    assert issues[0]["_id"] == data["_id"]


@pytest.mark.asyncio
async def test_add_issue_when_draft_rejected(
    client: AsyncClient, auth_headers: dict
):
    created = await create_campaign(client, auth_headers)
    assert created["status"] == "draft"

    response = await client.post(
        f"/api/campaign-requests/{created['_id']}/issues",
        json={"severity": "low", "description": "Too early"},
        headers=auth_headers,
    )
    assert response.status_code == 400
    assert "issue_reported" in response.json()["message"]


@pytest.mark.asyncio
async def test_add_issue_when_live_rejected(
    client: AsyncClient, auth_headers: dict
):
    created = await create_campaign(client, auth_headers)
    await transition_to(
        client,
        auth_headers,
        created["_id"],
        ["review", "approved", "live"],
    )

    response = await client.post(
        f"/api/campaign-requests/{created['_id']}/issues",
        json={"severity": "medium", "description": "Still live"},
        headers=auth_headers,
    )
    assert response.status_code == 400
    assert "issue_reported" in response.json()["message"]
