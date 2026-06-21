from __future__ import annotations
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from app.services.embedding_service import embed_query, embed_texts


def score_chunks(question: str, chunks: list[dict]) -> list[dict]:
    """
    Compute cosine similarity between the query and each chunk.
    Adds a `relevance` field (0–100) to each chunk dict.
    """
    if not chunks:
        return chunks

    q_vec = np.array(embed_query(question)).reshape(1, -1)
    chunk_texts = [c["chunk"] for c in chunks]
    chunk_vecs = np.array(embed_texts(chunk_texts))

    sims = cosine_similarity(q_vec, chunk_vecs)[0]

    enriched = []
    for chunk, sim in zip(chunks, sims):
        enriched.append(
            {
                **chunk,
                "relevance": round(float(sim) * 100, 2),
            }
        )
    return enriched
