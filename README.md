# AI Image Tools

Local AI-powered image processing tools running on Apple Silicon (MPS). Currently supports:

- **Background Removal** — powered by [RMBG-2.0](https://huggingface.co/briaai/RMBG-2.0)
- **4x Image Upscaling** — powered by [Real-ESRGAN](https://huggingface.co/sberbank-ai/Real-ESRGAN)

Built with a FastAPI backend and React frontend.

## Prerequisites

- Python 3.12+
- Node.js 18+
- A [Hugging Face](https://huggingface.co) account with access to [briaai/RMBG-2.0](https://huggingface.co/briaai/RMBG-2.0) (click "Agree and access repository" on the model page)
- Hugging Face CLI login: `huggingface-cli login`

## Setup

```bash
# Create virtual environment and install Python dependencies
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Install frontend dependencies
cd frontend
npm install
cd ..
```

The first run will download model weights (~1.1GB total), which are cached locally for subsequent runs.

## Usage

### Web UI (development mode — with hot reload)

Start both servers:

```bash
# Terminal 1: Backend
source venv/bin/activate
uvicorn app:app --reload --port 8000

# Terminal 2: Frontend
cd frontend
npm run dev
```

Open http://localhost:5173

### Web UI (production — single process)

```bash
cd frontend && npm run build && cd ..
source venv/bin/activate
uvicorn app:app --host 0.0.0.0 --port 8000
```

Open http://localhost:8000

### CLI (background removal only)

```bash
source venv/bin/activate

# Single image
python remove_bg.py photo.jpg

# Multiple images
python remove_bg.py img1.jpg img2.png img3.webp

# Custom output directory
python remove_bg.py photo.jpg -o ./output
```

## Project Structure

```
├── app.py              # FastAPI backend (serves both tools)
├── remove_bg.py        # Background removal logic (also works as CLI)
├── upscale.py          # Image upscaling logic
├── real_esrgan/        # Real-ESRGAN model architecture (vendored)
├── weights/            # Downloaded model weights (created at runtime)
├── input/              # Uploaded original images (created at runtime)
├── output/             # Processed images (created at runtime)
├── requirements.txt    # Python dependencies
└── frontend/           # React + TypeScript + Vite
    └── src/
        ├── App.tsx
        ├── api/client.ts
        └── components/
            ├── ImageUploader.tsx
            └── ImagePreview.tsx
```

## API

**`POST /api/remove-background`** — Remove background from an image.

```bash
curl -X POST -F "file=@photo.jpg" http://localhost:8000/api/remove-background
```

**`POST /api/upscale`** — Upscale an image by 4x.

```bash
curl -X POST -F "file=@photo.jpg" http://localhost:8000/api/upscale
```

Both return JSON:
```json
{
  "original": "/files/input/1234_abc.jpg",
  "processed": "/files/output/1234_abc_no_bg.png",
  "original_name": "photo.jpg"
}
```

**`GET /api/health`** — Check if models are loaded and ready.

## License

- **RMBG-2.0** is licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) (non-commercial). Commercial license available from [Bria](https://bria.ai).
- **Real-ESRGAN** weights are from [sberbank-ai/Real-ESRGAN](https://huggingface.co/sberbank-ai/Real-ESRGAN).
