from __future__ import annotations
from functools import lru_cache
from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    VectorParams,
    PointStruct,
    Filter,
    FieldCondition,
    MatchValue,
)
from langchain.schema import Document
from app.config import get_settings
from app.services.embedding_service import embed_texts, embed_query

COLLECTION_PREFIX = "rag_inspector"


def _collection_name(chunk_size: int) -> str:
    return f"{COLLECTION_PREFIX}_{chunk_size}"


@lru_cache(maxsize=1)
def get_client() -> QdrantClient:
    settings = get_settings()
    return QdrantClient(url=settings.qdrant_url, api_key=settings.qdrant_api_key)


def _ensure_collection(client: QdrantClient, chunk_size: int, vector_size: int = 384):
    name = _collection_name(chunk_size)
    existing = [c.name for c in client.get_collections().collections]
    if name not in existing:
        client.create_collection(
            collection_name=name,
            vectors_config=VectorParams(size=vector_size, distance=Distance.COSINE),
        )


def upsert_chunks(chunks: list[Document], chunk_size: int):
    """Embed and upsert a list of LangChain Documents into Qdrant."""
    client = get_client()
    _ensure_collection(client, chunk_size)
    name = _collection_name(chunk_size)

    texts = [c.page_content for c in chunks]
    vectors = embed_texts(texts)

    points = [
        PointStruct(
            id=chunk.metadata.get("chunk_id", idx),
            vector=vectors[idx],
            payload={
                "text": texts[idx],
                "page": chunk.metadata.get("page", 0),
                "source": chunk.metadata.get("source", ""),
                "chunk_id": chunk.metadata.get("chunk_id", idx),
            },
        )
        for idx, chunk in enumerate(chunks)
    ]

    # upsert in batches of 100
    batch_size = 100
    for i in range(0, len(points), batch_size):
        client.upsert(collection_name=name, points=points[i : i + batch_size])


def similarity_search(
    question: str, chunk_size: int, top_k: int = 5
) -> list[dict]:
    client = get_client()
    name = _collection_name(chunk_size)
    q_vec = embed_query(question)

    results = client.search(
        collection_name=name,
        query_vector=q_vec,
        limit=top_k,
        with_payload=True,
        score_threshold=0.0,
    )
    return [
        {
            "chunk": r.payload["text"],
            "score": round(r.score, 4),
            "page": r.payload.get("page"),
            "source": r.payload.get("source"),
        }
        for r in results
    ]


def mmr_search(question: str, chunk_size: int, top_k: int = 5) -> list[dict]:
    """
    Maximal Marginal Relevance search — manually implemented over Qdrant results.
    Fetch 3x candidates then apply MMR selection.
    """
    import numpy as np
    from sklearn.metrics.pairwise import cosine_similarity as sk_cosine

    client = get_client()
    name = _collection_name(chunk_size)
    q_vec = embed_query(question)

    candidates = client.search(
        collection_name=name,
        query_vector=q_vec,
        limit=min(top_k * 3, 30),
        with_payload=True,
        score_threshold=0.0,
    )
    if not candidates:
        return []

    candidate_texts = [c.payload["text"] for c in candidates]
    candidate_vecs = embed_texts(candidate_texts)

    q_arr = np.array(q_vec).reshape(1, -1)
    cand_arr = np.array(candidate_vecs)

    query_sims = sk_cosine(q_arr, cand_arr)[0]
    selected_indices: list[int] = []
    remaining = list(range(len(candidates)))

    for _ in range(min(top_k, len(candidates))):
        if not selected_indices:
            best = int(np.argmax(query_sims))
        else:
            sel_arr = cand_arr[selected_indices]
            redundancy = sk_cosine(cand_arr[remaining], sel_arr).max(axis=1)
            mmr_scores = query_sims[remaining] - 0.5 * redundancy
            best = remaining[int(np.argmax(mmr_scores))]
        selected_indices.append(best)
        remaining = [r for r in remaining if r != best]

    return [
        {
            "chunk": candidates[i].payload["text"],
            "score": round(float(query_sims[i]), 4),
            "page": candidates[i].payload.get("page"),
            "source": candidates[i].payload.get("source"),
        }
        for i in selected_indices
    ]


def is_connected() -> bool:
    try:
        get_client().get_collections()
        return True
    except Exception:
        return False
