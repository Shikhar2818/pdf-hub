"""Summarization and translation: Gemini (preferred) or OpenAI-compatible HTTP."""

from __future__ import annotations

import asyncio
import json
import re
from pathlib import Path

import fitz
import httpx

from app.config import get_settings
from app.core.errors import ToolError, ValidationError
from app.services.context import ToolContext


def _extract_text_pdf(path: Path, max_chars: int = 400_000) -> str:
    doc = fitz.open(str(path))
    chunks: list[str] = []
    total = 0
    for i in range(doc.page_count):
        t = doc.load_page(i).get_text("text") or ""
        if total + len(t) > max_chars:
            chunks.append(t[: max_chars - total])
            break
        chunks.append(t)
        total += len(t)
    doc.close()
    return "\n\n".join(chunks).strip()


def _chunk_text(text: str, chunk_size: int = 6000, overlap: int = 200) -> list[str]:
    if len(text) <= chunk_size:
        return [text]
    parts: list[str] = []
    start = 0
    while start < len(text):
        end = min(len(text), start + chunk_size)
        parts.append(text[start:end])
        if end == len(text):
            break
        start = end - overlap
    return parts


def _messages_to_prompt(messages: list[dict]) -> str:
    blocks: list[str] = []
    for m in messages:
        role = str(m.get("role", "user"))
        content = str(m.get("content", ""))
        blocks.append(f"[{role}]\n{content}")
    return "\n\n".join(blocks)


async def _openai_complete(messages: list[dict], max_tokens: int) -> str:
    settings = get_settings()
    if not settings.openai_api_key:
        raise ToolError("OPENAI_API_KEY is not set", code="AI_DISABLED")
    url = f"{settings.openai_base_url.rstrip('/')}/chat/completions"
    headers = {
        "Authorization": f"Bearer {settings.openai_api_key}",
        "Content-Type": "application/json",
    }
    body = {
        "model": settings.openai_model,
        "messages": messages,
        "max_tokens": max_tokens,
        "temperature": 0.2,
    }
    async with httpx.AsyncClient(timeout=120.0) as client:
        r = await client.post(url, headers=headers, json=body)
        if r.status_code >= 400:
            raise ToolError(f"AI provider error: {r.status_code} {r.text[:300]}")
        data = r.json()
    try:
        return str(data["choices"][0]["message"]["content"]).strip()
    except (KeyError, IndexError) as e:
        raise ToolError("Unexpected AI response shape") from e


async def _gemini_complete(messages: list[dict], max_tokens: int) -> str:
    settings = get_settings()
    if not settings.gemini_api_key:
        raise ToolError("GEMINI_API_KEY is not set", code="AI_DISABLED")

    try:
        import google.generativeai as genai
    except ImportError as e:
        raise ToolError("Install google-generativeai on the worker") from e

    genai.configure(api_key=settings.gemini_api_key)
    model = genai.GenerativeModel(settings.gemini_model)
    prompt = _messages_to_prompt(messages)

    def _run() -> str:
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                max_output_tokens=max_tokens,
                temperature=0.2,
            ),
        )
        text = response.text
        if not text:
            raise RuntimeError("Empty Gemini response")
        return str(text).strip()

    try:
        return await asyncio.to_thread(_run)
    except Exception as e:
        raise ToolError(f"Gemini error: {e!s}") from e


async def _chat_complete(messages: list[dict], max_tokens: int = 1024) -> str:
    settings = get_settings()
    if settings.gemini_api_key:
        return await _gemini_complete(messages, max_tokens)
    if settings.openai_api_key:
        return await _openai_complete(messages, max_tokens)
    raise ToolError(
        "Configure GEMINI_API_KEY or OPENAI_API_KEY on the worker (see worker/.env.example)",
        code="AI_DISABLED",
    )


def _active_model_label() -> str:
    s = get_settings()
    if s.gemini_api_key:
        return s.gemini_model
    return s.openai_model


async def run_ai_summarizer(ctx: ToolContext) -> tuple[Path, str, str]:
    src = ctx.input_paths[0] if ctx.input_paths else None
    if not src:
        raise ValidationError("One PDF is required")
    text = _extract_text_pdf(src)
    if not text:
        raise ToolError("No extractable text in PDF (try OCR first for scanned docs)")

    max_out = int(ctx.options.get("max_tokens", 900))
    chunks = _chunk_text(text)
    partials: list[str] = []
    for i, ch in enumerate(chunks[:12]):
        prompt = (
            "Summarize the following document excerpt for a busy professional. "
            "Use concise bullets and a final paragraph of key risks/actions.\n\n"
            f"--- Excerpt {i + 1}/{len(chunks)} ---\n{ch}"
        )
        out = await _chat_complete(
            [
                {"role": "system", "content": "You summarize documents accurately and conservatively."},
                {"role": "user", "content": prompt},
            ],
            max_tokens=min(max_out, 1200),
        )
        partials.append(out)

    if len(partials) > 1:
        combined = "\n\n".join(partials)
        final = await _chat_complete(
            [
                {
                    "role": "system",
                    "content": "Merge partial summaries into one executive summary with bullets.",
                },
                {"role": "user", "content": combined[: min(len(combined), 120_000)]},
            ],
            max_tokens=max_out,
        )
    else:
        final = partials[0]

    out = ctx.work_dir / "summary.json"
    payload = {
        "model": _active_model_label(),
        "chunks_processed": len(partials),
        "summary": final,
    }
    out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return out, "summary.json", "application/json"


async def run_translate_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    src = ctx.input_paths[0] if ctx.input_paths else None
    if not src:
        raise ValidationError("One PDF is required")
    target = str(ctx.options.get("target_lang") or "").strip()
    if len(target) < 2:
        raise ValidationError("options.target_lang is required (e.g. 'es', 'fr', 'de')")

    text = _extract_text_pdf(src, max_chars=200_000)
    if not text:
        raise ToolError("No extractable text (OCR recommended for scans)")

    chunks = _chunk_text(text, chunk_size=3500, overlap=100)
    translated_parts: list[str] = []
    for _i, ch in enumerate(chunks[:20]):
        prompt = (
            f"Translate the following text to language code '{target}'. "
            "Preserve paragraph breaks. Do not add commentary.\n\n" + ch
        )
        out = await _chat_complete(
            [
                {"role": "system", "content": "You are a precise translator."},
                {"role": "user", "content": prompt},
            ],
            max_tokens=4096,
        )
        translated_parts.append(out)

    merged = "\n\n".join(translated_parts)
    safe_lang = re.sub(r"[^a-zA-Z_-]+", "", target)[:12] or "lang"
    out = ctx.work_dir / f"translated-{safe_lang}.txt"
    out.write_text(merged, encoding="utf-8")
    return out, out.name, "text/plain; charset=utf-8"
