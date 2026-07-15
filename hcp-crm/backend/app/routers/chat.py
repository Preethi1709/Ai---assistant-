"""
Chat / Agent endpoint.
POST /chat  →  runs the LangGraph agent, returns the assistant's reply
               plus any extracted fields and tool action taken.
"""
from __future__ import annotations

import json
import traceback
from typing import Any, Optional

from fastapi import APIRouter, HTTPException
from langchain_core.messages import AIMessage, HumanMessage, ToolMessage

from ..agent.graph import get_graph
from ..models import ChatRequest, ChatResponse

router = APIRouter(prefix="/chat", tags=["Chat / Agent"])


def _build_history(history: list) -> list:
    msgs = []
    for m in history:
        if m.role == "user":
            msgs.append(HumanMessage(content=m.content))
        else:
            msgs.append(AIMessage(content=m.content))
    return msgs


def _extract_fields_from_tool_calls(messages: list):
    extracted: dict[str, Any] = {}
    action: Optional[str] = None
    interaction_id: Optional[str] = None

    for msg in messages:
        if isinstance(msg, ToolMessage):
            try:
                data = json.loads(msg.content)
                if data.get("success") and "interaction_id" in data:
                    interaction_id = data["interaction_id"]
            except Exception:
                pass

        if isinstance(msg, AIMessage) and hasattr(msg, "tool_calls") and msg.tool_calls:
            for tc in msg.tool_calls:
                name = tc.get("name", "") if isinstance(tc, dict) else getattr(tc, "name", "")
                args = tc.get("args", {}) if isinstance(tc, dict) else getattr(tc, "args", {})
                if name == "log_interaction":
                    action = "log_interaction"
                    extracted.update(args)
                elif name == "edit_interaction":
                    action = "edit_interaction"
                    extracted.update(args)
                elif name == "schedule_follow_up":
                    action = "schedule_follow_up"
                    extracted.update(args)

    return extracted or None, action, interaction_id


@router.post("/", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        graph = get_graph()

        history_msgs = _build_history(request.history)
        history_msgs.append(HumanMessage(content=request.message))

        final_state = await graph.ainvoke({"messages": history_msgs})
        all_messages = final_state["messages"]

        # Get last AI reply
        reply = ""
        for msg in reversed(all_messages):
            if isinstance(msg, AIMessage) and msg.content:
                reply = msg.content
                break

        if not reply:
            reply = "I processed your request. Please check the form fields."

        extracted_fields, action, interaction_id = _extract_fields_from_tool_calls(all_messages)

        return ChatResponse(
            reply=reply,
            extracted_fields=extracted_fields,
            action=action,
            interaction_id=interaction_id,
        )

    except Exception as e:
        # Print full traceback to backend terminal for debugging
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Agent error: {str(e)}"
        )
