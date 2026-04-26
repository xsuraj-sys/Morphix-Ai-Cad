from fastapi import APIRouter
from pydantic import BaseModel
import uuid
import time
from app.core.redis_client import set_job_state
from app.services.ai_pipeline import run_generation_pipeline
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.job import JobRecord

router = APIRouter()

from typing import Optional

class GenerateRequest(BaseModel):
    prompt: str
    image_base64: Optional[str] = None

@router.post("/generate")
async def generate_model(request: GenerateRequest, db: Session = Depends(get_db)):
    """
    Submit a text prompt for 3D generation.
    """
    job_id = str(uuid.uuid4())
    
    # Save to SQLite
    db_job = JobRecord(id=job_id, prompt=request.prompt, status="parsing")
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    
    set_job_state(job_id, {
        "id": job_id,
        "prompt": request.prompt,
        "status": "parsing",
        "progress": 5,
        "stage": "Prompt Parsing",
        "created_at": time.time()
    })
    
    # Dispatch to Celery background task queue
    run_generation_pipeline.delay(job_id, request.prompt, request.image_base64)
    
    return {
        "job_id": job_id,
        "status": "parsing",
        "message": "Generation job created successfully",
        "prompt": request.prompt
    }
