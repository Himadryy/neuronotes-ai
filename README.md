<div align="center">
  <h1>🧠 NeuroNotes AI</h1>
  <p><strong>Transforming lecture notes into clear summaries, dynamic quizzes, and interactive study maps.</strong></p>
  
  [![Python 3.9+](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://www.python.org/downloads/)
  [![Next.js](https://img.shields.io/badge/Next.js-14+-black.svg)](https://nextjs.org/)
  [![FastAPI](https://img.shields.io/badge/FastAPI-0.111+-009688.svg)](https://fastapi.tiangolo.com/)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
</div>

<hr>

NeuroNotes AI is an advanced study assistant designed to ingest lecture materials and autonomously generate tailored study components. Built on a hybrid AI architecture (Ollama + Gemini), it provides students with a seamless learning interface.

## ✨ Features

- **Document Ingestion:** Natively processes `.txt`, `.pdf`, `.png`, and `.jpg` via local chunking strategies.
- **Computer Vision OCR:** Built-in Tesseract OCR integration for text extraction from unstructured images.
- **Parallel AI Execution:** Async-optimized backend utilizing true multithreading (`asyncio.to_thread`) to guarantee non-blocking LLM calls.
- **Adaptive Quiz Generation:** Synthesizes 5-question MCQs with strict output validation to handle local LLM anomalies.
- **Real-Time Knowledge Graphs:** Visualizes contextual relationships extracted from your notes using ReactFlow.
- **Local-First Cloud Fallback:** Prioritizes local Ollama inferences, falling back to Gemini APIs seamlessly when under heavy load.

## 🛠️ Architecture

- **Backend:** Python (FastAPI) handling LangChain processing, OCR, and AI orchestration.
- **Frontend:** Next.js (TypeScript) powered by Tailwind CSS, featuring a premium glass-morphic UI.

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) installed and mapped to your system `PATH`.
- A Google Gemini API Key.

### 1. Backend Setup (FastAPI)

```bash
git clone https://github.com/Himadryy/neuronotes-ai.git
cd neuronotes-ai

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

Create a `.env` file in the root directory:
```env
GOOGLE_API_KEY=your-gemini-api-key
```

Start the API:
```bash
python main.py
```
*(The server will boot on `http://127.0.0.1:8000`)*

### 2. Frontend Setup (Next.js)

```bash
cd frontend

# Install Node dependencies
npm install

# Start the development client
npm run dev
```
*(The UI will boot on `http://localhost:3000`)*

## 📄 Core Endpoints

- `POST /api/upload`: Ingests multi-format documents and returns parsed text/metadata.
- `POST /api/generate-quiz`: Generates context-aware assessments.
- `POST /api/chat`: Engages in contextual Q&A based on the active memory state.
- `POST /api/summarize`: Outputs rapid synthesis of uploaded content.

---
<div align="center">
  <small>Built and maintained for the future.</small>
</div>
