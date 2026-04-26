from fastapi import APIRouter, HTTPException
from app.core.redis_client import get_job_state

router = APIRouter()

@router.get("/jobs/{job_id}")
async def get_job_status(job_id: str):
    """
    Poll generation job status.
    """
    job = get_job_state(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
        
    return job
