from app.core.celery_app import celery_app
from app.core.redis_client import set_job_state, get_job_state
from app.core.database import SessionLocal
from app.models.job import JobRecord
import time
import uuid
import os
import trimesh

@celery_app.task(bind=True)
def run_generation_pipeline(self, job_id: str, prompt: str, image_base64: str = None):
    """
    Simulated AI 3D Generation Pipeline via Celery Workers.
    """
    def update_status(status: str, progress: int, stage: str, model_url: str = None):
        # Update Redis Cache (for fast polling)
        job = get_job_state(job_id)
        if job:
            job["status"] = status
            job["progress"] = progress
            job["stage"] = stage
            if model_url:
                job["modelUrl"] = model_url
            set_job_state(job_id, job)
            
        # Update Persistent DB
        db = SessionLocal()
        try:
            db_job = db.query(JobRecord).filter(JobRecord.id == job_id).first()
            if db_job:
                db_job.status = status
                if model_url:
                    db_job.model_url = model_url
                db.commit()
        finally:
            db.close()

    # Stage 1: Parsing
    
    # Stage 2: Shape Generation
    update_status("generating", 25, "Shape Generation")
    
    # Stage 3: Texture Synthesis
    update_status("texturing", 50, "Texture Synthesis")
    
    # Stage 4: Mesh Optimization
    update_status("optimizing", 75, "Mesh Optimization")
    
    # Stage 5: Export and finalize
    
    try:
        import math
        import trimesh.transformations as tf
        import base64
        
        from dotenv import load_dotenv
        from groq import Groq
        
        # Load API keys and connect to intelligent model
        load_dotenv()
        api_key = os.getenv("GROQ_API_KEY")
        
        if not api_key:
            raise Exception("No GROQ_API_KEY found in .env")
        
        client = Groq(api_key=api_key)
        
        system_instruction = '''You are an expert Python CAD engineer using `trimesh` (v4.x).
Given a user prompt (and possibly an image), write ONLY Python code that creates a `trimesh.Trimesh` object (or concatenates multiple objects) and assigns it to a global variable called `mesh_result`.
DO NOT wrap the code in ```python ``` markdown block. Generate ONLY raw syntax text. No explanations.
The variable `mesh_result` MUST be exactly named and assigned the final object.
Apply colors using `mesh_result.visual.face_colors = [R, G, B, 255]`.

CRITICAL RULES:
1. ONLY USE `trimesh.creation` shapes.
2. DO NOT import or use `trimesh.ops`, `trimesh.boolean`, or `trimesh.primitives`.
3. To combine shapes, use `mesh_result = trimesh.util.concatenate([shape1, shape2])`.
4. DO NOT write any `import` statements. `trimesh` and `math` are already imported for you.
5. NEVER use boolean subtraction (no `.difference`). For "hole" / "ring" / "tube" / "donut" / "washer" shapes use `trimesh.creation.annulus`.

EXACT trimesh.creation SIGNATURES YOU MUST USE (use these keyword arguments only):
- trimesh.creation.box(extents=(x, y, z))
- trimesh.creation.cylinder(radius=R, height=H, sections=32)
- trimesh.creation.icosphere(subdivisions=3, radius=R)
- trimesh.creation.cone(radius=R, height=H, sections=32)
- trimesh.creation.capsule(radius=R, height=H)
- trimesh.creation.torus(major_radius=R1, minor_radius=R2)
- trimesh.creation.annulus(r_min=INNER, r_max=OUTER, height=H, sections=64)   # <-- ring / disk-with-hole. Args are r_min and r_max, NOT inner_radius/outer_radius.

Example for "circle of radius 4 with a hole of radius 1":
mesh_result = trimesh.creation.annulus(r_min=1.0, r_max=4.0, height=0.1, sections=64)
mesh_result.visual.face_colors = [180, 180, 200, 255]'''
        
        # Query the LLM to write the CAD generation script. Retry once with the
        # error fed back if the first attempt produces invalid code.
        def _ask_llm(extra_user: str = None):
            msgs = [
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": "Prompt: " + prompt},
            ]
            if extra_user:
                msgs.append({"role": "user", "content": extra_user})
            resp = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=msgs,
                temperature=0.1,
                max_tokens=1024,
            )
            return resp.choices[0].message.content.replace('```python', '').replace('```', '').strip()

        code = _ask_llm()
        exec_globals = {'trimesh': trimesh, 'math': math}
        exec_locals = {}
        try:
            exec(code, exec_globals, exec_locals)
        except Exception as first_err:
            # One retry: tell the LLM what went wrong and ask it to fix only the code.
            retry_msg = (
                "Your previous code raised this error when executed:\n"
                f"{type(first_err).__name__}: {first_err}\n"
                "Re-emit ONLY corrected raw Python following all the rules. "
                "Pay special attention to trimesh.creation function signatures."
            )
            code = _ask_llm(retry_msg)
            exec_locals = {}
            exec(code, exec_globals, exec_locals)
        
        mesh = exec_locals.get('mesh_result')
        
        if not mesh:
            raise Exception("LLM did not assign to mesh_result")
        os.makedirs("models", exist_ok=True)
        
        # Core Formats Delivery
        mesh.export(f"models/{job_id}.glb")
        mesh.export(f"models/{job_id}.obj")
        mesh.export(f"models/{job_id}.stl")
        
        # Complete
        update_status("completed", 100, "Format Export", f"http://localhost:8000/models/{job_id}.glb")
        return {"status": "SUCCESS", "job_id": job_id}
        
    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        print("GEN ERROR:", error_msg)
        update_status("failed", 100, "Failed Generation")
        return {"status": "FAILED", "error": str(e), "traceback": error_msg}
