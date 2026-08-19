from pydantic import BaseModel


class ReviewReport(BaseModel):
    title: str
    content: str