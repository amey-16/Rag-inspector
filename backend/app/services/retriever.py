from __future__ import annotations
import time
from app.services.vector_store import similarity_search
from app.services.relevance_scorer import score_chunks


def retrieve(
    question: str, chunk_size: int, top_k: int = 5
) -> tuple[list[dict], float]:
    """
    Retrieve top_k chunks for a question.
    Returns (enriched_chunks, retrieval_ms).
    """
    t0 = time.perf_counter()
    raw_chunks = similarity_search(question, chunk_size, top_k)
    retrieval_ms = (time.perf_counter() - t0) * 1000

    enriched = score_chunks(question, raw_chunks)
    return enriched, retrieval_ms
