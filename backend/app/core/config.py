from functools import lru_cache
import os
from pathlib import Path

from dotenv import load_dotenv

# Load backend/.env, then fall back to project-root .env (shared with Express)
_BACKEND_DIR = Path(__file__).resolve().parents[2]
_ROOT_DIR = _BACKEND_DIR.parent
load_dotenv(_BACKEND_DIR / ".env")
load_dotenv(_ROOT_DIR / ".env")


class Settings:
    MONGO_URI: str = os.getenv("MONGO_URI", "mongodb://localhost:27017/supportdesk")
    MONGO_URI_TEST: str = os.getenv(
        "MONGO_URI_TEST", "mongodb://localhost:27017/adops_test"
    )
    JWT_SECRET: str = os.getenv("JWT_SECRET", "changeme")
    PORT: int = int(os.getenv("PORT", "8000"))
    NODE_ENV: str = os.getenv("NODE_ENV", "development")
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_DAYS: int = 30

    def active_mongo_uri(self) -> str:
        """Use MONGO_URI_TEST when TESTING=1 so pytest never hits dev/prod data."""
        if os.getenv("TESTING", "").lower() in ("1", "true", "yes"):
            return self.MONGO_URI_TEST
        return self.MONGO_URI


@lru_cache
def get_settings() -> Settings:
    return Settings()
