from __future__ import annotations
import os
import hashlib
from pathlib import Path
from langchain_community.document_loaders import PyPDFLoader

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


def save_and_load(file_bytes: bytes, filename: str) -> tuple[list, str]:
    """
    Save uploaded file to disk and return (documents, document_hash).
    The hash is used as a cache key for UMAP.
    """
    doc_hash = hashlib.md5(file_bytes).hexdigest()
    dest = UPLOAD_DIR / filename
    dest.write_bytes(file_bytes)

    loader = PyPDFLoader(str(dest))
    documents = loader.load()
    return documents, doc_hash
