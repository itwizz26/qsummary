from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List
import os, time, io
from dotenv import load_dotenv
import openai
from PyPDF2 import PdfReader

# -------------------
# Load environment
# -------------------
load_dotenv()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    raise RuntimeError("OPENAI_API_KEY environment variable not set")
openai.api_key = OPENAI_API_KEY

# -------------------
# App & CORS
# -------------------
FRONTEND_URL = "http://localhost:5173"  # adjust to your frontend
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------
# Models
# -------------------
class SummarizeRequest(BaseModel):
    text: str

class EmailRequest(BaseModel):
    email: EmailStr

emails: List[str] = []

# -------------------
# Rate limiting & retry
# -------------------
last_call_time = 0
MIN_INTERVAL = 5  # seconds between calls
MAX_RETRIES = 5
BACKOFF_FACTOR = 2  # exponential backoff

def call_openai_summary(text: str) -> str:
    global last_call_time
    now = time.time()
    if now - last_call_time < MIN_INTERVAL:
        time.sleep(MIN_INTERVAL - (now - last_call_time))

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            response = openai.ChatCompletion.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": f"Summarize the following text:\n{text}"}],
                max_tokens=300,
            )
            last_call_time = time.time()
            return response.choices[0].message.content.strip()
        except openai.error.RateLimitError:
            wait_time = BACKOFF_FACTOR ** (attempt - 1)
            print(f"Rate limited, retry {attempt}/{MAX_RETRIES} in {wait_time}s")
            time.sleep(wait_time)
        except Exception as e:
            print("OpenAI API error:", e)
            raise HTTPException(status_code=500, detail="Failed to generate summary")
    raise HTTPException(status_code=429, detail="OpenAI rate limit exceeded. Try later.")

# -------------------
# PDF Handling
# -------------------
def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        return text.strip()
    except Exception as e:
        print("PDF extraction error:", e)
        return ""

def chunk_text(text: str, max_chars: int = 2000) -> List[str]:
    """Split text into chunks to avoid huge requests to OpenAI"""
    chunks = []
    start = 0
    while start < len(text):
        end = min(start + max_chars, len(text))
        chunks.append(text[start:end])
        start = end
    return chunks

# -------------------
# Endpoints
# -------------------
@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDFs allowed.")
    content = await file.read()
    text = extract_text_from_pdf(content)
    if not text:
        raise HTTPException(status_code=400, detail="PDF contains no readable text.")
    return {"text": text}

@app.post("/summarize")
async def summarize(req: SummarizeRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="No text provided to summarize.")
    
    chunks = chunk_text(req.text)
    summaries = []
    for chunk in chunks:
        summaries.append(call_openai_summary(chunk))
    full_summary = "\n\n".join(summaries)
    return {"summary": full_summary}

@app.post("/save-email")
async def save_email(req: EmailRequest):
    if req.email in emails:
        return {"message": "Email already saved."}
    emails.append(req.email)
    return {"message": "Email saved successfully."}
