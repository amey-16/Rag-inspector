from __future__ import annotations
import time
from fastapi import APIRouter, HTTPException
from app.models.schemas import QueryRequest, QueryResponse, ChunkResult, LatencyProfile
from app.services.retriever import retrieve
from app.services.llm_factory import generate_answer
from app.services.hallucination_detector import detect_hallucination
from app.services.evaluation import evaluate
from app.services.suggestion_engine import generate_suggestions
from app.services.embedding_service import embed_query

router = APIRouter()


@router.post("/query", response_model=QueryResponse)
async def query_rag(req: QueryRequest):
    total_start = time.perf_counter()

    # 1. Embed query (timed)
    t0 = time.perf_counter()
    _ = embed_query(req.question)  # warm up / time
    embedding_ms = (time.perf_counter() - t0) * 1000

    # 2. Retrieve chunks
    enriched_chunks, retrieval_ms = retrieve(req.question, req.chunk_size, req.top_k)

    if not enriched_chunks:
        raise HTTPException(
            status_code=404,
            detail="No chunks found. Please upload a PDF first.",
        )

    # 3. Build context for LLM
    context = "\n\n---\n\n".join([c["chunk"] for c in enriched_chunks])

    # 4. Generate answer
    t0 = time.perf_counter()
    answer = generate_answer(req.question, context)
    generation_ms = (time.perf_counter() - t0) * 1000

    # 5. Hallucination detection + RAGAS eval (parallel would be ideal, serial for simplicity)
    t0 = time.perf_counter()
    hallucination = detect_hallucination(answer, context)
    evaluation = evaluate(req.question, context, answer)
    evaluation_ms = (time.perf_counter() - t0) * 1000

    total_ms = (time.perf_counter() - total_start) * 1000

    # 6. Suggestions
    suggestions = generate_suggestions(enriched_chunks, evaluation, hallucination, req.chunk_size)

    chunk_results = [
        ChunkResult(
            chunk=c["chunk"],
            score=c["score"],
            page=c.get("page"),
            source=c.get("source"),
            relevance=c["relevance"],
        )
        for c in enriched_chunks
    ]

    return QueryResponse(
        question=req.question,
        answer=answer,
        retrieved_chunks=chunk_results,
        hallucination=hallucination,
        evaluation=evaluation,
        latency=LatencyProfile(
            embedding_ms=round(embedding_ms, 2),
            retrieval_ms=round(retrieval_ms, 2),
            generation_ms=round(generation_ms, 2),
            evaluation_ms=round(evaluation_ms, 2),
            total_ms=round(total_ms, 2),
        ),
        suggestions=suggestions,
    )
