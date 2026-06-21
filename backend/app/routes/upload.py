from __future__ import annotations
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.pdf_loader import save_and_load
from app.services.chunker import chunk_all_sizes
from app.services.vector_store import upsert_chunks
from app.models.schemas import UploadResponse

router = APIRouter()


@router.post("/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    file_bytes = await file.read()
    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # Load and chunk
    documents, doc_hash = save_and_load(file_bytes, file.filename)
    all_chunks = chunk_all_sizes(documents)

    chunks_created: dict[str, int] = {}
    for size, chunks in all_chunks.items():
        upsert_chunks(chunks, size)
        chunks_created[str(size)] = len(chunks)

    return UploadResponse(
        status="success",
        chunks_created=chunks_created,
        document_hash=doc_hash,
        filename=file.filename,
    )
