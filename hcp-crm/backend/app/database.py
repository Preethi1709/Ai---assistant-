"""MongoDB async connection via Motor (supports Atlas SRV URIs)."""
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from .config import get_settings

_client: AsyncIOMotorClient | None = None


def get_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        settings = get_settings()
        _client = AsyncIOMotorClient(
            settings.mongodb_uri,
            serverSelectionTimeoutMS=10_000,   # 10 s Atlas connect timeout
            tls=True,                           # required for Atlas SRV
            tlsAllowInvalidCertificates=False,
        )
    return _client


def get_db() -> AsyncIOMotorDatabase:
    settings = get_settings()
    return get_client()[settings.mongodb_db]


async def ping_db() -> bool:
    """Returns True if Atlas responds to a ping."""
    try:
        await get_client().admin.command("ping")
        return True
    except Exception:
        return False


async def close_db() -> None:
    global _client
    if _client:
        _client.close()
        _client = None
