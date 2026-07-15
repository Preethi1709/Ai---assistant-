"""
LangGraph Agent Tools for HCP CRM.

Five (5) tools:
  1. log_interaction         – Capture & persist a new HCP interaction
  2. edit_interaction        – Modify a previously logged interaction
  3. get_hcp_profile         – Retrieve full HCP profile + interaction history
  4. schedule_follow_up      – Create a follow-up reminder
  5. get_interaction_summary – Generate summary of recent interactions
"""
from __future__ import annotations

import asyncio
import json
from datetime import datetime
from typing import Optional

from langchain_core.tools import tool


def _run_async(coro):
    """Run an async coroutine from sync context."""
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor() as pool:
                future = pool.submit(asyncio.run, coro)
                return future.result()
        else:
            return loop.run_until_complete(coro)
    except RuntimeError:
        return asyncio.run(coro)


def _serialize(doc: dict) -> dict:
    if doc is None:
        return {}
    result = {}
    for k, v in doc.items():
        if k == "_id":
            result["id"] = str(v)
        elif isinstance(v, datetime):
            result[k] = v.isoformat()
        else:
            result[k] = v
    return result


# ---------------------------------------------------------------------------
# Tool 1 – Log Interaction
# ---------------------------------------------------------------------------

@tool
def log_interaction(
    hcp_id: str,
    hcp_name: str,
    rep_name: str,
    interaction_type: str,
    date: str,
    location: Optional[str] = None,
    products_discussed: Optional[str] = None,
    outcomes: Optional[str] = None,
    follow_up_required: bool = False,
    follow_up_date: Optional[str] = None,
    notes: Optional[str] = None,
    sentiment: Optional[str] = None,
    ai_summary: Optional[str] = None,
) -> str:
    """
    Log a new interaction with an HCP into the database.
    Use this tool when the user provides interaction details.
    The LLM should extract all relevant fields before calling this tool.

    Args:
        hcp_id: MongoDB ObjectId of the HCP (use 'unknown' if not provided).
        hcp_name: Full name of the Healthcare Professional.
        rep_name: Name of the sales representative.
        interaction_type: One of Visit / Call / Email / Conference.
        date: Date in YYYY-MM-DD format.
        location: Physical or virtual location.
        products_discussed: Comma-separated list of products discussed.
        outcomes: Outcome or result of the interaction.
        follow_up_required: Whether a follow-up is needed.
        follow_up_date: Follow-up date in YYYY-MM-DD format.
        notes: Additional notes or observations.
        sentiment: Overall tone - Positive / Neutral / Negative.
        ai_summary: One-paragraph AI-generated summary.
    """
    async def _do():
        from ..database import get_db
        db = get_db()
        products_list = []
        if products_discussed:
            products_list = [p.strip() for p in products_discussed.split(",") if p.strip()]

        doc = {
            "hcp_id": hcp_id,
            "hcp_name": hcp_name,
            "rep_name": rep_name,
            "interaction_type": interaction_type,
            "date": date,
            "location": location,
            "products_discussed": products_list,
            "outcomes": outcomes,
            "follow_up_required": follow_up_required,
            "follow_up_date": follow_up_date,
            "notes": notes,
            "sentiment": sentiment,
            "ai_summary": ai_summary,
            "ai_extracted": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        result = await db.interactions.insert_one(doc)
        return json.dumps({
            "success": True,
            "interaction_id": str(result.inserted_id),
            "message": f"Interaction with {hcp_name} logged successfully.",
        })

    return _run_async(_do())


# ---------------------------------------------------------------------------
# Tool 2 – Edit Interaction
# ---------------------------------------------------------------------------

@tool
def edit_interaction(
    interaction_id: str,
    rep_name: Optional[str] = None,
    interaction_type: Optional[str] = None,
    date: Optional[str] = None,
    location: Optional[str] = None,
    products_discussed: Optional[str] = None,
    outcomes: Optional[str] = None,
    follow_up_required: Optional[bool] = None,
    follow_up_date: Optional[str] = None,
    notes: Optional[str] = None,
    sentiment: Optional[str] = None,
    ai_summary: Optional[str] = None,
) -> str:
    """
    Edit an existing HCP interaction record.
    Only fields explicitly supplied will be overwritten.
    Use this when the user wants to correct or update a logged interaction.

    Args:
        interaction_id: MongoDB ObjectId of the interaction to update.
        rep_name: Updated rep name (optional).
        interaction_type: Updated type (optional).
        date: Updated date YYYY-MM-DD (optional).
        location: Updated location (optional).
        products_discussed: Updated comma-separated product list (optional).
        outcomes: Updated outcomes (optional).
        follow_up_required: Updated follow-up flag (optional).
        follow_up_date: Updated follow-up date (optional).
        notes: Updated notes (optional).
        sentiment: Updated sentiment (optional).
        ai_summary: Updated AI summary (optional).
    """
    async def _do():
        from bson import ObjectId
        from ..database import get_db
        db = get_db()

        update_fields: dict = {"updated_at": datetime.utcnow()}
        if rep_name is not None: update_fields["rep_name"] = rep_name
        if interaction_type is not None: update_fields["interaction_type"] = interaction_type
        if date is not None: update_fields["date"] = date
        if location is not None: update_fields["location"] = location
        if products_discussed is not None:
            update_fields["products_discussed"] = [p.strip() for p in products_discussed.split(",") if p.strip()]
        if outcomes is not None: update_fields["outcomes"] = outcomes
        if follow_up_required is not None: update_fields["follow_up_required"] = follow_up_required
        if follow_up_date is not None: update_fields["follow_up_date"] = follow_up_date
        if notes is not None: update_fields["notes"] = notes
        if sentiment is not None: update_fields["sentiment"] = sentiment
        if ai_summary is not None: update_fields["ai_summary"] = ai_summary

        try:
            oid = ObjectId(interaction_id)
        except Exception:
            return json.dumps({"success": False, "message": "Invalid interaction_id."})

        result = await db.interactions.update_one({"_id": oid}, {"$set": update_fields})
        if result.matched_count == 0:
            return json.dumps({"success": False, "message": f"No interaction found with id {interaction_id}."})

        return json.dumps({
            "success": True,
            "interaction_id": interaction_id,
            "message": f"Interaction {interaction_id} updated successfully.",
        })

    return _run_async(_do())


# ---------------------------------------------------------------------------
# Tool 3 – Get HCP Profile
# ---------------------------------------------------------------------------

@tool
def get_hcp_profile(hcp_id: str) -> str:
    """
    Retrieve full profile of an HCP and their last 5 interactions.
    Use before planning a new visit or when asked about an HCP's background.

    Args:
        hcp_id: MongoDB ObjectId string of the HCP.
    """
    async def _do():
        from bson import ObjectId
        from ..database import get_db
        db = get_db()

        try:
            oid = ObjectId(hcp_id)
        except Exception:
            return json.dumps({"success": False, "message": "Invalid hcp_id."})

        hcp_doc = await db.hcps.find_one({"_id": oid})
        if not hcp_doc:
            return json.dumps({"success": False, "message": f"HCP {hcp_id} not found."})

        cursor = db.interactions.find({"hcp_id": hcp_id}).sort("created_at", -1).limit(5)
        interactions = [_serialize(doc) async for doc in cursor]

        return json.dumps({
            "success": True,
            "hcp": _serialize(hcp_doc),
            "recent_interactions": interactions,
        })

    return _run_async(_do())


# ---------------------------------------------------------------------------
# Tool 4 – Schedule Follow-Up
# ---------------------------------------------------------------------------

@tool
def schedule_follow_up(
    interaction_id: str,
    follow_up_date: str,
    follow_up_notes: Optional[str] = None,
) -> str:
    """
    Set or update the follow-up date and notes for an existing interaction.
    Use when the user says they need to follow up with an HCP on a specific date.

    Args:
        interaction_id: MongoDB ObjectId of the interaction.
        follow_up_date: Date for the follow-up in YYYY-MM-DD format.
        follow_up_notes: Optional description of what the follow-up is about.
    """
    async def _do():
        from bson import ObjectId
        from ..database import get_db
        db = get_db()

        try:
            oid = ObjectId(interaction_id)
        except Exception:
            return json.dumps({"success": False, "message": "Invalid interaction_id."})

        update: dict = {
            "follow_up_required": True,
            "follow_up_date": follow_up_date,
            "updated_at": datetime.utcnow(),
        }
        if follow_up_notes:
            update["notes"] = follow_up_notes

        result = await db.interactions.update_one({"_id": oid}, {"$set": update})
        if result.matched_count == 0:
            return json.dumps({"success": False, "message": f"Interaction {interaction_id} not found."})

        return json.dumps({
            "success": True,
            "interaction_id": interaction_id,
            "follow_up_date": follow_up_date,
            "message": f"Follow-up scheduled for {follow_up_date}.",
        })

    return _run_async(_do())


# ---------------------------------------------------------------------------
# Tool 5 – Get Interaction Summary
# ---------------------------------------------------------------------------

@tool
def get_interaction_summary(hcp_id: str, limit: int = 10) -> str:
    """
    Retrieve and format recent interaction history for an HCP.
    Use when the user asks for a summary or briefing before a call or visit.

    Args:
        hcp_id: MongoDB ObjectId string of the HCP.
        limit: Maximum number of recent interactions to retrieve (default 10).
    """
    async def _do():
        from ..database import get_db
        db = get_db()

        cursor = db.interactions.find({"hcp_id": hcp_id}).sort("created_at", -1).limit(limit)
        interactions = [_serialize(doc) async for doc in cursor]

        if not interactions:
            return json.dumps({
                "success": True,
                "hcp_id": hcp_id,
                "interactions": [],
                "message": "No interactions found for this HCP.",
            })

        return json.dumps({
            "success": True,
            "hcp_id": hcp_id,
            "count": len(interactions),
            "interactions": interactions,
        })

    return _run_async(_do())


# ---------------------------------------------------------------------------
# Exported list
# ---------------------------------------------------------------------------

ALL_TOOLS = [
    log_interaction,
    edit_interaction,
    get_hcp_profile,
    schedule_follow_up,
    get_interaction_summary,
]
