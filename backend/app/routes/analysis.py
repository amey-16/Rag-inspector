from __future__ import annotations
from fastapi import APIRouter, Query
from app.models.schemas import (
    CompareRequest,
    CompareResponse,
    ChunkResult,
    EmbeddingsRequest,
    EmbeddingsResponse,
    SuggestionsResponse,
)
from app.services.vector_store import similarity_search, mmr_search
from app.services.relevance_scorer import score_chunks
from app.services.umap_visualizer import compute_umap
from app.services.retriever import retrieve
from app.services.evaluation import evaluate
from app.services.hallucination_detector import detect_hallucination
from app.services.suggestion_engine import generate_suggestions

router = APIRouter()


@router.post("/compare", response_model=CompareResponse)
async def compare_strategies(req: CompareRequest):
    sim_raw = similarity_search(req.question, req.chunk_size, req.top_k)
    mmr_raw = mmr_search(req.question, req.chunk_size, req.top_k)

    sim_enriched = score_chunks(req.question, sim_raw)
    mmr_enriched = score_chunks(req.question, mmr_raw)

    def to_results(chunks: list[dict]) -> list[ChunkResult]:
        return [
            ChunkResult(
                chunk=c["chunk"],
                score=c["score"],
                page=c.get("page"),
                source=c.get("source"),
                relevance=c["relevance"],
            )
            for c in chunks
        ]

    return CompareResponse(
        similarity=to_results(sim_enriched),
        mmr=to_results(mmr_enriched),
    )


@router.post("/embeddings", response_model=EmbeddingsResponse)
async def get_embeddings(req: EmbeddingsRequest):
    raw_chunks, _ = retrieve(req.question, req.chunk_size, req.top_k)
    chunk_texts = [c["chunk"] for c in raw_chunks]

    points, cached = compute_umap(req.question, chunk_texts)
    return EmbeddingsResponse(points=points, cached=cached)


@router.get("/suggestions", response_model=SuggestionsResponse)
async def get_suggestions(
    question: str = Query(...),
    chunk_size: int = Query(1000),
    top_k: int = Query(5),
):
    """Standalone suggestion endpoint — runs a full retrieve + evaluate cycle."""
    chunks, _ = retrieve(question, chunk_size, top_k)
    if not chunks:
        return SuggestionsResponse(suggestions=["Upload a PDF first to get suggestions."])

    context = "\n\n".join([c["chunk"] for c in chunks])

    from app.services.llm_factory import generate_answer
    answer = generate_answer(question, context)
    hallucination = detect_hallucination(answer, context)
    evaluation = evaluate(question, context, answer)
    suggestions = generate_suggestions(chunks, evaluation, hallucination, chunk_size)
    return SuggestionsResponse(suggestions=suggestions)
