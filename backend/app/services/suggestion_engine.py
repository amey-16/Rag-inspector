from __future__ import annotations
from app.models.schemas import EvaluationScores, HallucinationResult


def generate_suggestions(
    chunks: list[dict],
    evaluation: EvaluationScores,
    hallucination: HallucinationResult,
    chunk_size: int = 1000,
) -> list[str]:
    """
    Rule-based suggestion engine that produces actionable RAG improvement tips.
    """
    suggestions: list[str] = []

    avg_relevance = (
        sum(c.get("relevance", 0) for c in chunks) / len(chunks) if chunks else 0
    )

    # --- Relevance-based suggestions ---
    if avg_relevance < 70:
        if chunk_size >= 1000:
            suggestions.append(
                f"📏 Average relevance is low ({avg_relevance:.0f}%). "
                f"Try reducing chunk size from {chunk_size} to 500 — smaller chunks often "
                f"increase precision."
            )
        suggestions.append(
            "🔍 Consider using a domain-specific embedding model (e.g., "
            "'BAAI/bge-large-en') for better semantic matching."
        )

    elif avg_relevance < 85:
        suggestions.append(
            "⚙️ Relevance is moderate. Experiment with MMR retrieval to improve "
            "diversity and reduce redundancy in retrieved chunks."
        )

    # --- Chunk count suggestions ---
    if len(chunks) < 3:
        suggestions.append(
            "📈 Only a few chunks were retrieved. Increase top_k (currently "
            f"{len(chunks)}) to give the LLM more context to work with."
        )

    # --- Hallucination suggestions ---
    if hallucination.hallucination:
        suggestions.append(
            "🚨 Hallucination detected! Improve retrieval quality before generation. "
            "Consider adding a re-ranking step (e.g., Cohere Rerank) to ensure only "
            "highly relevant chunks are passed to the LLM."
        )
        suggestions.append(
            "🔒 Tighten your LLM prompt — add an explicit instruction: 'Do NOT use "
            "any knowledge outside the provided context.'"
        )

    # --- Evaluation metric suggestions ---
    if evaluation.context_precision < 70:
        suggestions.append(
            "🎯 Context Precision is low. Your retrieval is returning off-topic chunks. "
            "Consider hybrid search (dense + sparse/BM25) to improve keyword matching."
        )

    if evaluation.answer_faithfulness < 70:
        suggestions.append(
            "⚠️ Answer Faithfulness is low — the LLM may be going beyond the context. "
            "Use a lower temperature (≤0.1) and a stricter system prompt."
        )

    if evaluation.answer_relevancy < 70:
        suggestions.append(
            "❓ Answer Relevancy is low. The answer may not directly address the question. "
            "Try reformulating the question to be more specific, or add a question-expansion step."
        )

    if not suggestions:
        suggestions.append(
            "✅ Your RAG pipeline looks healthy! All metrics are within acceptable "
            "ranges. For further gains, consider adding a cross-encoder re-ranker."
        )

    return suggestions
