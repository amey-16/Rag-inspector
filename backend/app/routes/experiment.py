from __future__ import annotations
from fastapi import APIRouter
from app.models.schemas import ChunkExperimentRequest, ChunkExperimentResponse, ChunkSizeResult, ChunkResult
from app.services.chunker import CHUNK_SIZES
from app.services.vector_store import similarity_search
from app.services.relevance_scorer import score_chunks

router = APIRouter()


@router.post("/experiment/chunk_size", response_model=ChunkExperimentResponse)
async def chunk_size_experiment(req: ChunkExperimentRequest):
    """
    Run the same query across all three chunk-size collections
    and return comparative results to show how chunk size affects retrieval quality.
    """
    results: list[ChunkSizeResult] = []

    for size in CHUNK_SIZES:
        raw = similarity_search(req.question, size, req.top_k)
        enriched = score_chunks(req.question, raw)
        avg_rel = (
            sum(c["relevance"] for c in enriched) / len(enriched) if enriched else 0.0
        )
        chunks = [
            ChunkResult(
                chunk=c["chunk"],
                score=c["score"],
                page=c.get("page"),
                source=c.get("source"),
                relevance=c["relevance"],
            )
            for c in enriched
        ]
        results.append(
            ChunkSizeResult(
                chunk_size=size,
                chunks=chunks,
                avg_relevance=round(avg_rel, 2),
            )
        )

    return ChunkExperimentResponse(results=results)
