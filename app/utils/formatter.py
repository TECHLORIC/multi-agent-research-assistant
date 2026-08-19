from app.models.search import SearchResult


def format_search_results(search_results: list[SearchResult]) -> str:
    formatted = []

    for result in search_results:
        formatted.append(
            f"""Task:
{result.task}

Content:
{result.content}
"""
        )

    return "\n\n" + ("-" * 50 + "\n\n").join(formatted)