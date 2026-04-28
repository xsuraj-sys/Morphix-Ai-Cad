import os
import mimetypes
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.routers import generate, jobs, models, auth
from app.core.database import Base, engine
from app.models.job import JobRecord
from app.models.user import UserRecord  # ensures users table is created

# Create db tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="FORMA AI CAD Platform API", version="1.0.0")

# Allow origins from env var for production (comma-separated), fallback to wildcard
_raw_origins = os.getenv("ALLOWED_ORIGINS", "*")
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",")] if _raw_origins != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(generate.router, prefix="/api", tags=["Generate"])
app.include_router(jobs.router, prefix="/api", tags=["Jobs"])
app.include_router(models.router, prefix="/api", tags=["Models"])
app.include_router(auth.router, prefix="/api", tags=["Auth"])

# Fix Three.js GLB mimetypes to prevent parsing errors on frontend
mimetypes.add_type("model/gltf-binary", ".glb")
mimetypes.add_type("model/gltf+json", ".gltf")
mimetypes.add_type("model/stl", ".stl")

# Use absolute path so the directory is always writable (local & Railway)
MODELS_DIR = os.getenv("MODELS_DIR", os.path.join(os.path.dirname(__file__), "..", "..", "models"))
MODELS_DIR = os.path.abspath(MODELS_DIR)
os.makedirs(MODELS_DIR, exist_ok=True)
app.mount("/models", StaticFiles(directory=MODELS_DIR), name="models")

@app.get("/")
def read_root():
    return {"status": "ok", "message": "FORMA API is running"}
