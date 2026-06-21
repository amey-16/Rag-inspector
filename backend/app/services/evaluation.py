from __future__ import annotations
import json
import re
from app.services.llm_factory import get_eval_llm
from app.models.schemas import EvaluationScores


_EVAL_PROMPT = """You are a RAG evaluation expert scoring retrieval-augmented generation quality.

Question: {question}

Retrieved Context:
{context}

Generated Answer:
{answer}

Score each metric from 0 to 100:
- context_precision: How relevant are the retrieved chunks to answering the question?
- answer_faithfulness: How well is the answer supported by the context (no hallucinations)?
- answer_relevancy: How directly does the answer address the question?

Return ONLY a JSON object:
{{
  "context_precision": <int>,
  "answer_faithfulness": <int>,
  "answer_relevancy": <int>
}}

JSON:"""


def evaluate(question: str, context: str, answer: str) -> EvaluationScores:
    """Run RAGAS-style evaluation using Groq Llama-8B as judge."""
    llm = get_eval_llm()
    prompt = _EVAL_PROMPT.format(
        question=question,
        context=context[:3000],  # prevent token overflow
        answer=answer,
    )
    response = llm.invoke(prompt)
    raw = response.content.strip()

    match = re.search(r"\{.*?\}", raw, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group())
            return EvaluationScores(
                context_precision=float(data.get("context_precision", 50)),
                answer_faithfulness=float(data.get("answer_faithfulness", 50)),
                answer_relevancy=float(data.get("answer_relevancy", 50)),
            )
        except (json.JSONDecodeError, KeyError, ValueError):
            pass

    return EvaluationScores(
        context_precision=50.0,
        answer_faithfulness=50.0,
        answer_relevancy=50.0,
    )
