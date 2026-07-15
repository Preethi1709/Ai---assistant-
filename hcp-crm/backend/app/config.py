from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    groq_api_key: str = ""
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db: str = "hcp_crm"
    allowed_origins: str = "http://localhost:3000"

    # LLM model config
    primary_model: str = "llama-3.3-70b-versatile"
    fallback_model: str = "llama3-70b-8192"

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    return Settings()
