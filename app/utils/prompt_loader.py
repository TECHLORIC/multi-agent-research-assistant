from pathlib import Path


def load_prompt(filename: str) -> str:
    prompt_path = Path(__file__).resolve().parents[1] / "prompts" / filename

    with open(prompt_path, "r", encoding="utf-8") as file:
        return file.read()
