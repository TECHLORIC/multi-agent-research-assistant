from app.models.search import SearchResult
from app.agents.base_agent import BaseAgent
from app.utils.prompt_loader import load_prompt
from app.constants.prompts import SEARCH_PROMPT


class SearchAgent(BaseAgent):

    def __init__(self):
        super().__init__()

    async def search(self, original_query: str, task: str) -> SearchResult:
        """
        Research a single task while preserving
        the user's original query.
        """

        # Load system prompt
        system_prompt = load_prompt(SEARCH_PROMPT)

        # Give the LLM BOTH the original query and the task
        user_prompt = f"""
Original User Query:
{original_query}

Research Task:
{task}

Instructions:
- Research ONLY this task.
- Keep it aligned with the original user query.
- Never narrow or broaden the topic.
- Never assume a different domain unless explicitly mentioned.
"""

        # Generate response
        response = await self.llm.generate(
            system_prompt=system_prompt,
            user_prompt=user_prompt
        )

        # LLM content is treated as untrusted evidence by downstream agents.
        return SearchResult(
            task=task,
            content=response
        )
