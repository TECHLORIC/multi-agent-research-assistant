from pydantic import BaseModel


class SearchResult(BaseModel):
    task: str
    content: str