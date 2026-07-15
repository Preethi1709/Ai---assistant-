"""Interaction CRUD endpoints."""
from __future__ import annotations

from datetime import datetime
from typing import List

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Query

from ..database import get_db
from ..models import InteractionCreate, InteractionUpdate, SuccessResponse

router = APIRouter(prefix="/interactions", tags=["Interactions"])


def _serialize(doc: dict) -> dict:
    doc["_id"] = str(doc["_id"])
    for k, v in doc.items():
        if isinstance(v, datetime):
            doc[k] = v.isoformat()
    return doc


@router.get("/", response_model=List[dict])
async def list_interactions(
    hcp_id: str = Query("", description="Filter by HCP id"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, le=200),
):
    db = get_db()
    query: dict = {}
    if hcp_id:
        query["hcp_id"] = hcp_id
    cursor = db.interactions.find(query).sort("created_at", -1).skip(skip).limit(limit)
    return [_serialize(doc) async for doc in cursor]


@router.post("/", response_model=SuccessResponse, status_code=201)
async def create_interaction(payload: InteractionCreate):
    db = get_db()
    doc = payload.model_dump()
    doc["created_at"] = datetime.utcnow()
    doc["updated_at"] = datetime.utcnow()
    result = await db.interactions.insert_one(doc)
    return SuccessResponse(
        message="Interaction logged",
        data={"id": str(result.inserted_id)},
    )


@router.get("/{interaction_id}", response_model=dict)
async def get_interaction(interaction_id: str):
    db = get_db()
    try:
        oid = ObjectId(interaction_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid id")
    doc = await db.interactions.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return _serialize(doc)


@router.patch("/{interaction_id}", response_model=SuccessResponse)
async def update_interaction(interaction_id: str, payload: InteractionUpdate):
    db = get_db()
    try:
        oid = ObjectId(interaction_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid id")

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    updates["updated_at"] = datetime.utcnow()

    result = await db.interactions.update_one({"_id": oid}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Interaction not found")

    return SuccessResponse(message="Interaction updated", data={"id": interaction_id})


@router.delete("/{interaction_id}", response_model=SuccessResponse)
async def delete_interaction(interaction_id: str):
    db = get_db()
    try:
        oid = ObjectId(interaction_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid id")
    result = await db.interactions.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return SuccessResponse(message="Interaction deleted")
