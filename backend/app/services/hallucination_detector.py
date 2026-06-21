from __future__ import annotations
import json
import re
from app.services.llm_factory import get_eval_llm
from app.models.schemas import HallucinationResult


def detect_hallucination(answer: str, context: str) -> HallucinationResult:
    """
    Ask the eval LLM to verify if the answer is fully supported by the context.
    Returns structured HallucinationResult.
    """
    llm = get_eval_llm()
    prompt = f"""You are a hallucination detection expert. Evaluate if the Answer below is FULLY supported by the Context.

Context:
{context}

Answer:
{answer}

Return ONLY a JSON object with this exact structure:
{{
  "hallucination": true or false,
  "confidence": <integer 0-100>,
  "reason": "<one sentence explanation>"
}}

JSON:"""

    response = llm.invoke(prompt)
    raw = response.content.strip()

    # Extract JSON from the response
    match = re.search(r"\{.*?\}", raw, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group())
            return HallucinationResult(
                hallucination=bool(data.get("hallucination", False)),
                confidence=float(data.get("confidence", 50)),
                reason=str(data.get("reason", "Unable to determine.")),
            )
        except (json.JSONDecodeError, KeyError):
            pass

    # Fallback
    return HallucinationResult(
        hallucination=False,
        confidence=50,
        reason="Could not parse hallucination check response.",
    )
