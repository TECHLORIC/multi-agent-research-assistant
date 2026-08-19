from typing import Protocol


class LLMService(Protocol):
    async def generate(self, system_prompt: str, user_prompt: str) -> str:
        """Generate one completion from an LLM provider."""
