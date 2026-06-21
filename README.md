# RAG Inspector 🔍

> **Visualize, debug, and improve your Retrieval-Augmented Generation pipelines.**

RAG Inspector is a production-ready AI engineering tool that exposes the internal mechanics of a RAG system — from how documents are chunked and embedded, to how answers are generated and verified. Built for engineers who need to go beyond "does it retrieve something?" and actually understand *why* and *how well*.

<!-- 
  👉 ADD YOUR DEMO GIF HERE
  Record a 30-second screen capture of the full workflow (upload → query → UMAP)
  and replace the placeholder below with the actual gif path or URL.
-->

![RAG Inspector Demo](https://via.placeholder.com/900x500.png?text=📽+Add+your+30-second+demo+GIF+here)

---

## ✨ Features

| Feature | Description |
|---|---|
| 📄 **PDF Ingestion** | PyPDF + LangChain chunking at 3 sizes simultaneously |
| 🔎 **Similarity & MMR Retrieval** | Side-by-side comparison of retrieval strategies |
| 📊 **Relevance Scoring** | Cosine similarity between query and each chunk (0–100%) |
| 🤖 **LLM Answer Generation** | Groq Llama 3.3 70B with strict context-only prompting |
| 🧪 **RAGAS Evaluation** | Context Precision · Answer Faithfulness · Answer Relevancy |
| 🚨 **Hallucination Detection** | LLM-as-a-judge using Groq Llama 8B |
| 🗺️ **UMAP Embedding Map** | 384-dim → 2D interactive Plotly scatter plot |
| 🧫 **Chunk Size Experiment** | Compare retrieval quality at 500 / 1000 / 2000 tokens |
| ⏱️ **Latency Profiling** | Per-stage timing: embedding → retrieval → generation → eval |
| 💡 **Improvement Suggestions** | Rule-based actionable optimization tips |
| 🟢 **Backend Status** | Cold-start aware health polling (HF Spaces warm-up UX) |

---

## 🏗️ Architecture

```mermaid
graph TD
    A[PDF Upload] --> B[PyPDFLoader]
    B --> C[RecursiveCharacterTextSplitter\n500 / 1000 / 2000 tokens]
    C --> D[HuggingFace Embeddings\nall-MiniLM-L6-v2]
    D --> E[Qdrant Cloud\n3 Collections]

    F[User Question] --> G[Query Embedding]
    G --> H{Retrieval Strategy}
    H -->|Similarity| E
    H -->|MMR| E
    E --> I[Top-K Chunks + Cosine Scores]
    I --> J[Groq Llama 3.3 70B\nContext-only answer]
    J --> K[Groq Llama 8B\nHallucination Check + RAGAS Eval]
    K --> L[Suggestion Engine]

    G --> M[UMAP Reduction\ndiskcache keyed by hash]
    M --> N[Plotly Scatter Map]
```

---

## 🛠️ Tech Stack

**Backend**
- FastAPI · LangChain · Groq (Llama 3.3 70B + Llama 8B)
- Qdrant Cloud · Sentence Transformers · UMAP-learn · Scikit-learn
- Deployed on **Hugging Face Spaces** (16 GB RAM, 2 CPU, Free tier)

**Frontend**
- React · Vite · TailwindCSS
- Recharts · Plotly.js · Axios
- Deployed on **Vercel** (Free tier)

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- [Qdrant Cloud](https://cloud.qdrant.io) free cluster
- [Groq](https://console.groq.com) free API key

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate | macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt

# Copy and fill in your credentials
cp .env.example .env
# Edit .env with your QDRANT_URL, QDRANT_API_KEY, GROQ_API_KEY

uvicorn app.main:app --host 0.0.0.0 --port 7860 --reload
```

API docs available at: http://localhost:7860/docs

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# .env already points to http://localhost:7860

npm run dev
# Open http://localhost:5173
```

### Tests

```bash
cd backend
pytest tests/ -v
```

---

## ☁️ Deployment

### Backend → Hugging Face Spaces (Docker)

1. Create a new HF Space with **Docker** runtime
2. Push the `backend/` folder contents to the Space repository
3. Add Secrets in the Space settings:
   - `QDRANT_URL`
   - `QDRANT_API_KEY`
   - `GROQ_API_KEY`
   - `CORS_ORIGINS=https://your-app.vercel.app`

### Frontend → Vercel

1. Push the `frontend/` folder to GitHub
2. Import into Vercel
3. Set environment variable: `VITE_API_URL=https://your-hf-space.hf.space`
4. Deploy

---

## 📁 Project Structure

```
RAGINS/
├── backend/
│   ├── app/
│   │   ├── main.py               # FastAPI app + CORS + health
│   │   ├── config.py             # Pydantic settings
│   │   ├── models/schemas.py     # All Pydantic models
│   │   ├── routes/
│   │   │   ├── upload.py         # POST /upload
│   │   │   ├── query.py          # POST /query
│   │   │   ├── analysis.py       # POST /compare, POST /embeddings
│   │   │   └── experiment.py     # POST /experiment/chunk_size
│   │   └── services/
│   │       ├── pdf_loader.py     # PyPDFLoader + MD5 hash
│   │       ├── chunker.py        # Multi-size chunking
│   │       ├── embedding_service.py  # HuggingFace singleton
│   │       ├── vector_store.py   # Qdrant + MMR implementation
│   │       ├── retriever.py      # Orchestration + latency
│   │       ├── relevance_scorer.py   # Cosine similarity scoring
│   │       ├── llm_factory.py    # Groq 70B + 8B singletons
│   │       ├── hallucination_detector.py  # LLM-as-judge
│   │       ├── evaluation.py     # RAGAS-style metrics
│   │       ├── umap_visualizer.py    # UMAP + diskcache
│   │       └── suggestion_engine.py  # Rule-based suggestions
│   ├── tests/test_retrieval.py   # Pytest suite
│   ├── Dockerfile                # HF Spaces optimised
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── api/api.js            # Axios client
    │   ├── pages/Dashboard.jsx   # Main layout
    │   └── components/
    │       ├── BackendStatus.jsx  # Cold-start polling
    │       ├── UploadSection.jsx
    │       ├── QuerySection.jsx   # + Latency panel
    │       ├── RetrievedChunks.jsx  # + Recharts bars
    │       ├── RetrievalComparison.jsx
    │       ├── EvaluationMetrics.jsx  # SVG gauge rings
    │       ├── HallucinationPanel.jsx
    │       ├── EmbeddingMap.jsx   # Plotly UMAP
    │       ├── ChunkExperimentPanel.jsx
    │       └── SuggestionsPanel.jsx
    ├── tailwind.config.js
    ├── vercel.json
    └── .env.example
```

---

## ⚠️ Known Limitations

- **No multi-user isolation**: all users share the same Qdrant collections. Suitable for portfolio / single-user demos.
- **No authentication**: add OAuth/JWT before productionizing.
- **UMAP is CPU-heavy**: first run takes ~15–20s on free hardware; subsequent calls hit the disk cache.

---

## 📄 License

MIT
