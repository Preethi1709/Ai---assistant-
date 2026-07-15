"""HCP CRUD endpoints."""
from __future__ import annotations

from typing import List

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Query

from ..database import get_db
from ..models import HCP, HCPCreate, SuccessResponse

router = APIRouter(prefix="/hcps", tags=["HCPs"])


def _serialize_hcp(doc: dict) -> dict:
    doc["_id"] = str(doc["_id"])
    return doc


@router.get("/", response_model=List[dict])
async def list_hcps(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, le=200),
    search: str = Query("", description="Search by name or specialty"),
):
    db = get_db()
    query: dict = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"specialty": {"$regex": search, "$options": "i"}},
        ]
    cursor = db.hcps.find(query).skip(skip).limit(limit)
    return [_serialize_hcp(doc) async for doc in cursor]


@router.post("/", response_model=SuccessResponse, status_code=201)
async def create_hcp(payload: HCPCreate):
    db = get_db()
    doc = payload.model_dump()
    from datetime import datetime
    doc["created_at"] = datetime.utcnow()
    result = await db.hcps.insert_one(doc)
    return SuccessResponse(
        message="HCP created",
        data={"id": str(result.inserted_id)},
    )


@router.get("/{hcp_id}", response_model=dict)
async def get_hcp(hcp_id: str):
    db = get_db()
    try:
        oid = ObjectId(hcp_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid HCP id")
    doc = await db.hcps.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="HCP not found")
    return _serialize_hcp(doc)


@router.delete("/{hcp_id}", response_model=SuccessResponse)
async def delete_hcp(hcp_id: str):
    db = get_db()
    try:
        oid = ObjectId(hcp_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid HCP id")
    result = await db.hcps.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="HCP not found")
    return SuccessResponse(message="HCP deleted")
