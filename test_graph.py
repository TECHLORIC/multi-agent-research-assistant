import unittest

from app.graph.graph import graph
from app.graph import nodes
from app.models.knowledge import Knowledge
from app.models.report import ResearchReport
from app.models.research import ResearchPlan
from app.models.review import ReviewReport
from app.models.search import SearchResult


class GraphWorkflowTests(unittest.IsolatedAsyncioTestCase):
    async def test_graph_runs_with_mocked_agents(self):
        async def create_plan(query: str) -> ResearchPlan:
            return ResearchPlan(topic=query, tasks=["research the topic"])

        async def search(original_query: str, task: str) -> SearchResult:
            self.assertTrue(original_query)
            return SearchResult(task=task, content="evidence")

        async def analyze(query: str, search_results: list[SearchResult]) -> Knowledge:
            self.assertTrue(query)
            self.assertEqual(len(search_results), 1)
            return Knowledge(summary="summary", key_findings=["finding"], statistics=[], expert_opinions=[], conflicting_views=[], sources=[], confidence_score=0.8)

        async def write(topic: str, knowledge: Knowledge) -> ResearchReport:
            self.assertEqual(knowledge.summary, "summary")
            return ResearchReport(title=topic, content="draft")

        async def review(report: ResearchReport) -> ReviewReport:
            return ReviewReport(title=report.title, content="final")

        original_methods = (nodes.planner.create_plan, nodes.search.search, nodes.research.analyze, nodes.writer.write, nodes.reviewer.review)
        nodes.planner.create_plan = create_plan
        nodes.search.search = search
        nodes.research.analyze = analyze
        nodes.writer.write = write
        nodes.reviewer.review = review
        try:
            result = await graph.ainvoke({"query": "Impact of AI on software engineering"})
        finally:
            (nodes.planner.create_plan, nodes.search.search, nodes.research.analyze, nodes.writer.write, nodes.reviewer.review) = original_methods

        self.assertEqual(result["final_report"].content, "final")
        self.assertEqual(result["plan"].tasks, ["research the topic"])
