"""FastAPI backend for background removal and image upscaling."""

import asyncio
import time
import uuid
from contextlib import asynccontextmanager
from pathlib import Path

import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from remove_bg import load_model, remove_background
from upscale import load_upscale_model, upscale_image

INPUT_DIR = Path("input")
OUTPUT_DIR = Path("output")
INPUT_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

ml_models = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    device = torch.device("mps")
    print("Loading RMBG-2.0 model...")
    ml_models["model"] = load_model(device)
    ml_models["device"] = device
    print("RMBG-2.0 loaded.")
    print("Loading Real-ESRGAN model...")
    ml_models["upscale"] = load_upscale_model(device)
    print("Real-ESRGAN loaded.")
    print("All models ready.")
    yield
    ml_models.clear()
    torch.mps.empty_cache()


app = FastAPI(title="Background Remover", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE = 20 * 1024 * 1024  # 20MB


@app.get("/api/health")
async def health():
    return {"status": "ready", "model_loaded": "model" in ml_models}


@app.post("/api/remove-background")
async def api_remove_background(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only JPEG, PNG, and WebP images are supported")

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large (max 20MB)")

    ext = Path(file.filename).suffix or ".png"
    file_id = f"{int(time.time())}_{uuid.uuid4().hex[:8]}"
    input_filename = f"{file_id}{ext}"
    output_filename = f"{file_id}_no_bg.png"

    input_path = INPUT_DIR / input_filename
    input_path.write_bytes(contents)

    result_image = await asyncio.to_thread(
        remove_background, ml_models["model"], str(input_path), ml_models["device"]
    )

    output_path = OUTPUT_DIR / output_filename
    result_image.save(str(output_path))

    return JSONResponse(
        {
            "original": f"/files/input/{input_filename}",
            "processed": f"/files/output/{output_filename}",
            "original_name": file.filename,
        }
    )


@app.post("/api/upscale")
async def api_upscale(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only JPEG, PNG, and WebP images are supported")

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large (max 20MB)")

    ext = Path(file.filename).suffix or ".png"
    file_id = f"{int(time.time())}_{uuid.uuid4().hex[:8]}"
    input_filename = f"{file_id}{ext}"
    output_filename = f"{file_id}_upscaled.png"

    input_path = INPUT_DIR / input_filename
    input_path.write_bytes(contents)

    result_image = await asyncio.to_thread(
        upscale_image, ml_models["upscale"], str(input_path)
    )

    output_path = OUTPUT_DIR / output_filename
    result_image.save(str(output_path))

    return JSONResponse(
        {
            "original": f"/files/input/{input_filename}",
            "processed": f"/files/output/{output_filename}",
            "original_name": file.filename,
        }
    )


app.mount("/files/input", StaticFiles(directory="input"), name="input-files")
app.mount("/files/output", StaticFiles(directory="output"), name="output-files")

if Path("frontend/dist").exists():
    app.mount("/", StaticFiles(directory="frontend/dist", html=True), name="frontend")
