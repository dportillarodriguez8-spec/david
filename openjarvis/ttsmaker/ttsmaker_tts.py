"""TTSMaker TTS backend for OpenJarvis — cloud voices from ttsmaker.com.

Copy this file to ``openjarvis/speech/`` and add ``"ttsmaker_tts"`` to the
TTS module list in ``openjarvis/speech/__init__.py`` (instalar-ttsmaker.ps1
does both). Then set ``[speech] tts_backend = "ttsmaker"`` in config.toml.

Environment variables:
  TTSMAKER_TOKEN     API token from ttsmaker.com (required).
  TTSMAKER_VOICE_ID  Default voice when config.toml gives none (optional).
  TTSMAKER_LANGUAGE  Language used to pick a voice when none is set (default "es").
  TTSMAKER_API_BASE  API base URL (default https://api.ttsmaker.com).
"""

from __future__ import annotations

import os
from typing import Any, Dict, List

import httpx

from openjarvis.core.registry import TTSRegistry
from openjarvis.speech.tts import TTSBackend, TTSResult

_DEFAULT_API_BASE = "https://api.ttsmaker.com"
_SUPPORTED_FORMATS = {"mp3", "wav", "ogg", "aac", "opus", "m4a"}


def _voice_ids_from(payload: Dict[str, Any]) -> List[str]:
    """Extract voice IDs from a get-voice-list response, whatever its shape."""
    for key in ("voices_detailed_list", "voices_list", "voices", "voices_id_list"):
        items = payload.get(key)
        if not isinstance(items, list):
            continue
        ids: List[str] = []
        for item in items:
            if isinstance(item, dict):
                value = item.get("id", item.get("voice_id"))
                if value is not None:
                    ids.append(str(value))
            elif isinstance(item, (int, str)):
                ids.append(str(item))
        if ids:
            return ids
    return []


@TTSRegistry.register("ttsmaker")
class TTSMakerTTSBackend(TTSBackend):
    """TTSMaker cloud text-to-speech."""

    backend_id = "ttsmaker"

    def __init__(
        self,
        *,
        token: str = "",
        api_base: str = "",
        language: str = "",
        timeout: float = 120.0,
    ) -> None:
        self._token = token or os.environ.get("TTSMAKER_TOKEN", "")
        self._api_base = (
            api_base or os.environ.get("TTSMAKER_API_BASE", "") or _DEFAULT_API_BASE
        ).rstrip("/")
        self._language = language or os.environ.get("TTSMAKER_LANGUAGE", "es")
        self._default_voice = os.environ.get("TTSMAKER_VOICE_ID", "")
        self._timeout = timeout

    # -- API helpers ---------------------------------------------------------

    def _voice_list(self) -> List[str]:
        resp = httpx.get(
            f"{self._api_base}/v1/get-voice-list",
            params={"token": self._token, "language": self._language},
            timeout=30.0,
        )
        resp.raise_for_status()
        return _voice_ids_from(resp.json())

    def _resolve_voice(self, voice_id: str) -> str:
        voice = voice_id or self._default_voice
        if voice:
            return voice
        voices = self._voice_list()
        if not voices:
            raise RuntimeError(
                f"TTSMaker returned no voices for language '{self._language}'. "
                "Set [speech] voice_id in config.toml or TTSMAKER_VOICE_ID."
            )
        self._default_voice = voices[0]
        return self._default_voice

    # -- TTSBackend ----------------------------------------------------------

    def synthesize(
        self,
        text: str,
        *,
        voice_id: str = "",
        speed: float = 1.0,
        output_format: str = "mp3",
    ) -> TTSResult:
        if not self._token:
            raise RuntimeError("TTSMAKER_TOKEN not set")

        fmt = output_format if output_format in _SUPPORTED_FORMATS else "mp3"
        voice = self._resolve_voice(voice_id)
        voice_value: Any = int(voice) if voice.isdigit() else voice

        resp = httpx.post(
            f"{self._api_base}/v1/create-tts-order",
            json={
                "token": self._token,
                "text": text,
                "voice_id": voice_value,
                "audio_format": fmt,
                "audio_speed": max(0.5, min(2.0, float(speed))),
                "audio_volume": 0,
                "text_paragraph_pause_time": 0,
            },
            timeout=self._timeout,
        )
        resp.raise_for_status()
        data = resp.json()

        audio_url = data.get("audio_file_url")
        if data.get("status") != "success" or not audio_url:
            detail = data.get("error_details") or data.get("error_summary") or data
            raise RuntimeError(f"TTSMaker error: {detail}")

        audio_resp = httpx.get(audio_url, timeout=self._timeout, follow_redirects=True)
        audio_resp.raise_for_status()

        return TTSResult(
            audio=audio_resp.content,
            format=data.get("audio_file_type") or fmt,
            voice_id=str(voice),
            metadata={
                "backend": "ttsmaker",
                "characters": data.get("tts_order_characters"),
                "token_status": data.get("token_status"),
            },
        )

    def available_voices(self) -> List[str]:
        if not self._token:
            return []
        try:
            return self._voice_list()
        except Exception:
            return []

    def health(self) -> bool:
        return bool(self._token)


__all__ = ["TTSMakerTTSBackend"]
