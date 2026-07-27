"""
Shared pytest fixtures for the AdOps FastAPI backend.

Uses MONGO_URI_TEST semantics via TESTING=1. When a real MongoDB is unavailable,
falls back to mongomock-motor so tests never touch the dev/prod database.
"""

from __future__ import annotations

import os
from collections.abc import AsyncIterator
from typing import Any

import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from mongomock_motor import AsyncMongoMockClient
from pymongo import MongoClient

# Force test mode before app modules cache settings / connect.
os.environ["TESTING"] = "1"
os.environ.setdefault("MONGO_URI_TEST", "mongodb://localhost:27017/adops_test")
os.environ.setdefault("JWT_SECRET", "test-secret")

from app.core.config import get_settings  # noqa: E402
import app.db as db_module  # noqa: E402
from app.main import app  # noqa: E402

get_settings.cache_clear()

TEST_COLLECTIONS = ("users", "campaignrequests", "notes")


_MONGO_AVAILABLE: bool | None = None


def _mongo_available(uri: str) -> bool:
    global _MONGO_AVAILABLE
    if _MONGO_AVAILABLE is not None:
        return _MONGO_AVAILABLE
    try:
        probe = MongoClient(uri, serverSelectionTimeoutMS=500)
        probe.admin.command("ping")
        probe.close()
        _MONGO_AVAILABLE = True
    except Exception:
        _MONGO_AVAILABLE = False
    return _MONGO_AVAILABLE


async def _clear_test_db() -> None:
    db = db_module.get_database()
    for name in TEST_COLLECTIONS:
        await db[name].delete_many({})


@pytest_asyncio.fixture
async def client() -> AsyncIterator[AsyncClient]:
    """ASGI test client with isolated DB; collections wiped before and after."""
    get_settings.cache_clear()
    settings = get_settings()
    uri = settings.active_mongo_uri()

    if _mongo_available(uri):
        await db_module.connect_db()
    else:
        # Isolated in-memory stand-in — never touches a real cluster.
        # get_database() reads app.db.client, so assigning here is enough.
        db_module.client = AsyncMongoMockClient()

    await _clear_test_db()

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

    await _clear_test_db()
    await db_module.close_db()


@pytest_asyncio.fixture
async def auth_user(client: AsyncClient) -> dict[str, Any]:
    """Register a user and return {_id, name, email, token}."""
    payload = {
        "name": "Test User",
        "email": "owner@example.com",
        "password": "password123",
    }
    response = await client.post("/api/users", json=payload)
    assert response.status_code == 201, response.text
    data = response.json()
    assert "token" in data
    return data


@pytest_asyncio.fixture
async def auth_headers(auth_user: dict[str, Any]) -> dict[str, str]:
    return {"Authorization": f"Bearer {auth_user['token']}"}


@pytest_asyncio.fixture
async def other_user(client: AsyncClient) -> dict[str, Any]:
    """A second user for ownership / isolation tests."""
    payload = {
        "name": "Other User",
        "email": "other@example.com",
        "password": "password123",
    }
    response = await client.post("/api/users", json=payload)
    assert response.status_code == 201, response.text
    return response.json()


@pytest_asyncio.fixture
async def other_headers(other_user: dict[str, Any]) -> dict[str, str]:
    return {"Authorization": f"Bearer {other_user['token']}"}


def sample_campaign_payload(**overrides: Any) -> dict[str, Any]:
    base = {
        "customerName": "Acme Corp",
        "budget": 5000,
        "adType": "Search",
        "startDate": "2026-08-01T00:00:00",
        "endDate": "2026-08-31T00:00:00",
    }
    base.update(overrides)
    return base


async def create_campaign(
    client: AsyncClient, headers: dict[str, str], **overrides: Any
) -> dict[str, Any]:
    response = await client.post(
        "/api/campaign-requests",
        json=sample_campaign_payload(**overrides),
        headers=headers,
    )
    assert response.status_code == 201, response.text
    return response.json()


async def transition_to(
    client: AsyncClient,
    headers: dict[str, str],
    campaign_id: str,
    path: list[str],
) -> dict[str, Any]:
    """Walk a campaign through a sequence of to_status values."""
    data: dict[str, Any] = {}
    for to_status in path:
        response = await client.post(
            f"/api/campaign-requests/{campaign_id}/transition",
            json={"to_status": to_status},
            headers=headers,
        )
        assert response.status_code == 200, response.text
        data = response.json()
    return data
