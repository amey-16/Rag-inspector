from __future__ import annotations
from functools import lru_cache
from langchain_groq import ChatGroq
from app.config import get_settings


@lru_cache(maxsize=1)
def get_generation_llm() -> ChatGroq:
    settings = get_settings()
    return ChatGroq(
        groq_api_key=settings.groq_api_key,
        model_name=settings.groq_generation_model,
        temperature=0.1,
    )


@lru_cache(maxsize=1)
def get_eval_llm() -> ChatGroq:
    """Lighter/faster model for RAGAS-style evaluation calls."""
    settings = get_settings()
    return ChatGroq(
        groq_api_key=settings.groq_api_key,
        model_name=settings.groq_eval_model,
        temperature=0.0,
    )


def generate_answer(question: str, context: str) -> str:
    llm = get_generation_llm()
    prompt = f"""You are a helpful assistant. Use ONLY the context below to answer the question.
If the answer is not found in the context, respond exactly with:
"I cannot find that information in the provided documents."

Context:
{context}

Question: {question}

Answer:"""
    response = llm.invoke(prompt)
    return response.content.strip()
