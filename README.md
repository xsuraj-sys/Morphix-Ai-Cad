# MORPHIX — AI-Assisted CAD Modeling Platform 🚀

**MORPHIX** is a production-ready, AI-assisted full-stack platform designed to automate the early design phases of CAD modeling. It allows users to generate 3D CAD layouts from simple natural language prompts, featuring a Human-in-the-Loop web viewport for interactive validation and export capabilities to conventional CAD software.

## 2. Features
* ✍️ **Natural Language Input**: Generate CAD models using simple text prompts.
* 🤖 **AI-Driven Layout Generation**: Powered by Large Language Models and `trimesh` geometry processing.
* 🛑 **Human-in-the-Loop Validation**: Interactive 3D web viewport to review, translate, and approve generated models.
* ⚡ **Asynchronous Processing**: Non-blocking generation pipeline using Celery and Redis.
* 📤 **Multi-Format Export**: Download models as `.GLB`, `.OBJ`, and `.STL` for interoperability with standard CAD software.
* 🔐 **Authentication**: Secure login utilizing modern auth providers.
* 🗂️ **History Management**: Track, organize, and reload previously generated CAD models.

## 3. Tech Stack

* **Frontend**: Next.js 16 / React 19 / TailwindCSS / React Three Fiber & Drei (for 3D rendering)
* **Backend**: FastAPI (Python) / Celery (Background Tasks)
* **Database**: SQLite (Relational Data)
* **Others**: Redis (Message Broker & Cache), Groq API (LLaMA 3.3 LLM), Trimesh (Python CAD geometry library)

## 4. Architecture Overview

The system operates on a decoupled client-server architecture:
* **Frontend ↔ Backend**: The Next.js frontend communicates with the FastAPI backend via RESTful APIs.
* **Task Queue**: When a generation request is received, FastAPI dispatches the intensive AI processing task to a **Celery** worker via **Redis**, ensuring the web server remains responsive.
* **AI Pipeline**: The Celery worker interfaces with the Groq LLM to generate programmatic 3D meshes using `trimesh`, validates the geometry, and saves the output files.
* **3D Viewport**: Once the generation is completed, the frontend fetches the resulting `.glb` file and renders it in an interactive WebGL canvas.

## 5. Folder Structure

```text
/
├── backend/                  → FastAPI server & Celery worker code
│   ├── app/                  → Application logic (routers, services, core)
│   ├── models/               → Directory where generated 3D files (.glb, .obj, .stl) are stored
│   ├── requirements.txt      → Python dependencies
│   └── main.py               → FastAPI entry point
└── frontend/                 → Next.js frontend code
    ├── src/app/              → Next.js App Router pages
    ├── src/components/       → React UI & 3D Viewer components
    └── package.json          → Node.js dependencies
```

## 6. Installation & Setup

Follow these steps to set up the development environment locally:

1. **Clone the repository:**
```bash
git clone <repo-url>
cd project
```

2. **Setup the Backend:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

3. **Setup the Frontend:**
```bash
cd ../frontend
npm install
```

4. **Install & Run Redis:**
Ensure you have Redis installed and running locally on port `6379`.
```bash
# On macOS using Homebrew
brew install redis
brew services start redis
```

5. **Run the Application:**
From the root of the project, run the following command to start the FastAPI server, Celery worker, and Next.js frontend simultaneously:
```bash
npx concurrently -c "blue,magenta,green" -n "FASTAPI,CELERY,NEXTJS" --kill-others "cd backend && ./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload" "cd backend && ./venv/bin/celery -A app.core.celery_app worker --loglevel=info" "cd frontend && npm run dev"
```

## 7. Environment Variables

Create `.env` files in both the frontend and backend directories.

**/backend/.env**
```env
GROQ_API_KEY=your_groq_api_key_here
REDIS_URL=redis://localhost:6379/1
```

**/frontend/.env.local**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 8. API Documentation

Key REST API endpoints:
* `POST /api/generate` - Submit a natural language prompt for 3D generation.
* `GET /api/history` - Retrieve the user's generation history and model URLs.
* `GET /models/{model_id}.glb` - Fetch a generated 3D model.
* `DELETE /api/history/{job_id}` - Delete a specific model from history.

## 9. Usage

1. **Sign in / Launch**: Open `http://localhost:3000` in your browser.
2. **Input Prompt**: Enter your CAD requirements (e.g., "A cylinder of radius 4 with a hole of radius 1").
3. **Generate**: The system processes the request in the background.
4. **Review**: The generated 3D model will appear in the interactive viewport. You can switch between CAD views (wireframe, solid) and inspect dimensions.
5. **Export**: Click the "Export" button to download the model as a `.GLB` file and import it into standard CAD software like AutoCAD or SolidWorks.

## 10. Screenshots / Demo

*(Add UI screenshots or a link to a demo video here)*

## 11. Deployment

Currently configured for local development. 
* **Frontend** can be seamlessly deployed to Vercel.
* **Backend & Workers** can be hosted on AWS, Render, or Railway with a managed Redis instance.

## 12. Testing

Testing is currently performed manually via the web interface. Future iterations will include test suites for backend API endpoints and LLM logic validation.

## 13. Future Improvements / Roadmap

* Multi-user collaborative workspaces.
* Support for generating complex, multi-part mechanical assemblies.
* Direct integration plugins for conventional CAD software (AutoCAD, FreeCAD).
* Advanced physical simulations (stress testing) directly in the web viewport.

## 14. Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository.
2. Create a new branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

## 15. License

Distributed under the MIT License. See `LICENSE` for more information.

## 16. Author / Contact

**Suraj Ray**
* GitHub: [@surajray03](https://github.com/surajray03)
