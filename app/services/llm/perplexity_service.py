from openai import APIError, AsyncOpenAI

from app.core.config import MODEL_NAME, PERPLEXITY_API_KEY, REQUEST_TIMEOUT_SECONDS
from app.core.exceptions import ConfigurationError, ProviderError


class PerplexityService:

    def __init__(self):
        self.model = MODEL_NAME
        self.client: AsyncOpenAI | None = None

    def _get_client(self) -> AsyncOpenAI:
        if not PERPLEXITY_API_KEY:
            raise ConfigurationError("PERPLEXITY_API_KEY is not configured.")
        if self.client is None:
            self.client = AsyncOpenAI(
                api_key=PERPLEXITY_API_KEY,
                base_url="https://api.perplexity.ai",
                timeout=REQUEST_TIMEOUT_SECONDS,
                max_retries=1,
            )
        return self.client

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str
    ) -> str:

        try:
            response = await self._get_client().chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
            )
        except APIError as exc:
            raise ProviderError("The research provider could not complete the request.") from exc

        if not response.choices or not response.choices[0].message.content:
            raise ProviderError("The research provider returned an empty response.")
        return response.choices[0].message.content
