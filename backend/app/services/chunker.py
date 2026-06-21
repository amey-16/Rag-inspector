from __future__ import annotations
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.schema import Document

CHUNK_SIZES = [500, 1000, 2000]
OVERLAP = 200


def chunk_documents(documents: list[Document], chunk_size: int) -> list[Document]:
    """Split documents using RecursiveCharacterTextSplitter."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=min(OVERLAP, max(0, chunk_size - 1)),
        length_function=len,
    )
    chunks = splitter.split_documents(documents)

    # Enrich metadata
    for idx, chunk in enumerate(chunks):
        chunk.metadata["chunk_id"] = idx
        chunk.metadata["chunk_size_config"] = chunk_size

    return chunks


def chunk_all_sizes(documents: list[Document]) -> dict[int, list[Document]]:
    """Return chunks for all configured sizes."""
    return {size: chunk_documents(documents, size) for size in CHUNK_SIZES}
