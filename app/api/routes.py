import logging
import time

from fastapi import APIRouter

from app.agents.planner import PlannerAgent
from app.workflows.orchestrator import ResearchOrchestrator

# LangGraph imports
from app.graph.graph import graph
from app.models.research import ResearchRequest
from app.models.research import ResearchPlan
from app.models.workflow import ResearchWorkflowResponse

from sse_starlette.sse import EventSourceResponse
import asyncio
import json


router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/")
def root():
    return {"message": "Backend is running 🚀"}


@router.get("/health")
def health():
    return {"status": "healthy"}


# -------------------------
# Planner Only
# -------------------------
@router.post("/plan")
async def plan(request: ResearchRequest) -> ResearchPlan:

    planner = PlannerAgent()

    return await planner.create_plan(request.query)


# -------------------------
# Manual Orchestrator (V1)
# -------------------------
@router.post("/research-v1")
async def research_v1(request: ResearchRequest) -> ResearchWorkflowResponse:

    orchestrator = ResearchOrchestrator()

    return await orchestrator.run(request.query)


# -------------------------
# LangGraph Workflow (V2)
# -------------------------
@router.post("/research-v2")
async def research_v2(request: ResearchRequest) -> ResearchWorkflowResponse:
    start = time.time()
    result = None

    result = {}
    
    async for event in graph.astream(
        {"query": request.query}, stream_mode="updates"
    ):
        print("EVENT:", event)

        for node_name, node_data in event.items():
            result.update(node_data)

    logger.info(
        "Research workflow completed in %.2f seconds",
        time.time() - start,
    )
    print(result.keys())
    print(result)
    return ResearchWorkflowResponse(
        plan=result["plan"],
        results=result["search_results"],
        knowledge=result["knowledge"],
        report=result["final_report"],
    )

@router.post("/research-stream")
async def research_stream(request: ResearchRequest):

    async def event_generator():

        plan = None
        search_results = None
        knowledge = None
        draft_report = None
        final_report = None

        async for event in graph.astream({"query": request.query}, stream_mode="updates"):
            for node_name, node_data in event.items():
                if "plan" in node_data:
                    plan = node_data["plan"]
                    yield {
                        "event": "planner_done",
                        "data": json.dumps({"message": "Planner completed successfully."}),
                    }
                elif "search_results" in node_data:
                    search_results = node_data["search_results"]
                    yield {
                        "event": "search_done",
                        "data": json.dumps({"message": "Search completed successfully."}),
                    }
                elif "knowledge" in node_data:
                    knowledge = node_data["knowledge"]
                    yield {
                        "event": "research_done",
                        "data": json.dumps({"message": "Knowledge extraction completed."}),
                    }
                elif "draft_report" in node_data:
                    draft_report = node_data["draft_report"]
                    yield {
                        "event": "writer_done",
                        "data": json.dumps({"message": "Draft report completed."}),
                    }
                elif "final_report" in node_data:
                    final_report = node_data["final_report"]
                    yield {
                        "event": "reviewer_done",
                        "data": json.dumps({"message": "Review completed."}),
                    }
                    yield {
                        "event": "final",
                        "data": json.dumps({
                            "report": final_report.content,
                            "knowledge": knowledge.model_dump() if knowledge else None,
                            "plan": plan.model_dump() if plan else None,
                            "search_results": (
                                [r.model_dump() for r in search_results]
                                if search_results
                                else []
                            ),
                        }),
                    }

    return EventSourceResponse(event_generator())