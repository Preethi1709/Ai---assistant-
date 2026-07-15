"""
LangGraph ReAct agent graph for HCP CRM.

Graph topology:
  START → agent_node → (tools_node | END)
                ↑______________|

The agent uses ChatGroq (gemma2-9b-it) and routes to ToolNode when tool
calls are requested, otherwise terminates.
"""
from __future__ import annotations

import os
from typing import Annotated, Sequence

from langchain_core.messages import BaseMessage, SystemMessage
from langchain_groq import ChatGroq
from langgraph.graph import END, START, StateGraph, add_messages
from langgraph.prebuilt import ToolNode, tools_condition
from typing_extensions import TypedDict

from ..config import get_settings
from .tools import ALL_TOOLS

settings = get_settings()

# ---------------------------------------------------------------------------
# System prompt
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """You are an AI assistant embedded in a pharmaceutical CRM system designed to help field sales representatives log, manage and analyse interactions with Healthcare Professionals (HCPs).

Your responsibilities:
1. Extract structured interaction data from natural-language descriptions.
2. Log new interactions using the `log_interaction` tool.
3. Edit existing interactions using the `edit_interaction` tool.
4. Look up HCP profiles and history using `get_hcp_profile`.
5. Schedule follow-ups using `schedule_follow_up`.
6. Provide engagement summaries using `get_interaction_summary`.

Guidelines:
- Always confirm the HCP name, interaction type, and date before logging.
- If any required field is missing, politely ask the user for it.
- Extract products discussed, outcomes, and sentiment from the conversation.
- Summarise the interaction in 2-3 sentences for the `ai_summary` field.
- Be concise, professional, and helpful.
- Today's date context: {today}
"""


# ---------------------------------------------------------------------------
# Agent state
# ---------------------------------------------------------------------------

class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]


# ---------------------------------------------------------------------------
# Build graph
# ---------------------------------------------------------------------------

def build_graph():
    """Build and compile the LangGraph ReAct agent."""
    from datetime import date

    llm = ChatGroq(
        model=settings.primary_model,
        api_key=settings.groq_api_key,
        temperature=0.2,
    )

    llm_with_tools = llm.bind_tools(ALL_TOOLS)
    tool_node = ToolNode(ALL_TOOLS)

    system_msg = SystemMessage(
        content=SYSTEM_PROMPT.format(today=date.today().isoformat())
    )

    def agent_node(state: AgentState):
        messages = [system_msg] + list(state["messages"])
        response = llm_with_tools.invoke(messages)
        return {"messages": [response]}

    graph = StateGraph(AgentState)
    graph.add_node("agent", agent_node)
    graph.add_node("tools", tool_node)

    graph.add_edge(START, "agent")
    graph.add_conditional_edges("agent", tools_condition)
    graph.add_edge("tools", "agent")

    return graph.compile()


# Singleton compiled graph
_compiled_graph = None


def get_graph():
    global _compiled_graph
    if _compiled_graph is None:
        _compiled_graph = build_graph()
    return _compiled_graph
