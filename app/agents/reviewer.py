from app.models.report import ResearchReport
from app.models.review import ReviewReport
from app.agents.base_agent import BaseAgent
from app.utils.prompt_loader import load_prompt
from app.constants.prompts import REVIEWER_PROMPT

class ReviewerAgent(BaseAgent):
    def __init__(self):
        super().__init__()

    async def review(self, report: ResearchReport) -> ReviewReport:

        system_prompt = load_prompt(REVIEWER_PROMPT)

        reviewed_report = await self.llm.generate(
            system_prompt=system_prompt,
            user_prompt=f"""
            Review the following report.

            You MUST return the report using EXACTLY these headings:

            # Title

            ## Executive Summary

            ## Introduction

            ## Key Findings

            ## Detailed Analysis

            ## Statistics and Evidence

            ## Expert Opinions

            ## Conflicting Views

            ## Future Outlook

            ## Conclusion

            ## References

            Report:

            {report.content}
            """
        )
        return ReviewReport(
            title=report.title,
            content=reviewed_report
        )
