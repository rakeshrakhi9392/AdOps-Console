"""Auth endpoint tests: register, login, /me."""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_register_success(client: AsyncClient):
    response = await client.post(
        "/api/users",
        json={
            "name": "Ada Lovelace",
            "email": "ada@example.com",
            "password": "password123",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "ada@example.com"
    assert data["name"] == "Ada Lovelace"
    assert "_id" in data
    assert "token" in data
    assert "password" not in data


@pytest.mark.asyncio
async def test_register_duplicate_email(client: AsyncClient, auth_user: dict):
    response = await client.post(
        "/api/users",
        json={
            "name": "Clone",
            "email": auth_user["email"],
            "password": "password123",
        },
    )
    assert response.status_code == 400
    assert "already exists" in response.json()["message"].lower()


@pytest.mark.asyncio
async def test_login_success(client: AsyncClient, auth_user: dict):
    response = await client.post(
        "/api/users/login",
        json={"email": auth_user["email"], "password": "password123"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == auth_user["email"]
    assert "token" in data


@pytest.mark.asyncio
async def test_login_wrong_password(client: AsyncClient, auth_user: dict):
    response = await client.post(
        "/api/users/login",
        json={"email": auth_user["email"], "password": "wrong-password"},
    )
    assert response.status_code == 401
    assert response.json()["message"] == "Invalid Credentials"


@pytest.mark.asyncio
async def test_me_with_valid_token(client: AsyncClient, auth_headers: dict):
    response = await client.get("/api/users/me", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "owner@example.com"
    assert data["name"] == "Test User"
    assert "id" in data
    assert "password" not in data


@pytest.mark.asyncio
async def test_me_without_token(client: AsyncClient):
    response = await client.get("/api/users/me")
    assert response.status_code == 401
    assert response.json()["message"] == "Not Authorized"


@pytest.mark.asyncio
async def test_me_with_invalid_token(client: AsyncClient):
    response = await client.get(
        "/api/users/me",
        headers={"Authorization": "Bearer not-a-real-token"},
    )
    assert response.status_code == 401
    assert response.json()["message"] == "Not Authorized"
