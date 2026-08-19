from app.core.config import LLM_PROVIDER
from app.core.exceptions import ConfigurationError
from app.services.llm.base import LLMService
from app.services.llm.perplexity_service import PerplexityService


class LLMFactory:

    @staticmethod
    def get_llm() -> LLMService:

        if LLM_PROVIDER == "perplexity":
            return PerplexityService()

        raise ConfigurationError(
            f"Unsupported LLM provider: {LLM_PROVIDER}"
        )
