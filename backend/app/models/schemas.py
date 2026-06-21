from __future__ import annotations
from typing import Any
from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Upload
# ---------------------------------------------------------------------------

class UploadResponse(BaseModel):
    status: str
    chunks_created: dict[str, int] = Field(
        description="Chunks created per chunk-size namespace, e.g. {'500': 90, '1000': 45, '2000': 23}"
    )
    document_hash: str
    filename: str


# ---------------------------------------------------------------------------
# Query
# ---------------------------------------------------------------------------

class QueryRequest(BaseModel):
    question: str
    top_k: int = 5
    chunk_size: int = 1000  # which namespace to query


class ChunkResult(BaseModel):
    chunk: str
    score: float
    page: int | None = None
    source: str | None = None
    relevance: float  # cosine similarity 0-100


class LatencyProfile(BaseModel):
    embedding_ms: float
    retrieval_ms: float
    generation_ms: float
    evaluation_ms: float
    total_ms: float


class EvaluationScores(BaseModel):
    context_precision: float = Field(ge=0, le=100)
    answer_faithfulness: float = Field(ge=0, le=100)
    answer_relevancy: float = Field(ge=0, le=100)


class HallucinationResult(BaseModel):
    hallucination: bool
    confidence: float
    reason: str


class QueryResponse(BaseModel):
    question: str
    answer: str
    retrieved_chunks: list[ChunkResult]
    hallucination: HallucinationResult
    evaluation: EvaluationScores
    latency: LatencyProfile
    suggestions: list[str]


# ---------------------------------------------------------------------------
# Compare (Similarity vs MMR)
# ---------------------------------------------------------------------------

class CompareRequest(BaseModel):
    question: str
    top_k: int = 5
    chunk_size: int = 1000


class CompareResponse(BaseModel):
    similarity: list[ChunkResult]
    mmr: list[ChunkResult]


# ---------------------------------------------------------------------------
# Embeddings / UMAP
# ---------------------------------------------------------------------------

class EmbeddingPoint(BaseModel):
    label: str
    x: float
    y: float
    type: str  # "query" | "chunk"


class EmbeddingsRequest(BaseModel):
    question: str
    chunk_size: int = 1000
    top_k: int = 10


class EmbeddingsResponse(BaseModel):
    points: list[EmbeddingPoint]
    cached: bool = False


# ---------------------------------------------------------------------------
# Chunk-size Experiment
# ---------------------------------------------------------------------------

class ChunkExperimentRequest(BaseModel):
    question: str
    top_k: int = 5


class ChunkSizeResult(BaseModel):
    chunk_size: int
    chunks: list[ChunkResult]
    avg_relevance: float


class ChunkExperimentResponse(BaseModel):
    results: list[ChunkSizeResult]


# ---------------------------------------------------------------------------
# Suggestions
# ---------------------------------------------------------------------------

class SuggestionsResponse(BaseModel):
    suggestions: list[str]


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------

class HealthResponse(BaseModel):
    status: str
    version: str = "1.0.0"
    qdrant_connected: bool
