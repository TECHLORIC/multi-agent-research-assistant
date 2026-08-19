import json
import re

from app.models.research import ResearchPlan


def parse_research_plan(response: str) -> ResearchPlan:
    data = extract_json(response)
    return ResearchPlan(**data)


def extract_json(response: str) -> dict:
    try:
        return json.loads(response)
    except json.JSONDecodeError:
        pass

    match = re.search(r"```json\s*(.*?)\s*```", response, re.DOTALL)

    if match:
        try:
            return json.loads(match.group(1))
        except json.JSONDecodeError:
            pass

    match = re.search(r"\{.*\}", response, re.DOTALL)

    if match:
        return json.loads(match.group())

    raise ValueError("No JSON found in LLM response.")