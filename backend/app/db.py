from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.core.config import get_settings

client: AsyncIOMotorClient | None = None


async def connect_db() -> None:
    global client
    settings = get_settings()
    client = AsyncIOMotorClient(settings.active_mongo_uri())


async def close_db() -> None:
    global client
    if client is not None:
        client.close()
        client = None


def get_database() -> AsyncIOMotorDatabase:
    if client is None:
        raise RuntimeError("Database client is not initialized")
    try:
        return client.get_default_database()
    except Exception:
        # URI without a path — fall back so the app can still boot
        return client["supportdesk"]
