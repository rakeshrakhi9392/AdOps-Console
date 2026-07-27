"""Campaign request CRUD + ownership isolation."""

import pytest
from httpx import AsyncClient

from tests.conftest import create_campaign, sample_campaign_payload


@pytest.mark.asyncio
async def test_create_campaign_request(client: AsyncClient, auth_headers: dict):
    response = await client.post(
        "/api/campaign-requests",
        json=sample_campaign_payload(),
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["customerName"] == "Acme Corp"
    assert data["budget"] == 5000
    assert data["adType"] == "Search"
    assert data["status"] == "draft"
    assert data["issues"] == []
    assert "_id" in data


@pytest.mark.asyncio
async def test_create_requires_auth(client: AsyncClient):
    response = await client.post(
        "/api/campaign-requests",
        json=sample_campaign_payload(),
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_list_scoped_to_owner(
    client: AsyncClient,
    auth_headers: dict,
    other_headers: dict,
):
    mine = await create_campaign(client, auth_headers, customerName="Owner Campaign")
    await create_campaign(client, other_headers, customerName="Other Campaign")

    response = await client.get("/api/campaign-requests", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["_id"] == mine["_id"]
    assert data[0]["customerName"] == "Owner Campaign"


@pytest.mark.asyncio
async def test_get_own_campaign(client: AsyncClient, auth_headers: dict):
    created = await create_campaign(client, auth_headers)
    response = await client.get(
        f"/api/campaign-requests/{created['_id']}",
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.json()["_id"] == created["_id"]


@pytest.mark.asyncio
async def test_get_other_users_campaign_rejected(
    client: AsyncClient,
    auth_headers: dict,
    other_headers: dict,
):
    created = await create_campaign(client, auth_headers)
    response = await client.get(
        f"/api/campaign-requests/{created['_id']}",
        headers=other_headers,
    )
    # App returns 401 for ownership failures (Express parity).
    assert response.status_code == 401
    assert "not authorized" in response.json()["message"].lower()


@pytest.mark.asyncio
async def test_update_own_campaign(client: AsyncClient, auth_headers: dict):
    created = await create_campaign(client, auth_headers)
    response = await client.put(
        f"/api/campaign-requests/{created['_id']}",
        json={"customerName": "Renamed Co", "budget": 9000},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["customerName"] == "Renamed Co"
    assert data["budget"] == 9000
    assert data["status"] == "draft"


@pytest.mark.asyncio
async def test_update_rejects_status_field(client: AsyncClient, auth_headers: dict):
    created = await create_campaign(client, auth_headers)
    response = await client.put(
        f"/api/campaign-requests/{created['_id']}",
        json={"status": "live"},
        headers=auth_headers,
    )
    assert response.status_code == 400
    assert "transition" in response.json()["message"].lower()


@pytest.mark.asyncio
async def test_update_other_users_campaign_rejected(
    client: AsyncClient,
    auth_headers: dict,
    other_headers: dict,
):
    created = await create_campaign(client, auth_headers)
    response = await client.put(
        f"/api/campaign-requests/{created['_id']}",
        json={"customerName": "Hijacked"},
        headers=other_headers,
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_delete_own_campaign(client: AsyncClient, auth_headers: dict):
    created = await create_campaign(client, auth_headers)
    response = await client.delete(
        f"/api/campaign-requests/{created['_id']}",
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.json()["success"] == "true"

    missing = await client.get(
        f"/api/campaign-requests/{created['_id']}",
        headers=auth_headers,
    )
    assert missing.status_code == 404


@pytest.mark.asyncio
async def test_delete_other_users_campaign_rejected(
    client: AsyncClient,
    auth_headers: dict,
    other_headers: dict,
):
    created = await create_campaign(client, auth_headers)
    response = await client.delete(
        f"/api/campaign-requests/{created['_id']}",
        headers=other_headers,
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_unknown_id_returns_404(client: AsyncClient, auth_headers: dict):
    response = await client.get(
        "/api/campaign-requests/507f1f77bcf86cd799439011",
        headers=auth_headers,
    )
    assert response.status_code == 404
