from app.services.llm.factory import LLMFactory


class BaseAgent:
    def __init__(self):
        self.llm = LLMFactory.get_llm()