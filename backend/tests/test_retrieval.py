from __future__ import annotations
import pytest
from langchain.schema import Document
from app.services.chunker import chunk_documents, chunk_all_sizes, CHUNK_SIZES


# ---------------------------------------------------------------------------
# Chunker tests
# ---------------------------------------------------------------------------

def make_docs(text: str, n: int = 1) -> list[Document]:
    return [Document(page_content=text * n, metadata={"source": "test.pdf", "page": 0})]


def test_chunk_documents_basic():
    docs = make_docs("This is a test sentence. " * 100)
    chunks = chunk_documents(docs, chunk_size=200)
    assert len(chunks) > 0
    for chunk in chunks:
        assert len(chunk.page_content) <= 300  # allow some overlap overhead
        assert "chunk_id" in chunk.metadata
        assert chunk.metadata["chunk_size_config"] == 200


def test_chunk_all_sizes_returns_all_three():
    docs = make_docs("Testing chunk sizes. " * 200)
    result = chunk_all_sizes(docs)
    assert set(result.keys()) == set(CHUNK_SIZES)
    for size, chunks in result.items():
        assert len(chunks) > 0, f"No chunks for size {size}"


def test_larger_chunk_size_fewer_chunks():
    docs = make_docs("Sample sentence for chunking. " * 300)
    small = chunk_documents(docs, chunk_size=500)
    large = chunk_documents(docs, chunk_size=2000)
    assert len(small) >= len(large), "Larger chunk size should produce fewer chunks"


def test_chunk_metadata_is_enriched():
    docs = make_docs("Some content. " * 50)
    chunks = chunk_documents(docs, chunk_size=100)
    ids = [c.metadata["chunk_id"] for c in chunks]
    assert ids == list(range(len(ids))), "chunk_ids should be sequential"


# ---------------------------------------------------------------------------
# Relevance scorer tests (no external dependencies)
# ---------------------------------------------------------------------------

def test_score_chunks_empty():
    from app.services.relevance_scorer import score_chunks
    result = score_chunks("any question", [])
    assert result == []


def test_suggestion_engine_healthy():
    from app.services.suggestion_engine import generate_suggestions
    from app.models.schemas import EvaluationScores, HallucinationResult

    healthy_eval = EvaluationScores(
        context_precision=90, answer_faithfulness=90, answer_relevancy=90
    )
    no_hallucination = HallucinationResult(
        hallucination=False, confidence=95, reason="All good."
    )
    chunks = [{"chunk": "text", "relevance": 92}] * 5
    suggestions = generate_suggestions(chunks, healthy_eval, no_hallucination)
    assert len(suggestions) == 1
    assert "✅" in suggestions[0]


def test_suggestion_engine_low_relevance():
    from app.services.suggestion_engine import generate_suggestions
    from app.models.schemas import EvaluationScores, HallucinationResult

    eval_scores = EvaluationScores(
        context_precision=50, answer_faithfulness=50, answer_relevancy=50
    )
    hallucination = HallucinationResult(
        hallucination=True, confidence=80, reason="Claim not found."
    )
    chunks = [{"chunk": "text", "relevance": 40}] * 2
    suggestions = generate_suggestions(chunks, eval_scores, hallucination, chunk_size=1000)
    assert len(suggestions) > 1
    assert any("chunk size" in s.lower() for s in suggestions)
    assert any("hallucination" in s.lower() for s in suggestions)
