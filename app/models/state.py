from typing import TypedDict

from app.models.research import ResearchPlan
from app.models.search import SearchResult
from app.models.report import ResearchReport
from app.models.review import ReviewReport
from app.models.knowledge import Knowledge


class ResearchState(TypedDict):
    query: str

    plan: ResearchPlan | None

    search_results: list[SearchResult]

    knowledge: Knowledge | None

    draft_report: ResearchReport | None

    final_report: ReviewReport | None