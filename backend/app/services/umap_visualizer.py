from __future__ import annotations
import hashlib
import numpy as np
import diskcache
from pathlib import Path
import umap

from app.services.embedding_service import embed_texts, embed_query
from app.models.schemas import EmbeddingPoint

CACHE_DIR = Path("umap_cache")
CACHE_DIR.mkdir(exist_ok=True)
_cache = diskcache.Cache(str(CACHE_DIR))


def _make_cache_key(question: str, chunk_texts: list[str]) -> str:
    combined = question + "||".join(sorted(chunk_texts))
    return hashlib.md5(combined.encode()).hexdigest()


def compute_umap(
    question: str, chunk_texts: list[str]
) -> tuple[list[EmbeddingPoint], bool]:
    """
    Compute 2D UMAP projections for the query + retrieved chunks.
    Results are cached by content hash to avoid expensive recomputation.

    Returns (points, was_cached).
    """
    cache_key = _make_cache_key(question, chunk_texts)

    if cache_key in _cache:
        return _cache[cache_key], True

    all_texts = [question] + chunk_texts
    raw_vecs = embed_texts(all_texts)
    arr = np.array(raw_vecs)

    n_samples = arr.shape[0]
    if n_samples < 2:
        # Not enough points to reduce
        points = [
            EmbeddingPoint(label="Query", x=0.0, y=0.0, type="query")
        ]
        return points, False

    n_neighbors = min(15, n_samples - 1)
    reducer = umap.UMAP(
        n_components=2,
        n_neighbors=n_neighbors,
        min_dist=0.1,
        random_state=42,
        metric="cosine",
    )
    coords = reducer.fit_transform(arr)

    points: list[EmbeddingPoint] = []
    # First point is the query
    points.append(
        EmbeddingPoint(
            label="Query",
            x=float(coords[0][0]),
            y=float(coords[0][1]),
            type="query",
        )
    )
    for i, text in enumerate(chunk_texts):
        points.append(
            EmbeddingPoint(
                label=f"Chunk {i + 1}",
                x=float(coords[i + 1][0]),
                y=float(coords[i + 1][1]),
                type="chunk",
            )
        )

    _cache.set(cache_key, points, expire=60 * 60 * 24)  # 24h TTL
    return points, False
