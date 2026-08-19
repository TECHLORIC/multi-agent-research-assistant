from typing import List, Any
from pydantic import BaseModel, Field, field_validator


class Knowledge(BaseModel):
    summary: str

    key_findings: List[str]

    statistics: List[str]

    expert_opinions: List[str]

    conflicting_views: List[str]

    sources: List[str]

    confidence_score: float = Field(ge=0, le=1)

    @field_validator(
        "key_findings", 
        "statistics", 
        "expert_opinions", 
        "conflicting_views", 
        "sources", 
        mode="before"
    )
    @classmethod
    def coerce_to_strings(cls, v: Any) -> Any:
        if not isinstance(v, list):
            return v
            
        result = []
        for item in v:
            if isinstance(item, str):
                result.append(item)
            elif isinstance(item, dict):
                parts = [f"{key}: {value}" for key, value in item.items()]
                result.append(" | ".join(parts))
            else:
                result.append(str(item))
        return result