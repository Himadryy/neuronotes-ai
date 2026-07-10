import os
import sys
import tempfile
import shutil
import json
import time
import asyncio
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv(override=True)

# Import our independent modules
from ingestion import extract_text_from_file
from processor import process_lecture_text
from quiz_generator import generate_quiz_with_retries

app = FastAPI(title="NeuroNotes AI RAG Pipeline")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup your Gemini API key (still used as fallback)
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

# Configuration for Local AI (Ollama)
USE_LOCAL_AI = os.getenv("USE_LOCAL_AI", "true").lower() == "true"
LOCAL_OLLAMA_MODEL = os.getenv("LOCAL_OLLAMA_MODEL", "qwen2.5-coder:3b")
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

# Mock Data Mode to save API tokens
USE_MOCK_DATA = os.getenv("USE_MOCK_DATA", "true").lower() == "true"

# Path for logging user activities
ACTIVITY_LOG_PATH = "user_activity.json"

def log_activity(action: str, details: dict):
    try:
        activity = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "action": action,
            "details": details
        }
        activities = []
        if os.path.exists(ACTIVITY_LOG_PATH):
            with open(ACTIVITY_LOG_PATH, "r") as f:
                try:
                    activities = json.load(f)
                except:
                    activities = []
        activities.append(activity)
        with open(ACTIVITY_LOG_PATH, "w") as f:
            json.dump(activities, f, indent=4)
    except Exception as e:
        print(f"Failed to log activity: {e}")

async def call_llm_with_fallback(func, *args, **kwargs):
    """
    Tries Local Ollama first if enabled, then falls back to Gemini models.
    """
    from langchain_ollama import ChatOllama
    from langchain_google_genai import ChatGoogleGenerativeAI
    
    # 1. Try Local Ollama first
    if USE_LOCAL_AI:
        try:
            print(f"--- Attempting Local AI: {LOCAL_OLLAMA_MODEL} ---")
            llm = ChatOllama(
                model=LOCAL_OLLAMA_MODEL,
                base_url=OLLAMA_BASE_URL,
                temperature=0.3
            )
            return await func(llm)
        except Exception as e:
            print(f"Local AI failed: {e}. Falling back to Gemini...")

    # 2. Priority list of Gemini models
    models = ["gemini-1.5-flash", "gemini-2.0-flash", "gemini-1.5-pro"]
    last_error = None
    
    for model_name in models:
        try:
            print(f"--- Attempting Gemini: {model_name} ---")
            llm = ChatGoogleGenerativeAI(
                model=model_name, 
                google_api_key=GOOGLE_API_KEY,
                temperature=0.3
            )
            return await func(llm)
        except Exception as e:
            last_error = e
            print(f"Gemini {model_name} failed: {e}")
    
    raise last_error or Exception("All LLM attempts failed")

class QuizRequest(BaseModel):
    text: str

class ChatRequest(BaseModel):
    message: str
    context: Optional[str] = None
    history: Optional[List[dict]] = None

class SummaryRequest(BaseModel):
    text: str

class GraphNode(BaseModel):
    id: str = Field(description="Unique short ID for the node")
    label: str = Field(description="Brief display label")

class GraphEdge(BaseModel):
    source: str = Field(description="The ID of the source node")
    target: str = Field(description="The ID of the target node")
    label: str = Field(description="Brief description of the relationship")

class GraphResponse(BaseModel):
    nodes: List[GraphNode] = Field(description="List of concepts")
    edges: List[GraphEdge] = Field(description="List of connections between concepts")

@app.get("/")
async def root():
    return {"message": "NeuroNotes AI API is live!", "version": "1.0.0"}

@app.post("/api/upload")
async def upload_notes(file: UploadFile = File(...)):
    ALLOWED_EXTENSIONS = {".pdf", ".txt", ".docx", ".md"}
    MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded.")

    suffix = os.path.splitext(file.filename)[1].lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {suffix}. Allowed: {', '.join(ALLOWED_EXTENSIONS)}")
    
    if file.size and file.size > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large. Maximum allowed size is 10MB.")

    temp_file_path = ""
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(file.file, tmp)
            temp_file_path = tmp.name
        
        # Check actual size on disk as a fallback
        if os.path.getsize(temp_file_path) > MAX_FILE_SIZE:
            raise HTTPException(status_code=413, detail="File too large. Maximum allowed size is 10MB.")

        extracted_text = extract_text_from_file(temp_file_path)
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract any text from the file.")
            
        process_lecture_text(extracted_text, source_filename=file.filename)
        log_activity("UPLOAD", {"filename": file.filename, "size": os.path.getsize(temp_file_path)})
        return {"message": "File processed successfully", "text": extracted_text}
    except HTTPException:
        raise
    except Exception as e:
        log_activity("UPLOAD_ERROR", {"filename": file.filename, "error": str(e)})
        raise HTTPException(status_code=500, detail=f"Failed to process file: {str(e)}")
    finally:
        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)

