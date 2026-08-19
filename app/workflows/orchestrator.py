import asyncio

from app.agents.planner import PlannerAgent
from app.agents.search import SearchAgent
from app.agents.researcher import ResearchAgent
from app.agents.writer import WriterAgent
from app.agents.reviewer import ReviewerAgent
from app.core.config import MAX_CONCURRENT_SEARCHES


class ResearchOrchestrator:
    def __init__(self):
        self.planner = PlannerAgent()
        self.search = SearchAgent()
        self.research = ResearchAgent()
        self.writer = WriterAgent()
        self.reviewer = ReviewerAgent()

    async def run(self, query: str):

        # Step 1: Create research plan
        plan = await self.planner.create_plan(query)

        # Step 2: Research every task
        semaphore = asyncio.Semaphore(MAX_CONCURRENT_SEARCHES)

        async def search_task(task: str):
            async with semaphore:
                return await self.search.search(original_query=query, task=task)

        search_results = await asyncio.gather(*(search_task(task) for task in plan.tasks))

        # Step 3: Analyze all search results
        knowledge = await self.research.analyze(
        query=query,
        search_results=search_results
        )

        # Step 4: Write the report
        report = await self.writer.write(
            topic=plan.topic,
            knowledge=knowledge
        )

        # Step 5: Review the report
        final_report = await self.reviewer.review(report)

        # Step 6: Return everything
        return {
            "plan": plan,
            "results": list(search_results),
            "knowledge": knowledge,
            "report": final_report
        }
