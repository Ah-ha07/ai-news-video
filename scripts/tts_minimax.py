#!/usr/bin/env python3
"""Generate voiceover using MiniMax TTS API (speech-2.8-hd).

API docs: https://platform.minimaxi.com/docs
Audio is returned as hex-encoded string (NOT base64).
Supports built-in subtitle generation via subtitle_enable=true.
"""
import json
import os
import sys

import requests

MINIMAX_API_URL = "https://api.minimaxi.com/v1/t2a_v2"
MINIMAX_API_URL_BACKUP = "https://api-bj.minimaxi.com/v1/t2a_v2"

# Chinese voice IDs (latest)
VOICE_IDS = {
    "lyrical": "Chinese (Mandarin)_Lyrical_Voice",         # 抒情女声
    "hk_attendant": "Chinese (Mandarin)_HK_Flight_Attendant",  # 港风空姐
    "male_qingse": "male-qn-qingse",                       # 青涩男声
}


def generate_tts(text, output_file, voice_id="male-qn-qingse", subtitle_srt_file=None,
                 speed=1.0, emotion=None):
    api_key = os.environ.get("MINIMAX_API_KEY")
    if not api_key:
        raise EnvironmentError("MINIMAX_API_KEY environment variable not set")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    voice_setting: dict = {
        "voice_id": voice_id,
        "speed": speed,
        "vol": 1.0,
        "pitch": 0,
    }
    if emotion:
        voice_setting["emotion"] = emotion

    payload = {
        "model": "speech-2.8-hd",
        "text": text,
        "stream": False,
        "voice_setting": voice_setting,
        "audio_setting": {
            "sample_rate": 32000,
            "bitrate": 128000,
            "format": "mp3",
            "channel": 1,
        },
        "language_boost": "Chinese",
        "subtitle_enable": True,
    }

    print(f"Calling MiniMax TTS (model: speech-2.8-hd, voice: {voice_id}, {len(text)} chars)...")
    response = requests.post(MINIMAX_API_URL, headers=headers, json=payload, timeout=120)

    # Fallback to backup URL on connection error
    if response.status_code >= 500:
        print(f"  Primary API returned {response.status_code}, trying backup URL...")
        response = requests.post(MINIMAX_API_URL_BACKUP, headers=headers, json=payload, timeout=120)

    response.raise_for_status()
    result = response.json()

    # Check API-level errors
    status_code = result.get("base_resp", {}).get("status_code", 0)
    if status_code != 0:
        status_msg = result.get("base_resp", {}).get("status_msg", "Unknown error")
        raise RuntimeError(f"MiniMax API error [{status_code}]: {status_msg}")

    # Decode hex-encoded audio
    audio_hex = result.get("data", {}).get("audio")
    if not audio_hex:
        raise ValueError(f"No audio in response. Keys: {list(result.keys())}")

    audio_bytes = bytes.fromhex(audio_hex)
    os.makedirs(os.path.dirname(output_file) or ".", exist_ok=True)
    with open(output_file, "wb") as f:
        f.write(audio_bytes)

    extra = result.get("extra_info", {})
    duration_ms = extra.get("audio_length", 0)
    usage_chars = extra.get("usage_characters", 0)

    print(f"Audio saved: {output_file} ({len(audio_bytes):,} bytes, {duration_ms}ms, {usage_chars} chars billed)")

    # Handle MiniMax built-in subtitles
    subtitle_url = result.get("data", {}).get("subtitle_file")
    if subtitle_url and subtitle_srt_file:
        _download_and_convert_subtitles(subtitle_url, subtitle_srt_file)

    return {
        "file": output_file,
        "duration_ms": duration_ms,
        "bytes": len(audio_bytes),
        "usage_characters": usage_chars,
        "subtitle_url": subtitle_url,
    }


def _download_and_convert_subtitles(subtitle_url, output_srt):
    """Download MiniMax subtitle JSON and convert to SRT format."""
    try:
        print(f"Downloading MiniMax subtitles...")
        resp = requests.get(subtitle_url, timeout=30)
        resp.raise_for_status()
        sub_data = resp.json()

        # MiniMax subtitle format: list of {start_time, end_time, text} in ms
        srt_lines = []
        items = sub_data if isinstance(sub_data, list) else sub_data.get("subtitles", [])
        for i, item in enumerate(items, 1):
            start_ms = item.get("start_time", item.get("start", 0))
            end_ms = item.get("end_time", item.get("end", 0))
            text = item.get("text", "")
            if text.strip():
                srt_lines.append(
                    f"{i}\n{_ms_to_srt(start_ms)} --> {_ms_to_srt(end_ms)}\n{text.strip()}"
                )

        os.makedirs(os.path.dirname(output_srt) or ".", exist_ok=True)
        with open(output_srt, "w", encoding="utf-8") as f:
            f.write("\n\n".join(srt_lines))

        print(f"Subtitles saved: {output_srt} ({len(srt_lines)} segments)")
        return True
    except Exception as e:
        print(f"  Warning: subtitle download/convert failed: {e}")
        print(f"  Subtitle URL (manual download): {subtitle_url}")
        return False


def _ms_to_srt(ms):
    """Convert milliseconds to SRT time format HH:MM:SS,mmm."""
    ms = int(ms)
    h = ms // 3600000
    m = (ms % 3600000) // 60000
    s = (ms % 60000) // 1000
    r = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{r:03d}"


def main():
    if len(sys.argv) < 3:
        print("Usage: tts_minimax.py <script.json> <output.mp3> [voice_id] [subtitle.srt]")
        print(f"\nVoice IDs: {json.dumps(VOICE_IDS, indent=2, ensure_ascii=False)}")
        print("\nEnvironment: MINIMAX_API_KEY (required)")
        sys.exit(1)

    script_file = sys.argv[1]
    output_file = sys.argv[2]
    voice_id = sys.argv[3] if len(sys.argv) > 3 else "male-qn-qingse"
    subtitle_srt = sys.argv[4] if len(sys.argv) > 4 else None

    with open(script_file, encoding="utf-8") as f:
        data = json.load(f)

    script = data.get("script", "")
    if not script:
        print("Error: No script found in input file")
        sys.exit(1)

    meta = generate_tts(script, output_file, voice_id, subtitle_srt)

    # Save metadata alongside audio
    meta_file = output_file.replace(".mp3", "_meta.json")
    with open(meta_file, "w") as f:
        json.dump(meta, f, indent=2)
    print(f"Metadata saved: {meta_file}")


if __name__ == "__main__":
    main()
