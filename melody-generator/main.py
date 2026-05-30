import os
import tempfile

import aiofiles
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from analyzer import analyze_audio
from chart_builder import build_chart

app = FastAPI(title="Melody Chart Generator", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_CONTENT_TYPES = {"audio/mpeg", "audio/mp3", "audio/wav", "audio/wave", "audio/x-wav"}
ALLOWED_EXTENSIONS = {".mp3", ".wav"}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/generate-chart")
async def generate_chart(
    audio: UploadFile = File(...),
    difficulty: str = Form("HD"),
    level: int = Form(8),
    song_name: str = Form(""),
    artist: str = Form(""),
    tap_only: bool = Form(False),
):
    # Validate difficulty
    if difficulty not in ("EZ", "HD", "IN", "AT"):
        raise HTTPException(status_code=400, detail="difficulty must be EZ, HD, IN, or AT")
    if not (1 <= level <= 16):
        raise HTTPException(status_code=400, detail="level must be between 1 and 16")

    # Validate file extension
    filename = audio.filename or ""
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Only .mp3 and .wav are accepted.",
        )

    # Write to temp file (librosa needs a file path)
    suffix = ext if ext else ".mp3"
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp_path = tmp.name

        async with aiofiles.open(tmp_path, "wb") as f:
            total_bytes = 0
            while True:
                chunk = await audio.read(1024 * 1024)  # 1 MB chunks
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail=f"File too large. Maximum size is {MAX_FILE_SIZE // (1024*1024)} MB.",
                    )
                await f.write(chunk)

        # Analyze audio
        analysis = analyze_audio(tmp_path, difficulty=difficulty)

        # Build chart
        chart = build_chart(
            analysis=analysis,
            difficulty=difficulty,
            level=level,
            song_name=song_name or os.path.splitext(filename)[0],
            artist=artist,
            tap_only=tap_only,
        )

        return JSONResponse(content=chart)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)
