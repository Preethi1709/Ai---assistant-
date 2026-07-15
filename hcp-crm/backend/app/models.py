"""Pydantic models for HCP CRM entities."""
from __future__ import annotations
from datetime import datetime
from typing import Any, Optional
from pydantic import BaseModel, Field
from bson import ObjectId


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

class PyObjectId(str):
    """Custom type to serialize MongoDB ObjectId as str."""

    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if isinstance(v, ObjectId):
            return str(v)
        if isinstance(v, str) and ObjectId.is_valid(v):
            return v
        raise ValueError("Invalid ObjectId")


# ---------------------------------------------------------------------------
# HCP (Healthcare Professional)
# ---------------------------------------------------------------------------

class HCP(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    name: str
    specialty: str
    institution: str
    email: Optional[str] = None
    phone: Optional[str] = None
    npi_number: Optional[str] = None
    territory: Optional[str] = None
    tier: Optional[str] = "B"          # A / B / C tier classification
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True


class HCPCreate(BaseModel):
    name: str
    specialty: str
    institution: str
    email: Optional[str] = None
    phone: Optional[str] = None
    npi_number: Optional[str] = None
    territory: Optional[str] = None
    tier: Optional[str] = "B"


# ---------------------------------------------------------------------------
# Interaction
# ---------------------------------------------------------------------------

class Interaction(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    hcp_id: str
    hcp_name: Optional[str] = None
    rep_name: str
    interaction_type: str           # Visit / Call / Email / Conference
    date: str                       # ISO date string  YYYY-MM-DD
    time: Optional[str] = None      # HH:MM
    location: Optional[str] = None
    products_discussed: list[str] = []
    outcomes: Optional[str] = None
    follow_up_required: bool = False
    follow_up_date: Optional[str] = None
    notes: Optional[str] = None
    sentiment: Optional[str] = None  # Positive / Neutral / Negative
    ai_summary: Optional[str] = None
    ai_extracted: bool = False       # True when populated via chat AI
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True


class InteractionCreate(BaseModel):
    hcp_id: str
    hcp_name: Optional[str] = None
    rep_name: str
    interaction_type: str
    date: str
    time: Optional[str] = None
    location: Optional[str] = None
    products_discussed: list[str] = []
    outcomes: Optional[str] = None
    follow_up_required: bool = False
    follow_up_date: Optional[str] = None
    notes: Optional[str] = None
    sentiment: Optional[str] = None
    ai_summary: Optional[str] = None
    ai_extracted: bool = False


class InteractionUpdate(BaseModel):
    hcp_id: Optional[str] = None
    hcp_name: Optional[str] = None
    rep_name: Optional[str] = None
    interaction_type: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    location: Optional[str] = None
    products_discussed: Optional[list[str]] = None
    outcomes: Optional[str] = None
    follow_up_required: Optional[bool] = None
    follow_up_date: Optional[str] = None
    notes: Optional[str] = None
    sentiment: Optional[str] = None
    ai_summary: Optional[str] = None


# ---------------------------------------------------------------------------
# Chat / Agent
# ---------------------------------------------------------------------------

class ChatMessage(BaseModel):
    role: str   # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    session_id: str
    message: str
    history: list[ChatMessage] = []


class ChatResponse(BaseModel):
    reply: str
    extracted_fields: Optional[dict[str, Any]] = None
    action: Optional[str] = None      # "log_interaction" | "edit_interaction" | None
    interaction_id: Optional[str] = None


# ---------------------------------------------------------------------------
# Generic response wrappers
# ---------------------------------------------------------------------------

class SuccessResponse(BaseModel):
    success: bool = True
    message: str
    data: Optional[Any] = None
