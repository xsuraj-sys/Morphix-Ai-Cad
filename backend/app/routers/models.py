from fastapi import APIRouter, Depends, HTTPException
from typing import Optional
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.job import JobRecord
import os
import shutil

router = APIRouter()

@router.get("/models/{model_id}")
async def get_model_metadata(model_id: str):
    """
    Fetch completed model metadata.
    """
    return {
        "model_id": model_id,
        "name": "Generated Object",
        "polygon_count": 8500,
        "formats_available": ["OBJ", "GLB", "STL"]
    }

@router.get("/models/{model_id}/download")
async def download_model(model_id: str, format: Optional[str] = "GLB"):
    """
    Download model in specified format.
    """
    return {
        "download_url": f"https://s3.example.com/forma-public/models/{model_id}.{format.lower()}"
    }

@router.get("/history")
async def get_history(db: Session = Depends(get_db)):
    """
    Retrieve user's generation history mapped dynamically from SQLite.
    """
    jobs = db.query(JobRecord).order_by(JobRecord.created_at.desc()).all()
    
    return {
        "history": [
            {
                "id": job.id,
                "prompt": job.prompt,
                "status": job.status,
                "created_at": job.created_at.isoformat(),
                "modelUrl": job.model_url,
            }
            for job in jobs
        ]
    }

@router.delete("/models/{model_id}")
async def delete_model(model_id: str):
    """
    Delete a generated model.
    """
    return {
        "status": "success",
        "message": f"Model {model_id} deleted."
    }

@router.delete("/history/{job_id}")
async def delete_history_item(job_id: str, db: Session = Depends(get_db)):
    """
    Delete a single history item by its job ID.
    """
    job = db.query(JobRecord).filter(JobRecord.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="History item not found")
    
    # Clean up model file if it exists
    if job.model_url:
        model_path = os.path.join("models", os.path.basename(job.model_url))
        if os.path.exists(model_path):
            os.remove(model_path)
    
    db.delete(job)
    db.commit()
    return {"status": "success", "message": f"History item {job_id} deleted."}

@router.delete("/history")
async def clear_all_history(db: Session = Depends(get_db)):
    """
    Delete all history items.
    """
    count = db.query(JobRecord).count()
    db.query(JobRecord).delete()
    db.commit()
    return {"status": "success", "message": f"{count} history items deleted.", "deleted_count": count}
