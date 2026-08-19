from app.models.research import ResearchPlan
from app.agents.base_agent import BaseAgent
from app.utils.prompt_loader import load_prompt
from app.utils.parser import parse_research_plan
from app.constants.prompts import PLANNER_PROMPT
from app.core.config import MAX_RESEARCH_TASKS
from app.core.exceptions import InvalidModelOutputError

class PlannerAgent(BaseAgent):

    def __init__(self):
        super().__init__()

    async def create_plan(self, query: str) -> ResearchPlan:

        system_prompt = load_prompt(PLANNER_PROMPT)

        response = await self.llm.generate(
            system_prompt=system_prompt,
            user_prompt=query
        )

        print("\n========== LLM RESPONSE ==========")
        print(response)
        print("=================================\n")

        research_plan = parse_research_plan(response)
        if len(research_plan.tasks) > MAX_RESEARCH_TASKS:
            raise InvalidModelOutputError(
                f"The planner returned too many tasks; the limit is {MAX_RESEARCH_TASKS}."
            )
        return research_plan
