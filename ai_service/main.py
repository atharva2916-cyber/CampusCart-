"""Optional localhost-only experimental models. Synthetic sample images only."""
import os
from io import BytesIO
from functools import lru_cache
from threading import Lock
from urllib.parse import urlparse
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from PIL import Image, ImageOps, UnidentifiedImageError
import numpy as np
import cv2
import httpx

app = FastAPI(title="CampusCart Local Screening Lab", docs_url=None, redoc_url=None)
ALLOWED_ORIGINS = [f"http://{host}:{port}" for host in ("localhost", "127.0.0.1") for port in (5173, 5174)]
app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_methods=["POST"], allow_headers=["Content-Type", "X-CampusCart-Local"], allow_credentials=False)
LIMIT = 6 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 36_000_000
MODEL_LOCK = Lock()
GENERATED_MODEL = os.getenv("CAMPUSCART_IMAGE_MODEL", "dima806/ai_vs_real_image_detection")
PORTRAIT_MODEL = os.getenv("CAMPUSCART_FACE_MODEL", "dima806/deepfake_vs_real_image_detection")

def local_only(request: Request):
    if not request.client or request.client.host not in {"127.0.0.1", "::1"}:
        raise HTTPException(403, "Loopback connections only.")
    if request.headers.get("origin") not in ALLOWED_ORIGINS:
        raise HTTPException(403, "Only a local CampusCart development browser may access this service.")
    if request.headers.get("x-campuscart-local") != "sample-only":
        raise HTTPException(403, "Missing explicit local screening header.")

@lru_cache(maxsize=2)
def load_classifier(model_id):
    from transformers import AutoImageProcessor, AutoModelForImageClassification
    processor = AutoImageProcessor.from_pretrained(model_id, trust_remote_code=False)
    model = AutoModelForImageClassification.from_pretrained(model_id, trust_remote_code=False, use_safetensors=True)
    model.eval()
    return processor, model

def classify(image, model_id):
    import torch
    with MODEL_LOCK:
        processor, model = load_classifier(model_id)
        with torch.inference_mode():
            outputs = model(**processor(images=image, return_tensors="pt"))
            scores = torch.softmax(outputs.logits[0], dim=-1)
            idx = int(torch.argmax(scores))
            label = str(model.config.id2label[idx])
            return {"label":label, "score":float(scores[idx])}

def find_portrait(image):
    # Face localization only, no recognition or biometric matching.
    image = image.copy()
    image.thumbnail((1200, 1200))
    rgb = np.asarray(image.convert("RGB"))
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    faces = cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(45, 45))
    # Ambiguous or absent portraits are not classified.
    if len(faces) != 1:
        return None
    x,y,w,h = map(int, faces[0])
    pad = int(.22 * max(w,h))
    return image.crop((max(0,x-pad),max(0,y-pad),min(image.width,x+w+pad),min(image.height,y+h+pad)))

@app.post("/analyze")
async def analyze(request: Request):
    local_only(request)
    if request.headers.get("content-type", "").split(";")[0] not in {"image/jpeg","image/png","image/webp"}:
        raise HTTPException(415, "Only JPG, PNG and WebP supported.")
    raw=bytearray()
    async for chunk in request.stream():
        raw.extend(chunk)
        if len(raw) > LIMIT:
            raise HTTPException(413,"Image exceeds 6 MB.")
    try:
        with Image.open(BytesIO(raw)) as original:
            if original.format not in {"JPEG","PNG","WEBP"} or original.width*original.height>36_000_000:
                raise ValueError("Unsupported or oversized image")
            image=ImageOps.exif_transpose(original).convert("RGB")
        del raw
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
        raise HTTPException(400,"Cannot decode sample image.")
    if min(image.size)<300:
        raise HTTPException(400,"Image resolution too low.")
    # These image/portrait classifiers have not been validated on identity cards. No automatic approval/rejection.
    from starlette.concurrency import run_in_threadpool
    def infer():
        generated=classify(image, GENERATED_MODEL)
        crop=find_portrait(image)
        face=classify(crop, PORTRAIT_MODEL) if crop is not None else None
        return {"generated":generated,"face":face,"note":"Uncalibrated classifier outputs from experimental pretrained models; not validated on scanned ID cards or current generators."}
    try:
        return await run_in_threadpool(infer)
    except Exception:
        raise HTTPException(503,"The local model is not available. Install dependencies and allow model download, then retry.")

class ChatInput(BaseModel):
    question: str = Field(min_length=1, max_length=400)
    context: str = Field(max_length=2000)

@app.post("/chat")
async def chat(data:ChatInput, request:Request):
    local_only(request)
    model=os.getenv("CAMPUSCART_OLLAMA_MODEL","llama3.1")
    # Loopback Ollama only; never sends student data to the cloud.
    prompt=("You are CampusCart's concise help assistant. This is a fictional private pilot. Never claim real identity verification, payment, college partnership, or model certainty. Never ask for or process real identifiers. Use only the provided approved help context; if unsure ask the user to check the app. "
            "\nApproved context:\n"+data.context+"\nQuestion:\n"+data.question)
    try:
        async with httpx.AsyncClient(timeout=50.0,trust_env=False) as client:
            r=await client.post("http://127.0.0.1:11434/api/generate",json={"model":model,"prompt":prompt,"stream":False,"options":{"temperature":0.2,"num_predict":180}})
            r.raise_for_status()
            answer=r.json().get("response","").strip()
            if not answer: raise ValueError("Empty response")
            return {"answer":answer[:1600]}
    except Exception:
        raise HTTPException(503,"Local Ollama model unavailable.")
