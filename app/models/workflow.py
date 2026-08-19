from pydantic import BaseModel

from app.models.report import ResearchReport
from app.models.research import ResearchPlan
from app.models.search import SearchResult
from app.models.knowledge import Knowledge
from app.models.review import ReviewReport


class WorkflowResult(BaseModel):
    plan: ResearchPlan
    results: list[SearchResult]
    knowledge: Knowledge
    report: ReviewReport


class ResearchWorkflowResponse(BaseModel):
    plan: ResearchPlan
    results: list[SearchResult]
    knowledge: Knowledge
    report: ReviewReport
