from __future__ import annotations
import time
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.models.schemas import HealthResponse
from app.services.vector_store import is_connected
from app.routes import upload, query, analysis, experiment

settings = get_settings()

app = FastAPI(
    title="RAG Inspector API",
    description="Debug, visualize, and improve RAG pipelines.",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Latency profiling middleware
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    process_ms = (time.perf_counter() - start) * 1000
    response.headers["X-Process-Time-Ms"] = str(round(process_ms, 2))
    return response


# Routers
app.include_router(upload.router, tags=["Ingestion"])
app.include_router(query.router, tags=["Query"])
app.include_router(analysis.router, tags=["Analysis"])
app.include_router(experiment.router, tags=["Experiment"])


@app.get("/health", response_model=HealthResponse, tags=["System"])
async def health_check():
    return HealthResponse(
        status="ok",
        version="1.0.0",
        qdrant_connected=is_connected(),
    )


@app.get("/", tags=["System"])
async def root():
    return {"message": "RAG Inspector API is running. Visit /docs for the API reference."}
