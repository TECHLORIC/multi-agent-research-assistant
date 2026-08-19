import asyncio
import logging

from app.agents.planner import PlannerAgent
from app.agents.search import SearchAgent
from app.agents.researcher import ResearchAgent
from app.agents.writer import WriterAgent
from app.agents.reviewer import ReviewerAgent

from app.models.state import ResearchState
from app.core.config import MAX_CONCURRENT_SEARCHES


logger = logging.getLogger(__name__)

planner = PlannerAgent()
search = SearchAgent()
research = ResearchAgent()
writer = WriterAgent()
reviewer = ReviewerAgent()


async def planner_node(state: ResearchState):
    try:
        plan = await planner.create_plan(state["query"])
        logger.info("Research plan created with %s tasks", len(plan.tasks))
        return {"plan": plan}
    except Exception:
        logger.exception("Planner node failed")
        raise


async def search_node(state: ResearchState):
    try:
        semaphore = asyncio.Semaphore(MAX_CONCURRENT_SEARCHES)

        async def search_task(task: str):
            async with semaphore:
                return await search.search(original_query=state["query"], task=task)

        results = await asyncio.gather(*(search_task(task) for task in state["plan"].tasks))
        logger.info("Completed %s research tasks", len(results))
        return {"search_results": results}
    except Exception:
        logger.exception("Search node failed")
        raise


async def research_node(state: ResearchState):
    try:
        knowledge = await research.analyze(
            query=state["query"],
            search_results=state["search_results"],
        )
        logger.info("Research synthesis completed")
        return {"knowledge": knowledge}
    except Exception:
        logger.exception("Research node failed")
        raise


async def writer_node(state: ResearchState):
    try:
        draft = await writer.write(
            topic=state["plan"].topic,
            knowledge=state["knowledge"]
        )

        logger.info("Draft report generated")
        return {"draft_report": draft}
    except Exception:
        logger.exception("Writer node failed")
        raise


async def reviewer_node(state: ResearchState):
    try:
        final = await reviewer.review(
            state["draft_report"]
        )

        logger.info("Final report reviewed")
        return {"final_report": final}
    except Exception:
        logger.exception("Reviewer node failed")
        raise
