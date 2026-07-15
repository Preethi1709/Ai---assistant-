"""FastAPI application entry point."""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .database import close_db, get_db, ping_db
from .routers import chat, hcps, interactions


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ──────────────────────────────────────────────
    db = get_db()

    # Verify Atlas connectivity
    connected = await ping_db()
    if connected:
        print("✅  MongoDB Atlas connected successfully.")
    else:
        print("⚠️   MongoDB Atlas ping failed — check MONGODB_URI / password.")

    # Create indexes
    await db.hcps.create_index("name")
    await db.hcps.create_index("specialty")
    await db.interactions.create_index("hcp_id")
    await db.interactions.create_index("date")
    await db.interactions.create_index("created_at")

    yield

    # ── Shutdown ──────────────────────────────────────────────
    await close_db()


settings = get_settings()

app = FastAPI(
    title="HCP CRM – AI-First Log Interaction API",
    description=(
        "Backend for the Healthcare Professional CRM module. "
        "Supports structured form submissions and LangGraph-powered "
        "conversational AI for logging HCP interactions."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(hcps.router,         prefix="/api/v1")
app.include_router(interactions.router, prefix="/api/v1")
app.include_router(chat.router,         prefix="/api/v1")


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "service": "HCP CRM API"}


@app.get("/health", tags=["Health"])
async def health():
    db_ok = await ping_db()
    return {
        "status": "healthy" if db_ok else "degraded",
        "database": "connected" if db_ok else "unreachable",
    }
