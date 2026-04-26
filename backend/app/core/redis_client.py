import redis
import json
import os

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

# Redis connection
redis_client = redis.from_url(REDIS_URL, decode_responses=True)

def get_job_state(job_id: str):
    data = redis_client.get(f"job:{job_id}")
    return json.loads(data) if data else None

def set_job_state(job_id: str, state: dict):
    redis_client.set(f"job:{job_id}", json.dumps(state), ex=86400) # Expire in 24 hours
