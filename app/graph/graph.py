from langgraph.graph import StateGraph, START, END

from app.models.state import ResearchState

from app.graph.nodes import (
    planner_node,
    search_node,
    research_node,
    writer_node,
    reviewer_node,
)

builder = StateGraph(ResearchState)

# Register Nodes
builder.add_node("planner", planner_node)
builder.add_node("search", search_node)
builder.add_node("research", research_node)
builder.add_node("writer", writer_node)
builder.add_node("reviewer", reviewer_node)

# Connect Nodes
builder.add_edge(START, "planner")
builder.add_edge("planner", "search")
builder.add_edge("search", "research")
builder.add_edge("research", "writer")
builder.add_edge("writer", "reviewer")
builder.add_edge("reviewer", END)

graph = builder.compile()