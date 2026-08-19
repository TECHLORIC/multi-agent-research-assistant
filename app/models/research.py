from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import List


class ResearchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    query: str = Field(min_length=3, max_length=2_000)

    @field_validator("query")
    @classmethod
    def normalize_query(cls, value: str) -> str:
        normalized = value.strip()
        if len(normalized) < 3:
            raise ValueError("query must contain at least 3 non-whitespace characters")
        return normalized


class ResearchPlan(BaseModel):
    topic: str = Field(min_length=3, max_length=2_000)
    tasks: List[str] = Field(min_length=1, max_length=25)