@app.post("/api/generate-quiz")
async def generate_quiz(request: QuizRequest):
    if USE_MOCK_DATA:
        await asyncio.sleep(1)
        return {
            "quiz": [
                {
                    "question": "What is the primary function of the mock data mode?",
                    "options": ["To use up API tokens", "To test the frontend offline", "To slow down the app", "To cause errors"],
                    "answer": "To test the frontend offline",
                    "explanation": "Mock data allows testing without hitting real APIs."
                },
                {
                    "question": "Which architecture pattern does NeuroNotes use?",
                    "options": ["Monolithic", "Local-First-Cloud-Fallback", "Serverless Only", "Microservices"],
                    "answer": "Local-First-Cloud-Fallback",
                    "explanation": "It prioritizes Local AI and falls back to Gemini."
                },
                {
                    "question": "What framework is the frontend built with?",
                    "options": ["Vue", "Angular", "Next.js", "Svelte"],
                    "answer": "Next.js",
                    "explanation": "The frontend is built using Next.js."
                }
            ]
        }
    async def _run(llm):
        return await generate_quiz_with_retries(request.text, llm)
    try:
        quiz_output = await call_llm_with_fallback(_run)
        log_activity("QUIZ_GENERATION", {"text_length": len(request.text)})
        if hasattr(quiz_output, 'model_dump'):
            return quiz_output.model_dump()
        return quiz_output
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Quiz Error: {str(e)}")

@app.post("/api/summarize")
async def summarize(request: SummaryRequest):
    if USE_MOCK_DATA:
        await asyncio.sleep(1)
        return {"summary": "• This is a mock summary point generated offline.\n• The system bypassed AI to save tokens.\n• You can use this mode to test UI components and layout without restrictions.\n• Ensure to toggle USE_MOCK_DATA=false when demonstrating the real product."}
    async def _run(llm):
        from langchain_core.prompts import PromptTemplate
        prompt = PromptTemplate.from_template("Summarize into clear bullet points:\n\n{text}")
        response = await asyncio.to_thread(llm.invoke, prompt.format(text=request.text[:8000]))
        return response.content
    try:
        summary = await call_llm_with_fallback(_run)
        log_activity("SUMMARY_GENERATION", {"text_length": len(request.text)})
        return {"summary": str(summary)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Summary Error: {str(e)}")

@app.post("/api/chat")
async def chat(request: ChatRequest):
    if USE_MOCK_DATA:
        await asyncio.sleep(0.5)
        return {"response": f"This is a mock response to your message: '{request.message}'. The system is currently in Dev Mode to conserve tokens. How else can I help you test the UI?"}
    async def _run(llm):
        from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
        system_content = "You are a helpful study assistant."
        if request.context:
            system_content += f"\n\nContext:\n{request.context[:5000]}"
        messages = [SystemMessage(content=system_content)]
        if request.history:
            for msg in request.history:
                role = HumanMessage if msg["role"] == "user" else AIMessage
                messages.append(role(content=msg["content"]))
        messages.append(HumanMessage(content=request.message))
        response = await asyncio.to_thread(llm.invoke, messages)
        return response.content
    try:
        response = await call_llm_with_fallback(_run)
        return {"response": str(response)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/knowledge-graph")
async def extract_knowledge_graph(request: SummaryRequest):
    if USE_MOCK_DATA:
        await asyncio.sleep(1.5)
        return {
            "nodes": [
                {"id": "n1", "label": "Mock Data"},
                {"id": "n2", "label": "Frontend"},
                {"id": "n3", "label": "UI Testing"},
                {"id": "n4", "label": "State Management"}
            ],
            "edges": [
                {"source": "n1", "target": "n2", "label": "enables"},
                {"source": "n2", "target": "n3", "label": "requires"},
                {"source": "n2", "target": "n4", "label": "includes"}
            ]
        }
    async def _run(llm):
        try:
            structured_llm = llm.with_structured_output(GraphResponse)
            return await asyncio.to_thread(structured_llm.invoke, f"Extract concepts and relationships from:\n{request.text[:5000]}")
        except:
            prompt = f"Extract knowledge graph nodes and edges as JSON from:\n{request.text[:4000]}"
            response = await asyncio.to_thread(llm.invoke, prompt)
            content = response.content
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            return json.loads(content)
    try:
        graph_data = await call_llm_with_fallback(_run)
        return graph_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Graph Error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
